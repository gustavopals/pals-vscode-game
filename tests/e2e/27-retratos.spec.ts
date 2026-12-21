import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Locator, Page } from '@playwright/test';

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
} from './helpers';

// Os retratos dos heróis (V6B-T4): na ficha, na Taverna e nas expedições; nenhum no modo discreto.

/** Onde ficam as capturas de quem revisa a tela, fora do repositório. */
const SHOTS = process.env.LOTG_ART_CAPTURE_DIR?.trim() ?? '';

async function shot(page: Page, target: Locator, name: string): Promise<void> {
  if (SHOTS === '') {
    return;
  }
  mkdirSync(SHOTS, { recursive: true });
  // Rola só o conteúdo da aba: `scrollIntoView` moveria também a bancada.
  await target.evaluate((element) => {
    const content = document.querySelector('.editor-content')!;
    const header = document.querySelector('.editor-content .header')!;
    const stuck = getComputedStyle(header).position === 'sticky' ? header.clientHeight : 0;
    content.scrollTop += element.getBoundingClientRect().top - content.getBoundingClientRect().top;
    content.scrollTop -= stuck + 8;
  });
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

async function setDiscreet(page: Page, discreetMode: boolean): Promise<void> {
  await page.evaluate((on) => {
    const saved = JSON.parse(localStorage.getItem('lords.preferences') ?? '{}') as object;
    localStorage.setItem('lords.preferences', JSON.stringify({ ...saved, discreetMode: on }));
  }, discreetMode);
}

const guild = (page: Page) => page.getByRole('tabpanel', { name: 'Guilda' });

/** Logo depois de uma recarga o app ainda corrige o endereço: a ida é tentada de novo. */
async function goGuild(page: Page): Promise<void> {
  await expect(async () => {
    await page.goto('/#/guilda');
    await expect(guild(page)).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

test.describe('Retratos', () => {
  test('a equipe, os candidatos e as expedições têm retrato; o mesmo herói tem o mesmo rosto em outra carga; o modo discreto não tem nenhum', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(180_000);
    world.seed('retratos-e2e');
    const page = await world.open(context);
    const chunks: string[] = [];
    page.on('request', (outgoing) => {
      if (/PortraitArt/.test(outgoing.url())) {
        chunks.push(outgoing.url());
      }
    });
    await playNow(page);
    await world.raise('townHall', 3);
    await world.raise('tavern', 1);
    await world.raise('guild', 3);
    await world.stock('gold', 900);
    const classes = ['warrior', 'archer', 'mage', 'cleric'] as const;
    for (const [index, name] of ['Aldo', 'Berta', 'Caio', 'Dora', 'Enzo', 'Frida'].entries()) {
      await world.hero(name, { classId: classes[index % 4]!, level: 3 });
    }
    await world.passTime(MINUTE, page);
    // O desenho só é baixado quando há retrato na tela.
    expect(chunks).toEqual([]);
    await goGuild(page);

    const team = guild(page).getByRole('list', { name: 'A equipe' });
    const candidates = guild(page).getByRole('list', { name: 'Candidatos' });
    await expect(team.locator('svg.portrait')).toHaveCount(6);
    expect(chunks.length).toBeGreaterThan(0);

    // Uma equipe parte: os rostos dela ficam ao lado do nome da expedição.
    const patrol = guild(page).locator('[data-destination="patrol"]');
    await patrol.getByText('Montar a equipe').click();
    await expect(patrol.locator('.choice-option svg.portrait')).toHaveCount(6);
    await patrol.getByRole('button', { name: /^Enviar/ }).click();
    const away = guild(page).getByRole('list', { name: 'Fora do feudo' });
    await expect(away.locator('svg.portrait')).not.toHaveCount(0);

    const view = await serverView(page, request);
    const faces = () => team.locator('svg.portrait').evaluateAll((all) => all.map((svg) => svg.outerHTML)); // prettier-ignore
    const drawn = await faces();
    expect(new Set(drawn).size).toBe(6);

    for (const discreet of [false, true]) {
      await setDiscreet(page, discreet);
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        for (const theme of THEMES) {
          await applyTheme(page, theme);
          await goGuild(page);
          const where = `${theme}-${width}-${discreet ? 'discreto' : 'normal'}`;
          for (const hero of view.guild.heroes) {
            await expect(team).toContainText(hero.look!.description);
          }
          if (discreet) {
            await expect(page.locator('.editor-content .art, .portrait-box')).toHaveCount(0);
          } else {
            await expect(team.locator('svg.portrait')).toHaveCount(6);
            expect(await faces(), where).toEqual(drawn);
            await expect(candidates.locator('svg.portrait')).toHaveCount(view.tavern.offers.length);
            // O retrato não estica a ficha nem empurra o botão para baixo do nome.
            const row = team.getByRole('listitem').first();
            const [sheet, button] = await Promise.all([
              row.boundingBox(),
              row.getByRole('button', { name: /^Dispensar/ }).boundingBox(),
            ]);
            expect(button!.x + button!.width, where).toBeGreaterThan(sheet!.x + sheet!.width - 12);
            expect(button!.y - sheet!.y, where).toBeLessThan(60);
          }
          await patrol.getByText('Montar a equipe').click();
          expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
          expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
          await shot(page, guild(page).locator('#heroes-title'), `guilda-${where}`);
          await shot(page, candidates, `taverna-${where}`);
          await shot(page, away, `expedicao-${where}`);
          await shot(page, patrol, `montagem-${where}`);
        }
      }
    }
    expect(world.problems).toEqual([]);
  });
});
