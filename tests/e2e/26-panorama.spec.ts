import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Page } from '@playwright/test';

import {
  applyTheme,
  expect,
  HOUR,
  lowContrast,
  MINUTE,
  overflow,
  playNow,
  serverView,
  test,
  THEMES,
} from './helpers';

// O panorama do feudo (V6B-T2): a cena no alto do Feudo e, baixa, em Hoje.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

async function shot(page: Page, name: string): Promise<void> {
  if (SHOTS === '') {
    return;
  }
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

/** O Feudo e Hoje, na mesa e no celular, só para quem revisa a tela. */
async function shots(page: Page, name: string): Promise<void> {
  if (SHOTS === '') {
    return;
  }
  for (const [width, height] of [
    [390, 844],
    [1280, 800],
  ] as const) {
    await page.setViewportSize({ width, height });
    await go(page, 'hoje', 'Hoje');
    await expect(scene(page)).toBeVisible();
    await shot(page, `${name}-hoje-${width}`);
    await go(page, 'feudo', 'Feudo');
    await expect(scene(page)).toBeVisible();
    await shot(page, `${name}-feudo-${width}`);
  }
}

const panorama = (page: Page) => page.getByTestId('panorama');
const scene = (page: Page) => page.locator('.editor-content .panorama .pan');
const toggle = (page: Page) => page.getByRole('button', { name: 'Panorama do feudo' });

/** Abre uma aba pelo endereço, tentando de novo enquanto o app ainda corrige o endereço. */
async function go(page: Page, hash: string, tab: string): Promise<void> {
  await expect(async () => {
    await page.goto(`/#/${hash}`);
    await expect(page.getByRole('tabpanel', { name: tab })).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

/** Os arquivos do desenho que a página pediu desde que foi aberta. */
function drawingRequests(page: Page): string[] {
  const asked: string[] = [];
  page.on('request', (request) => {
    if (/\/assets\/Panorama-/.test(request.url())) {
      asked.push(request.url());
    }
  });
  return asked;
}

test.describe('Panorama do feudo', () => {
  test('aparece no Feudo e em Hoje, não é refeito com o relógio e fica recolhido quando o jogador recolhe', async ({
    context,
    world,
  }) => {
    const page = await world.open(context);
    const asked = drawingRequests(page);
    expect(asked).toEqual([]);
    await playNow(page);

    await go(page, 'hoje', 'Hoje');
    await expect(scene(page)).toHaveClass(/pan-low .*pan-spring .*pan-peace/);
    await go(page, 'feudo', 'Feudo');
    await expect(scene(page)).toHaveClass(/pan-full .*pan-spring .*pan-peace/);
    await expect(scene(page)).toHaveAttribute('aria-hidden', 'true');
    await expect(panorama(page)).toContainText('Primavera. O feudo está em paz.');
    await expect(panorama(page)).toContainText('Salão do Senhor Nv1');

    // O relógio anda (a contagem do cabeçalho muda), e nenhuma peça da cena é tocada.
    const countdown = page.locator('.header .subtitle .muted');
    const before = await countdown.textContent();
    await scene(page).evaluate((root) => {
      const touched = window as unknown as { touched: number };
      touched.touched = 0;
      new MutationObserver((changes) => {
        touched.touched += changes.length;
      }).observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    await expect(countdown).not.toHaveText(before ?? '');
    await page.waitForTimeout(2_500);
    expect(await page.evaluate(() => (window as unknown as { touched: number }).touched)).toBe(0);

    // Recolhido: o desenho sai da página e, depois de recarregar, nem é baixado.
    await toggle(page).click();
    await expect(scene(page)).toHaveCount(0);
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
    asked.length = 0;
    await page.reload();
    await go(page, 'feudo', 'Feudo');
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(scene(page)).toHaveCount(0);
    await go(page, 'hoje', 'Hoje');
    await expect(scene(page)).toHaveCount(0);
    expect(asked).toEqual([]);

    // Pelo teclado, volta.
    await toggle(page).focus();
    await page.keyboard.press('Enter');
    await expect(scene(page)).toBeVisible();
    expect(asked.length).toBeGreaterThan(0);
  });

  test('o modo discreto não desenha nem baixa a cena; menos movimento a deixa parada', async ({
    context,
    world,
  }) => {
    const page = await world.open(context);
    await playNow(page);
    await go(page, 'feudo', 'Feudo');
    const moving = () =>
      scene(page).evaluate(
        (root) =>
          root
            .getAnimations({ subtree: true })
            .filter((animation) => animation.playState === 'running').length,
      );
    await expect(scene(page)).toBeVisible();
    expect(await moving()).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await moving()).toBe(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    await go(page, 'preferencias', 'Preferências');
    await page.getByLabel(/Movimento leve/).uncheck();
    await go(page, 'feudo', 'Feudo');
    await expect(scene(page)).toBeVisible();
    expect(await moving()).toBe(0);

    await go(page, 'preferencias', 'Preferências');
    await page.getByLabel(/sem desenhos\s+nas abas/).check();
    const asked = drawingRequests(page);
    await page.reload();
    for (const [hash, tab] of [
      ['feudo', 'Feudo'],
      ['hoje', 'Hoje'],
    ] as const) {
      await go(page, hash, tab);
      await expect(page.locator('.editor-content .art')).toHaveCount(0);
      await expect(toggle(page)).toHaveCount(0);
      await expect(page.getByRole('tabpanel', { name: tab })).toContainText('O feudo está em paz.');
    }
    expect(asked).toEqual([]);
  });

  test('conta o estado do feudo: hora, fome, obras, muralha ferida e Cerco, sem transbordar nos três temas', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(120_000);
    const page = await world.open(context);
    await playNow(page);
    await go(page, 'feudo', 'Feudo');

    // A luz segue o relógio de quem joga.
    const hour = await page.evaluate(() => new Date().getHours());
    await world.passTime(((22 - hour + 24) % 24) * HOUR + MINUTE, page);
    await expect(scene(page)).toHaveClass(/pan-night/);

    await shots(page, 'app-novo-noite');
    // Enquanto a luz da primeira noite espera resposta, é noite no feudo a qualquer hora.
    await world.passTime(12 * HOUR, page);
    await expect(panorama(page)).toContainText('luz');
    await expect(scene(page)).toHaveClass(/pan-night/);
    await world.control('first-night', { scene: 'done' });
    await world.passTime(MINUTE, page);
    await expect(scene(page)).toHaveClass(/pan-day/);
    await shots(page, 'app-novo-dia');

    // Sem comida, a cena passa fome junto com o aviso.
    await world.stock('food', 0);
    await world.passTime(HOUR, page);
    expect((await serverView(page, request)).famine).not.toBeNull();
    await expect(scene(page)).toHaveClass(/pan-famine/);
    await expect(panorama(page)).toContainText('Falta comida');
    await shots(page, 'app-fome');

    await world.stock('food', 5_000);
    for (const [building, level] of [
      ['townHall', 6],
      ['farm', 6],
      ['housing', 7],
      ['watchtower', 3],
      ['market', 3],
      ['tavern', 3],
      ['smithy', 3],
    ] as const) {
      await world.control('raise', { building, level });
    }
    await world.control('siege', { inMinutes: 2, opposition: 'small' });
    await world.control('wall', { percent: 40 });
    await world.passTime(MINUTE, page);
    await expect(scene(page)).toHaveClass(/pan-peace/);
    await expect(panorama(page)).toContainText('Muralha com dano.');
    await world.passTime(2 * MINUTE, page);
    expect((await serverView(page, request)).siege?.current).toBeGreaterThan(0);
    await expect(scene(page)).toHaveClass(/pan-siege/);
    await expect(panorama(page)).toContainText('Cerco: a Horda acampa diante dos portões.');

    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
      for (const [hash, tab] of [
        ['feudo', 'Feudo'],
        ['hoje', 'Hoje'],
      ] as const) {
        await go(page, hash, tab);
        for (const theme of THEMES) {
          await applyTheme(page, theme);
          await expect(scene(page)).toBeVisible();
          const where = `${tab}, ${theme}, ${width} px`;
          expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
          expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
          await shot(page, `app-cerco-${hash}-${theme}-${width}`);
        }
      }
    }
    expect(world.problems).toEqual([]);
  });
});
