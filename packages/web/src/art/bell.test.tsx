import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

import { BELL_MARKS, type BellMark, type LakeSceneProps } from './bell/types';
import { sketchOf } from './bell/sheets';
import { LakeScene, OrderScene, SheetSketch } from './BellArt';
import { drawScene, panoramaKey } from './panorama/scene';
import type { PanoramaProps } from './panorama/types';
import { drawMap } from './map/scene';
import type { ArtLake } from './map/types';

const sheets = import.meta.glob<string>('../{art,art/bell,art/panorama,art/map,theme}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const sheet = (name: string) =>
  Object.entries(sheets).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? '';

/** A noite, os três finais e cada final com a marca de uma ordem errada. */
const MARKS: BellMark[][] = [
  [],
  ...(['gate', 'belfry', 'raft'] as const).flatMap((end) => [
    [end],
    ...(['ducks', 'silentTower', 'receipts'] as const).map((left): BellMark[] => [end, left]),
  ]),
];
const every: LakeSceneProps[] = (['wide', 'tall'] as const).flatMap((size) =>
  MARKS.map((marks) => ({ size, marks })),
);
const lake = (props: LakeSceneProps) => renderToString(<LakeScene {...props} />);
const ORDERS = ['table', 'works', 'promise', 'theft'];
const NUMBERS = Array.from({ length: 10 }, (_, index) => index + 1);
const pictures = [
  ...ORDERS.map((name) => renderToString(<OrderScene name={name} />)),
  ...NUMBERS.map((number) => renderToString(<SheetSketch sheet={number} />)),
];
const elements = (html: string) => (html.match(/<[a-z]/g) ?? []).length;

const scene: PanoramaProps = {
  size: 'full',
  season: 'summer',
  hour: 'night',
  mood: 'peace',
  levels: { townHall: 5 },
  works: [],
  wall: { left: 'whole', center: 'whole', right: 'whole' },
  outposts: [],
  garrison: false,
  banner: { field: 'azure', metal: 'gold' },
};
const signs = { rings: true, islet: false, boat: false, marks: [] };

describe('os desenhos do sino', () => {
  it('desenha tudo sem número inválido, cor nem estilo, e cabe no teto', () => {
    for (const html of [...every.map(lake), ...pictures]) {
      expect(html).not.toMatch(/NaN|undefined|Infinity/);
      expect(html).not.toMatch(/\sstyle=|<style|<script|#[0-9a-f]{3,8}["';]|rgb/i);
      expect(html).toMatch(/^<(div|svg) [^>]*aria-hidden="true"/);
    }
    every.forEach((props) =>
      expect(elements(lake(props))).toBeLessThan(props.size === 'wide' ? 600 : 420),
    );
    pictures.forEach((html) => expect(elements(html)).toBeLessThan(160));
  });

  it('só usa tintas que existem, e nenhuma folha cria cor', () => {
    const html = [...every.map(lake), ...pictures].join('');
    const used = new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(' ')));
    const inks = sheet('panorama.css') + sheet('bellArt.css');
    const paints = [...used].filter((name) => /^(p|st)-/.test(name));
    expect(paints.length).toBeGreaterThan(20);
    expect(paints.filter((name) => !inks.includes(`.${name} {`))).toEqual([]);
    const css = sheet('bell.css') + sheet('bellArt.css');
    expect(css.length).toBeGreaterThan(1000);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgb/i);
    const variables = [...css.matchAll(/var\((--vscode-[\w-]+)/g)].map((match) => match[1]!);
    expect(variables.filter((name) => !sheet('themes.css').includes(`${name}:`))).toEqual([]);
  });

  it('cada passagem de cor usada está definida no próprio desenho, e uma vez só', () => {
    for (const html of [...every.map(lake), ...pictures]) {
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]!);
      expect(new Set(ids).size).toBe(ids.length);
      const wanted = [...html.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1]!);
      expect(wanted.filter((id) => !ids.includes(id))).toEqual([]);
    }
  });

  it('cada final e cada marca são outra cena, e o lago só se refaz quando ela muda', () => {
    expect(new Set(every.map(lake)).size).toBe(every.length);
    const props: LakeSceneProps = { size: 'wide', marks: [] };
    const component = new LakeScene(props, undefined);
    component.props = props;
    expect(component.shouldComponentUpdate({ size: 'wide', marks: [] })).toBe(false);
    expect(component.shouldComponentUpdate({ size: 'tall', marks: [] })).toBe(true);
    expect(component.shouldComponentUpdate({ size: 'wide', marks: ['raft'] })).toBe(true);
  });

  it('há um desenho por folha, e a folha que o app não conhece fica sem ele', () => {
    expect(new Set(NUMBERS.map(sketchOf)).size).toBe(NUMBERS.length);
    expect(sketchOf(99)).toBe('');
  });

  it('o panorama ganha um sinal de cada vez e só se refaz com sinal novo', () => {
    const steps: PanoramaProps[] = [
      scene,
      { ...scene, lake: signs },
      { ...scene, lake: { ...signs, islet: true } },
      { ...scene, lake: { ...signs, islet: true, boat: true } },
      ...BELL_MARKS.map((name) => ({ ...scene, lake: { ...signs, rings: false, marks: [name] } })),
    ];
    const drawn = steps.map((props) => JSON.stringify(drawScene(props)));
    expect(new Set(drawn).size).toBe(steps.length);
    expect(new Set(steps.map(panoramaKey)).size).toBe(steps.length);
    expect(drawn.join('')).not.toMatch(/NaN|undefined/);
    // No gelo não há argolas nem barco.
    const frozen = (boat: boolean) =>
      JSON.stringify(drawScene({ ...scene, season: 'winter', lake: { ...signs, boat } }));
    expect(frozen(true)).toBe(frozen(false));
  });

  it('a carta mostra o livro e depois o que ficou, só com tintas dela', () => {
    const map = (lakeSign?: ArtLake) =>
      drawMap({
        tiles: [
          {
            q: 0,
            r: 0,
            fog: 'painted',
            terrain: 'fields',
            place: 'home',
            active: false,
            post: null,
            order: null,
            ...(lakeSign === undefined ? {} : { lake: lakeSign }),
          },
        ],
        journeys: [],
        hall: 5,
        banner: { field: 'azure', metal: 'gold' },
      });
    const maps = [map(), ...(['notebook', 'gate', 'belfry', 'raft'] as const).map(map)];
    expect(new Set(maps).size).toBe(5);
    const used = [...maps.join('').matchAll(/class="(m-[\w-]+)/g)].map((match) => match[1]!);
    expect(used.filter((name) => !new RegExp(`\\.${name}\\b`).test(sheet('map.css')))).toEqual([]);
  });
});
