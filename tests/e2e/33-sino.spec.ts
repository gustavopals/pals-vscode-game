import type { APIRequestContext, BrowserContext, Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import {
  applyTheme,
  expect,
  lowContrast,
  MINUTE,
  palette,
  playNow,
  serverView,
  test,
  THEMES,
  toasts,
  type World,
} from './helpers';

// O Sino Submerso (v0.7, Fase A): o caderno no Reino, a linha em Hoje, a ordem e os sinais do lago,
// contra a API real.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

const tab = (page: Page, name: string) => page.getByRole('tabpanel', { name });
const bell = (page: Page) => page.getByTestId('bell');
const TRUTHS = ['works', 'promise', 'theft'] as const;

/** Logo depois de uma recarga o app ainda corrige o endereço: a ida é tentada de novo. */
async function go(page: Page, path: string, name: string): Promise<void> {
  await expect(async () => {
    await page.goto(`/#/${path}`);
    await expect(tab(page, name)).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

async function prefer(page: Page, change: object): Promise<void> {
  await page.evaluate((patch) => {
    const saved = JSON.parse(localStorage.getItem('lords.preferences') ?? '{}') as object;
    localStorage.setItem('lords.preferences', JSON.stringify({ ...saved, ...patch }));
  }, change);
}

async function found(world: World, context: BrowserContext): Promise<Page> {
  const page = await world.open(context);
  await playNow(page);
  return page;
}

/** Põe o caderno em um ponto da história e espera a página saber dele. */
async function write(world: World, page: Page, state: object): Promise<void> {
  await world.control('bell', state);
  await world.passTime(MINUTE, page);
}

const bellNow = async (page: Page, request: APIRequestContext) =>
  (await serverView(page, request)).bell;

test.describe('O caderno do sino', () => {
  test('não existe antes da primeira folha, nem na paleta', async ({ context, world }) => {
    const page = await found(world, context);
    await go(page, 'reino', 'Reino');
    await expect(bell(page)).toHaveCount(0);
    await page.keyboard.press('F1');
    const search = page.getByRole('dialog').getByRole('combobox');
    await search.fill('Ver o Mapa');
    await search.fill('sino');
    await expect(page.getByRole('option', { name: /sino/i })).toHaveCount(0);
  });

  test('a folha chega por uma linha em Hoje e se anota pelo teclado', async ({
    context,
    world,
    request,
  }) => {
    const page = await found(world, context);
    await write(world, page, { sheets: 1, open: true });
    await expect(toasts(page)).not.toContainText(/sino|folha/i);

    await go(page, 'hoje', 'Hoje');
    const line = page.getByTestId('bell-line');
    await expect(line).toContainText('O caderno do sino tem uma folha nova.');
    await line.getByRole('button', { name: 'Abrir o caderno' }).focus();
    await page.keyboard.press('Enter');
    const title = bell(page).getByRole('heading', { level: 2, name: 'O caderno do sino' });
    await expect(title).toBeFocused();
    await expect(page.getByTestId('bell-page')).toContainText('O vento parou ao anoitecer');
    await expect(page.locator('.bell-lake')).toHaveAttribute('aria-hidden', 'true');

    const note = bell(page).getByRole('button', { name: 'Dizer que foi um sapo' });
    await note.focus();
    await page.keyboard.press('Enter');
    await expect(bell(page)).toContainText('Sapo grande.');
    await expect(note).toHaveCount(0);
    // O botão que tinha o foco saiu com a resposta: quem usa o teclado continua no caderno.
    await expect(title).toBeFocused();
    expect((await bellNow(page, request))?.sheets[0]?.margin).toBe('Sapo grande.');
    await go(page, 'hoje', 'Hoje');
    await expect(line).toHaveCount(0);
  });

  test('o índice folheia o livro, e a paleta anota a folha aberta', async ({ context, world }) => {
    const page = await found(world, context);
    await write(world, page, { sheets: 3, open: true });
    await go(page, 'reino', 'Reino');
    const leaf = page.getByTestId('bell-page');
    await expect(leaf.getByRole('heading', { name: 'Três opiniões e uma sopa' })).toBeVisible();

    const index = page.getByRole('navigation', { name: 'As folhas do caderno' });
    await index.getByRole('button', { name: /A conta do vigia/ }).focus();
    await page.keyboard.press('Enter');
    await expect(leaf.getByRole('heading', { name: 'A conta do vigia' })).toBeFocused();
    await expect(index.locator('[aria-current="page"]')).toContainText('A conta do vigia');

    await palette(page, 'Anotar no caderno do sino');
    await expect(page.getByRole('dialog')).toContainText('No Salão já não se discute colheita');
    await page.getByRole('option', { name: 'Dar razão à cozinheira' }).click();
    await index.getByRole('button', { name: /Três opiniões/ }).click();
    await expect(leaf.locator('.bell-guess')).toContainText('A cozinheira');
    await expect(leaf.locator('.bell-guess')).toContainText('o palpite do senhor');
  });

  test('a ordem só vale depois de confirmada; esperar recolhe a decisão e cala Hoje', async ({
    context,
    world,
    request,
  }) => {
    const page = await found(world, context);
    await write(world, page, { sheets: 7 });
    await go(page, 'hoje', 'Hoje');
    await expect(page.getByTestId('bell-line')).toContainText('espera uma palavra sua');
    await go(page, 'reino', 'Reino');
    const decision = page.getByTestId('bell-decision');
    await decision.getByRole('button', { name: 'Esperar mais uma noite' }).click();
    await expect(decision).toHaveCount(0);
    await go(page, 'hoje', 'Hoje');
    await expect(page.getByTestId('bell-line')).toHaveCount(0);
    await page.reload();
    await go(page, 'reino', 'Reino');
    await expect(decision).toHaveCount(0);
    await bell(page).getByRole('button', { name: 'O que se faz com o sino' }).click();

    const order = decision.getByRole('button', { name: /ir buscá-lo com cordas/ });
    await order.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Há folhas em branco.');
    await expect(dialog).toContainText('não volta atrás');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    expect((await bellNow(page, request))?.order).toBeUndefined();

    await order.click();
    await dialog.getByRole('button', { name: 'Dar a ordem' }).click();
    await expect(page.getByTestId('bell-ordered')).toContainText('A ordem foi dada.');
    await expect(decision).toHaveCount(0);
    expect((await bellNow(page, request))?.order?.choice).toBe('promise');
    await expect(bell(page).locator('#bell-title')).toBeFocused();
  });

  test('a página é a mesma nas três verdades e nas duas leituras, até o final', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(180_000);
    const page = await found(world, context);
    /** O HTML das telas em que o sino aparece, sem o texto das folhas, que é da visão. */
    const texts = new Set<string>();
    const look = async () => {
      const sheets = (await bellNow(page, request))!.sheets.map((sheet) => sheet.text);
      texts.add(sheets.join());
      const pages: string[] = [];
      for (const [path, name, seen] of [
        ['reino', 'Reino', '[data-testid="bell"]'],
        ['feudo', 'Feudo', '.panorama'],
        ['mapa', 'Mapa', '.hex-map-stage'],
      ] as const) {
        await go(page, path, name);
        const target = tab(page, name).locator(seen).first();
        await expect(target.locator('svg path').first()).toBeAttached();
        await expect(target.locator('.bell-sketch, .pan, .map-art').first()).toBeAttached();
        if (path === 'reino') {
          // Os desenhos chegam juntos; a página de cada folha entra na conta.
          for (const leaf of await target.locator('.bell-index button').all()) {
            await leaf.click();
            pages.push(await target.evaluate((element) => element.outerHTML));
          }
        } else {
          pages.push(await target.evaluate((element) => element.outerHTML));
        }
      }
      return pages.map((html) =>
        sheets
          .reduce((rest, text) => rest.replaceAll(text, '…'), html)
          .replace(/:r\w+:|P\d+-\d+/g, ''),
      );
    };
    for (const order of [undefined, 'works'] as const) {
      const seen: string[][] = [];
      for (const truth of TRUTHS) {
        for (const reading of [0, 1]) {
          await write(world, page, { sheets: 7, truth, reading, order });
          seen.push(await look());
        }
      }
      for (const other of seen.slice(1)) {
        expect(other).toEqual(seen[0]);
      }
    }
    // As partidas eram mesmo diferentes: o que mudou foi só o texto.
    expect(texts.size).toBeGreaterThan(2);
  });

  test('o final dá nome ao lago no Reino, no panorama e no mapa, e o lago abre o caderno', async ({
    context,
    world,
  }) => {
    const page = await found(world, context);
    await write(world, page, { sheets: 7, truth: 'theft', order: 'works', ended: true, scenes: 3 });
    await go(page, 'feudo', 'Feudo');
    await expect(tab(page, 'Feudo').getByTestId('panorama')).toContainText('Sino do Meio');
    await page.getByRole('button', { name: 'O caderno do sino, no lago' }).click();
    const ending = page.getByTestId('bell-ending');
    await expect(ending.getByRole('heading', { name: 'O neto do ladrão' })).toBeVisible();
    await expect(ending).toContainText('Senhor da Vala');
    await expect(ending).toContainText('O outro sino');
    await expect(ending.locator('figcaption')).toContainText('Sino do Meio');
    await bell(page).getByText('Reler o caderno').click();
    await expect(page.getByTestId('bell-page')).toBeVisible();
    await go(page, 'mapa', 'Mapa');
    await expect(page.locator('.hex-place-name')).toContainText('Sino do Meio');
    await expect(page.getByTestId('hex-lake')).toContainText('No lago: Sino do Meio');
  });

  test('cabe em 1280 e 390 px, nos três temas, com arte e no modo discreto', async ({
    context,
    world,
  }) => {
    test.setTimeout(900_000);
    const page = await found(world, context);
    const looks: { name: string; state: object; views: ('reino' | 'hoje' | 'feudo' | 'mapa')[] }[] =
      [
        { name: 'folha-1', state: { sheets: 1, open: true }, views: ['reino', 'hoje', 'feudo'] },
        { name: 'folha-2', state: { sheets: 2, open: true }, views: ['reino'] },
        {
          name: 'folhas',
          state: { sheets: 6, open: true },
          views: ['reino', 'hoje', 'feudo', 'mapa'],
        },
        { name: 'decisao', state: { sheets: 7 }, views: ['reino'] },
        { name: 'ordem', state: { sheets: 10, order: 'theft' }, views: ['reino'] },
        {
          name: 'final-certo',
          state: { sheets: 7, truth: 'promise', order: 'promise', ended: true, scenes: 1 },
          views: ['reino', 'feudo', 'mapa'],
        },
        {
          name: 'final-errado',
          state: { sheets: 7, truth: 'works', order: 'theft', ended: true, scenes: 3 },
          views: ['reino', 'feudo', 'mapa'],
        },
      ];
    const NAMES = { reino: 'Reino', hoje: 'Hoje', feudo: 'Feudo', mapa: 'Mapa' };
    for (const { name, state, views } of looks) {
      // Cada tema recarrega a página: não é preciso andar com o relógio, só esperar a visão nova.
      await world.control('bell', state);
      for (const discreetMode of [false, true]) {
        for (const theme of discreetMode ? (['dark'] as const) : THEMES) {
          await prefer(page, { discreetMode });
          const fresh = page.waitForResponse((response) => /\/view(\?|$)/.test(response.url()));
          await applyTheme(page, theme);
          await fresh;
          for (const width of [1280, 390]) {
            await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
            for (const view of views) {
              await go(page, view, NAMES[view]);
              const where = `${name}-${view}-${width}-${theme}${discreetMode ? '-discreto' : ''}`;
              const target =
                view === 'reino'
                  ? bell(page)
                  : view === 'hoje'
                    ? page.getByTestId('bell-line')
                    : view === 'mapa'
                      ? page.locator('.map-layout')
                      : page.getByTestId('panorama');
              if (discreetMode && view === 'feudo') continue;
              await expect(target).toBeVisible();
              expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
              if (view === 'reino') {
                await expect(target.locator('svg')).toHaveCount(
                  discreetMode ? 0 : await target.locator('svg').count(),
                );
                const cut = await target.evaluate((root) =>
                  [root, ...root.querySelectorAll('*')]
                    .filter(
                      (node) =>
                        node.closest('svg, .sr-only') === null &&
                        node.getBoundingClientRect().right >
                          document.documentElement.clientWidth + 1,
                    )
                    .map((node) => `${node.tagName}.${node.className}`),
                );
                expect(cut, `transbordo: ${where}`).toEqual([]);
                if (width === 390) {
                  const small = await target
                    .locator('button:visible, summary:visible')
                    .evaluateAll((all) =>
                      all
                        .filter((node) => node.getBoundingClientRect().height < 43.5)
                        .map((node) => node.textContent),
                    );
                  expect(small, `alvo de toque: ${where}`).toEqual([]);
                }
              }
              if (SHOTS !== '') {
                mkdirSync(SHOTS, { recursive: true });
                await page.waitForTimeout(250);
                if (view === 'reino') {
                  const height = Math.ceil((await target.boundingBox())!.height) + 260;
                  await page.setViewportSize({ width, height: Math.max(height, 844) });
                  await target.scrollIntoViewIfNeeded();
                  await target.screenshot({ path: join(SHOTS, `${where}.png`) });
                  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
                } else {
                  await page.screenshot({ path: join(SHOTS, `${where}.png`) });
                }
              }
            }
          }
        }
      }
    }
  });
});
