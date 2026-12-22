import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Locator, Page } from '@playwright/test';

import {
  applyTheme,
  expect,
  lowContrast,
  MINUTE,
  overflow,
  palette,
  playNow,
  serverView,
  type World,
  test,
  THEMES,
  toasts,
  tree,
} from './helpers';

// Os laços (V6D-T1 e T3): a história entre dois heróis, o selo na ficha, a dupla na montagem da equipe
// e o ano em quatro quadros.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

async function shot(page: Page, target: Locator | null, name: string): Promise<void> {
  if (SHOTS === '') {
    return;
  }
  mkdirSync(SHOTS, { recursive: true });
  // A cena da carta baixa à parte.
  await page.waitForTimeout(300);
  await page.locator('.editor-content').evaluate((content) => (content.scrollTop = 0));
  await target?.evaluate((element) => {
    const content = document.querySelector('.editor-content')!;
    const header = document.querySelector('.editor-content .header');
    const stuck =
      header !== null && getComputedStyle(header).position === 'sticky' ? header.clientHeight : 0;
    content.scrollTop +=
      element.getBoundingClientRect().top - content.getBoundingClientRect().top - stuck - 12;
  });
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

const tab = (page: Page, name: string) => page.getByRole('tabpanel', { name });

/** Logo depois de uma recarga o app ainda corrige o endereço: a ida é tentada de novo. */
async function go(page: Page, path: string, name: string): Promise<void> {
  await expect(async () => {
    await page.goto(`/#/${path}`);
    await expect(tab(page, name)).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

async function setDiscreet(page: Page, discreetMode: boolean): Promise<void> {
  await page.evaluate((on) => {
    const saved = JSON.parse(localStorage.getItem('lords.preferences') ?? '{}') as object;
    localStorage.setItem('lords.preferences', JSON.stringify({ ...saved, discreetMode: on }));
  }, discreetMode);
}

/** Cada tema em 1280 e 390 px, com arte e no modo discreto: contraste e transbordo sempre. */
async function everyLook(
  page: Page,
  visit: (where: string, discreet: boolean) => Promise<void>,
  /** Só este trecho é medido; sem ele, a aba inteira. */
  only?: Locator,
) {
  for (const discreet of [false, true]) {
    await setDiscreet(page, discreet);
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      for (const theme of THEMES) {
        await applyTheme(page, theme);
        const where = `${theme}-${width}-${discreet ? 'discreto' : 'normal'}`;
        await visit(where, discreet);
        expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
        if (only === undefined) {
          expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
        } else {
          const spill = await only.evaluate((element) => element.scrollWidth - element.clientWidth);
          expect(spill, `transbordo: ${where}`).toBe(0);
        }
      }
    }
  }
}

const guild = (page: Page) => tab(page, 'Guilda');

/** Quatro heróis e a Guilda de pé; a dupla pedida já tem a sua história ou o seu laço. */
async function company(world: World, page: Page, bonds: Record<string, [string, string]>) {
  await playNow(page);
  await world.raise('townHall', 3);
  await world.raise('guild', 3);
  const classes = ['warrior', 'archer', 'mage', 'cleric'] as const;
  for (const [index, name] of ['Aldo', 'Berta', 'Caio', 'Dora'].entries()) {
    await world.hero(name, {
      classId: classes[index]!,
      level: 3,
      ...(index % 2 === 1 ? { gender: 'f' as const } : {}),
    });
  }
  for (const [bond, pair] of Object.entries(bonds)) {
    await world.control('bond', { bond, pair });
  }
  await world.passTime(MINUTE, page);
}

test.describe('Os laços entre heróis', () => {
  test('a história se anuncia sem cobrar, responde pelo teclado e deixa o laço na ficha dos dois', async ({
    context,
    world,
    request,
  }) => {
    world.seed('lacos-e2e');
    const page = await world.open(context);
    await company(world, page, { sour: ['Aldo', 'Berta'] });
    expect((await serverView(page, request)).pendingDecisions).toHaveLength(0);

    await go(page, 'hoje', 'Hoje');
    const line = page.getByTestId('bond-line');
    await expect(line).toContainText('Entre Aldo e Berta: “De quem foi a culpa”.');
    await expect(tree(page).getByText('De quem foi a culpa')).toBeVisible();
    await line.getByRole('button', { name: 'Ouvir a história' }).click();

    const story = guild(page).getByRole('article', { name: 'De quem foi a culpa' });
    await expect(story).toContainText('Entre Aldo e Berta');
    await expect(story).not.toContainText(/expira|Sem resposta/i);
    await expect(story.locator('.card-pair-rivals .portrait')).toHaveCount(2);
    await expect(story).toContainText('−60 comida. Companheiros');
    const answer = story.getByRole('button', { name: 'Reconciliar os dois' });
    await answer.focus();
    await page.keyboard.press('Enter');
    await expect(story).toHaveCount(0);
    await expect(toasts(page)).toContainText('Saíram de madrugada, roucos');
    await expect(guild(page).locator('#heroes-title')).toBeFocused();
    await expect(tree(page).getByText('De quem foi a culpa')).toHaveCount(0);
    await expect(guild(page).locator('.hero-bond')).toHaveText([/Laço com Berta/, /Laço com Aldo/]);
    await go(page, 'hoje', 'Hoje');
    await expect(line).toHaveCount(0);
    expect(world.problems).toEqual([]);
  });

  test('sem rede, "Tentar de novo" reenvia a mesma resposta; a paleta também decide', async ({
    context,
    world,
  }) => {
    const page = await world.open(context);
    await company(world, page, { warm: ['Aldo', 'Berta'] });
    await go(page, 'guilda', 'Guilda');
    const sent: string[] = [];
    let fail = true;
    await page.route('**/commands', async (route) => {
      sent.push((route.request().postDataJSON() as { commandId: string }).commandId);
      await (fail ? route.abort() : route.fallback());
    });
    const story = guild(page).getByRole('article', { name: 'A mesma história, duas vezes' });
    await story.getByRole('button', { name: 'Brindar aos dois' }).click();
    const retry = toasts(page).getByRole('button', { name: 'Tentar de novo' });
    await expect(retry).toBeVisible();
    fail = false;
    await expect(story.getByRole('button').first()).toBeEnabled({ timeout: 15_000 });
    await retry.click();
    await expect(story).toHaveCount(0);
    expect(new Set(sent).size).toBe(1);

    await world.control('bond', { bond: 'sour', pair: ['Caio', 'Dora'] });
    await world.passTime(MINUTE, page);
    await palette(page, 'Decidir a história entre dois heróis');
    await expect(page.getByRole('dialog')).toContainText('Entre Caio e Dora');
    await page.getByRole('option', { name: /Deixar que disputem/ }).click();
    await expect(guild(page).locator('.hero-bond-rivals')).toHaveCount(2);
  });

  test('a dupla marcada junta entra na conta da equipe, e a frase diz de onde vem', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(120_000);
    world.seed('lacos-e2e');
    const page = await world.open(context);
    await company(world, page, { companions: ['Aldo', 'Berta'], rivals: ['Caio', 'Dora'] });
    await go(page, 'guilda', 'Guilda');
    const offer = (await serverView(page, request)).guild.available.find(
      ({ teamMax, canSend, fit }) => teamMax >= 2 && canSend && fit !== null,
    )!;
    expect(offer.pairFit).toHaveLength(1);
    const form = guild(page).locator(`[data-destination="${offer.modelId}"] .send-form`);
    const pick = async (...names: string[]) => {
      if (!(await form.evaluate((element) => (element as HTMLDetailsElement).open))) {
        await form.locator('summary').click();
      }
      for (const box of await form.getByRole('checkbox').all()) {
        await box.uncheck();
      }
      for (const name of names) {
        await form.getByRole('checkbox', { name }).check();
      }
    };
    await pick('Aldo', 'Caio');
    await expect(form.locator('.team-pair')).toHaveCount(0);
    await pick('Aldo', 'Berta');
    await expect(form.locator('.team-pair')).toHaveText(
      /desse poder vem do laço entre Aldo e Berta\./,
    );
    await everyLook(page, async (where) => {
      await go(page, 'guilda', 'Guilda');
      await shot(page, guild(page).locator('#heroes-title'), `ficha-${where}`);
      await pick('Aldo', 'Berta');
      await shot(page, form, `equipe-${where}`);
    });
    await pick('Caio', 'Dora');
    await expect(form.locator('.team-pair')).toContainText('Rixa entre Caio e Dora.');
    await shot(page, form, 'equipe-rivais');
    expect(world.problems).toEqual([]);
  });

  for (const mood of ['warm', 'sour'] as const) {
    test(`a história se lê em todos os temas e larguras (${mood})`, async ({ context, world }) => {
      test.setTimeout(120_000);
      world.seed('lacos-e2e');
      const page = await world.open(context);
      await company(world, page, { [mood]: ['Aldo', 'Berta'] });
      await everyLook(page, async (where, discreet) => {
        await go(page, 'hoje', 'Hoje');
        await shot(page, page.getByTestId('bond-line'), `hoje-${mood}-${where}`);
        await go(page, 'guilda', 'Guilda');
        const story = page.locator('.bond-story');
        await expect(story.locator('.card-pair')).toHaveCount(discreet ? 0 : 1);
        await expect(story.locator('.portrait')).toHaveCount(discreet ? 0 : 2);
        await shot(page, story, `historia-${mood}-${where}`);
      });
      expect(world.problems).toEqual([]);
    });
  }
});

test('o ano encerrado ganha quatro quadros, um por estação, que somem no modo discreto', async ({
  context,
  world,
  request,
}) => {
  test.setTimeout(240_000);
  world.seed('quadros-e2e');
  const page = await world.open(context);
  await playNow(page);
  await go(page, 'cronica', 'Crônica');
  const wall = tab(page, 'Crônica').getByRole('region', { name: 'O ano em quatro quadros' });
  await expect(wall).toHaveCount(0);
  const growth = [
    { townHall: 2, farm: 2, lumberMill: 2 },
    { townHall: 3, housing: 3, granary: 2, tavern: 1 },
    { townHall: 4, guild: 2, watchtower: 2, palisade: 2, market: 1 },
    { townHall: 5, barracks: 2, chapel: 1, smithy: 1 },
  ];
  let view = await serverView(page, request);
  for (let season = 0; view.calendar.year === 1; season += 1) {
    for (const [building, level] of Object.entries(growth[season] ?? {})) {
      await world.raise(building as Parameters<World['raise']>[0], level);
    }
    await world.stock('food', 5000);
    await world.passTime(view.calendar.secondsToNextSeason * 1000 + MINUTE, page);
    view = await serverView(page, request);
  }
  // Uma leitura guardada por ano: nem o relógio nem a volta à aba pedem os quadros de novo.
  const reads: string[] = [];
  page.on('request', (outgoing) => {
    if (/chronicle\?limit=1&year=1/.test(outgoing.url())) reads.push(outgoing.url());
  });
  await go(page, 'hoje', 'Hoje');
  await go(page, 'cronica', 'Crônica');
  await expect(wall.locator('figure')).toHaveCount(4);
  await expect(wall.locator('figcaption')).toHaveText([
    /^Primavera/,
    /^Verão/,
    /^Outono/,
    /^Inverno/,
  ]);
  await expect(wall.locator('.pan-land')).toHaveCount(4);
  await expect(wall).toContainText('Salão do Senhor Nv4');
  const land = await wall.locator('.pan-land').first().elementHandle();
  await world.passTime(MINUTE, page);
  expect(await land!.evaluate((element) => element.isConnected)).toBe(true);
  expect(reads.length).toBeLessThanOrEqual(1);
  await everyLook(page, async (where, discreet) => {
    await go(page, 'cronica', 'Crônica');
    await tab(page, 'Crônica').getByLabel('Ano', { exact: true }).selectOption('1');
    await expect(wall).toHaveCount(discreet ? 0 : 1);
    if (!discreet) await expect(wall.locator('.pan-land')).toHaveCount(4);
    await shot(page, discreet ? null : wall, `quadros-${where}`);
  });
  expect(world.problems).toEqual([]);
});
