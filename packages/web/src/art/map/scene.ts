import { axialToPixel, HEX_SIZE, hexVertices, type HexBounds, mapBounds } from '../../ui/hexmap';
import { d, Pen } from '../panorama/pen';
import { Brush, dark, flat, luckOf } from './brush';
import {
  camp,
  type Colors,
  colorsOf,
  den,
  fortress,
  home,
  lake,
  landmark,
  medal,
  outpost,
} from './places';
import { PAINTED, sketch } from './terrain';
import type { Journey, MapArtProps, MapTile, PaintedTile } from './types';

/** Tudo o que um hexágono desenha, folha por folha: a de baixo é o chão, a de cima é a névoa. */
export type TileArt = Record<'ground' | 'figures' | 'marks' | 'bank' | 'fog' | 'clouds', string>;

const NOTHING: TileArt = { ground: '', figures: '', marks: '', bank: '', fog: '', clouds: '' };

const plate = (x: number, y: number, radius: number) =>
  hexVertices({ x, y }, radius).map((point) => [point.x, point.y] as const);

/** A borda da névoa: o hexágono com as arestas em gomos, que avançam um pouco sobre os vizinhos. */
function cloudEdge(x: number, y: number, luck: () => number): string {
  const corners = plate(x, y, HEX_SIZE + 0.4);
  let path = d`M${corners[0]![0]} ${corners[0]![1]}`;
  corners.forEach(([fromX, fromY], index) => {
    const [toX, toY] = corners[(index + 1) % 6]!;
    const middle = 0.4 + luck() * 0.2;
    for (const [start, end] of [
      [0, middle],
      [middle, 1],
    ] as const) {
      const at = (start + end) / 2;
      const out = 7 + luck() * 4;
      const [outX, outY] = [(toY - fromY) / HEX_SIZE, (fromX - toX) / HEX_SIZE];
      path += d`Q${fromX + (toX - fromX) * at + outX * out} ${fromY + (toY - fromY) * at + outY * out} ${fromX + (toX - fromX) * end} ${fromY + (toY - fromY) * end}`; // prettier-ignore
    }
  });
  return `${path}Z`;
}

/** Um rolo de nuvem: o corpo claro e, por cima, a volta a tinta. */
function roll(brush: Brush, x: number, y: number, k: number, side: number): void {
  const w = k * side;
  const back = d`c${-6 * w} ${-7 * k} ${3 * w} ${-12 * k} ${8 * w} ${-8 * k}c${2 * w} ${-9 * k} ${15 * w} ${-8 * k} ${15 * w} ${k}`;
  brush
    .area(x - 15 * w, y + 5 * k, back + d`c${9 * w} ${-3 * k} ${14 * w} ${5 * k} ${7 * w} ${7 * k}`, flat('puff'))
    .line(x - 15 * w, y + 5 * k, back + d`c0 ${4 * k} ${-6 * w} ${4 * k} ${-6 * w} ${0.5 * k}`, flat('curl'), 1.1); // prettier-ignore
}

/** Só a posição entra aqui: não há como a névoa mudar com o que ela cobre. */
function unknown(q: number, r: number): TileArt {
  const { x, y } = axialToPixel(q, r);
  const luck = luckOf(q, r);
  const edge = cloudEdge(x, y, luck);
  const clouds = new Pen();
  const brush = new Brush(clouds, x, y, luck);
  const { side } = brush;
  const wisp = (wx: number, wy: number, k: number) =>
    brush.line(wx - 9 * k, wy, d`q${4 * k} ${-4 * k} ${8 * k} 0t${8 * k} 0t${4 * k} -1`, flat('curl'), 1); // prettier-ignore
  brush.oval(brush.drift(8), 8 + brush.drift(8), 17 + luck() * 6, 7 + luck() * 3, flat('puff'), 0.35); // prettier-ignore
  // Nuvem grande, par de nuvens ou só fiapos, para a névoa não virar papel de parede.
  const kind = luck();
  if (kind < 0.36) {
    roll(brush, brush.drift(4), 1 + brush.drift(7), 0.95 + luck() * 0.3, side);
    wisp(-7 * side, 17 + brush.drift(2), 0.8);
  } else if (kind < 0.6) {
    roll(brush, -7 * side, -9 + brush.drift(3), 0.62, side);
    roll(brush, 7 * side, 11 + brush.drift(3), 0.78, -side);
  } else {
    wisp(brush.drift(9), -10 + brush.drift(4), 0.8 + luck() * 0.4);
    wisp(brush.drift(7), 5 + brush.drift(4), 0.9 + luck() * 0.4);
  }
  return {
    ...NOTHING,
    bank: new Pen().area(edge, 'm-bank').toString(),
    fog: new Pen().area(edge, 'm-fog').toString(),
    clouds: clouds.toString(),
  };
}

const place = (brush: Brush, tile: PaintedTile, hall: number, colors: Colors): boolean => {
  switch (tile.place) {
    case 'home':
      home(brush, hall, colors);
      lake(brush, tile.lake ?? null);
      return true;
    case 'camp':
      camp(brush, tile.active);
      return true;
    case 'den':
      den(brush, tile.active);
      return true;
    case 'fortress':
      fortress(brush);
      return true;
    default:
      return false;
  }
};

/** O desenho de um hexágono: função só do que ele mostra e da posição, nunca dos vizinhos. */
export function drawTile(tile: MapTile, hall: number, colors: Colors): TileArt {
  if (tile.fog === 'unknown') {
    return unknown(tile.q, tile.r);
  }
  const { x, y } = axialToPixel(tile.q, tile.r);
  const luck = luckOf(tile.q, tile.r);
  const ground = new Pen();
  const figures = new Pen();
  const base = new Brush(ground, x, y, luck);
  const brush = new Brush(figures, x, y, luck);
  if (tile.fog === 'sighted') {
    ground.poly(plate(x, y, HEX_SIZE + 0.2), 'm-paper');
    base.oval(base.drift(8), base.drift(10), 14 + luck() * 6, 9 + luck() * 4, flat('stain'), 0.5);
    sketch(brush, tile.terrain);
    return { ...NOTHING, ground: ground.toString(), figures: figures.toString() };
  }
  ground.poly(plate(x, y, HEX_SIZE + 0.4), `m-land-${tile.terrain}`);
  base
    .oval(-9 + base.drift(5), -7 + base.drift(5), 13, 7, `m-land-${tile.terrain} tl`, 0.45)
    .oval(9 + base.drift(5), 13 + base.drift(4), 12, 6, `m-land-${tile.terrain} ts`, 0.3);
  if (!place(brush, tile, hall, colors)) {
    PAINTED[tile.terrain](brush);
    if (tile.place === 'landmark' && tile.post === null) {
      landmark(brush);
    }
  }
  if (tile.post !== null) {
    outpost(brush, tile.post, colors);
  }
  const marks = new Pen();
  if (tile.order !== null) {
    medal(new Brush(marks, x, y, luck), tile.order);
  }
  return {
    ...NOTHING,
    ground: ground.toString(),
    figures: figures.toString(),
    marks: marks.toString(),
  };
}

/** A estrada pontilhada até o destino, a seta de quem vai ou volta e a ficha da equipe. */
function route(pen: Pen, journey: Journey, index: number): void {
  const { x, y } = axialToPixel(journey.q, journey.r);
  const length = Math.hypot(x, y);
  const [ux, uy] = [x / length, y / length];
  // Até o vizinho o caminho faz um arco largo, para a ficha não cair em cima de nenhum dos dois.
  const near = length < 2 * HEX_SIZE;
  const bend = (index % 2 === 0 ? 1 : -1) * (near ? 46 : Math.min(24, length * 0.16));
  // Sai da porta da sede e para na beira do destino, sem cobrir o que está neles.
  const from = [ux * (near ? 12 : 24), uy * 24 + 4] as const;
  const to = [x - ux * (near ? 8 : 17), y - uy * 17 + 4] as const;
  const middle = [(from[0] + to[0]) / 2 - uy * bend, (from[1] + to[1]) / 2 + ux * bend] as const;
  const path = d`M${from[0]} ${from[1]}Q${middle[0]} ${middle[1]} ${to[0]} ${to[1]}`;
  pen.line(path, 'm-road-edge', 5).line(path, 'm-road dash', 2.4);
  const [tip, tail] = journey.back ? [from, middle] : [to, middle];
  const span = Math.hypot(tip[0] - tail[0], tip[1] - tail[1]);
  const [ax, ay] = [(tip[0] - tail[0]) / span, (tip[1] - tail[1]) / span];
  const head = (ink: string, size: number) =>
    pen.poly(
      [
        [tip[0] + ax * size, tip[1] + ay * size],
        [tip[0] - ax * size * 0.7 - ay * size, tip[1] - ay * size * 0.7 + ax * size],
        [tip[0] - ax * size * 0.7 + ay * size, tip[1] - ay * size * 0.7 - ax * size],
      ],
      ink,
    );
  head(flat('road-edge'), 7.5);
  head(flat('road'), 5);
  const token = new Brush(
    pen,
    (from[0] + 2 * middle[0] + to[0]) / 4,
    (from[1] + 2 * middle[1] + to[1]) / 4,
    luckOf(journey.q, journey.r),
  );
  token.oval(0, 0, 10.4, 10.4, flat('road-edge')).oval(0, 0, 9, 9, flat('road')).oval(0, 0, 7.6, 7.6, flat('road-edge')); // prettier-ignore
  if (journey.kind === 'army') {
    token.line(-4, 5, 'l8 -10m0 10l-8 -10', 'm-road', 1.8);
  } else {
    token.line(-2.5, 5, 'v-10', 'm-road', 1.6).poly([[-2.5, -5], [5, -2.4], [-2.5, 0.4]], flat('war')); // prettier-ignore
  }
}

/** A folha da carta: o pergaminho, a moldura e a rosa dos ventos nos cantos vazios da grade. */
function sheet(pen: Pen, box: HexBounds): void {
  const { minX: x, minY: y, width: w, height: h } = box;
  pen.rect(x, y, w, h, flat('sheet'));
  const frame = (gap: number) => d`M${x + gap} ${y + gap}h${w - 2 * gap}v${h - 2 * gap}h${2 * gap - w}Z`; // prettier-ignore
  pen.line(frame(4), 'm-frame', 1.6).line(frame(7.5), 'm-frame', 0.7);
  if (w < 400) {
    return;
  }
  const rose = new Brush(pen, x + 58, y + 62, () => 1);
  rose.line(-30, 0, 'a30 30 0 1 1 60 0a30 30 0 1 1 -60 0', 'm-frame', 0.9);
  rose.line(-26, 0, 'a26 26 0 1 1 52 0a26 26 0 1 1 -52 0', 'm-frame', 0.6);
  for (let i = 0; i < 8; i++) {
    const long = i % 2 === 0;
    const angle = (i * Math.PI) / 4;
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    const reach = long ? (i === 0 ? 38 : 32) : 18;
    const turn = (px: number, py: number) => [px * cos - py * sin, px * sin + py * cos] as const;
    rose
      .poly([turn(0, -reach), turn(-5, -6), turn(0, 0)], flat(i === 0 ? 'war' : 'frame-fill'))
      .poly([turn(0, -reach), turn(5, -6), turn(0, 0)], i === 0 ? dark('war') : flat('sheet'))
      .line(...turn(0, -reach), d`L${rose.x + turn(5, -6)[0]} ${rose.y + turn(5, -6)[1]}`, 'm-frame', 0.6); // prettier-ignore
  }
  // O N, traçado como figura: a carta não leva texto.
  rose.line(-4, -42, 'v-9l8 9v-9', 'm-frame', 1.8);
  // Volutas nos outros três cantos.
  for (const [cx, cy, sx, sy] of [
    [x + w - 16, y + 16, -1, 1],
    [x + 16, y + h - 16, 1, -1],
    [x + w - 16, y + h - 16, -1, -1],
  ] as const) {
    new Brush(pen, cx, cy, () => 1).line(
      0,
      54 * sy,
      d`c0 ${-30 * sy} ${4 * sx} ${-50 * sy} ${54 * sx} ${-54 * sy}m${-46 * sx} ${30 * sy}c${2 * sx} ${-14 * sy} ${22 * sx} ${-12 * sy} ${18 * sx} 0c${-2 * sx} ${7 * sy} ${-11 * sx} ${4 * sy} ${-8 * sx} ${-1 * sy}`,
      'm-frame',
      1.2,
    );
  }
}

/** A carta inteira. As folhas se empilham por assunto, para a névoa cobrir a beira do que se vê. */
export function drawMap(props: MapArtProps): string {
  const colors = colorsOf(props.banner);
  const base = new Pen();
  sheet(base, mapBounds(props.tiles));
  const tiles = [...props.tiles]
    .sort((one, two) => one.r - two.r || one.q - two.q)
    .map((tile) => drawTile(tile, props.hall, colors));
  const roads = new Pen();
  props.journeys.forEach((journey, index) => route(roads, journey, index));
  const layer = (name: keyof TileArt) => tiles.map((tile) => tile[name]).join('');
  return [
    base.toString(),
    layer('ground'),
    layer('bank'),
    layer('fog'),
    layer('clouds'),
    layer('figures'),
    roads.toString(),
    layer('marks'),
  ].join('');
}

/** A chave da carta: enquanto não muda, nada é redesenhado (o relógio não entra nela). */
export const mapArtKey = (props: MapArtProps): string => JSON.stringify(props);
