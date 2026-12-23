import type { APIRequestContext, BrowserContext, Page } from '@playwright/test';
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
  type World,
} from './helpers';

// A Academia na tela (v0.7, Fase D): a casa, o vitral de quatro janelas, quem ensina, a troca e a galeria.
// O que a visão não traz não chega à página nem como arquivo. Contra a API real.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

const LESSONS = ['ditches', 'decoyFires', 'cellars', 'commonPot', 'evenings'];
const ECHOES = [
  'spadeAtTheGate',
  'audienceOnTheHill',
  'oneTrapdoorMore',
  'spoonsForTwenty',
  'endOfTheStory',
];

type Case = {
  learned?: [string, number, number | null][];
  active?: { id: string; days: number };
  farewell?: string;
};

const tab = (page: Page, name: string) => page.getByRole('tabpanel', { name });
const academy = (page: Page) => page.getByTestId('academy');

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
    await page.setViewportSize({ width: size.width, height: Math.min(5_000, height + 220) });
    await page.waitForTimeout(200);
  }
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
  await page.setViewportSize(size);
}

/** Os arquivos da Academia que a página baixou. */
function chunksOf(page: Page): Set<string> {
  const chunks = new Set<string>();
  const known = new RegExp(`/assets/((?:${LESSONS.join('|')})(?:Card|Cast)?)-[^/]*\\.js`);
  page.on('request', (outgoing) => {
    const name = known.exec(outgoing.url())?.[1];
    if (name !== undefined) {
      chunks.add(name);
    }
  });
  return chunks;
}

const legible = async (page: Page, where: string) => {
  expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
  expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
};

/** Um feudo crescido, em paz. */
async function found(world: World, context: BrowserContext): Promise<Page> {
  const page = await world.open(context);
  await playNow(page);
  for (const [building, level] of [
    ['townHall', 5],
    ['housing', 4],
    ['farm', 5],
    ['chapel', 2],
    ['warehouse', 5],
    ['palisade', 3],
    ['market', 3],
    ['tavern', 2],
  ] as const) {
    await world.raise(building, level);
  }
  await world.control('neighbors', { letters: [] });
  return page;
}

async function reachYear(
  world: World,
  page: Page,
  request: APIRequestContext,
  year: number,
): Promise<void> {
  for (let i = 0; i < 40; i++) {
    const { calendar } = await serverView(page, request);
    if (calendar.year === year) {
      break;
    }
    await world.control('siege-quiet');
    await world.stock('food', 3_000);
    await world.stock('wood', 900);
    await world.passTime(calendar.secondsToNextSeason * 1000 + MINUTE, page);
  }
  await world.stock('food', 3_000);
  await world.stock('gold', 2_000);
}

async function teach(world: World, page: Page, state: Case): Promise<void> {
  await world.control('academy', state);
  await world.passTime(MINUTE, page);
}

test.describe('A Academia', () => {
  test('aparece no ano dela, constrói-se, ensina-se pelo teclado, e o que ninguém ensinou não chega à página', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(400_000);
    const page = await found(world, context);
    const chunks = chunksOf(page);
    const tabs = page.getByRole('tablist', { name: 'Abas' });

    // Antes do ano dela: nem aba, nem árvore, nem paleta, e o endereço leva à aba padrão.
    await expect(tabs.getByRole('tab', { name: 'Academia' })).toHaveCount(0);
    await page.goto('/#/academia');
    await page.reload();
    await expect(page.getByRole('tabpanel')).toBeVisible();
    await expect(tab(page, 'Academia')).toHaveCount(0);
    expect(await page.content()).not.toMatch(/academia/i);

    await reachYear(world, page, request, 2);
    await expect(tabs.getByRole('tab', { name: 'Academia' })).toBeVisible();
    const today = (await serverView(page, request)).calendar;
    // O lembrete espera a primavera acabar.
    await world.passTime(today.secondsToNextSeason * 1000 + MINUTE, page);
    // Um dia do feudo são duas horas.
    await world.passTime(5 * 2 * HOUR, page);
    // O caderno do sino passa na frente do lembrete.
    await world.control('bell', { sheets: 1 });
    await world.passTime(MINUTE, page);
    await go(page, 'hoje', 'Hoje');
    const line = page.getByTestId('academy-line');
    await expect(line).toContainText('o feudo não tem Academia');
    await shot(page, 'hoje-sem-casa-1280', true);
    await line.getByRole('button', { name: 'Ver as obras' }).click();
    await expect(tab(page, 'Feudo').getByText('Academia').first()).toBeVisible();

    await go(page, 'academia', 'Academia');
    await expect(academy(page)).toContainText('um banco comprido, uma lareira e quatro janelas');
    await expect(academy(page).locator('.academy-window')).toHaveCount(0);
    await expect(academy(page).locator('.lesson-glass svg')).toHaveCount(4);
    await shot(page, 'sem-casa-1280');
    expect([...chunks]).toEqual([]);

    await world.raise('academy', 1);
    await world.stock('gold', 2_000);
    await world.passTime(MINUTE, page);
    await go(page, 'hoje', 'Hoje');
    await line.getByRole('button', { name: 'Ir à Academia' }).click();
    await expect(academy(page).locator('.academy-window')).toHaveCount(4);
    await expect(
      academy(page).getByText('Ainda não apareceu quem ensine nada para esta estação.'),
    ).toHaveCount(2);
    await expect(academy(page).getByTestId('academy-room').locator('svg')).toBeVisible();
    await expect(page.locator('.lessons > .lesson')).toHaveCount(5);

    // Pelo teclado, com o que muda, o preço e o custo antes de confirmar.
    const card = page.locator('.lesson[data-lesson="ditches"]');
    await expect(card.locator('.portrait-box svg')).toBeVisible();
    await expect(card.locator('.lesson-glass svg')).toBeVisible();
    await card.getByRole('button', { name: 'Aprender Valas e estrepes…' }).focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('O que muda:');
    await expect(dialog).toContainText('O preço:');
    await expect(dialog).toContainText('Custa 500 ouro');

    // A rede cai na hora de mandar: "Tentar de novo" leva a mesma ordem.
    const sent: string[] = [];
    let fail = true;
    await page.route('**/commands', async (route) => {
      sent.push((route.request().postDataJSON() as { commandId: string }).commandId);
      await (fail ? route.abort() : route.fallback());
    });
    await dialog.getByRole('button', { name: 'Aprender', exact: true }).click();
    const again = toasts(page).getByRole('button', { name: 'Tentar de novo' });
    await expect(again).toBeVisible({ timeout: 30_000 });
    fail = false;
    await expect(card.getByRole('button')).toBeEnabled({ timeout: 15_000 });
    await again.click();
    const underway = page.getByTestId('lesson-underway');
    await expect(underway).toContainText('Leocádia');
    await expect(underway.getByRole('timer')).toContainText('Termina em');
    expect((await serverView(page, request)).academy!.active!.id).toBe('ditches');
    expect(new Set(sent).size).toBe(1);

    // Interromper diz o que volta.
    await underway.getByRole('button', { name: 'Interromper a lição…' }).click();
    await expect(dialog).toContainText('Voltam 400 de ouro');
    await dialog.getByRole('button', { name: 'Interromper a lição' }).click();
    await expect(underway).toHaveCount(0);

    // A paleta leva ao mesmo caminho; a lição termina sozinha, e a janela se acende.
    await palette(page, 'Aprender uma lição');
    await dialog.getByRole('option', { name: /Valas e estrepes/ }).click();
    await dialog.getByRole('button', { name: 'Aprender', exact: true }).click();
    await expect(underway).toBeVisible();
    const { endsInSeconds } = (await serverView(page, request)).academy!.active!;
    await world.passTime(endsInSeconds * 1000 + MINUTE, page);
    const autumn = academy(page).locator('.academy-window[data-season="autumn"]');
    await expect(autumn).toContainText('Costume desde o Ano 2.');
    await expect(autumn).toContainText('Valas e estrepes');
    await expect(page.getByTestId('academy-gallery')).toHaveCount(0);
  });

  test('só baixa o que a visão traz; troca avisa da tradição; despedidas com pintura própria', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(900_000);
    const page = await found(world, context);
    await reachYear(world, page, request, 8);

    // Sem a casa, a visão não oferece lição nenhuma: nada dela se baixa.
    const chunks = chunksOf(page);
    await page.reload();
    for (const [path, name] of [
      ['academia', 'Academia'],
      ['feudo', 'Feudo'],
      ['reino', 'Reino'],
      ['hoje', 'Hoje'],
    ] as const) {
      await go(page, path, name);
      const html = await page.content();
      for (const id of LESSONS) {
        expect(html, `${path}: ${id}`).not.toMatch(new RegExp(`["' |]${id}[-"' |]`));
      }
    }
    expect([...chunks]).toEqual([]);

    await world.raise('academy', 1);
    await world.stock('gold', 3_000);
    await teach(world, page, {
      learned: [
        ['cellars', 3, 5],
        ['evenings', 2, null],
      ],
    });
    await go(page, 'academia', 'Academia');
    const winter = academy(page).locator('.academy-window[data-season="winter"]');
    await expect(winter).toContainText('Tradição desde o Ano 2.');
    await page
      .locator('.lesson[data-lesson="commonPot"]')
      .getByRole('button', { name: 'Aprender Panela comum…' })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Aqui Serões já é tradição. Trocar acaba com ela.');
    await shot(page, 'confirmar-1280');
    await dialog.getByRole('button', { name: 'Agora não' }).click();
    await expect(page.getByTestId('academy-gallery')).toContainText('Do Ano 3 ao Ano 5');

    const cases: readonly (readonly [string, Case])[] = [
      ['vazia', {}],
      [
        'escolha',
        {
          learned: [
            ['decoyFires', 3, 4],
            ['cellars', 4, 6],
            ['commonPot', 5, 6],
            ['ditches', 6, null],
            ['evenings', 2, 5],
            ['evenings', 6, null],
          ],
        },
      ],
      [
        'licao',
        {
          learned: [
            ['evenings', 2, null],
            ['cellars', 3, null],
          ],
          active: { id: 'decoyFires', days: 7 },
        },
      ],
    ];
    for (const discreetMode of [false, true]) {
      await prefer(page, { discreetMode });
      for (const theme of THEMES) {
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 900 });
          await applyTheme(page, theme);
          const suffix = `${theme}-${width}${discreetMode ? '-discreto' : ''}`;
          for (const [name, state] of cases) {
            await teach(world, page, state);
            await go(page, 'academia', 'Academia');
            await expect(academy(page).locator('.academy-window')).toHaveCount(4);
            if (discreetMode) {
              await expect(academy(page).locator('.art, .portrait-box, .lesson-glass')).toHaveCount(
                0,
              );
            } else {
              await expect(academy(page).getByTestId('academy-room').locator('svg')).toBeVisible();
            }
            await page.waitForTimeout(300);
            await legible(page, `${name}-${suffix}`);
            await shot(page, `${name}-${suffix}`, true);
          }
          await go(page, 'reino', 'Reino');
          await page.locator('.feats-panel summary').click();
          await expect(page.locator('[data-feat="houseCustom"]')).toBeVisible();
          await legible(page, `feitos-${suffix}`);
          await shot(page, `feitos-${suffix}`, true);
        }
      }
    }

    await prefer(page, { discreetMode: false });
    await applyTheme(page, 'dark');
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const farewell of ECHOES) {
      await teach(world, page, { farewell });
      await go(page, 'conselho', 'Conselho');
      await expect(page.locator(`[data-scene="${farewell}"] svg`)).toBeVisible();
      await legible(page, farewell);
      await shot(page, `despedida-${farewell}`, true);
    }
    await go(page, 'feudo', 'Feudo');
    await expect(page.getByTestId('panorama').locator('.pan-land')).toBeVisible();
    await expect(page.getByTestId('panorama')).toContainText('Academia');
    await page.waitForTimeout(400);
    await shot(page, 'panorama-1280');

    // Na virada, o costume antigo vira Feito, e o selo ganho mostra a frase dele.
    await teach(world, page, { learned: [['evenings', 2, null]] });
    await reachYear(world, page, request, 9);
    await go(page, 'reino', 'Reino');
    await page.locator('.feats-panel summary').click();
    const phrase = (await serverView(page, request)).feats!.catalog.find(
      ({ id }) => id === 'houseCustom',
    )!.phrase!;
    await expect(page.locator('[data-feat="houseCustom"] .feat-phrase')).toHaveText(phrase);
    await shot(page, 'feitos-ganhos-1280', true);
  });
});
