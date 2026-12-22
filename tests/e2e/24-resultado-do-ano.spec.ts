import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import type { Locator, Page } from '@playwright/test';

import {
  API,
  applyTheme,
  expect,
  lowContrast,
  MINUTE,
  overflow,
  palette,
  playNow,
  serverView,
  session,
  test,
  toasts,
} from './helpers';

const captureDir = process.env.LOTG_T2_CAPTURE_DIR?.trim() ?? '';
const SEED = 'prova-e2e-resultado';
const LINK = `/#/nova?seed=${SEED}&pace=1&difficulty=lord&scenario=standard&extra=1`;
const SIZES = [
  { name: '1280', width: 1280, height: 900 },
  { name: '390', width: 390, height: 844 },
] as const;

async function capture(target: Page | Locator, name: string): Promise<void> {
  if (captureDir === '') return;
  await mkdir(captureDir, { recursive: true });
  await target.screenshot({ path: join(captureDir, `${name}.png`) });
}

const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

test.describe('24 · Copiar o resultado do ano (V6A-T2)', () => {
  test('o link abre a mesma prova, o texto traz o resultado e o feudo atual só é arquivado depois do aviso', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(120_000);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    // 1. Quem recebe o link vê tudo preenchido, com o parâmetro desconhecido explicado.
    const page = await world.open(context, LINK);
    const welcome = page.getByRole('tabpanel', { name: 'Boas-vindas' });
    const note = welcome.getByTestId('welcome-link');
    await expect(note).toContainText('Você chegou por um link');
    await expect(note).toContainText('parâmetro desconhecido');
    await expect(welcome.getByLabel('Semente (opcional)')).toHaveValue(SEED);
    await expect(welcome.getByRole('radio', { name: /^Senhor/ })).toBeChecked();
    await expect(welcome.getByRole('radio', { name: /^Normal/ })).toBeChecked();
    await expect(welcome.getByRole('radio', { name: /^Terras do Feudo/ })).toBeChecked();
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height });
      for (const theme of ['dark', 'light'] as const) {
        await applyTheme(page, theme);
        await expect(welcome.getByTestId('welcome-link')).toBeVisible();
        await expect.poll(() => lowContrast(page)).toEqual([]);
        expect((await overflow(page)).page).toBeLessThanOrEqual(0);
        await capture(page, `formulario-do-link-${size.name}-${theme}`);
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await applyTheme(page, 'dark');
    await welcome.getByLabel('Como devemos chamar quem governa?').fill('Gustavo');
    await welcome.getByRole('button', { name: 'Jogar agora' }).click();
    await expect(page.getByRole('heading', { name: 'Pedra Alta', level: 1 })).toBeVisible();
    expect((await serverView(page, request)).seed).toBe(SEED);
    const found = await session(page);
    const games = (await (
      await request.get(`${API}/v1/games`, { headers: found.headers })
    ).json()) as {
      games: { timeScale: number; difficulty: string }[];
    };
    expect(games.games[0]).toMatchObject({ timeScale: 1, difficulty: 'lord' });

    // 2. Sem ano encerrado, o botão existe e fica desabilitado; a paleta nem o oferece.
    await palette(page, 'Abrir a Crônica');
    const chronicle = page.getByRole('tabpanel', { name: 'Crônica' });
    await expect(
      chronicle.getByRole('button', { name: 'Copiar o resultado do ano' }),
    ).toBeDisabled();

    // 3. Fecha o Ano 1.
    let view = await serverView(page, request);
    while (view.calendar.year === 1) {
      await world.passTime(view.calendar.secondsToNextSeason * 1000 + MINUTE, page);
      view = await serverView(page, request);
    }
    await chronicle.getByLabel('Ano', { exact: true }).selectOption('1');
    const copy = chronicle.getByRole('button', { name: 'Copiar o resultado do ano' });
    await expect(copy).toBeEnabled();
    await palette(page, 'Silenciar notificações');
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height });
      for (const theme of ['dark', 'light'] as const) {
        await applyTheme(page, theme);
        await chronicle.getByLabel('Ano', { exact: true }).selectOption('1');
        await expect(copy).toBeVisible();
        await copy.scrollIntoViewIfNeeded();
        await expect.poll(() => lowContrast(page)).toEqual([]);
        expect((await overflow(page)).page).toBeLessThanOrEqual(0);
        await capture(page, `botao-copiar-${size.name}-${theme}`);
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await applyTheme(page, 'dark');
    await chronicle.getByLabel('Ano', { exact: true }).selectOption('1');

    // 4. Copia: o texto traz o resultado e o link que reproduz a mesma prova.
    await chronicle.getByRole('button', { name: 'Copiar o resultado do ano' }).click();
    await expect(toasts(page)).toContainText('copiado');
    const text = await clipboard(page);
    const lines = text.split('\n');
    expect(lines[0]).toBe('Pedra Alta fechou o Ano 1 em Lords of the Guild.');
    expect(lines[1]).toMatch(/^Renome: \d+ pontos\.$/);
    expect(lines[2]).toMatch(/^Cerco: .+\.$/);
    expect(lines.some((line) => line.startsWith('Feitos: '))).toBe(true);
    expect(lines).toContain('Votos: nenhum.');
    expect(text).not.toContain('Gustavo');
    const url = /Governe a mesma terra: (\S+)$/.exec(text)?.[1];
    const origin = new URL(page.url()).origin;
    expect(url).toBe(`${origin}/#/nova?seed=${SEED}&pace=1&difficulty=lord&scenario=standard`);
    const ended = view.calendar.completedYears;
    expect(ended).toContain(1);

    // 5. Abrir o link com um feudo ativo: o aviso do arquivamento vem antes, com tudo preenchido.
    await page.goto(url!.slice(origin.length));
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Começar uma nova partida?');
    const detail = dialog.locator('#dialog-detail');
    await expect(detail.locator('p').first()).toContainText('Aceitar arquiva o feudo atual');
    await expect(detail).toContainText('Senhor');
    await expect(detail).toContainText('Terras do Feudo');
    await expect(detail).toContainText(`Semente: ${SEED}.`);
    await capture(page, 'confirmacao-do-link-1280-dark');
    await dialog.getByRole('button', { name: 'Começar outro feudo' }).click();
    await dialog.getByRole('textbox').fill('Vale do Link');
    await dialog.getByRole('button', { name: 'Fundar o feudo' }).click();
    await expect(page.getByRole('heading', { name: 'Vale do Link', level: 1 })).toBeVisible();
    const again = await serverView(page, request);
    expect(again.seed).toBe(SEED);
    expect(again.map.scenario).toBe('standard');
    const second = await session(page);
    const list = (await (
      await request.get(`${API}/v1/games`, { headers: second.headers })
    ).json()) as {
      games: { status: string; timeScale: number; difficulty: string }[];
    };
    expect(list.games.filter((game) => game.status === 'active')).toHaveLength(1);
    expect(list.games.find((game) => game.status === 'active')).toMatchObject({
      timeScale: 1,
      difficulty: 'lord',
    });

    // 6. Serra do Ferro sem Legado suficiente explica por quê e cai no cenário padrão.
    await page.goto(`/#/nova?seed=${SEED}&scenario=ironRidge&pace=0.5&difficulty=impossivel`);
    await expect(dialog).toContainText('Começar uma nova partida?');
    await expect(detail).toContainText('Serra do Ferro está trancado');
    await expect(detail).toContainText('Requer 200 pontos de Legado na conta.');
    await expect(detail).toContainText('Terras do Feudo');
    await expect(detail).toContainText('dificuldade desconhecida');
    await expect(detail).toContainText('Tranquilo');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    expect(world.problems).toEqual([]);
  });

  test('com a área de transferência negada, o texto aparece selecionado e com o foco', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(90_000);
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error('negado')) },
      });
    });
    const page = await world.open(context);
    await playNow(page);
    let view = await serverView(page, request);
    while (view.calendar.year === 1) {
      await world.passTime(view.calendar.secondsToNextSeason * 1000 + MINUTE, page);
      view = await serverView(page, request);
    }
    await palette(page, 'Silenciar notificações');
    await palette(page, 'Copiar o resultado do ano');
    const dialog = page.getByRole('dialog', { name: 'Copie o texto à mão' });
    const field = dialog.getByRole('textbox', { name: 'Resultado do ano' });
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(/Renome: \d+ pontos\./);
    expect(
      await field.evaluate((el: HTMLTextAreaElement) => [
        el.selectionStart,
        el.selectionEnd === el.value.length,
        el.readOnly,
      ]),
    ).toEqual([0, true, true]);
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.width, height: size.height });
      for (const theme of ['dark', 'light'] as const) {
        await applyTheme(page, theme);
        await palette(page, 'Copiar o resultado do ano');
        await expect(dialog).toBeVisible();
        await expect.poll(() => lowContrast(page)).toEqual([]);
        await capture(page, `copia-negada-${size.name}-${theme}`);
        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
      }
    }
    expect(world.problems).toEqual([]);
  });
});
