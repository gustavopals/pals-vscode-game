import type { Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import {
  applyTheme,
  expect,
  HOUR,
  lowContrast,
  MINUTE,
  overflow,
  palette,
  playNow,
  serverView,
  test,
  THEMES,
  toasts,
} from './helpers';

// A primeira noite e os portões fechados (v0.8, Fase B; ADR 0031), contra a API real. As frases são as da
// visão: o cenário confere que chegaram à tela, e não as repete.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

const WIDTHS = [
  [1280, 900],
  [390, 844],
  [360, 640],
] as const;

const today = (page: Page) => page.getByRole('tabpanel', { name: 'Hoje' });
const night = (page: Page) => today(page).getByTestId('first-night');
const painting = (page: Page, name: string) => night(page).locator(`[data-scene="${name}"] svg`);

async function go(page: Page, hash = 'hoje', name = 'Hoje'): Promise<void> {
  await expect(async () => {
    await page.goto(`/#/${hash}`);
    await expect(page.getByRole('tabpanel', { name })).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

async function shot(page: Page, name: string, whole = false): Promise<void> {
  if (SHOTS === '') {
    return;
  }
  mkdirSync(SHOTS, { recursive: true });
  const size = page.viewportSize()!;
  if (whole) {
    const height = await page.evaluate(
      () => document.querySelector('.editor-content')?.scrollHeight ?? 900,
    );
    await page.setViewportSize({ width: size.width, height: Math.min(4_000, height + 200) });
  }
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
  await page.setViewportSize(size);
}

async function prefer(page: Page, change: object): Promise<void> {
  await page.evaluate((patch) => {
    const saved = JSON.parse(localStorage.getItem('lords.preferences') ?? '{}') as object;
    localStorage.setItem('lords.preferences', JSON.stringify({ ...saved, ...patch }));
  }, change);
}

/** Cada tema em cada largura: legível, sem rolagem lateral e com alvos de toque. */
async function everyLook(page: Page, name: string, ready: () => Promise<void>): Promise<void> {
  for (const [width, height] of WIDTHS) {
    await page.setViewportSize({ width, height });
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      await go(page);
      await ready();
      const where = `${name}-${theme}-${width}`;
      expect(await lowContrast(page), where).toEqual([]);
      expect(await overflow(page), where).toEqual({ content: 0, page: 0 });
      await shot(page, where, width < 720);
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
}

test('a primeira noite inteira, do poço à sopa, sem abrir janela nem tomar o foco', async ({
  context,
  request,
  world,
}) => {
  test.setTimeout(120_000);
  const page = await world.open(context);
  await playNow(page);
  await go(page);
  const scenes = async () => (await serverView(page, request)).firstNight!.scenes;

  const [stake] = await scenes();
  await expect(night(page)).toContainText(stake!.text);
  await expect(painting(page, 'night.stake')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await night(page).evaluate((box) => box.contains(document.activeElement))).toBe(false);
  await expect(today(page).getByRole('button', { name: 'Agora não' })).toHaveCount(1);
  await shot(page, 'cena-1-estaca-1280');

  // A resposta vale na hora: outra pintura e a frase da Crônica, sem aviso por cima.
  await night(page).getByRole('button', { name: stake!.options[0]!.label }).click();
  await expect(painting(page, 'night.stake.well')).toBeVisible();
  await expect(night(page).getByRole('status')).toBeFocused();
  await expect(toasts(page).locator('.toast')).toHaveCount(0);
  await shot(page, 'cena-1-respondida-1280');

  await world.passTime(8 * MINUTE, page);
  const visitor = (await scenes())[1]!;
  await expect(night(page)).toContainText(visitor.text);
  await expect(painting(page, 'night.line')).toBeVisible();
  await shot(page, 'cena-2-fila-1280');

  // "Agora não" reduz a uma linha, dispensa a apresentação junto e fica assim depois de recarregar.
  await night(page).getByRole('button', { name: 'Agora não' }).click();
  await expect(night(page)).toContainText(visitor.reducedText);
  await expect(page.getByTestId('founding')).toHaveCount(0);
  await expect(night(page).getByRole('button', { name: 'Ver a cena' })).toBeFocused();
  await page.reload();
  await expect(night(page)).toContainText(visitor.reducedText);
  await night(page).getByRole('button', { name: 'Ver a cena' }).click();
  await expect(night(page)).toContainText(visitor.text);

  // Pela paleta, o mesmo pedido.
  await palette(page, 'Responder à cena da primeira noite');
  await page.getByRole('option', { name: new RegExp(visitor.options[0]!.label) }).click();
  await expect(painting(page, 'night.line.bench')).toBeVisible();

  await world.passTime(10 * MINUTE, page);
  const light = (await scenes())[2]!;
  await expect(night(page)).toContainText(light.text);
  // A luz espera: é noite no panorama, e quem lê com a tela sabe da luz.
  await expect(today(page).locator('.panorama .pan')).toHaveClass(/pan-night/);
  for (const text of (await serverView(page, request)).firstNight!.panorama.texts) {
    await expect(page.getByTestId('panorama')).toContainText(text);
  }
  await shot(page, 'cena-3-luz-1280');

  // Reduzida, o panorama volta ao relógio de quem joga, em Hoje e no Feudo, e a luz fica no mato.
  const hour = await page.evaluate(() => new Date().getHours());
  await world.passTime(((12 - hour + 24) % 24) * HOUR, page);
  const pan = page.locator('.editor-content .panorama .pan');
  const everywhere = async (look: RegExp) => {
    for (const [hash, tab] of [
      ['feudo', 'Feudo'],
      ['hoje', 'Hoje'],
    ] as const) {
      await go(page, hash, tab);
      await expect(pan).toHaveClass(look);
      for (const text of (await serverView(page, request)).firstNight!.panorama.texts) {
        await expect(page.getByTestId('panorama')).toContainText(text);
      }
    }
  };
  await everywhere(/pan-night/);
  await night(page).getByRole('button', { name: 'Agora não' }).click();
  await expect(pan).toHaveClass(/pan-day/);
  await shot(page, 'cena-3-reduzida-1280');
  await everywhere(/pan-day/);
  await page.reload();
  await expect(pan).toHaveClass(/pan-day/);
  await night(page).getByRole('button', { name: 'Ver a cena' }).click();
  await expect(pan).toHaveClass(/pan-night/);
  await everywhere(/pan-night/);
  await night(page).getByRole('button', { name: light.options[1]!.label }).click();
  await expect(painting(page, 'night.light.kindle')).toBeVisible();
  const { waiting } = (await serverView(page, request)).firstNight!;
  await expect(night(page)).toContainText(waiting!);
  await page.reload();
  await expect(night(page)).toHaveText(waiting!);

  await world.passTime(2 * HOUR, page);
  const answer = (await scenes())[3]!;
  await expect(night(page)).toContainText(answer.text);
  await expect(painting(page, 'night.answer')).toBeVisible();
  await expect(night(page).locator('[data-face="brigida"] svg')).toBeVisible();
  await shot(page, 'cena-4-brigida-1280');
  await night(page).getByRole('button', { name: answer.options[1]!.label }).click();
  await expect(painting(page, 'night.answer.soup')).toBeVisible();
  await shot(page, 'cena-4-sopa-1280');
  await night(page).getByRole('button', { name: 'Fechar a cena' }).click();
  await expect(night(page)).toHaveCount(0);
  expect(world.problems).toEqual([]);
});

test('a resposta que se perdeu na rede é reenviada uma vez só', async ({
  context,
  request,
  world,
}) => {
  const page = await world.open(context);
  await playNow(page);
  await go(page);
  const [stake] = (await serverView(page, request)).firstNight!.scenes;
  const sent: string[] = [];
  let drop = true;
  await page.route('**/commands', async (route) => {
    const body = route.request().postDataJSON() as { type?: string; commandId: string };
    if (body.type !== 'answerFirstNight') {
      return route.continue();
    }
    sent.push(body.commandId);
    if (drop) {
      // O servidor recebeu a ordem; o recibo é que não chegou.
      await route.fetch();
      return route.abort();
    }
    return route.continue();
  });
  await night(page).getByRole('button', { name: stake!.options[1]!.label }).click();
  const again = toasts(page).getByRole('button', { name: 'Tentar de novo' });
  await expect(again).toBeVisible({ timeout: 20_000 });
  drop = false;
  await again.click();
  await expect(painting(page, 'night.stake.road')).toBeVisible();
  expect(new Set(sent).size).toBe(1);
  expect((await serverView(page, request)).firstNight!.scenes[0]!.chosen?.id).toBe('road');
});

test('em 360 px a cena é uma linha, e os objetivos não descem mais do que sem ela', async ({
  context,
  world,
}) => {
  const page = await world.open(context);
  await page.setViewportSize({ width: 360, height: 640 });
  await playNow(page);
  await go(page);
  await expect(page.getByTestId('founding')).toBeVisible();
  await expect(night(page).getByRole('button', { name: 'Ver a cena' })).toBeVisible();
  const top = (selector: string) =>
    page.locator(selector).evaluate((element) => element.getBoundingClientRect().top);
  // Com vinte minutos vividos, as duas medidas são do mesmo instante do feudo.
  await world.passTime(20 * MINUTE, page);
  await expect(night(page).locator('svg')).toBeVisible();
  const withScene = await top('#objectives-title');
  await shot(page, 'fundacao-360');
  // O primeiro botão da apresentação segue sendo o caminho.
  await expect(page.getByTestId('founding').getByRole('button').first()).toHaveText(
    /Ver por onde começar/,
  );

  await world.control('first-night', { scene: null });
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('lords.founding:')) localStorage.removeItem(key);
    }
  });
  await page.reload();
  await expect(page.getByTestId('founding')).toBeVisible();
  await expect(night(page)).toHaveCount(0);
  const without = await top('#objectives-title');
  console.log(`objetivos em 360 px: ${withScene} com a cena, ${without} sem ela`);
  expect(withScene).toBeLessThanOrEqual(without);
});

test('cada cena se lê em todos os temas e larguras, e em texto no modo discreto', async ({
  context,
  world,
}) => {
  test.setTimeout(300_000);
  const page = await world.open(context);
  await playNow(page);
  await world.passTime(3 * HOUR, page);
  for (const [scene, art, answers] of [
    ['stake', 'night.stake', {}],
    ['visitor', 'night.mule', { stake: 'road' }],
    ['light', 'night.light', { stake: 'road', visitor: 'pennant' }],
    ['answer', 'night.answer', { stake: 'well', visitor: 'queue' }],
  ] as const) {
    await world.control('first-night', { scene, answers });
    await page.evaluate(() => {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('lords.firstNight:')) localStorage.removeItem(key);
      }
    });
    await page.reload();
    await everyLook(page, `cena-${scene}`, async () => {
      const more = night(page).getByRole('button', { name: 'Ver a cena' });
      await expect(night(page)).toBeVisible();
      if (await more.isVisible()) {
        await more.click();
      }
      // No feudo que já viveu 3 h, a luz pode ter chegado junto: vale a primeira por responder.
      await expect(night(page).locator('.card-scene svg')).toBeVisible();
      await expect(night(page).locator(`[data-scene="${art}"]`)).toHaveCount(1);
    });
  }
  await prefer(page, { discreetMode: true });
  await page.reload();
  await go(page);
  await expect(night(page).locator('.night-title')).toBeVisible();
  await expect(night(page).locator('.art')).toHaveCount(0);
  await expect(page.getByTestId('panorama')).toHaveCount(0);
  expect(world.problems).toEqual([]);
});

test('os portões fechados: o aviso, a explicação, o Relatório e a primeira ordem', async ({
  context,
  request,
  world,
}) => {
  test.setTimeout(240_000);
  const page = await world.open(context);
  await playNow(page);
  await world.passTime(MINUTE, page);
  // Fora por mais de um dia, com a página fechada: quem fecha e abre os portões é o motor.
  await page.goto('about:blank');
  await world.jump(30 * HOUR);
  await page.close();
  await world.control('gates', { closed: true, hoursAgo: 6, turnedAway: 3, siege: true });
  const back = await world.open(context);
  await go(back);
  const banner = back.getByTestId('gates');
  await expect(banner).toBeVisible();
  const { gates } = await serverView(back, request);
  await expect(banner).toContainText(gates!.returnText!);
  await expect(banner).toContainText(gates!.explanation!);
  const report = back.locator('.report-gates');
  for (const line of gates!.report) {
    await expect(report).toContainText(line);
  }
  await expect(report.locator('li')).toHaveCount(gates!.report.length);
  await shot(back, 'portoes-relatorio-1280', true);
  await back.setViewportSize({ width: 390, height: 844 });
  expect(await lowContrast(back)).toEqual([]);
  expect(await overflow(back)).toEqual({ content: 0, page: 0 });
  await shot(back, 'portoes-relatorio-390', true);
  const look = async (name: string) => {
    for (const [width] of WIDTHS) {
      await back.setViewportSize({ width, height: 844 });
      for (const theme of THEMES) {
        await applyTheme(back, theme);
        await go(back);
        await expect(banner).toBeVisible();
        expect(await lowContrast(back), `${name} ${theme} ${width}`).toEqual([]);
        expect(await overflow(back), `${name} ${theme} ${width}`).toEqual({ content: 0, page: 0 });
        await shot(back, `${name}-${theme}-${width}`, true);
      }
    }
    await back.setViewportSize({ width: 1280, height: 900 });
  };
  await look('portoes');
  await go(back, 'feudo', 'Feudo');
  await expect(back.locator('.editor-content .panorama .pan')).toBeVisible();
  await expect(back.getByTestId('panorama')).toContainText(gates!.text!);
  await shot(back, 'portoes-panorama-1280');

  // A primeira noite não abre os portões; outra ordem abre.
  await go(back);
  const scene = (await serverView(back, request)).firstNight!.scenes[0]!;
  await night(back).getByRole('button', { name: scene.options[0]!.label }).click();
  await expect(painting(back, 'night.stake.well')).toBeVisible();
  // A luz já esperava: o desfecho tem a vez, e ela vem a seguir.
  await night(back).getByRole('button', { name: 'Ver a cena seguinte' }).click();
  await expect(painting(back, 'night.light')).toBeVisible();
  await expect(banner).toBeVisible();
  await world.stock('food', 300);
  await back.reload();
  await go(back, 'feudo', 'Feudo');
  await back
    .getByRole('button', { name: /^Recrutar/ })
    .first()
    .click();
  await expect
    .poll(async () => (await serverView(back, request)).gates?.closed ?? false)
    .toBe(false);
  await go(back);
  await expect(banner).toHaveCount(0);
  expect(world.problems).toEqual([]);
});

test('com o Cerco já marcado, o aviso diz o que a primeira ordem traz', async ({
  context,
  request,
  world,
}) => {
  test.setTimeout(180_000);
  const page = await world.open(context);
  await playNow(page);
  await world.passTime(12 * HOUR, page);
  await world.control('siege', { inMinutes: 300 });
  await world.control('gates', { closed: true, hoursAgo: 2 });
  await page.reload();
  await go(page);
  const { gates } = await serverView(page, request);
  expect(gates!.siegeWarning).not.toBeNull();
  const banner = page.getByTestId('gates');
  await expect(banner.locator('strong').first()).toHaveText(gates!.returnText!);
  await expect(banner.locator('.gates-siege')).toHaveText(gates!.siegeWarning!);
  await everyLook(page, 'portoes-cerco', () => expect(banner).toBeVisible());

  // No Feudo e no Exército, a mesma frase à vista antes de qualquer ordem, sem janela.
  for (const [width, height] of WIDTHS) {
    await page.setViewportSize({ width, height });
    for (const [hash, tab] of [
      ['feudo', 'Feudo'],
      ['exercito', 'Exército'],
    ] as const) {
      for (const theme of THEMES) {
        await applyTheme(page, theme);
        await go(page, hash, tab);
        const where = `portoes-${hash}-${theme}-${width}`;
        await expect(banner.locator('.gates-siege'), where).toHaveText(gates!.siegeWarning!);
        await expect(banner.locator('.gates-siege'), where).toBeInViewport({ ratio: 1 });
        await expect(banner).not.toContainText(gates!.explanation!);
        expect(await lowContrast(page), where).toEqual([]);
        expect(await overflow(page), where).toEqual({ content: 0, page: 0 });
        await shot(page, where);
      }
    }
  }
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(world.problems).toEqual([]);
});
