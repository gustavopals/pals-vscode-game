import type { APIRequestContext, Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import {
  applyTheme,
  expect,
  HOUR,
  lowContrast,
  MINUTE,
  playNow,
  serverView,
  test,
  THEMES,
  type World,
} from './helpers';

// v0.7, D2 a D4: a cena do Cerco na aba Exército, contra a API real.
const panel = (page: Page) => page.getByTestId('siege-panel');
const scene = (page: Page) => page.locator('.siege-art');

const openArmy = (page: Page) => page.getByRole('tab', { name: 'Exército' }).click();

/** Leva o relógio de quem joga até esta hora cheia: a luz da cena é a dele. */
async function untilHour(world: World, page: Page, wanted: number) {
  const now = await page.evaluate(() => new Date().getHours() * 60 + new Date().getMinutes());
  await world.passTime(((wanted * 60 - now + 1440) % 1440) * MINUTE, page);
}

/** O que passa da borda do painel do Cerco; o que está dentro de um desenho não conta. */
const cut = (page: Page) =>
  panel(page).evaluate((root) => {
    const limit = document.documentElement.clientWidth + 1;
    return [...root.querySelectorAll('*')]
      .filter((node) => node.closest('svg') === null && node.getBoundingClientRect().right > limit)
      .map((node) => `${node.tagName}.${node.className}`);
  });

/** Confere os três temas nas duas larguras e, com `CAPTURE_DIR`, guarda as imagens. */
async function inspect(page: Page, subject: string) {
  const directory = process.env.CAPTURE_DIR;
  const original = page.viewportSize()!;
  for (const theme of THEMES) {
    await applyTheme(page, theme);
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      // Entre uma largura e outra a bancada é remontada: espera a cena nova.
      await expect(async () => {
        await expect(page.locator('.siege-frame')).toHaveClass(
          width === 390 ? /siege-frame-tall/ : /siege-frame-wide/,
        );
        await panel(page).scrollIntoViewIfNeeded({ timeout: 1000 });
      }).toPass();
      await expect(scene(page)).toBeVisible();
      // Só o Cerco: a tabela das unidades, mais abaixo, ainda passa de 390 px.
      await expect.poll(() => cut(page)).toEqual([]);
      expect(await lowContrast(page)).toEqual([]);
      if (directory) {
        await mkdir(directory, { recursive: true });
        const box = (await panel(page).boundingBox())!;
        await page.setViewportSize({ width, height: Math.ceil(box.height) + 330 });
        await page.waitForTimeout(300);
        await page.screenshot({ path: join(directory, `cerco-${subject}-${width}-${theme}.png`) });
      }
    }
  }
  await page.setViewportSize(original);
  await applyTheme(page, 'dark');
}

/** Um feudo crescido, com despensa cheia, levado pelo relógio até o inverno. */
async function winterFief(world: World, page: Page, request: APIRequestContext) {
  await playNow(page);
  await world.raise('townHall', 6);
  const fill = async () => {
    for (const resource of ['food', 'gold', 'stone', 'wood'] as const) {
      await world.stock(resource, 10_000);
    }
  };
  await fill();
  // Do lado de cá do ano, com folga para `untilHour` e para as três ondas.
  for (let i = 0; i < 40; i++) {
    if ((await serverView(page, request)).calendar.season === 'winter') {
      break;
    }
    await world.passTime(6 * HOUR, page);
  }
  // O Cerco do calendário pode já ter passado e derrubado o Salão.
  await world.raise('townHall', 6);
  await fill();
}

test.describe('a cena do Cerco (v0.7)', () => {
  test('conta o Cerco do campo vazio à vitória, com a muralha ferida', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(300_000);
    const page = await world.open(context);
    await winterFief(world, page, request);
    await untilHour(world, page, 15);
    await world.control('siege', { inMinutes: 180 });
    await world.control('wall', { percent: 100 });
    await world.passTime(MINUTE, page);
    await openArmy(page);
    await expect(scene(page)).toHaveAttribute('data-moment', 'before');
    await expect(scene(page)).toHaveClass(/pan-winter/);
    await inspect(page, 'antes');

    await world.control('wall', { wings: { left: 64, center: 100, right: 100 } });
    await world.passTime(140 * MINUTE, page);
    await expect(scene(page)).toHaveAttribute('data-moment', 'sighted');
    await expect(page.locator('.siege-wing[data-wing=left]')).toContainText('Rachada');
    await inspect(page, 'onda1');

    await world.passTime(40 * MINUTE, page);
    await world.control('wall', { wings: { left: 30, center: 80, right: 0 } });
    await world.passTime(MINUTE, page);
    await expect(scene(page)).toHaveAttribute('data-moment', 'beasts');
    await expect(page.locator('.siege-wing[data-wing=right]')).toContainText('Brecha');
    await expect(page.getByTestId('siege-scene')).toContainText('Há uma brecha na ala direita.');
    await inspect(page, 'onda2');

    // O relato inteiro abre o relatório desta onda.
    await page.getByRole('button', { name: 'Ler o relato inteiro' }).click();
    await expect(page.getByRole('heading', { name: /onda 1|Primeira onda|Cerco/ }).first()).toBeVisible(); // prettier-ignore
    await openArmy(page);

    await world.passTime(HOUR, page);
    await expect(scene(page)).toHaveAttribute('data-moment', 'longNight');
    await inspect(page, 'onda3');

    await world.passTime(HOUR, page);
    await expect(scene(page)).toHaveAttribute('data-moment', /victory|slain/);
    await inspect(page, 'vitoria');
  });

  test('conta a Queda', async ({ context, world, request }) => {
    test.setTimeout(180_000);
    const page = await world.open(context);
    await winterFief(world, page, request);
    await world.control('siege', { inMinutes: 2, opposition: 'overwhelming' });
    await world.passTime(4 * HOUR, page);
    await openArmy(page);
    await expect(scene(page)).toHaveAttribute('data-moment', 'fall');
    await expect(scene(page)).toHaveClass(/pan-winter/);
    await inspect(page, 'queda');
  });

  test('o relógio não refaz a cena; o movimento se desliga; o discreto não a baixa', async ({
    context,
    world,
  }) => {
    const page = await world.open(context);
    await playNow(page);
    await world.control('siege', { inMinutes: 30 });
    await world.passTime(MINUTE, page);
    await openArmy(page);
    await expect(scene(page)).toBeVisible();

    await scene(page).evaluate((root) => {
      const seen = window as unknown as { touched: number };
      seen.touched = 0;
      new MutationObserver((changes) => {
        seen.touched += changes.length;
      }).observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    const clock = page.locator('.siege-clock strong');
    const before = await clock.textContent();
    await expect(clock).not.toHaveText(before ?? '');
    expect(await page.evaluate(() => (window as unknown as { touched: number }).touched)).toBe(0);

    const moving = () =>
      scene(page).evaluate(
        (root) =>
          root
            .getAnimations({ subtree: true })
            .filter((animation) => animation.playState === 'running').length,
      );
    expect(await moving()).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await moving()).toBe(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    const preferences = async () => {
      await page.evaluate(() => (window.location.hash = '#/preferencias'));
      await expect(page.getByRole('tabpanel', { name: 'Preferências' })).toBeVisible();
    };
    await preferences();
    await page.getByLabel(/Movimento leve/).uncheck();
    await openArmy(page);
    await expect(scene(page)).toBeVisible();
    expect(await moving()).toBe(0);

    await preferences();
    await page.getByLabel(/sem desenhos\s+nas abas/).check();
    const asked: string[] = [];
    page.on('request', (request) => {
      if (/SiegeArt/.test(request.url())) {
        asked.push(request.url());
      }
    });
    await page.reload();
    await openArmy(page);
    await expect(panel(page)).toContainText('Primeira onda em');
    await expect(panel(page).getByRole('button', { name: 'Salvar onda 2' })).toBeVisible();
    await expect(page.locator('.editor-content .art')).toHaveCount(0);
    expect(asked).toEqual([]);
  });
});
