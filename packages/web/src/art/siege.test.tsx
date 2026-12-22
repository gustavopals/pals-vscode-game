import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

import type { WingState } from './panorama/types';
import { drawSiege, siegeKey } from './siege/scene';
import type { SiegeSceneProps } from './siege/types';
import { SiegeScene, siegeDrawing, WaveMedal } from './SiegeArt';

const sheets = import.meta.glob<string>('../{art,art/siege,art/panorama,theme}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const sheet = (name: string) =>
  Object.entries(sheets).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? '';

const base: SiegeSceneProps = {
  size: 'wide',
  moment: 'beasts',
  hour: 'day',
  season: 'winter',
  wall: 'stone',
  wings: { left: 'whole', center: 'whole', right: 'whole' },
  hall: 4,
  garrison: true,
  banner: { field: 'azure', metal: 'gold' },
};
const MOMENTS = ['before', 'sighted', 'beasts', 'longNight', 'victory', 'slain', 'fall'] as const;
const WALLS = ['none', 'wood', 'stone'] as const;
const STATES: WingState[] = ['whole', 'cracked', 'breached'];
const every: SiegeSceneProps[] = (['wide', 'tall'] as const).flatMap((size) =>
  MOMENTS.flatMap((moment) =>
    WALLS.flatMap((wall) =>
      (['dawn', 'day', 'dusk', 'night'] as const).flatMap((hour, i) =>
        [1, 8].map((hall) => ({
          ...base,
          size,
          moment,
          wall,
          hour,
          hall,
          season: i % 2 ? 'winter' : 'spring',
          wings: {
            left: STATES[i % 3]!,
            center: STATES[(i + 1) % 3]!,
            right: STATES[(i + 2) % 3]!,
          },
        })),
      ),
    ),
  ),
);
const markup = (props: SiegeSceneProps) => renderToString(<SiegeScene {...props} crest={null} />);
const elements = (html: string) => (html.match(/<[a-z]/g) ?? []).length;

describe('a cena do Cerco', () => {
  it('desenha todo momento sem número inválido, cor nem estilo, e cabe no teto', () => {
    for (const props of every) {
      const html = markup(props);
      expect(html).not.toMatch(/NaN|undefined|Infinity/);
      expect(html).not.toMatch(/\sstyle=|<style|<script|#[0-9a-f]{3,8}["';]|rgb/i);
      expect(elements(html), siegeKey(props)).toBeLessThan(props.size === 'wide' ? 1500 : 900);
    }
  });

  it('só usa as tintas do panorama, e nenhuma folha dela cria cor', () => {
    const html = [...every.map(markup), ...([1, 2, 3] as const).map((wave) => renderToString(<WaveMedal wave={wave} crest={null} />))].join(''); // prettier-ignore
    const used = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(' ')));
    const paints = [...used].filter((name) => /^(p|st)-/.test(name));
    expect(paints.length).toBeGreaterThan(15);
    expect(paints.filter((name) => !sheet('panorama.css').includes(`.${name} {`))).toEqual([]);
    const css = sheet('siege.css') + sheet('siegeArt.css');
    expect(css.length).toBeGreaterThan(1000);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgb/i);
    const variables = [...css.matchAll(/var\((--vscode-[\w-]+)/g)].map((match) => match[1]!);
    expect(variables.filter((name) => !sheet('themes.css').includes(`${name}:`))).toEqual([]);
  });

  it('cada momento é outra cena, e o leitor de tela não a lê', () => {
    expect(new Set(MOMENTS.map((moment) => markup({ ...base, moment }))).size).toBe(7);
    expect(markup(base)).toMatch(/^<div [^>]*aria-hidden="true"/);
  });

  it('mostra os três estados de cada ala, em madeira e em pedra', () => {
    for (const wall of ['wood', 'stone'] as const) {
      for (const wing of ['left', 'center', 'right'] as const) {
        const drawn = STATES.map(
          (state) => drawSiege({ ...base, wall, wings: { ...base.wings, [wing]: state } }).back,
        );
        expect(new Set(drawn).size, `${wall}, ${wing}`).toBe(3);
      }
    }
  });

  it('só neva no inverno', () => {
    expect(drawSiege(base).fall).not.toBe('');
    expect(drawSiege({ ...base, season: 'spring' }).fall).toBe('');
  });

  it('não é refeita sem novidade, e é refeita quando algo muda', () => {
    const props = { ...base, crest: null };
    const component = new SiegeScene(props, undefined);
    component.props = props;
    const copy = JSON.parse(JSON.stringify(props)) as typeof props;
    expect(component.shouldComponentUpdate(copy)).toBe(false);
    expect(siegeDrawing(copy)).toBe(siegeDrawing(base));
    for (const change of [
      { moment: 'longNight' },
      { hour: 'night' },
      { season: 'spring' },
      { wall: 'wood' },
      { wings: { ...base.wings, left: 'cracked' } },
      { hall: 5 },
      { garrison: false },
      { size: 'tall' },
      { banner: { field: 'gules', metal: 'gold' } },
    ] as Partial<SiegeSceneProps>[]) {
      expect(component.shouldComponentUpdate({ ...props, ...change })).toBe(true);
    }
  });

  it('a estampa de cada onda é uma, parada', () => {
    const medals = ([1, 2, 3] as const).map((wave) =>
      renderToString(<WaveMedal wave={wave} crest={null} />),
    );
    expect(new Set(medals).size).toBe(3);
    medals.forEach((html) => {
      expect(html).not.toMatch(/NaN|undefined|\sstyle=/);
      expect(elements(html)).toBeLessThan(250);
    });
  });
});

it('a flâmula das abas não repinta o estandarte do rival: cada folha cuida do seu', () => {
  expect(sheet('art.css')).toMatch(/\n\.banner-cloth \{\s*fill: var\(--vscode-art-gules\)/);
  for (const [selector] of sheet('ornaments.css').matchAll(/[^\n]*\.banner-(?!disc)[a-z]+ \{/g)) {
    expect(selector).toMatch(/^\.tab-banner /);
  }
});
