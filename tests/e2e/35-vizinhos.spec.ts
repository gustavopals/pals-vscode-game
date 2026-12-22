import type { APIRequestContext, BrowserContext, Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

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
  type World,
} from './helpers';

// As casas vizinhas na tela (v0.7, Fase C): a carta no Conselho, quem já escreveu no Reino e o sinal no
// panorama. Quem ainda não escreveu não chega à página nem como arquivo. Contra a API real.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

const HOUSES = {
  ford: 'Casa do Vau',
  steps: 'Casa dos Cem Degraus',
  silence: 'Casa de São Mudo',
  halfWall: 'Casa do Meio-Muro',
} as const;
const IDS = Object.keys(HOUSES);

type Letters = readonly (readonly [string, number, string | null])[];

const tab = (page: Page, name: string) => page.getByRole('tabpanel', { name });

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

async function shot(page: Page, name: string, whole = false): Promise<void> {
  if (SHOTS === '') {
    return;
  }
  mkdirSync(SHOTS, { recursive: true });
  const size = page.viewportSize()!;
  if (whole) {
    // O painel rola por dentro: a janela cresce até caber tudo.
    const height = await page.evaluate(
      () => document.querySelector('.editor-content')?.scrollHeight ?? 900,
    );
    await page.setViewportSize({ width: size.width, height: Math.min(4_000, height + 220) });
    await page.waitForTimeout(200);
  }
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
  await page.setViewportSize(size);
}

/** Os arquivos dos vizinhos que a página baixou. */
function chunksOf(page: Page): Set<string> {
  const chunks = new Set<string>();
  const known = new RegExp(`/assets/((?:(?:${IDS.join('|')})(?:Heir)?(?:Cards)?|meet\\w+))-[^/]*\\.js`);
  page.on('request', (outgoing) => {
    const name = known.exec(outgoing.url())?.[1];
    if (name !== undefined) {
      chunks.add(name);
    }
  });
  return chunks;
} // prettier-ignore

/** Um feudo crescido, em paz, no Ano 8: cabe a história inteira de uma casa. */
async function reign(
  world: World,
  context: BrowserContext,
  request: APIRequestContext,
): Promise<Page> {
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
  await world.control('neighbors', { letters: [] });
  for (let i = 0; i < 40; i++) {
    const { calendar } = await serverView(page, request);
    if (calendar.year === 8) {
      break;
    }
    await world.control('siege-quiet');
    await world.stock('food', 3_000);
    await world.passTime(calendar.secondsToNextSeason * 1000 + MINUTE, page);
  }
  await world.stock('food', 3_000);
  await world.stock('wood', 900);
  return page;
}

async function write(world: World, page: Page, letters: Letters): Promise<void> {
  await world.control('neighbors', { letters });
  await world.passTime(MINUTE, page);
}

const legible = async (page: Page, where: string) => {
  expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
  expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
};

const ALL: Letters = [
  ['stepsDinner', 4, 'x'],
  ['fordToll', 4, 'x'],
  ['fordChair', 5, 'x'],
  ['silenceSlate', 6, 'x'],
  ['halfWallAttack', 6, 'x'],
];

test.describe('As casas vizinhas', () => {
  test('a carta chega com remetente, responde-se pelo teclado, e quem não escreveu não aparece em lugar nenhum', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(400_000);
    const page = await reign(world, context, request);
    const chunks = chunksOf(page);
    await page.reload();
    await go(page, 'reino', 'Reino');
    await expect(page.getByRole('heading', { name: 'Os vizinhos' })).toHaveCount(0);
    expect([...chunks]).toEqual([]);

    await write(world, page, [['fordToll', 8, null]]);
    await go(page, 'hoje', 'Hoje');
    await expect(page.getByTestId('story-line')).toContainText('A ponte de Dona Perpétua');
    await page.getByRole('button', { name: 'Ler a carta' }).click();
    const letter = page.locator('.council-letter');
    await expect(letter).toContainText('Dona Perpétua');
    await expect(letter).toContainText('Sem pressa: a carta espera a sua resposta.');
    await expect(letter.locator('[data-face="ford"] svg')).toBeVisible();
    await expect(letter.locator('[data-scene="fordToll"] svg')).toBeVisible();
    await expect(letter.locator('.card-seal')).toBeVisible();
    await expect(tab(page, 'Conselho')).not.toContainText(/lembrança/i);

    // O que cada casa acha está na descrição do botão, em frase.
    const { council } = await serverView(page, request);
    const [story] = council.stories!;
    const moved = story!.options.find((option) => (option.regard ?? []).length > 0)!;
    const choice = letter.getByRole('button', { name: moved.label, exact: true });
    await expect(choice).toHaveAccessibleDescription(new RegExp(moved.regard![0]!.text, 'i'));

    for (const [path, name] of [
      ['conselho', 'Conselho'],
      ['reino', 'Reino'],
      ['feudo', 'Feudo'],
      ['hoje', 'Hoje'],
    ] as const) {
      await go(page, path, name);
      if (path === 'reino') {
        await expect(page.locator('.neighbor')).toHaveCount(1);
        await expect(page.locator('.neighbor [data-face="ford"] svg')).toBeVisible();
      }
      if (path === 'feudo') {
        await expect(page.getByTestId('panorama').locator('.pan-land')).toBeVisible();
        await expect(page.getByTestId('panorama')).toContainText(`ao longe: ${HOUSES.ford}.`);
      }
      const html = await page.content();
      for (const id of ['steps', 'silence', 'halfWall'] as const) {
        expect(html, `${path}: ${id}`).not.toMatch(new RegExp(`["' ]${id}[-"' ]`));
        expect(html).not.toContain(HOUSES[id]);
      }
    }
    expect([...chunks].sort()).toEqual(['ford', 'fordCards']);

    await go(page, 'conselho', 'Conselho');
    const free = letter.locator('.card-choice:enabled').first();
    await free.focus();
    await page.keyboard.press('Enter');
    await expect(letter).toHaveCount(0);
    await expect(page.locator('#council-title')).toBeFocused();
  });

  test('a herança troca o rosto e guarda quem escrevia; três temas, 390 px e modo discreto', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(600_000);
    const page = await reign(world, context, request);
    await write(world, page, ALL);
    await go(page, 'reino', 'Reino');
    await expect(page.locator('.neighbor')).toHaveCount(4);
    for (const name of Object.values(HOUSES)) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
    // Quem escreve há mais de dois anos já envelheceu; quem chegou depois, ainda não.
    await expect(page.locator('[data-house="ford"] [data-face="ford-aged"] svg')).toBeVisible();
    await expect(page.locator('[data-house="halfWall"] [data-face="halfWall"] svg')).toBeVisible();

    const chunks = chunksOf(page);
    await write(world, page, [...ALL, ['meetFordSteps', 7, 'x'], ['fordFirstPlank', 8, 'x']]);
    const ford = page.locator('[data-house="ford"]');
    await expect(ford).toContainText('Constança');
    await expect(ford.locator('[data-face="ford-heir"] svg')).toBeVisible();
    await expect(ford).toContainText('Antes, quem escrevia: Dona Perpétua.');
    expect([...chunks]).toEqual(['fordHeir']);

    const scenes: readonly (readonly [string, Letters])[] = [
      ['carta', [...ALL, ['halfWallLaundry', 8, null]]],
      ['briga', [...ALL, ['meetFordSteps', 8, null]]],
    ];
    for (const discreetMode of [false, true]) {
      await prefer(page, { discreetMode });
      for (const theme of THEMES) {
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 900 });
          await applyTheme(page, theme);
          const suffix = `${theme}-${width}${discreetMode ? '-discreto' : ''}`;
          await write(world, page, [...ALL, ['meetFordSteps', 7, 'x'], ['fordFirstPlank', 8, 'x']]);
          await go(page, 'reino', 'Reino');
          await expect(ford).toContainText('Constança');
          await page.waitForTimeout(250);
          await legible(page, `reino-${suffix}`);
          await shot(page, `reino-${suffix}`, true);
          for (const [scene, letters] of scenes) {
            await write(world, page, letters);
            await go(page, 'conselho', 'Conselho');
            const letter = page.locator('.council-letter');
            await expect(letter.locator('.letter-side')).toHaveCount(scene === 'briga' ? 2 : 1);
            await expect(letter.locator('.card-regard')).not.toHaveCount(0);
            await expect(letter.locator('.art')).toHaveCount(
              discreetMode ? 0 : await letter.locator('.art').count(),
            );
            await page.waitForTimeout(250);
            await legible(page, `${scene}-${suffix}`);
            await shot(page, `${scene}-${suffix}`, true);
          }
        }
      }
    }
    await prefer(page, { discreetMode: false });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.reload();
    await go(page, 'feudo', 'Feudo');
    await expect(page.getByTestId('panorama').locator('.pan-land')).toBeVisible();
    await page.waitForTimeout(500);
    await shot(page, 'panorama-1280');
  });
});
