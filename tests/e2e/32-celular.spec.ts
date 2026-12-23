import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Locator, Page } from '@playwright/test';

import {
  applyTheme,
  expect,
  HOUR,
  lowContrast,
  MINUTE,
  startButton,
  test,
  THEMES,
} from './helpers';

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

async function shot(page: Page, name: string): Promise<void> {
  if (SHOTS === '') return;
  mkdirSync(SHOTS, { recursive: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

/** O celular de quem joga (0.6.2): dedo no lugar do mouse, em 390 × 844. */
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

const TABS = [
  ['feudo', 'Feudo'],
  ['hoje', 'Hoje'],
  ['conselho', 'Conselho'],
  ['guilda', 'Guilda'],
  ['mercado', 'Mercado'],
  ['exercito', 'Exército'],
  ['mapa', 'Mapa'],
  ['cronica', 'Crônica'],
  ['reino', 'Reino'],
] as const;

const area = (page: Page) => page.locator('.editor-content');
const top = (page: Page) => area(page).evaluate((element) => Math.round(element.scrollTop));
const toasts = (page: Page) => page.getByRole('region', { name: 'Avisos' });

async function found(page: Page): Promise<void> {
  await page.getByLabel('Como devemos chamar quem governa?').fill('Isaura');
  await startButton(page).tap();
  await expect(page.getByTestId('founding')).toBeVisible();
}

async function visit(page: Page, [hash, label]: (typeof TABS)[number]): Promise<void> {
  await page.goto(`/#/${hash}`);
  await expect(page.getByRole('tab', { name: label })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: label })).toBeVisible();
}

/** A caixa está inteira dentro da janela? */
async function inside(target: Locator): Promise<boolean> {
  return target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return box.left >= 48 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight;
  });
}

/** O que passa da largura da aba, com o quanto; e se a área rola de lado. */
const sideways = (page: Page) =>
  area(page).evaluate((element) => {
    const over = [...element.querySelectorAll('*')]
      .filter((child) => !child.closest('svg, .sr-only, .panorama'))
      .map((child) => ({ child, box: child.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 1 && box.height > 1 && box.right > innerWidth + 1)
      .map(({ child, box }) => `${child.tagName}.${child.className} +${box.right - innerWidth}`);
    const hidden = element.scrollWidth - element.clientWidth;
    return [...over.slice(0, 5), ...(hidden > 0 ? [`a área rola ${hidden} px`] : [])];
  });

/** Os alvos com menos de 44 px de altura ou de largura; o link em linha cresce por fora da letra. */
const smallTargets = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('button, select, input, summary, [role=tab], [role=treeitem]')]
      .filter((element) => !element.matches('.link') && !element.closest('.sr-only, [inert]'))
      .map((element) => element.closest('label') ?? element)
      .map((element) => ({ element, box: element.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 1 && box.height > 1)
      .filter(({ box }) => box.height < 43.5 || box.width < 43.5)
      .map(({ element, box }) =>
        `${element.getAttribute('aria-label') ?? element.textContent} ${box.width}×${box.height}`.trim(),
      ),
  );

test('T-1: a fundação abre à vista, e cada aba começa do alto e lembra onde ficou', async ({
  context,
  world,
}) => {
  const page = await world.open(context);
  await found(page);
  expect(await top(page)).toBe(0);
  expect(await inside(page.locator('#founding-title'))).toBe(true);
  expect(await inside(page.getByRole('button', { name: 'Ver por onde começar' }))).toBe(true);

  await visit(page, TABS[0]);
  await area(page).evaluate((element) => element.scrollTo(0, 2000));
  await expect.poll(() => top(page)).toBe(2000);
  // Dois quadros: o aviso de rolagem só chega no seguinte.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))); // prettier-ignore
  await page.getByRole('tab', { name: 'Hoje' }).tap();
  await expect(page.getByRole('tabpanel', { name: 'Hoje' })).toBeVisible();
  expect(await top(page)).toBe(0);
  await page.getByRole('tab', { name: 'Feudo' }).tap();
  await expect.poll(() => top(page)).toBe(2000);

  // Quem leva a uma seção continua mandando na rolagem.
  await visit(page, TABS[1]);
  await page.goto('/#/feudo');
  await area(page).evaluate((element) => element.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Ver por onde começar' }).tap();
  await expect(page.locator('#objectives-title')).toBeFocused();
  expect(await inside(page.locator('#objectives-title'))).toBe(true);
});

test('T-2: um aviso por vez, e "Tentar de novo" não perde o lugar', async ({ context, world }) => {
  world.conveneCouncil();
  world.wolvesRoam();
  const page = await world.open(context);
  await found(page);
  for (const [building, level] of [['townHall', 4], ['watchtower', 2], ['tavern', 1]] as const) {
    await world.raise(building, level);
  } // prettier-ignore
  await world.stock('food', 0);
  await world.passTime(9 * HOUR, page);
  await expect(toasts(page).getByText(/^mais \d+ avisos?$/)).toBeVisible();
  await expect(toasts(page).locator('.toast')).toHaveCount(1);
  const covered = () =>
    toasts(page).evaluate((element) => element.getBoundingClientRect().height / innerHeight);
  expect(await covered()).toBeLessThanOrEqual(0.3);

  // A barra de status quebra a linha em vez de cortar o prazo.
  const cut = await page
    .locator('.statusbar .status-main')
    .evaluate((bar) =>
      [bar, ...bar.children].some(
        (part) => part.scrollWidth > part.clientWidth + 1 && part.clientWidth > 0,
      ),
    );
  expect(cut).toBe(false);

  // A ordem que não chegou ao servidor passa na frente do que o feudo conta, e fica.
  await visit(page, TABS[0]);
  await page.route('**/v1/games/*/commands', (route) => route.abort());
  await page.getByRole('button', { name: 'Pôr mais um trabalhador em Fazenda' }).tap();
  const again = toasts(page).getByRole('button', { name: 'Tentar de novo' });
  await expect(again).toBeVisible();
  expect(await inside(again)).toBe(true);
  expect(await covered()).toBeLessThanOrEqual(0.3);
  await page.clock.fastForward(2 * MINUTE);
  await expect(again).toBeVisible();

  await toasts(page).getByRole('button', { name: 'Dispensar todos' }).tap();
  await expect(toasts(page).locator('.toast')).toHaveCount(0);
});

test('T-3, T-4, T-5: nenhuma aba rola de lado, a ativa está à vista e o dedo acerta tudo', async ({
  context,
  world,
}) => {
  test.setTimeout(120_000);
  const page = await world.open(context);
  await found(page);
  for (const building of ['townHall', 'barracks', 'market', 'smithy', 'tavern', 'guild', 'watchtower', 'palisade'] as const) {
    await world.raise(building, 3);
  } // prettier-ignore
  await world.soldiers({ spearman: 8, archer: 6 });
  await world.hero('Aldo', { classId: 'warrior', level: 3 });
  await world.stock('gold', 900);
  await world.passTime(MINUTE, page);
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const entry of TABS) {
      const where = `${entry[1]} a ${width} px`;
      await visit(page, entry);
      expect(await sideways(page), where).toEqual([]);
      expect(await inside(page.locator('.editor-tab-active')), `aba ${where}`).toBe(true);
      expect(await smallTargets(page), `alvos em ${where}`).toEqual([]);
    }
  }
  await expect(page.getByText('Use + e − no teclado.')).toBeHidden();

  // As duas tabelas largas estavam mesmo na tela, e continuam sendo tabelas.
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, TABS[5]);
  await expect(page.getByRole('row', { name: /Lanceiro/ }).first()).toBeVisible();
  await visit(page, TABS[4]);
  await expect(page.getByRole('table', { name: 'Preços de hoje no Mercado' })).toBeVisible();
});

test('T-7: no toque o mapa enquadra o que se conhece, e o reino inteiro está a um botão', async ({
  context,
  world,
}) => {
  const page = await world.open(context);
  await found(page);
  await visit(page, TABS[6]);
  await expect(page.getByText('Toque em uma terra para ver a ficha.')).toBeVisible();
  const home = page.locator('[data-hex="0,0"] .hex-poly');
  const width = () => home.evaluate((element) => element.getBoundingClientRect().width);
  expect(await width()).toBeGreaterThanOrEqual(40);
  await page.getByRole('button', { name: 'Ver o reino inteiro' }).tap();
  await expect.poll(width).toBeLessThan(32);
});

test('o lembrete da conta ocupa lugar na aba, em pé e deitado, e não cobre botão nenhum', async ({
  context,
  world,
}) => {
  test.setTimeout(120_000);
  const page = await world.open(context);
  await found(page);
  const notice = page.getByRole('region', { name: 'Lembrete' });
  const due = () =>
    page.evaluate(() => {
      const key = Object.keys(localStorage).find((name) =>
        name.startsWith('lords.loginReminder:'),
      )!;
      localStorage.setItem(key, JSON.stringify({ since: 0, shown: false }));
    });

  for (const theme of THEMES) {
    for (const [name, width, height] of [
      ['em-pe', 390, 844],
      ['deitado', 844, 390],
      ['mesa', 1280, 900],
    ] as const) {
      const where = `${theme}, ${name}`;
      await page.setViewportSize({ width, height });
      await page.goto('/#/feudo');
      await due();
      await applyTheme(page, theme);
      if (name === 'mesa') {
        // Na janela grande nada muda: continua no canto.
        await expect(toasts(page).getByText('Proteja seu reino'), where).toBeVisible();
        await expect(notice, where).toHaveCount(0);
        await shot(page, `lembrete-${theme}-1280`);
        continue;
      }
      await expect(notice, where).toContainText('Proteja seu reino');
      await expect(toasts(page).locator('.toast'), where).toHaveCount(0);
      await shot(page, `lembrete-${theme}-${width}`);
      expect(await sideways(page), where).toEqual([]);
      expect(await smallTargets(page), where).toEqual([]);
      expect(await lowContrast(page), where).toEqual([]);
      // Rola com a aba: o que vem depois dele começa abaixo, e no fim ele já saiu da frente.
      const gap = await notice.evaluate(
        (element) =>
          element.nextElementSibling!.getBoundingClientRect().top -
          element.getBoundingClientRect().bottom,
      );
      expect(gap, where).toBeGreaterThanOrEqual(0);
      await area(page).evaluate((element) => element.scrollTo(0, 2000));
      await expect(notice, where).not.toBeInViewport();
      await area(page).evaluate((element) => element.scrollTo(0, 0));
    }
  }

  // Pelo teclado: da aba ao recado, ao formulário e de volta à aba, sem perder o lugar.
  await page.setViewportSize({ width: 390, height: 844 });
  await due();
  await page.reload();
  const active = page.getByRole('tab', { name: 'Feudo' });
  // O caso de produção, sem o GitHub, e o do servidor de teste cabem os dois em até duas linhas.
  expect((await notice.boundingBox())!.height).toBeLessThanOrEqual(240);
  await active.focus();
  await page.keyboard.press('Tab');
  await expect(notice.getByRole('button').first()).toBeFocused();
  await notice.getByRole('button', { name: 'Guardar meu feudo' }).press('Enter');
  await expect(page.getByLabel('Nome de entrada')).toBeFocused();
  await expect(notice).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(active).toBeFocused();

  // Virar o aparelho não o traz de volta, e "Não lembrar mais" vale para sempre.
  await due();
  await page.reload();
  await notice.getByRole('button', { name: 'Não lembrar mais' }).tap();
  await expect(active).toBeFocused();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.reload();
  await expect(active).toBeVisible();
  await expect(notice).toHaveCount(0);
});
