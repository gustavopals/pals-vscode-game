import type { ViewState } from '@lotg/protocol';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';

// Só o teste lê o conteúdo, por caminho relativo: o app não depende de `@lotg/content`.
import * as content from '../../../content/src/index';
import { HexMap, type MapPainting } from '../components/HexMap';
import { goldenView } from '../test-helpers';
import type { MapHex } from '../ui/hexmap';
import { mapArtProps, mapTile, sampleTile } from '../ui/mapArt';
import * as drawing from './MapArt';
import { colorsOf } from './map/places';
import { drawMap, drawTile } from './map/scene';
import type { MapArtProps, MapTile, PaintedTile } from './map/types';

const sheets = import.meta.glob<string>('../{art/map,theme}/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const css = sheets['../art/map/map.css'] ?? sheets['./map/map.css'] ?? '';
const themes = sheets['../theme/themes.css'] ?? '';

const TERRAINS = content.TERRAIN_IDS;
const PLACES = ['home', 'camp', 'den', 'fortress', 'landmark'] as const;
const POSTS = ['building', 'active', 'damaged'] as const;
const ORDERS = ['repair', 'attack', 'explore', 'claim'] as const;
const NONE: ReadonlySet<string> = new Set();
const colors = colorsOf({ field: 'gules', metal: 'silver' });
const tileArt = (tile: MapTile, hall = 1) => JSON.stringify(drawTile(tile, hall, colors));
const painted = (change: Partial<PaintedTile> = {}): PaintedTile => ({
  ...sampleTile('forest'),
  q: 1,
  r: 1,
  ...change,
});

/** Uma grade com tudo o que a carta sabe desenhar. */
const everything: MapArtProps = {
  hall: 7,
  banner: { field: 'vert', metal: 'gold' },
  journeys: [
    { q: 2, r: -1, kind: 'army', back: true },
    { q: -2, r: 1, kind: 'heroes', back: false },
  ],
  tiles: [
    ...TERRAINS.flatMap((terrain, r): MapTile[] => [
      painted({ q: 0, r, terrain }),
      { q: 1, r, fog: 'sighted', terrain },
      { q: 2, r, fog: 'unknown' },
    ]),
    ...PLACES.map((place, r) => painted({ q: 3, r, place, active: true })),
    ...POSTS.map((post, r) => painted({ q: 4, r, post })),
    ...ORDERS.map((order, r) => painted({ q: 5, r, order })),
  ],
};

/** O DOM que a aba põe na página: a carta e os hexágonos que recebem o foco. */
function page(hexes: MapHex[], change: Partial<ViewState> = {}): string {
  const view: ViewState = { ...goldenView, ...change, map: { ...goldenView.map, hexes } };
  const painting: MapPainting = { drawing, scene: mapArtProps(view, NONE) };
  return renderToString(
    <HexMap
      map={view.map}
      selectedKey="0,0"
      painting={painting}
      onSelect={() => {}}
      onActivate={() => {}}
    />,
  );
}

describe('a névoa na carta', () => {
  const hidden = { q: 2, r: -3 };
  const around: MapHex[] = goldenView.map.hexes.filter(
    (hex) => !(hex.q === hidden.q && hex.r === hidden.r),
  );

  it('um hexágono desconhecido dá o mesmo DOM para qualquer terreno, lugar ou ordem que a névoa cubra', () => {
    const clean = page([...around, hidden]);
    // O servidor nunca manda isto. Se um dia mandasse, a carta ainda não mostraria.
    for (const terrain of TERRAINS) {
      for (const site of ['raiderCamp', 'hordeFortress', null]) {
        const leaked = { ...hidden, terrain, terrainLabel: terrain, site, actions: [{}] };
        expect(mapTile(leaked as unknown as MapHex, new Set(['raiderCamp']))).toEqual({
          ...hidden,
          fog: 'unknown',
        });
        expect(page([...around, leaked as unknown as MapHex])).toBe(clean);
      }
    }
    const cell = new RegExp(`<g[^>]*data-hex="${hidden.q},${hidden.r}"[^>]*>.*?</g>`).exec(clean);
    expect(cell?.[0]).toMatch(/^<g class="hex-cell hex-fog-unknown" role="button" tabindex="-1" aria-label="Hexágono \(2, -3\): Desconhecido" aria-pressed="false" data-hex="2,-3" data-fog="unknown"><polygon class="hex-poly" points="[^"]+"><\/polygon><\/g>$/); // prettier-ignore
  });

  it('o desenho de um desconhecido só depende da posição: nem os vizinhos nem a ordem o mudam', () => {
    const tile: MapTile = { ...hidden, fog: 'unknown' };
    const alone = drawTile(tile, 1, colors);
    expect(drawTile(tile, 9, colorsOf({ field: 'sable', metal: 'gold' }))).toEqual(alone);
    const neighbours = TERRAINS.map((terrain): MapTile => painted({ q: 2, r: -2, terrain }));
    for (const neighbour of neighbours) {
      for (const tiles of [
        [neighbour, tile],
        [tile, neighbour],
      ]) {
        const map = drawMap({ ...everything, journeys: [], tiles });
        for (const part of [alone.bank, alone.fog, alone.clouds]) {
          expect(map.split(part)).toHaveLength(2);
        }
      }
    }
    // Trocar a ordem em que a visão traz os hexágonos não muda nada.
    expect(drawMap({ ...everything, tiles: [...everything.tiles].reverse() })).toBe(
      drawMap(everything),
    );
  });

  it('todos os desconhecidos usam as mesmas classes e o mesmo número de camadas', () => {
    for (let q = -5; q <= 5; q++) {
      const art = drawTile({ q, r: 2, fog: 'unknown' }, 1, colors);
      expect([art.ground, art.figures, art.marks]).toEqual(['', '', '']);
      const classes = [...JSON.stringify(art).matchAll(/class=\\"([^"\\]+)/g)].map((m) => m[1]);
      expect([...new Set(classes)].sort()).toEqual(
        expect.arrayContaining(['m-bank', 'm-curl ln', 'm-fog', 'm-puff']),
      );
      expect(new Set(classes).size).toBe(4);
    }
  });

  it('um avistado não mostra lugar, ameaça, posto nem ordem, mesmo que a visão os trouxesse', () => {
    const hex = { q: 3, r: -4, fog: 'sighted', terrain: 'hills', terrainLabel: 'Colinas' } as const;
    const leaked = { ...hex, site: 'raiderCamp', actions: [{ type: 'attackCamp' }] };
    expect(mapTile(leaked as unknown as MapHex, new Set(['raiderCamp']))).toEqual(
      mapTile(hex, NONE),
    );
    expect(tileArt(mapTile(hex, NONE))).not.toMatch(/m-land|m-war|m-seal/);
  });
});

describe('o desenho da carta', () => {
  it('sai sem número inválido, cor, estilo nem texto, com toda tinta na folha e nos temas', () => {
    const html = drawMap(everything);
    expect(html).not.toMatch(/NaN|undefined|Infinity/);
    expect(html).not.toMatch(/style|<script|<text|#[0-9a-f]{3,8}\b|rgb/i);
    const inks = new Set(
      [...html.matchAll(/class="([^"]+)"/g)].flatMap((match) => match[1]!.split(' ')),
    );
    for (const field of Object.keys(content.crestFields)) {
      expect(colorsOf({ field, metal: 'gold' }).field).toBe(field);
      inks.add(`m-${field}`);
    }
    const missing = [...inks]
      .filter((name) => name.startsWith('m-'))
      .filter((name) => !css.includes(`.${name} {`) && !css.includes(`.map-art .${name} {`));
    expect(missing).toEqual([]);
    const variables = [...css.matchAll(/var\((--vscode-[\w-]+)/g)].map((match) => match[1]!);
    expect(variables.filter((name) => themes.split(`${name}:`).length !== 4)).toEqual([]);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgb/i);
  });

  it('cada terreno, lugar, estado de posto e ordem tem figura própria, pintada e a tinta', () => {
    const all = [
      ...TERRAINS.map((terrain) => tileArt(painted({ terrain }))),
      ...TERRAINS.map((terrain) => tileArt({ q: 1, r: 1, fog: 'sighted', terrain })),
      ...PLACES.map((place) => tileArt(painted({ place }))),
      ...POSTS.map((post) => tileArt(painted({ post }))),
      ...ORDERS.map((order) => tileArt(painted({ order }))),
      tileArt({ q: 1, r: 1, fog: 'unknown' }),
      tileArt(painted({ place: 'camp', active: true })),
      tileArt(painted({ place: 'den', active: true })),
      ...[2, 3, 6].map((hall) => tileArt(painted({ place: 'home' }), hall)),
    ];
    expect(new Set(all).size).toBe(all.length);
  });

  it('dois hexágonos do mesmo terreno não são iguais, e o mesmo é sempre igual', () => {
    /** A figura sem a posição: só os traços relativos e a quantidade de peças. */
    const shape = (q: number, r: number, terrain: PaintedTile['terrain']) =>
      drawTile(painted({ q, r, terrain }), 1, colors)
        .figures.split('"')
        .map((piece) => piece.length)
        .join();
    for (const terrain of TERRAINS) {
      const seats = Array.from({ length: 12 }, (_, i) => [i - 5, (i % 4) - 2] as const);
      expect(new Set(seats.map(([q, r]) => shape(q, r, terrain))).size, terrain).toBeGreaterThan(8);
      expect(tileArt(painted({ terrain }))).toBe(tileArt(painted({ terrain })));
    }
  });
});

describe('a carta na aba', () => {
  it('é enfeite: os hexágonos guardam nome, foco e estado, sem ícone por cima do desenho', () => {
    const { hexes } = goldenView.map;
    const html = page(hexes);
    expect(html).toContain('<g class="art map-art" aria-hidden="true">');
    expect(html).not.toMatch(/\sstyle=|foreignObject|hex-action-dot/);
    const plain = renderToString(
      <HexMap map={goldenView.map} selectedKey="0,0" onSelect={() => {}} onActivate={() => {}} />,
    );
    const cells = (markup: string) => markup.match(/<g[^>]*data-hex=[^>]*>/g);
    expect(cells(html)).toHaveLength(hexes.length);
    expect(cells(html)).toEqual(cells(plain));
    expect(plain).not.toContain('map-art');
  });

  it('só se refaz quando muda o que ela mostra, nunca no tique do relógio', () => {
    const scene = mapArtProps(goldenView, NONE);
    const map = new drawing.MapArt(scene, undefined);
    map.props = scene;
    expect(map.shouldComponentUpdate(mapArtProps({ ...goldenView }, NONE))).toBe(false);
    for (const change of [
      { hall: 6 },
      { banner: { field: 'sable', metal: 'gold' } },
      { journeys: everything.journeys },
      { tiles: scene.tiles.slice(1) },
    ]) {
      expect(map.shouldComponentUpdate({ ...scene, ...change })).toBe(true);
    }
  });
});
