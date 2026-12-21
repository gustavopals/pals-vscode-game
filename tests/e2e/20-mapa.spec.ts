import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Page } from '@playwright/test';

import {
  applyTheme,
  expect,
  lowContrast,
  MINUTE,
  overflow,
  playNow,
  serverView,
  test,
  THEMES,
  tree,
} from './helpers';

// Capturas para revisão visual: LOTG_CAPTURE_DIR=<pasta> pnpm test:e2e 20-mapa
const CAPTURE_DIR = process.env.LOTG_CAPTURE_DIR;

// Capturas da carta ilustrada, para quem revisa a tela: LOTG_ART_CAPTURE_DIR=<pasta>
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

const chart = (page: Page) => page.locator('.hex-map-svg .map-art');

/** Abre uma aba pelo endereço, tentando de novo enquanto o app ainda corrige o endereço. */
async function go(page: Page, hash: string, tab: string): Promise<void> {
  await expect(async () => {
    await page.goto(`/#/${hash}`);
    await expect(page.getByRole('tabpanel', { name: tab })).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

/** Confere o Mapa em duas larguras e três temas; com `SHOTS`, guarda a aba inteira de cada uma. */
async function inspect(page: Page, name: string, hex: string): Promise<void> {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
    for (const theme of THEMES) {
      await applyTheme(page, theme);
      await go(page, 'mapa', 'Mapa');
      await expect(chart(page)).toBeVisible();
      await page.locator(`g[data-hex="${hex}"]`).click();
      const where = `${name}, ${theme}, ${width} px`;
      expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
      expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
      if (SHOTS !== '') {
        mkdirSync(SHOTS, { recursive: true });
        await page.setViewportSize({ width, height: width === 390 ? 1500 : 1150 });
        await page.locator('.editor-content').evaluate((el) => el.scrollTo(0, 0));
        await page.screenshot({ path: join(SHOTS, `${name}-${theme}-${width}.png`) });
        await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
      }
    }
  }
}

test.describe('20 · Aba Mapa (V5E-T3)', () => {
  test('abre pela árvore e por #/mapa, navega pelas setas, abre a ficha, envia expedição pelo mapa, passa contraste nos três temas e funciona no celular', async ({
    context,
    request,
    world,
  }) => {
    world.seed('mapa-v5e-t3');
    const page = await world.open(context);
    await playNow(page);

    // Prepara Guilda, herói e alguns hexágonos explorados para exercitar os três estados e uma ação real.
    await world.raise('guild', 1);
    await world.hero('Alda', { classId: 'warrior', level: 3 });
    await world.mapFog({
      '1,0': 'explored',
      '-1,-1': 'explored',
      '-2,1': 'explored',
    });
    await world.passTime(MINUTE, page);

    // Abre a aba Mapa pela entrada "Mapa" da árvore lateral.
    const mapTreeRow = tree(page).locator('[data-node="map"]');
    await expect(mapTreeRow).toContainText('Mapa');
    await mapTreeRow.click();

    await expect(page.getByRole('tab', { name: 'Mapa' })).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => new URL(page.url()).hash).toBe('#/mapa');

    const mapSvg = page.locator('svg.hex-map-svg');
    await expect(mapSvg).toBeVisible();
    await expect(page.locator('.map-known-lands')).toContainText('Terras conhecidas: 4 de 37');
    await expect(mapSvg.locator('g[data-hex]')).toHaveCount(91);
    // CSP: nenhum atributo style dentro do SVG.
    await expect(mapSvg.locator('[style]')).toHaveCount(0);
    // Roving tabindex: exatamente um hexágono entra na ordem do Tab.
    await expect(mapSvg.locator('g[data-hex][tabindex="0"]')).toHaveCount(1);

    const sheet = page.getByTestId('hex-sheet');
    const sheetTitle = sheet.locator('#hex-sheet-title');
    await expect(sheetTitle).toContainText('Pedra Alta');
    await expect(sheet).toContainText('Explorado');
    await expect(sheet.getByTestId('hex-coords')).toHaveText('(0, 0)');

    const view = await serverView(page, request);
    const sightedNorth = view.map.hexes.find((hex) => hex.q === 0 && hex.r === -1);
    expect(sightedNorth && 'terrainLabel' in sightedNorth).toBe(true);

    // Navegação por setas: (0,0) -> cima (0,-1, Avistado) -> 4× cima até a borda norte (Desconhecido) -> Home -> direita (1,0, Explorado com ação).
    await mapSvg.locator('g[data-hex="0,0"]').focus();
    await expect(mapSvg.locator('g[data-hex="0,0"]')).toBeFocused();

    await page.keyboard.press('ArrowUp');
    await expect(mapSvg.locator('g[data-hex="0,-1"]')).toBeFocused();
    await expect(mapSvg.locator('g[data-hex][tabindex="0"]')).toHaveCount(1);
    await expect(sheet).toContainText('Avistado');
    if (sightedNorth && 'terrainLabel' in sightedNorth) {
      await expect(sheetTitle).toContainText(sightedNorth.terrainLabel);
    }
    await expect(sheet.locator('[data-map-action]')).toHaveCount(0);

    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press('ArrowUp');
    }
    await expect(mapSvg.locator('g[data-hex="2,-5"]')).toBeFocused();
    await expect(mapSvg.locator('g[data-hex="2,-5"]')).toHaveAttribute('data-fog', 'unknown');
    // Desconhecido: só a casa vazia, sem ícone no hexágono nem terreno na ficha.
    await expect(mapSvg.locator('g[data-hex="2,-5"] .hex-icon-box')).toHaveCount(0);
    await expect(sheetTitle).toContainText('Território desconhecido');
    await expect(sheet).toContainText('Desconhecido');
    await expect(sheet).not.toContainText('Terreno:');

    // Home volta para (0,0); ArrowRight vai para (1,0), onde Patrulha está explorada e com ação.
    await page.keyboard.press('Home');
    await expect(mapSvg.locator('g[data-hex="0,0"]')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(mapSvg.locator('g[data-hex="1,0"]')).toBeFocused();
    await expect(sheetTitle).toContainText('Patrulha dos Arredores');
    await expect(sheet).toContainText('Explorado');
    await expect(sheet.getByTestId('hex-coords')).toHaveText('(1, 0)');

    // Enter abre/leva o foco diretamente à ficha do hexágono.
    await page.keyboard.press('Enter');
    await expect(sheetTitle).toBeFocused();

    // Contraste nos três temas e capturas opcionais (LOTG_CAPTURE_DIR).
    if (CAPTURE_DIR !== undefined) {
      mkdirSync(CAPTURE_DIR, { recursive: true });
      await page.locator('.editor-content').evaluate((el) => el.scrollTo(0, 0));
    }
    for (const theme of THEMES) {
      await page.evaluate((chosen) => {
        document.documentElement.setAttribute('data-theme', chosen);
      }, theme);
      expect(await lowContrast(page), `contraste no Mapa (${theme})`).toEqual([]);
      expect(await overflow(page), `transbordo no Mapa (${theme})`).toEqual({
        page: 0,
        content: 0,
      });
      if (CAPTURE_DIR !== undefined) {
        await page.screenshot({
          path: `${CAPTURE_DIR}/mapa-${theme}.png`,
          caret: 'hide',
          animations: 'disabled',
        });
      }
    }
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });

    // Largura de celular: o mapa encolhe dentro da tela, sem rolagem horizontal, e a ficha vai para baixo.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('#sidebar')).toBeHidden();
    // A bancada remonta ao cruzar 720 px: seleciona (1,0) no celular para mostrar a ficha com ação abaixo do mapa.
    await mapSvg.locator('g[data-hex="1,0"]').click();
    await expect(sheetTitle).toContainText('Patrulha dos Arredores');
    await expect(async () => {
      const mapBox = await mapSvg.boundingBox();
      const sheetBox = await sheet.boundingBox();
      expect(mapBox).not.toBeNull();
      expect(sheetBox).not.toBeNull();
      expect(mapBox!.width).toBeLessThanOrEqual(390);
      expect(mapBox!.x + mapBox!.width).toBeLessThanOrEqual(390);
      expect(sheetBox!.y).toBeGreaterThanOrEqual(mapBox!.y + mapBox!.height - 1);
      expect(await overflow(page)).toEqual({ page: 0, content: 0 });
    }).toPass({ timeout: 3_000 });
    expect(await lowContrast(page), 'contraste no Mapa (celular)').toEqual([]);
    if (CAPTURE_DIR !== undefined) {
      await page.screenshot({
        path: `${CAPTURE_DIR}/mapa-celular.png`,
        caret: 'hide',
        animations: 'disabled',
        fullPage: false,
      });
    }

    // Volta à largura de mesa, navega até (1,0) e executa uma ação real pelo mapa (enviar expedição).
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('#sidebar')).toBeVisible();
    await mapSvg.locator('g[data-hex="0,0"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(sheetTitle).toContainText('Patrulha dos Arredores');
    const sendButton = sheet.locator('[data-map-action="sendExpedition:patrol"]');
    await expect(sendButton).toBeVisible();
    await expect(sendButton).toBeEnabled();
    await sendButton.click();

    // O comando lords.sendExpedition pergunta a equipe e a Postura com padrões prontos.
    const teamDialog = page.getByRole('dialog');
    await expect(teamDialog).toContainText('Alda');
    await page.keyboard.press('Enter');
    const postureDialog = page.getByRole('dialog');
    await expect(postureDialog).toContainText('Equilibrada');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // A expedição partiu de verdade no servidor e o botão de envio saiu da ficha.
    await expect
      .poll(async () => (await serverView(page, request)).guild.expeditions.length)
      .toBe(1);
    const afterView = await serverView(page, request);
    expect(afterView.guild.expeditions[0]?.label).toBe('Patrulha dos Arredores');
    await expect(sendButton).toHaveCount(0);
    expect(world.problems).toEqual([]);
  });

  test('a carta ilustrada pinta o explorado, não é refeita com o relógio e some no modo discreto', async ({
    context,
    world,
  }) => {
    test.setTimeout(180_000);
    world.seed('mapa-v6b-t3');
    const page = await world.open(context);
    const asked: string[] = [];
    page.on('request', (request) => {
      if (/\/assets\/MapArt-/.test(request.url())) {
        asked.push(request.url());
      }
    });
    await playNow(page);
    // Só quem abre o Mapa baixa a carta.
    await go(page, 'feudo', 'Feudo');
    expect(asked).toEqual([]);
    await go(page, 'mapa', 'Mapa');
    await expect(chart(page)).toHaveAttribute('aria-hidden', 'true');
    expect(asked.length).toBeGreaterThan(0);
    const cells = page.locator('g[data-hex]');
    await expect(cells).toHaveCount(91);
    await expect(page.locator('.hex-icon-box, .hex-action-dot')).toHaveCount(0);
    await inspect(page, 'novo', '0,0');
    await page.setViewportSize({ width: 1280, height: 800 });
    await applyTheme(page, 'dark');

    // O relógio anda no cabeçalho, e nenhuma peça da carta é tocada, nem ao mudar a seleção.
    await go(page, 'mapa', 'Mapa');
    await expect(chart(page)).toBeVisible();
    const countdown = page.locator('.header .subtitle .muted');
    const before = await countdown.textContent();
    await chart(page).evaluate((root) => {
      const touched = window as unknown as { touched: number };
      touched.touched = 0;
      new MutationObserver((changes) => {
        touched.touched += changes.length;
      }).observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    await page.locator('g[data-hex="0,0"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('g[data-hex="1,0"]')).toBeFocused();
    await expect(countdown).not.toHaveText(before ?? '');
    await page.waitForTimeout(2_500);
    expect(await page.evaluate(() => (window as unknown as { touched: number }).touched)).toBe(0);

    // Modo discreto: a grade de sempre, com ícones, e a carta nem é baixada.
    await go(page, 'preferencias', 'Preferências');
    await page.getByLabel(/sem desenhos\s+nas abas/).check();
    asked.length = 0;
    await page.reload();
    await go(page, 'mapa', 'Mapa');
    await expect(page.locator('g[data-hex="0,0"] .codicon-home')).toHaveCount(1);
    await expect(page.locator('.editor-content .art')).toHaveCount(0);
    expect(asked).toEqual([]);
    if (SHOTS !== '') {
      await page.screenshot({ path: join(SHOTS, 'discreto-dark-1280.png') });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: join(SHOTS, 'discreto-dark-390.png') });
    }
  });

  test('a carta mostra postos de pé, em obra e danificado, e a equipe na estrada, nos três temas e no celular', async ({
    context,
    request,
    world,
  }) => {
    test.setTimeout(240_000);
    world.seed('mapa-postos-v6b-t3');
    const page = await world.open(context);
    await playNow(page);
    for (const [building, level] of [
      ['townHall', 5],
      ['warehouse', 3],
      ['watchtower', 2],
      ['barracks', 1],
      ['guild', 2],
    ] as const) {
      await world.control('raise', { building, level });
    }
    await world.hero('Alda', { classId: 'warrior', level: 3 });
    const refill = async () => {
      await world.stock('wood', 900);
      await world.stock('stone', 900);
      await world.stock('gold', 900);
      await world.stock('food', 900);
    };
    await refill();
    await world.mapFog({
      ...Object.fromEntries(
        ['0,-1', '1,-1', '-1,0', '-1,1', '0,1', '-1,-1', '1,1'].map((key) => [key, 'explored']),
      ),
      '1,0': 'explored',
      '-2,1': 'explored',
      '-3,0': 'explored',
    });
    await world.reveal('abandonedMine');
    await world.passTime(MINUTE, page);
    await go(page, 'mapa', 'Mapa');
    const sheet = page.getByTestId('hex-sheet');
    const cell = (hex: string) => page.locator(`g[data-hex="${hex}"]`);
    const claim = async (hex: string) => {
      await cell(hex).click();
      await sheet.locator('[data-map-action="claimOutpost"]').click();
      await expect(cell(hex)).toHaveAttribute('data-outpost', 'building');
    };
    await claim('-3,0');
    await cell('1,0').click();
    await sheet.locator('[data-map-action="sendExpedition:patrol"]').click();
    await expect(page.getByRole('dialog')).toContainText('Alda');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toContainText('Equilibrada');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('map-journeys')).toContainText('Patrulha dos Arredores');
    await expect(chart(page).locator('.m-road').first()).toBeAttached();
    await inspect(page, 'meio', '-1,0');

    await page.setViewportSize({ width: 1280, height: 800 });
    await world.passTime(45 * MINUTE, page);
    await expect(cell('-3,0')).toHaveAttribute('data-outpost', 'active');
    // Uma incursão rompe a defesa e quebra o posto mais distante.
    await world.control('raid-in', { inSeconds: 60 });
    await world.passTime(2 * MINUTE, page);
    await expect(cell('-3,0')).toHaveAttribute('data-outpost', 'damaged');
    await refill();
    await world.passTime(MINUTE, page);
    const { hexes } = (await serverView(page, request)).map;
    const within = (q: number, r: number, reach: number) =>
      Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) <= reach;
    await world.mapFog({
      ...Object.fromEntries(
        hexes.flatMap(({ q, r }) =>
          within(q, r, 5) && !(q === -3 && r === 0)
            ? [[`${q},${r}`, within(q, r, 3) || r < -3 ? 'explored' : 'sighted']]
            : [],
        ),
      ),
      '0,4': 'explored',
      '5,0': 'unknown',
      '5,-1': 'unknown',
      '-5,0': 'unknown',
      '-5,1': 'unknown',
    });
    await world.passTime(MINUTE, page);
    await claim('0,-1');
    await world.passTime(45 * MINUTE, page);
    await expect(cell('0,-1')).toHaveAttribute('data-outpost', 'active');
    await refill();
    await world.passTime(MINUTE, page);
    await claim('1,1');
    await inspect(page, 'explorado', '-3,0');
    await expect(cell('-3,0')).toHaveAccessibleName(/Posto avançado \(danificado\)/);
  });
});
