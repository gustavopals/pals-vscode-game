import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Locator, Page } from '@playwright/test';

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
  toasts,
  tree,
} from './helpers';

// A memória do feudo (V6C-T3 a T5): as lembranças do Conselho, o rival, a promessa do ano, a volta
// curta e a cena da fundação.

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

test.describe('A memória do feudo', () => {
  test('uma lembrança se distingue da carta, não tem prazo e responde pelo teclado', async ({
    context,
    world,
    request,
  }) => {
    const page = await world.open(context);
    await playNow(page);
    await world.control('memory', { tell: 2 });
    await world.control('council-deal', { cardId: 'masonsMeal' });
    await world.passTime(MINUTE, page);

    // Uma linha discreta: a carta é a única decisão pendente, e a lembrança não entra na conta.
    expect((await serverView(page, request)).pendingDecisions).toHaveLength(1);
    await go(page, 'hoje', 'Hoje');
    const line = page.getByTestId('story-line');
    await expect(line).toContainText('Uma lembrança do Ano 1. “A estrangeira voltou”, e mais 1.');
    await expect(tree(page).getByText('A estrangeira voltou')).toBeVisible();
    await line.getByRole('button', { name: 'Ouvir a lembrança' }).click();

    const council = tab(page, 'Conselho');
    await expect(council.getByRole('heading', { level: 2 }).first()).toHaveText(
      'Conselho do Feudo · 1 carta pendente',
    );
    const story = council.getByRole('article', { name: 'A estrangeira voltou' });
    await expect(council.getByRole('article').first()).toHaveAccessibleName('A estrangeira voltou');
    await expect(story).toContainText('Uma lembrança do Ano 1.');
    await expect(story).not.toContainText(/expira|prazo|Sem resposta/i);
    const card = council.getByRole('article', { name: 'A refeição dos pedreiros' });
    // As três respostas desta carta têm Eco (V6D-T2).
    await expect(card.locator('.card-remembered')).toHaveText(
      Array<string>(3).fill('O Conselho vai lembrar desta escolha.'),
    );

    const answer = story.getByRole('button', { name: 'Sentar à mesa com ela' });
    await answer.focus();
    await page.keyboard.press('Enter');
    await expect(story).toHaveCount(0);
    await expect(toasts(page)).toContainText('ouviu até tarde quem um dia abrigou');
    await expect(council.locator('.chronicle')).toContainText('ouviu até tarde');
    // O botão que tinha o foco saiu com a folha: quem usa o teclado continua na aba.
    await expect(council.locator('#council-title')).toBeFocused();

    // A paleta chega à segunda.
    await palette(page, 'Responder a uma lembrança');
    await expect(page.getByRole('dialog')).toContainText('Uma lembrança do Ano 1.');
    await page.getByRole('option', { name: /Sentar à mesa com ela/ }).click();
    await expect(council.getByRole('article', { name: 'O pão dos pedreiros' })).toHaveCount(0);
    await expect(tree(page).getByText('O pão dos pedreiros')).toHaveCount(0);
    expect(world.problems).toEqual([]);
  });

  test('sem rede, a resposta a uma lembrança não se perde: "Tentar de novo" reenvia a mesma', async ({
    context,
    world,
  }) => {
    const page = await world.open(context);
    await playNow(page);
    await world.control('memory', { tell: 1 });
    await world.passTime(MINUTE, page);
    await go(page, 'conselho', 'Conselho');
    const sent: string[] = [];
    let fail = true;
    await page.route('**/commands', async (route) => {
      sent.push((route.request().postDataJSON() as { commandId: string }).commandId);
      await (fail ? route.abort() : route.fallback());
    });
    const story = tab(page, 'Conselho').getByRole('article', { name: 'A estrangeira voltou' });
    await story.getByRole('button', { name: 'Sentar à mesa com ela' }).click();
    const retry = toasts(page).getByRole('button', { name: 'Tentar de novo' });
    await expect(retry).toBeVisible();
    fail = false;
    // O ciclo volta a achar o servidor antes de a ordem poder sair.
    await expect(story.getByRole('button').first()).toBeEnabled({ timeout: 15_000 });
    await retry.click();
    await expect(story).toHaveCount(0);
    expect(new Set(sent).size).toBe(1);
  });

  test('o rival tem nome e brasão no Exército, e o estandarte dele tomba', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(120_000);
    const page = await world.open(context);
    await playNow(page);
    const { warlord } = await serverView(page, request);
    const panel = tab(page, 'Exército').getByRole('region', { name: warlord!.name });
    await go(page, 'exercito', 'Exército');
    await expect(panel).toContainText(warlord!.text);
    await expect(panel.locator('.war-banner')).toHaveCount(1);
    await expect(panel.getByRole('button')).toHaveCount(0);
    await shot(page, panel, 'rival-de-pe-dark-1280-normal');
    await world.control('memory', { slain: true });
    await world.passTime(MINUTE, page);
    await expect(panel).toContainText('caiu diante de Pedra Alta');
    await everyLook(
      page,
      async (where, discreet) => {
        await go(page, 'exercito', 'Exército');
        await expect(panel.locator('.war-banner-fallen')).toHaveCount(discreet ? 0 : 1);
        await shot(page, panel, `rival-${where}`);
      },
      panel,
    ); // A tabela dos soldados já passa de 390 px sem o painel.
    expect(world.problems).toEqual([]);
  });

  test('a promessa se faz em Hoje e aparece no Reino, até se cumprir', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(120_000);
    const page = await world.open(context);
    await playNow(page);
    // Enquanto a janela dos Votos está aberta, só ela pede.
    await go(page, 'hoje', 'Hoje');
    await expect(page.getByTestId('promise-reminder')).toHaveCount(0);
    await world.passTime(25 * HOUR, page);
    const { promise } = await serverView(page, request);
    const reminder = page.getByTestId('promise-reminder');
    await expect(reminder).toContainText(promise!.reminder!);
    await shot(page, reminder, 'promessa-hoje');

    await go(page, 'reino', 'Reino');
    const panel = page.getByTestId('promise');
    await shot(page, panel, 'promessa-por-fazer');
    await panel.getByRole('button', { name: 'Ouvir as promessas' }).click();
    const dialog = page.getByRole('dialog');
    for (const option of promise!.options) {
      const row = dialog.getByRole('option', { name: new RegExp(option.label) });
      await expect(row).toContainText(option.goal);
      await expect(row).toContainText(option.title);
    }
    await shot(page, null, 'promessa-dialogo');
    const chosen = promise!.options.find((option) => option.id === 'openDoors')!;
    await dialog.getByRole('option', { name: new RegExp(chosen.label) }).click();
    await shot(page, null, 'promessa-confirmar');
    await dialog.getByRole('button', { name: 'Prometer ao povo' }).click();

    await expect(panel).toContainText(chosen.label);
    await expect(panel).toContainText('0 de');
    await expect(panel.getByRole('progressbar')).toBeVisible();
    await expect(panel.getByRole('button')).toHaveCount(0);
    await shot(page, panel, 'promessa-feita');
    await go(page, 'hoje', 'Hoje');
    await expect(reminder).toHaveCount(0);

    await world.control('memory', { kept: true });
    await world.passTime(MINUTE, page);
    await everyLook(page, async (where, discreet) => {
      await go(page, 'reino', 'Reino');
      await expect(panel).toContainText(`O povo diz ${chosen.title}`);
      await expect(panel.locator('.card-seal')).toHaveCount(discreet ? 0 : 1);
      await shot(page, panel, `promessa-cumprida-${where}`);
    });
    expect(world.problems).toEqual([]);
  });

  test('a volta curta diz o que houve e o que vem; sem nada de novo, só o que vem', async ({
    context,
    world,
  }) => {
    const first = await world.open(context);
    await playNow(first);
    await fief(first)
      .getByRole('listitem')
      .filter({ hasText: 'Habitações Nv1 → Nv2' })
      .getByRole('button', { name: 'Melhorar' })
      .click();
    await expect(fief(first).locator('.active-construction')).toContainText('Habitações → Nv2');
    await first.close();
    await world.passTime(3 * HOUR);
    const page = await world.open(context);
    await go(page, 'hoje', 'Hoje');
    const glance = page.getByTestId('short-return');
    await expect(glance).toContainText('os pedreiros ergueram as Habitações ao 2º nível.');
    await expect(glance).toContainText(/A seguir: .+ em .+\./);
    await shot(page, glance, 'volta-curta');
    await page.reload();
    await expect(tab(page, 'Hoje').getByText(/Nada de novo.+A seguir: .+ em .+\./)).toBeVisible();
    await expect(glance).toHaveCount(0);
  });

  test('a cena da fundação aparece uma vez, sem tomar o foco, e sai com Esc ou pelo botão', async ({
    context,
    world,
  }) => {
    const page = await world.open(context);
    await playNow(page);
    const scene = page.getByTestId('founding');
    await expect(scene).toBeVisible();
    await expect(scene.locator('.crest-niche')).toHaveCount(1);
    expect(await scene.evaluate((element) => element.contains(document.activeElement))).toBe(false);
    // Um diálogo aberto fica com o Esc; só o seguinte dispensa a cena.
    await page.keyboard.press('F1');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(scene).toBeVisible();
    await scene.getByRole('button', { name: 'Ver por onde começar' }).click();
    await expect(scene).toHaveCount(0);
    await expect(fief(page).getByRole('heading', { name: 'Objetivos' })).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.reload();
    await expect(fief(page).getByRole('heading', { name: 'Objetivos' })).toBeVisible();
    await expect(scene).toHaveCount(0);

    // As aparências: a marca é apagada para a cena voltar.
    const again = () =>
      page.evaluate(() => {
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith('lords.founding:')) localStorage.removeItem(key);
        }
      });
    await everyLook(page, async (where, discreet) => {
      await again();
      await page.reload();
      await expect(scene).toBeVisible();
      await expect(scene.locator('.art')).toHaveCount(discreet ? 0 : 1);
      await page.waitForTimeout(SHOTS === '' ? 0 : 500);
      await shot(page, null, `fundacao-${where}`);
    });
    await page.keyboard.press('Escape');
    await expect(scene).toHaveCount(0);
    expect(world.problems).toEqual([]);
  });

  test('a lembrança se lê em todos os temas e larguras', async ({ context, world }) => {
    test.setTimeout(120_000);
    const page = await world.open(context);
    await playNow(page);
    await world.control('memory', { tell: 1 });
    await world.control('council-deal', { cardId: 'masonsMeal' });
    await world.passTime(MINUTE, page);
    await everyLook(page, async (where, discreet) => {
      await go(page, 'hoje', 'Hoje');
      await shot(page, tab(page, 'Hoje').locator('.today'), `hoje-${where}`);
      await go(page, 'conselho', 'Conselho');
      const story = page.locator('.council-story');
      await expect(story).toBeVisible();
      await expect(story.locator('.card-ribbon')).toHaveCount(discreet ? 0 : 1);
      await expect(story.locator('.card-scene svg')).toHaveCount(discreet ? 0 : 1);
      await shot(page, story, `lembranca-${where}`);
      await shot(page, page.locator('.council-card').nth(1), `carta-lembrada-${where}`);
    });
    expect(world.problems).toEqual([]);
  });
});
