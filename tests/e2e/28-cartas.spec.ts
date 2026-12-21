import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import type { Locator, Page } from '@playwright/test';

import {
  API,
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

// As cartas com cena (V6B-T5): moldura, lacre e cena por tema no Conselho e na encruzilhada, e as
// miniaturas das obras; nada disso no modo discreto.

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

const tab = (page: Page, name: string) => page.getByRole('tabpanel', { name });

/** Logo depois de uma recarga o app ainda corrige o endereço: a ida é tentada de novo. */
async function go(page: Page, path: string, name: string): Promise<void> {
  await expect(async () => {
    await page.goto(`/#/${path}`);
    await expect(tab(page, name)).toBeVisible({ timeout: 1_000 });
  }).toPass();
}

/** Uma carta de cada tema: o tema vem do servidor, pelo catálogo. */
const DEALT = [
  'harvestFeast',
  'masonsMeal',
  'itinerantMerchant',
  'springNews',
  'firstRecruit',
  'northernCrows',
  'kingsTax',
  'moreMouths',
];

test.describe('Cartas com cena', () => {
  test('cada tema baixa a sua cena; a folha, a encruzilhada e as obras têm arte, menos no modo discreto', async ({
    context,
    world,
    request,
  }) => {
    test.setTimeout(240_000);
    world.seed('cartas-e2e');
    const page = await world.open(context);
    const chunks = new Set<string>();
    page.on('request', (outgoing) => {
      const name = /\/assets\/(harvest|works|market|hearth|war|wilds|court|road)-[^/]*\.js/.exec(
        outgoing.url(),
      )?.[1];
      if (name !== undefined) {
        chunks.add(name);
      }
    });
    await playNow(page);
    await world.hero('Aldo', { classId: 'warrior', level: 3 });
    const deal = async (cardId: string) => {
      const response = await request.post(`${API}/__test/council-deal`, { data: { cardId } });
      expect(response.ok()).toBe(true);
    };
    await deal('harvestFeast');
    await world.passTime(MINUTE, page);
    expect([...chunks]).toEqual([]);
    await go(page, 'conselho', 'Conselho');
    const council = tab(page, 'Conselho');
    await expect(council.locator('.card-scene svg')).toHaveCount(1);
    // Só o tema da carta à vista foi baixado.
    expect([...chunks]).toEqual(['harvest']);

    for (const cardId of DEALT.slice(1)) {
      await deal(cardId);
    }
    expect((await request.post(`${API}/__test/crossroads`, { data: {} })).ok()).toBe(true);
    await world.passTime(MINUTE, page);
    const view = await serverView(page, request);
    expect(new Set(view.council.pending.map((card) => card.theme)).size).toBe(8);

    for (const discreet of [false, true]) {
      await setDiscreet(page, discreet);
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        for (const theme of THEMES) {
          await applyTheme(page, theme);
          const where = `${theme}-${width}-${discreet ? 'discreto' : 'normal'}`;
          const check = async () => {
            expect(await lowContrast(page), `contraste: ${where}`).toEqual([]);
            expect(await overflow(page), `transbordo: ${where}`).toEqual({ page: 0, content: 0 });
          };

          await go(page, 'conselho', 'Conselho');
          for (const card of view.council.pending) {
            const sheet = council.getByRole('article', { name: card.title });
            await expect(sheet.getByRole('button')).toHaveCount(card.options.length);
            if (discreet) {
              continue;
            }
            await expect(sheet.locator(`[data-scene="${card.theme}"] svg`)).toHaveCount(1);
            // As opções vêm depois da cena, na largura toda da folha.
            const [scene, options, box] = await Promise.all([
              sheet.locator('.card-scene').boundingBox(),
              sheet.locator('.card-options').boundingBox(),
              sheet.boundingBox(),
            ]);
            expect(options!.y, where).toBeGreaterThan(scene!.y + scene!.height);
            expect(options!.width, where).toBeGreaterThan(box!.width - 70);
            if (theme === 'light' || card.theme === 'court') {
              await shot(page, sheet, `carta-${card.theme}-${where}`);
            }
          }
          if (discreet) {
            await expect(page.locator('.editor-content .art')).toHaveCount(0);
            await shot(page, council.getByRole('article').first(), `carta-${where}`);
          }
          await check();

          await go(page, 'guilda', 'Guilda');
          const fork = tab(page, 'Guilda').locator('[data-crossroads]');
          await expect(fork.getByRole('button').first()).toBeVisible();
          await expect(fork.locator('.card-scene svg')).toHaveCount(discreet ? 0 : 1);
          await shot(page, fork, `encruzilhada-${where}`);
          await check();

          await go(page, 'feudo', 'Feudo');
          const works = tab(page, 'Feudo').locator('.upgrade');
          await expect(works.first()).toBeVisible();
          await expect(works.locator('.miniature svg')).toHaveCount(
            discreet ? 0 : await works.count(),
          );
          // Em coluna estreita a miniatura some; em nenhuma largura um custo passa sob o botão.
          await expect(works.locator('.miniature').first()).toBeVisible({
            visible: !discreet && width === 1280,
          });
          const covered = await works.evaluateAll((rows) =>
            rows.flatMap((row) => {
              const left = row.querySelector('.upgrade-actions')!.getBoundingClientRect().left;
              return [...row.querySelectorAll('.chip')]
                .filter((chip) => chip.getBoundingClientRect().right > left)
                .map((chip) => chip.textContent);
            }),
          );
          expect(covered, where).toEqual([]);
          await shot(page, tab(page, 'Feudo').getByRole('heading', { name: 'Construções' }), `obras-${where}`); // prettier-ignore
          await check();
        }
      }
    }
    expect(world.problems).toEqual([]);
  });

  test('a cena não é refeita no tique do relógio', async ({ context, world, request }) => {
    const page = await world.open(context);
    await playNow(page);
    await request.post(`${API}/__test/council-deal`, { data: { cardId: 'masonsMeal' } });
    await world.passTime(MINUTE, page);
    await go(page, 'conselho', 'Conselho');
    const svg = page.locator('.card-scene svg');
    await expect(svg).toHaveCount(1);
    await svg.evaluate((element) => {
      const seen = window as unknown as { redrawn: number };
      seen.redrawn = 0;
      new MutationObserver((changes) => (seen.redrawn += changes.length)).observe(
        element.closest('.card-scene')!,
        { childList: true, subtree: true, attributes: true },
      );
    });
    await page.waitForTimeout(3_500);
    expect(await page.evaluate(() => (window as unknown as { redrawn: number }).redrawn)).toBe(0);
  });
});
