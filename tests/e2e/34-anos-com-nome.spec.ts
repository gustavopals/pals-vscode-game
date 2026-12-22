import type { APIRequestContext, BrowserContext, Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import {
  API,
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
  type World,
} from './helpers';

// Os anos com nome (v0.7, Fase B): a chegada, o emblema, a pintura das cartas e o sinal do outono,
// que não conta o nome a ninguém. Contra a API real.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

const YEARS = {
  wolf: 'Ano do Lobo',
  fair: 'Ano da Feira',
  harvests: 'Ano das Duas Colheitas',
  river: 'Ano do Rio Alto',
  comet: 'Ano do Cometa',
  pilgrims: 'Ano dos Peregrinos',
  anvils: 'Ano das Bigornas',
  weddings: 'Ano dos Casamentos',
} as const;
const IDS = Object.keys(YEARS) as (keyof typeof YEARS)[];

const tab = (page: Page, name: string) => page.getByRole('tabpanel', { name });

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

async function shot(page: Page, name: string): Promise<void> {
  if (SHOTS !== '') {
    mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: join(SHOTS, `${name}.png`) });
  }
}

/** Os arquivos dos anos que a página baixou. */
function chunksOf(page: Page): Set<string> {
  const chunks = new Set<string>();
  const known = new RegExp(`/assets/((?:${IDS.join('|')})(?:Cards)?)-[^/]*\\.js`);
  page.on('request', (outgoing) => {
    const name = known.exec(outgoing.url())?.[1];
    if (name !== undefined) {
      chunks.add(name);
    }
  });
  return chunks;
}

/** Um feudo crescido, em paz, à espera do primeiro ano com nome. */
async function reign(world: World, context: BrowserContext): Promise<Page> {
  const page = await world.open(context);
  await playNow(page);
  for (const [building, level] of [
    ['townHall', 5],
    ['housing', 4],
    ['farm', 5],
    ['chapel', 2],
    ['palisade', 3],
    ['market', 3],
    ['tavern', 2],
    ['smithy', 2],
  ] as const) {
    await world.raise(building, level);
  }
  return page;
}

/** Passa as estações até a de um ano, sem Cerco nem fome no caminho. */
async function reach(
  world: World,
  page: Page,
  request: APIRequestContext,
  year: number,
  season: string,
): Promise<void> {
  for (let i = 0; i < 12; i++) {
    const { calendar } = await serverView(page, request);
    if (calendar.year === year && calendar.season === season) {
      break;
    }
    await world.control('siege-quiet');
    await world.stock('food', 3_000);
    await world.passTime(calendar.secondsToNextSeason * 1000 + MINUTE, page);
  }
  await world.stock('food', 3_000);
  await world.stock('wood', 900);
}

/** O desenho da página sem as palavras: etiquetas, classes e marcas, na ordem. */
const skeleton = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.editor-content *')]
      .map((node) =>
        [
          node.tagName,
          node.getAttribute('class'),
          node.getAttribute('data-year'),
          node.tagName === 'path' ? node.getAttribute('d') : '',
        ].join(' '),
      )
      .join('\n'),
  );

test.describe('Os anos com nome', () => {
  test('o sinal do outono não conta o nome: nem no texto, nem no desenho, nem no que baixa', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(240_000);
    const page = await reign(world, context);
    const chunks = chunksOf(page);
    await reach(world, page, request, 2, 'autumn');

    const drawn = { hoje: new Set<string>(), reino: new Set<string>() };
    const signs = new Set<string>();
    for (const next of IDS) {
      await world.control('years', { lived: [], next });
      await world.passTime(MINUTE, page);
      const { years } = await serverView(page, request);
      expect(years).toEqual({ current: null, sign: expect.any(String) as string, past: [] });
      for (const [path, name] of [
        ['hoje', 'Hoje'],
        ['reino', 'Reino'],
      ] as const) {
        await go(page, path, name);
        const sign = page.getByTestId('year-sign');
        await expect(sign).toHaveText(years!.sign!);
        await expect(sign.locator('svg path')).not.toHaveCount(0);
        signs.add(await sign.innerText());
        drawn[path].add(await sign.locator('svg').evaluate((node) => node.outerHTML));
        expect(await sign.locator('svg').getAttribute('data-year')).toBe('blank');
        const html = await page.content();
        for (const id of IDS) {
          expect(html, `${next}: ${id}`).not.toMatch(new RegExp(`["' ]${id}[-"' ]`));
          expect(html).not.toContain(YEARS[id]);
        }
      }
      if (next === 'wolf') {
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 900 });
          await go(page, 'hoje', 'Hoje');
          expect(await overflow(page)).toEqual({ page: 0, content: 0 });
          await shot(page, `sinal-${width}`);
        }
        await page.setViewportSize({ width: 1280, height: 720 });
      }
    }
    // Oito frases diferentes e um só desenho para todas.
    expect(signs.size).toBe(8);
    expect(drawn.hoje.size).toBe(1);
    expect(drawn.reino.size).toBe(1);
    expect([...chunks]).toEqual([]);

    // A aba inteira, com dois segredos diferentes no mesmo instante: a mesma página.
    const pages: string[] = [];
    for (const next of ['comet', 'weddings']) {
      await world.control('years', { lived: [], next });
      await page.reload();
      await go(page, 'reino', 'Reino');
      await expect(page.getByTestId('year-sign').locator('svg path')).not.toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Ranking de ouro' })).toBeVisible();
      pages.push(await skeleton(page));
    }
    expect(pages[1]).toBe(pages[0]);
  });

  test('o ano chega uma vez, se dispensa pelo teclado e fica no cabeçalho, no Reino e na Crônica', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(300_000);
    const page = await reign(world, context);
    const chunks = chunksOf(page);
    await reach(world, page, request, 2, 'winter');
    await world.control('years', { lived: [], next: 'fair' });
    await reach(world, page, request, 3, 'spring');
    await go(page, 'hoje', 'Hoje');

    const arrival = page.getByTestId('year-arrival');
    const { years } = await serverView(page, request);
    expect(years?.current?.title).toBe(YEARS.fair);
    await expect(arrival).toContainText('Começa o Ano 3');
    await expect(arrival).toContainText(YEARS.fair);
    await expect(arrival).toContainText(years!.current!.text);
    await expect(arrival.locator('.year-medal[data-year="fair"] svg')).toBeVisible();
    expect(await arrival.evaluate((node) => node.contains(document.activeElement))).toBe(false);
    await expect(page.locator('.year-stage > .year-medal')).toHaveCSS(
      'animation-name',
      'year-strike',
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.year-stage > .year-medal')).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.year-words > *').first()).toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    await arrival.getByRole('button', { name: 'Que venha' }).focus();
    await page.keyboard.press('Escape');
    await expect(arrival).toHaveCount(0);
    await expect(page.getByRole('tab', { selected: true })).toBeFocused();
    await page.reload();
    await go(page, 'hoje', 'Hoje');
    await expect(page.getByTestId('year-name')).toContainText(YEARS.fair);
    await expect(arrival).toHaveCount(0);
    // A placa ocupa o vazio do cabeçalho: ele não cresce por causa dela.
    await page.setViewportSize({ width: 1280, height: 900 });
    const plate = page.locator('.year-plate');
    await expect(plate.locator('.year-medal svg')).toBeVisible();
    const height = () => page.locator('.header').evaluate((node) => node.clientHeight);
    const withPlate = await height();
    await shot(page, 'placa-1280');
    await plate.evaluate((node) => node.remove());
    expect(await height()).toBe(withPlate);
    await page.reload();

    await go(page, 'reino', 'Reino');
    await expect(page.getByRole('heading', { name: `Ano 3: ${YEARS.fair}` })).toBeVisible();
    // Só os desenhos do ano que já começou.
    expect([...chunks]).toEqual(['fair']);

    // Um ano depois, o que passou tem nome no Reino e na Crônica do Ano, com os quadros dele.
    await reach(world, page, request, 4, 'spring');
    await world.control('years', { lived: ['fair', 'comet'] });
    await world.passTime(MINUTE, page);
    await go(page, 'reino', 'Reino');
    await expect(page.locator('.year-past')).toContainText(YEARS.fair);
    await expect(page.locator('.year-past .year-medal[data-year="fair"] svg')).toBeVisible();
    await go(page, 'cronica', 'Crônica');
    await expect(page.getByTestId('year-chronicle-name')).toContainText(YEARS.fair);
    await expect(page.getByLabel('Ano', { exact: true })).toContainText(`Ano 3: ${YEARS.fair}`);

    const legible = async (where: string) => {
      expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
      expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
    };
    for (const discreetMode of [false, true]) {
      await prefer(page, { discreetMode });
      for (const theme of THEMES) {
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 900 });
          // A chegada volta a aparecer onde a marca dela não existe.
          await page.evaluate(() =>
            Object.keys(localStorage)
              .filter((key) => key.startsWith('lords.yearSeen:'))
              .forEach((key) => localStorage.removeItem(key)),
          );
          await applyTheme(page, theme);
          for (const [path, name] of [
            ['hoje', 'Hoje'],
            ['reino', 'Reino'],
            ['cronica', 'Crônica'],
          ] as const) {
            await go(page, path, name);
            await expect(tab(page, name)).toContainText(
              path === 'cronica' ? YEARS.fair : YEARS.comet,
            );
            if (path === 'hoje') {
              await expect(arrival).toBeVisible();
            }
            await expect(tab(page, name).locator('[data-year]')).toHaveCount(
              discreetMode ? 0 : await tab(page, name).locator('[data-year]').count(),
            );
            await page.waitForTimeout(250);
            const where = `${path}-${theme}-${width}${discreetMode ? '-discreto' : ''}`;
            await legible(where);
            await shot(page, where);
          }
        }
      }
    }
  });

  test('a carta do ano tem pintura própria; a de sempre continua com a do tema', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(240_000);
    const page = await reign(world, context);
    const chunks = chunksOf(page);
    await reach(world, page, request, 2, 'winter');
    await world.control('years', { lived: [], next: 'wolf' });
    await reach(world, page, request, 3, 'spring');
    for (const cardId of ['wolfInTheYard', 'harvestFeast']) {
      const response = await request.post(`${API}/__test/council-deal`, { data: { cardId } });
      expect(response.ok()).toBe(true);
    }
    await world.passTime(MINUTE, page);
    const { council } = await serverView(page, request);
    expect(council.pending.map((card) => card.scene)).toContain('wolf-spring');
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await go(page, 'conselho', 'Conselho');
      await expect(page.locator('[data-scene="wolf-spring"] svg')).toBeVisible();
      await expect(page.locator('[data-scene="harvest"] svg')).toHaveCount(1);
      expect(await overflow(page)).toEqual({ page: 0, content: 0 });
      await shot(page, `carta-${width}`);
    }
    expect([...chunks].sort()).toEqual(['wolf', 'wolfCards']);
    await prefer(page, { discreetMode: true });
    await page.reload();
    await go(page, 'conselho', 'Conselho');
    await expect(page.locator('[data-scene]')).toHaveCount(0);
  });

  test('capturas dos oito anos', async ({ context, world, request }) => {
    test.skip(SHOTS === '', 'só com LOTG_ART_CAPTURE_DIR');
    test.setTimeout(600_000);
    const page = await reign(world, context);
    await reach(world, page, request, 3, 'spring');
    for (const [i, id] of IDS.entries()) {
      await world.control('years', { lived: [IDS[(i + 3) % 8], id] });
      await world.passTime(id === 'pilgrims' ? 6 * HOUR : MINUTE, page);
      for (const [theme, width] of [
        ['dark', 1280],
        ['light', 390],
      ] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() =>
          Object.keys(localStorage)
            .filter((key) => key.startsWith('lords.yearSeen:'))
            .forEach((key) => localStorage.removeItem(key)),
        );
        await applyTheme(page, theme);
        await go(page, 'hoje', 'Hoje');
        await expect(
          page.locator('.year-stage svg svg, .year-stage .year-medal svg'),
        ).toBeVisible();
        await page.waitForTimeout(1_800);
        await shot(page, `ano-${id}-${width}`);
      }
    }
  });
});
