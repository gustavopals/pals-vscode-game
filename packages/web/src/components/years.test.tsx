import type { ViewState } from '@lotg/protocol';
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { beforeAll, describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { CardScene } from '../art/CardScene';
import { prepareScene } from '../art/lazyScene';
import { ArtMode } from '../art/mode';
import { drawScene } from '../art/panorama/scene';
import type { PanoramaProps } from '../art/panorama/types';
import { hasYearCard, yearCard, YearMedal } from '../art/YearArt';
import { art as anvils } from '../art/years/anvils';
import { art as comet } from '../art/years/comet';
import { art as fair } from '../art/years/fair';
import { art as harvests } from '../art/years/harvests';
import { art as pilgrims } from '../art/years/pilgrims';
import { art as river } from '../art/years/river';
import { art as weddings } from '../art/years/weddings';
import { art as wolf } from '../art/years/wolf';
import { drawMedal } from '../art/years/kit';
import type { YearArt } from '../art/years/types';
import { goldenView } from '../test-helpers';
import { Header } from './Header';
import { YearArrival, YearHeading, YearName, YearPanel, YearSign } from './Years';

const ART: Readonly<Record<string, YearArt>> = {
  wolf,
  fair,
  harvests,
  river,
  comet,
  pilgrims,
  anvils,
  weddings,
};
const sheets = import.meta.glob<string>('../{art,art/panorama,art/years}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const sheet = (name: string) =>
  Object.entries(sheets).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? '';
const artOf = (id: string) => ART[id]!;

const IDS = content.namedYears.map(({ id }) => id);
const SEASONS = ['spring', 'summer', 'autumn'] as const;
const CARDS = IDS.flatMap((id) => SEASONS.map((season) => `${id}-${season}`));
const actions = { order() {}, run() {}, playNow() {} };

type Years = NonNullable<ViewState['years']>;
const withYears = (years: Partial<Years>, year = 3): ViewState => ({
  ...goldenView,
  calendar: { ...goldenView.calendar, year },
  years: { current: null, sign: null, past: [], ...years },
});
const current = { id: 'wolf', title: 'Ano do Teste', text: 'Uma frase do servidor.' };
const discreet = (node: VNode) =>
  renderToString(<ArtMode.Provider value={false}>{node}</ArtMode.Provider>);

beforeAll(async () => {
  for (const scene of CARDS) {
    await prepareScene(yearCard(scene, 'spring'));
  }
});

describe('a arte dos anos', () => {
  const base: PanoramaProps = {
    season: 'spring',
    hour: 'day',
    mood: 'peace',
    levels: { townHall: 3, farm: 3, market: 3 },
    works: [],
    wall: { left: 'whole', center: 'whole', right: 'whole' },
    outposts: [],
    garrison: true,
    banner: { field: 'azure', metal: 'gold' },
    size: 'full',
  };

  it('todo ano do conteúdo tem glifo, medalhão, sinal e três cartas, sem repetir nenhum', () => {
    expect(new Set(IDS.map((id) => artOf(id).glyph.art)).size).toBe(8);
    expect(new Set(IDS.map((id) => drawMedal(artOf(id).medal).body)).size).toBe(8);
    expect(IDS.map((id) => artOf(id).sign.id)).toEqual(IDS);
    expect(CARDS.filter((scene) => !hasYearCard(scene))).toEqual([]);
    const cards = CARDS.map((scene) =>
      renderToString(<CardScene theme="court" season="spring" scene={scene} />),
    );
    expect(cards.filter((html) => !html.includes('<path'))).toEqual([]);
    expect(new Set(cards).size).toBe(24);
  });

  it('nenhum desenho tem número inválido, cor, estilo ou tinta que a folha não conheça', () => {
    const scenes = IDS.flatMap((id) =>
      (['peace', 'siege'] as const).flatMap((mood) =>
        (['day', 'night'] as const).flatMap((hour) =>
          (['spring', 'winter'] as const).map((season) => {
            const scene = drawScene({ ...base, mood, hour, season, year: artOf(id).sign });
            return scene.sky + scene.land + scene.live;
          }),
        ),
      ),
    );
    const all = [
      ...scenes,
      ...IDS.map((id) => drawMedal(artOf(id).medal).body),
      ...CARDS.map((scene) =>
        renderToString(<CardScene theme="court" season="spring" scene={scene} />),
      ),
    ].join('');
    expect(all).not.toMatch(/NaN|undefined|Infinity/);
    expect(all).not.toMatch(/\sstyle=|<style|<script|<text|#[0-9a-f]{3,8}["';]|rgb/i);
    const inks = new Set(all.match(/(?<=[" ])(p|st)-[a-z]+[0-9]?(?=[" ])/g));
    expect(inks.size).toBeGreaterThan(40);
    const css = sheet('panorama.css');
    expect([...inks].filter((ink) => !css.includes(`.${ink} {`))).toEqual([]);
    const tints = sheet('gameIcon.css');
    expect(IDS.filter((id) => !tints.includes(`.gi-${artOf(id).glyph.tint} {`))).toEqual([]);
  });

  it('o ano só acrescenta à cena: o resto do feudo fica onde estava', () => {
    const plain = drawScene(base);
    for (const id of IDS) {
      const scene = drawScene({ ...base, year: artOf(id).sign });
      expect(scene.fall, id).toBe(plain.fall);
      expect(scene.clouds, id).toBe(plain.clouds);
      expect(scene.sky + scene.land + scene.live, id).not.toBe(plain.sky + plain.land + plain.live);
    }
  });

  it.each([
    undefined,
    'dragon-spring',
    'wolf',
    'wolf-winter',
    'wolf-spring-x',
    'constructor-spring',
  ])('carta %s: cai na cena do tema', (scene) => {
    const html = renderToString(<CardScene theme="court" season="spring" scene={scene} />);
    expect(html).toContain('data-scene="court"');
  });
});

describe('o ano na tela', () => {
  it('sem anos com nome, nada muda', () => {
    const view: ViewState = { ...goldenView };
    delete view.years;
    expect(renderToString(<YearName view={view} />)).toBe('');
    expect(renderToString(<YearSign view={view} />)).toBe('');
    expect(renderToString(<YearPanel view={view} />)).toBe('');
    expect(renderToString(<YearHeading year={null} />)).toBe('');
  });

  it('o cabeçalho dá o nome e a frase; a placa os repete só para os olhos', () => {
    const view = withYears({ current });
    const html = renderToString(<Header view={view} elapsed={0} plate />);
    expect(html).toContain('data-tip="Uma frase do servidor."');
    expect(html).toMatch(/class="year-plate" aria-hidden="true"/);
    expect(renderToString(<Header view={view} elapsed={0} />)).not.toContain('year-plate');
  });

  it('o sinal é o mesmo para os oito anos: só a frase muda, e nada diz qual é', () => {
    const drawn = content.namedYears.map(({ sign }) => {
      const view = withYears({ sign: sign.text }, 2);
      const html = [
        <Header view={view} elapsed={0} plate />,
        <YearSign view={view} />,
        <YearPanel view={view} />,
      ]
        .map((node) => renderToString(node))
        .join('');
      expect(html).toContain(sign.text);
      return html.replaceAll(sign.text, '');
    });
    expect(new Set(drawn).size).toBe(1);
    expect(drawn[0]).toContain('data-year="blank"');
    for (const { id, title } of content.namedYears) {
      expect(drawn[0]).not.toContain(title);
      expect(drawn[0]).not.toMatch(new RegExp(`["' -]${id}["' -]`));
    }
  });

  it('um ano que esta versão não conhece, ou sem id, ganha o emblema de reserva', () => {
    for (const id of ['dragon', 'constructor', undefined]) {
      expect(renderToString(<YearMedal id={id} />)).toContain('data-year="blank"');
    }
    const old = { title: current.title, text: current.text };
    expect(renderToString(<YearPanel view={withYears({ current: old })} />)).toContain(
      'Ano do Teste',
    );
  });

  it('o Reino lista os anos que passaram, e a chegada tem nome e como sair', () => {
    const view = withYears({ current, past: [{ id: 'fair', year: 3, title: 'Ano Velho' }] }, 4);
    const panel = renderToString(<YearPanel view={view} />);
    expect(panel).toContain('Ano Velho');
    expect(panel).toContain('data-year="fair"');
    const arrival = renderToString(<YearArrival view={view} actions={actions} />);
    expect(arrival).toContain('Começa o Ano 4');
    expect(arrival).toContain('aria-labelledby="year-arrival-title"');
  });

  it('no modo discreto fica o texto, sem desenho nenhum', () => {
    const view = withYears({ current, sign: 'Um sinal.' });
    for (const node of [
      <YearName view={view} />,
      <YearSign view={view} />,
      <YearPanel view={view} />,
      <YearArrival view={view} actions={actions} />,
    ]) {
      expect(discreet(node)).not.toMatch(/<svg|data-year/);
    }
    expect(discreet(<YearPanel view={view} />)).toContain('Uma frase do servidor.');
  });

  it('todo movimento da chegada pede licença: sistema e chave do jogo', () => {
    const css = sheet('years.css');
    const still = css.replace(
      /@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/,
      '',
    );
    expect(css).toContain('.lively .year-stage');
    expect(still).not.toMatch(/animation|transition/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb/i);
  });
});
