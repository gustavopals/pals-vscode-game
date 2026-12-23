import { renderToString } from 'preact-render-to-string';
import { beforeAll, describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { CouncilCard } from '../components/CouncilCard';
import { mealCard } from '../test-helpers';
import { BuildingMiniature, miniature } from './BuildingMiniature';
import { CardScene, cardScene, hasScene } from './CardScene';
import { prepareScene } from './lazyScene';
import { ArtMode } from './mode';
import { CROPS } from './scenes/miniature';

const sheets = import.meta.glob<string>('../{art,art/panorama,theme}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const sheet = (name: string) =>
  Object.entries(sheets).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? '';
const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
const THEMES = content.ART_THEME_IDS;

const scene = (theme: string, season: (typeof SEASONS)[number] = 'summer') =>
  renderToString(<CardScene theme={theme} season={season} />);
const card = (theme: string | undefined, art = true) => {
  return renderToString(
    <ArtMode.Provider value={art}>
      <CouncilCard
        card={{ ...mealCard, theme } as typeof mealCard}
        elapsed={0}
        readOnly={false}
        answering={false}
        actions={{ order() {}, run() {}, playNow() {} }}
        season="summer"
      />
    </ArtMode.Provider>,
  );
};

beforeAll(async () => {
  for (const theme of THEMES) {
    for (const season of SEASONS) {
      await prepareScene(cardScene(theme, season));
    }
  }
  for (const building of content.BUILDING_IDS) {
    await prepareScene(miniature(building));
  }
});

// O desenho da Academia vem com a tela dela (V7D-T3): até lá, o app a mostra sem figura.
const DRAWN = content.BUILDING_IDS.filter((id) => id !== 'academy');

describe('as cenas das cartas', () => {
  it('há uma cena, diferente das outras, para cada tema do conteúdo', () => {
    expect(THEMES.filter((theme) => !hasScene(theme))).toEqual([]);
    expect(new Set(THEMES.map((theme) => scene(theme))).size).toBe(THEMES.length);
  });

  it('o SVG não tem número inválido, cor, estilo, script nem texto, e é enfeite', () => {
    const drawings = [
      ...THEMES.flatMap((theme) => SEASONS.map((season) => scene(theme, season))),
      ...DRAWN.map((id) => renderToString(<BuildingMiniature building={id} />)),
    ];
    for (const html of drawings) {
      expect(html).toContain('<path');
      expect(html).not.toMatch(/NaN|undefined|Infinity/);
      expect(html).not.toMatch(/\sstyle=|<style|<script|<text|#[0-9a-f]{3,8}["';]|rgb/i);
      expect(html).toMatch(/^<(div|span) [^>]*aria-hidden="true"/);
    }
    // Toda tinta usada existe na folha do panorama.
    const css = sheet('panorama.css');
    const inks = new Set(drawings.join('').match(/(?<=[" ])(p|st)-[a-z]+[0-9]?(?=[" ])/g));
    expect(inks.size).toBeGreaterThan(30);
    expect([...inks].filter((ink) => !css.includes(`.${ink} {`))).toEqual([]);
  });

  it('cada cena tem ids próprios: duas cartas à vista não trocam de céu', () => {
    const ids = THEMES.map((theme) => /id="([^"]+)"/.exec(scene(theme))?.[1]);
    expect(new Set(ids).size).toBe(THEMES.length);
    for (const theme of THEMES) {
      const html = scene(theme);
      for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) {
        expect(html).toContain(`id="${id}"`);
      }
    }
  });

  it('o mesmo tema ou edifício duas vezes na página não repete id', async () => {
    await prepareScene(miniature('farm'));
    const html = renderToString(
      <div>
        <CardScene theme="court" season="summer" />
        <CardScene theme="court" season="summer" />
        <BuildingMiniature building="farm" />
        <BuildingMiniature building="farm" />
      </div>,
    );
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    expect(ids.length).toBeGreaterThan(30);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) {
      expect(ids).toContain(id);
    }
  });

  it('a neve só aparece no inverno', () => {
    for (const theme of ['works', 'wilds', 'road']) {
      expect(scene(theme, 'summer')).not.toMatch(/p-snow[" ]/);
      expect(scene(theme, 'winter')).toMatch(/p-snow[" ]/);
    }
  });

  it('todo edifício do conteúdo tem miniatura; um que o app não conhece fica sem desenho', async () => {
    expect(Object.keys(CROPS).sort()).toEqual([...DRAWN].sort());
    await prepareScene(miniature('zepelim'));
    expect(renderToString(<BuildingMiniature building="zepelim" />)).not.toContain('<svg');
  });
});

describe('a folha da carta', () => {
  it('com tema: lacre, cantos e cena antes do texto; as opções ficam fora da cena', () => {
    const html = card('harvest');
    expect(html).toContain('data-scene="harvest"');
    expect(html).toContain('card-seal');
    expect(html.match(/<svg [^>]*card-corner /g)).toHaveLength(4);
    const lead = html.slice(html.indexOf('card-lead'), html.indexOf('<ul'));
    expect(lead).toContain('card-text');
    expect(lead).not.toContain('card-choice');
  });

  it.each([undefined, 'dragoes', 'constructor'])(
    'tema %s: a moldura simples, sem cena',
    (theme) => {
      const html = card(theme);
      expect(html).toContain('card-seal');
      expect(html).not.toContain('card-scene');
      expect(html).toContain(mealCard.text);
    },
  );

  it('no modo discreto não há arte nenhuma, e o texto é o mesmo', () => {
    const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    const html = card('harvest', false);
    expect(html).not.toMatch(/<svg|class="art/);
    expect(text(html).trim()).toBe(text(card('harvest')).trim());
  });

  it('cards.css não tem cor nem movimento, e cada variável existe nos três temas', () => {
    const css = sheet('cards.css').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|animation|transition/i);
    const used = new Set(css.match(/--vscode-[\w-]+/g));
    expect(used.size).toBeGreaterThan(8);
    for (const name of used) {
      expect(sheet('themes.css').split(`${name}:`).length - 1, name).toBeGreaterThanOrEqual(3);
    }
  });
});

it('o Salão da obra tem o porte do nível de destino: madeira, solar e castelo', async () => {
  const bodies = await Promise.all(
    [1, 4, 7].map(async (level) => (await miniature('townHall', level).load())?.body),
  );
  expect(new Set(bodies).size).toBe(3);
  // Os outros edifícios têm um desenho só, guardado uma vez.
  expect(miniature('farm', 2).key).toBe(miniature('farm', 7).key);
});
