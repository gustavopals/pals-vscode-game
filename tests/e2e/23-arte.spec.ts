import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Page } from '@playwright/test';

import {
  applyTheme,
  expect,
  fief,
  HOUR,
  lowContrast,
  MINUTE,
  overflow,
  palette,
  playNow,
  serverView,
  test,
  THEMES,
} from './helpers';

// A arte das abas (V6A-T6): o brasão do feudo, os selos dos Feitos e o modo discreto sem desenho.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

async function shot(page: Page, name: string): Promise<void> {
  if (SHOTS === '') {
    return;
  }
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

/** Liga ou desliga o modo discreto na preferência guardada; vale na próxima carga da página. */
async function setDiscreet(page: Page, discreetMode: boolean): Promise<void> {
  await page.evaluate((on) => {
    const saved = JSON.parse(localStorage.getItem('lords.preferences') ?? '{}') as object;
    localStorage.setItem('lords.preferences', JSON.stringify({ ...saved, discreetMode: on }));
  }, discreetMode);
}

/**
 * Abre uma aba pelo endereço. Logo depois de uma recarga o app ainda corrige o endereço para a aba
 * em que abriu; por isso a ida é tentada de novo até a aba pedida ficar à vista.
 */
async function go(page: Page, hash: string, tab: string): Promise<void> {
  await expect(async () => {
    await page.goto(`/#/${hash}`);
    await expect(page.getByRole('tabpanel', { name: tab })).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

const crestShape = (page: Page) =>
  fief(page)
    .locator('.header .crest')
    .evaluate((svg) => svg.innerHTML);

test.describe('Arte das abas', () => {
  test('dois feudos têm brasões diferentes, e renomear não troca o brasão', async ({
    browser,
    context,
    world,
    request,
  }) => {
    world.seed('brasao-um');
    const first = await world.open(context);
    await playNow(first, 'Gustavo', 'Pedra Alta');
    await first.getByRole('tab', { name: 'Feudo' }).click();
    const crest = (await serverView(first, request)).settlement.crest;
    const drawn = await crestShape(first);
    // Enquanto a cena da fundação está à vista, o brasão pende nela, e não no cabeçalho.
    await first.keyboard.press('Escape');

    // Onde o cabeçalho preso é justo, o brasão fica do tamanho do nome; com espaço, grande.
    for (const { width, small } of [
      { width: 1000, small: true },
      { width: 1280, small: false },
    ]) {
      await first.setViewportSize({ width, height: 720 });
      const box = await fief(first).locator('.header .crest').boundingBox();
      expect((box?.height ?? 0) < 40, `${width} px`).toBe(small);
      await shot(first, `brasao-cabecalho-${width}`);
    }

    await palette(first, 'Renomear');
    const dialog = first.getByRole('dialog');
    await dialog.getByRole('textbox').fill('Vale Fundo');
    await first.keyboard.press('Enter');
    await expect(first.getByRole('heading', { name: 'Vale Fundo', level: 1 })).toBeVisible();
    expect((await serverView(first, request)).settlement.crest).toEqual(crest);
    expect(await crestShape(first)).toBe(drawn);

    world.seed('brasao-dois');
    const other = await browser.newContext();
    const second = await world.open(other);
    await playNow(second, 'Vizinha', 'Pedra Alta');
    await second.getByRole('tab', { name: 'Feudo' }).click();
    expect((await serverView(second, request)).settlement.crest).not.toEqual(crest);
    expect(await crestShape(second)).not.toBe(drawn);
    await other.close();
  });

  test('brasão e selos aparecem no Feudo, no Reino e na Crônica do Ano; o modo discreto tira todo desenho e diz o mesmo em texto', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(120_000);
    world.seed('brasao-e2e');
    let page = await world.open(context);
    await playNow(page);
    for (const resource of ['food', 'wood'] as const) {
      await world.stock(resource, 50_000);
    }
    await world.control('siege', { inMinutes: 2, opposition: 'small' });
    await page.close();
    await world.passTime(5 * HOUR);
    page = await world.open(context);
    // A página renova a sessão ao abrir; só depois as credenciais guardadas valem de novo.
    await expect(page.getByRole('button', { name: 'Escolher Votos' })).toBeVisible();
    let view = await serverView(page, request);
    while (view.calendar.year === 1) {
      await world.passTime(view.calendar.secondsToNextSeason * 1000 + MINUTE, page);
      view = await serverView(page, request);
    }
    await palette(page, 'Silenciar notificações');
    const description = view.settlement.crest!.description;
    const scoring = view.feats!.catalog.filter((feat) => feat.scoring);
    const total = scoring.length;

    for (const discreet of [false, true]) {
      await setDiscreet(page, discreet);
      const mode = discreet ? 'discreto' : 'normal';
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        for (const theme of THEMES) {
          await applyTheme(page, theme);
          const where = `${theme}, ${width} px, ${mode}`;
          const check = async (screen: string) => {
            // Nenhum desenho no modo discreto: nem escondido, ele não entra na página.
            const drawings = page.locator('.editor-content .art');
            await (discreet
              ? expect(drawings).toHaveCount(0)
              : expect(drawings.filter({ visible: true }).first()).toBeVisible());
            expect(await lowContrast(page), `contraste: ${screen}, ${where}`).toEqual([]);
            expect(await overflow(page), `transbordo: ${screen}, ${where}`).toEqual({
              page: 0,
              content: 0,
            });
            await shot(page, `${screen}-${theme}-${width}-${mode}`);
          };

          await go(page, 'feudo', 'Feudo');
          const header = fief(page).locator('.header');
          await expect(header).toContainText(`Brasão: ${description}`);
          await expect(header.locator('.crest')).toHaveCount(discreet ? 0 : 1);
          await check('feudo');

          await go(page, 'reino', 'Reino');
          const mine = page.getByTestId('kingdom-crest');
          await expect(mine).toContainText(description);
          await expect(mine.locator('.crest-niche')).toHaveCount(discreet ? 0 : 1);
          await mine.scrollIntoViewIfNeeded();
          await check('reino');
          const panel = page.locator('.feats-panel');
          if (!(await panel.evaluate((box) => (box as HTMLDetailsElement).open))) {
            await panel.locator('summary').click();
          }
          await expect(
            panel.getByTestId('kingdom-highlights').getByRole('listitem'),
          ).not.toHaveCount(0);
          await panel.evaluate((box) => box.scrollIntoView());
          await check('reino-feitos');

          await go(page, 'cronica', 'Crônica');
          const feats = page.getByTestId('year-feats');
          await expect(feats.getByRole('listitem')).toHaveCount(total);
          await expect(feats.locator('[data-feat="firstWinter"]')).toContainText('Conquistado');
          await expect(feats.locator('[data-feat="rescue"]')).toContainText('Por conquistar');
          for (const feat of scoring) {
            await expect(feats).toContainText(feat.label);
            await expect(feats).toContainText(feat.description);
          }
          await expect(feats.locator('.seal')).toHaveCount(discreet ? 0 : total);
          await page.locator('.year-chronicle').evaluate((box) => box.scrollIntoView());
          await check('cronica');
          await feats.evaluate((box) => box.scrollIntoView());
          await shot(page, `feitos-${theme}-${width}-${mode}`);
        }
      }
    }
    expect(world.problems).toEqual([]);
  });
});
