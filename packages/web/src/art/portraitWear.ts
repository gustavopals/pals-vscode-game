import type { Mark } from './portraitFace';
import { disc, star } from './shapes';

/** A roupa, o objeto e o tecido do fundo de cada classe. A cabeça fica livre: o cabelo é do rosto. */
export type ClassArt = {
  id: string;
  motif: string;
  /** O que aparece por trás dos ombros. */
  object: readonly Mark[];
  clothes: readonly Mark[];
  /** O que cobre a cabeça de quem ainda não tem rosto na visão, por cima do vulto. */
  cover: readonly Mark[];
};

export const FRAME = 'M2 148V60A58 58 0 0 1 118 60V148Z';
export const SHOULDERS = 'M8 150C9 122 26 110 46 104L52 98H68L74 104C94 110 111 122 112 150Z';
export const SHOULDERS_DARK = 'M61 98H68L74 104C94 110 111 122 112 150H61Z';

/** O motivo repetido no tecido do fundo, em um só caminho. */
export const motif = (shape: string) =>
  Array.from({ length: 8 }, (_, row) =>
    Array.from({ length: 6 }, (_, column) => {
      const x = column * 24 + (row % 2) * 12;
      return `M${x} ${row * 20 + 1}${shape}`;
    }).join(''),
  ).join('');

/** As malhas da cota: arcos em fileiras, só onde há ombro. */
const mail = Array.from({ length: 4 }, (_, row) =>
  Array.from({ length: 13 }, (_, column) => {
    const [x, y] = [12 + column * 8 + (row % 2) * 4, 114 + row * 8];
    const hidden = Math.abs(x - 60) < 22 || Math.abs(x - 60) > 26 + (y - 106) * 0.7;
    return hidden ? '' : `M${x - 3.5} ${y}q3.5 4.4 7 0`;
  }).join(''),
).join('');

export const CLASS_ART: Record<string, ClassArt> = {
  warrior: {
    id: 'warrior',
    motif: motif('l4 5l-4 5l-4 -5Z'),
    // A espada às costas, com o punho acima do ombro.
    object: [
      ['steel-2', 'M84 124L94 78L102 80L92 126Z'],
      ['wood', 'M96 76L102 52L107.5 53.4L101.5 77.4Z'],
      ['wood-2', 'M98 69l6 1.6M99.6 62.6l6 1.6M101 57l6 1.6', 1.3],
      ['gold', 'M85 71.5L113 78.5L111.6 84L83.6 77Z'],
      ['shade', 'M98 74.8L113 78.5L111.6 84L97 80.4Z'],
      ['gold', disc(106, 48, 5)],
      ['gold-3', disc(106, 48, 2)],
    ],
    clothes: [
      ['steel-1', mail, 1.1],
      ['gules', 'M37 150L41 112Q60 124 79 112L83 150Z'],
      ['shade', 'M61 118Q71 117 79 112L83 150H61Z'],
      ['gold', 'M60 127L74 141V148.5L60 134.5L46 148.5V141Z'],
      ['steel', 'M45 100Q60 115 75 100L81 112Q60 127 39 112Z'],
      ['steel-3', 'M61 109Q69 107 75 100L81 112Q71 119.6 61 119.8Z'],
      ['steel-1', 'M46.5 103.5Q60 116 73.5 103.5', 1.3],
      ['steel-1', `${disc(46, 111.5, 1.2)}${disc(60, 117, 1.2)}${disc(74, 111.5, 1.2)}`],
    ],
    cover: [
      ['steel', 'M36 62Q30 13 60 11Q90 13 84 62L79 58Q78 48 74 45H46Q42 48 41 58Z'],
      ['steel-3', 'M61 11Q90 13 84 62L79 58Q78 48 74 45H61Z'],
      ['steel-1', 'M42 36Q45 20 56 17', 2.4],
      [
        'gold',
        'M35 48Q60 37 85 48L84.4 54.4Q74 49 64 48.4L63 70Q60 73 57 70L56 48.4Q46 49 35.6 54.4Z',
      ],
      ['gold-3', 'M61 42.6Q74 43 85 48L84.4 54.4Q74 49 64 48.4L63 70L61 71.6Z'],
    ],
  },
  archer: {
    id: 'archer',
    motif: motif('q5 5 0 10q-5 -5 0 -10Z'),
    // O arco de um lado, a aljava do outro.
    object: [
      ['wood', 'M20 150Q0 104 27 54Q28 50 25 47', 4],
      ['linen', 'M20 150L27 52', 0.9],
      ['wood', 'M93 74V112M101 74V112M109 78V112', 1.8],
      ['linen', 'M89.5 60L93 54L96.5 60V74L93 71L89.5 74Z'],
      ['gules', 'M97.5 58L101 52L104.5 58V72L101 69L97.5 72Z'],
      ['linen-2', 'M105.5 64L109 58L112.5 64V78L109 75L105.5 78Z'],
      ['wood-2', 'M85 92H115L110 140H84Z'],
      ['leather', 'M84 90H116V98H84Z'],
    ],
    clothes: [
      // O capuz baixado, em volta do pescoço.
      [
        'hood',
        'M40 104Q45 92 52 96Q60 112 68 96Q75 92 80 104Q90 110 90 118L60 140L30 118Q30 110 40 104Z',
      ],
      ['shade', 'M61 107Q65 104 68 96Q75 92 80 104Q90 110 90 118L61 139.4Z'],
      ['glow', 'M34 116Q38 107 46 102', 1.6],
      ['hood-2', 'M50 98Q60 118 70 98', 2],
      ['leather', 'M24 146L64 150H52L22 150Z'],
      ['leather', 'M27 122L74 150H62L20 126Z'],
      ['gold', 'M45 132l7 4.3l-2.6 4.2l-7 -4.3Z'],
    ],
    cover: [],
  },
  mage: {
    id: 'mage',
    motif: motif('l1.4 3.6l3.6 1.4l-3.6 1.4l-1.4 3.6l-1.4 -3.6l-3.6 -1.4l3.6 -1.4Z'),
    // O cajado de cristal.
    object: [
      ['wood', 'M97 150V46', 4.6],
      ['wood', 'M97 48Q85 43 88 32Q91 23 100 26Q108 30 104 38', 3.8],
      ['ice pt-aura', disc(97, 34, 11)],
      ['ice', 'M97 25L102.5 33.5L97 43L91.5 33.5Z'],
      ['ice-3', 'M97 25L102.5 33.5L97 43Z'],
    ],
    clothes: [
      ['collar', 'M33 150L45 100Q52 112 60 121Q68 112 75 100L87 150Z'],
      ['shade', 'M61 120Q68 112 75 100L87 150H61Z'],
      ['gold', 'M45 100Q52 113 60 121Q68 113 75 100', 2.6],
      ['gold', 'M60 121V150', 2],
      ['gold', `${star(33, 126)}${star(25, 140)}${star(87, 126)}${star(95, 140)}`],
      ['ice', 'M60 116l4.5 5.5l-4.5 6l-4.5 -6Z'],
      ['ice-3', 'M60 116l4.5 5.5l-4.5 6Z'],
    ],
    cover: [
      ['gold', 'M42 46Q60 36 78 46L78.6 50Q60 40 41.4 50Z'],
      ['ice', 'M60 36l4 6l-4 6.6l-4 -6.6Z'],
    ],
  },
  cleric: {
    id: 'cleric',
    motif: motif('l1.5 3.5l3.5 1.5l-3.5 1.5l-1.5 3.5l-1.5 -3.5l-3.5 -1.5l3.5 -1.5Z'),
    // A lanterna da vigília, no alto da haste.
    object: [
      ['wood', 'M101 150V60', 4],
      ['gold', 'M101 24V20M92 30Q101 18 110 30', 2],
      ['glow', disc(101, 43, 15)],
      ['gold', 'M91 34L95 28H107L111 34ZM91 56H111L108 62H94Z'],
      ['flame-2', 'M93 34H109V56H93Z'],
      ['flame', 'M101 37Q107 46 104 51Q101 54.5 98 51Q95 46 101 37Z'],
      ['gold-3', 'M93 34V56M109 34V56', 1.6],
    ],
    clothes: [
      ['gold', 'M45 101L42 150H54L56 116ZM75 101L78 150H66L64 116Z'],
      ['shade', 'M75 101L78 150H66L64 116Z'],
      ['linen', 'M43 101Q50 95 53 99Q60 114 67 99Q70 95 77 101L80 109Q60 129 40 109Z'],
      ['shade', 'M61 109Q65 107 67 99Q70 95 77 101L80 109Q71 118 61 119Z'],
      ['gules', `${star(48.5, 131)}${star(71.5, 131)}`],
    ],
    cover: [
      ['gold', 'M40 47Q60 34 80 47L80.4 53Q60 40 39.6 53Z'],
      ['gold-3', 'M61 40.6Q72 41.6 80 47L80.4 53Q71 47 61 46.4Z'],
    ],
  },
};

/** Uma classe que esta versão ainda não conhece: roupa de viagem, sem objeto. */
export const RESERVE_CLASS: ClassArt = {
  id: 'reserve',
  motif: motif('l4 5l-4 5l-4 -5Z'),
  object: [],
  clothes: [
    ['leather', 'M42 104Q60 128 78 104L82 112Q60 138 38 112Z'],
    ['gold', disc(60, 122, 4)],
  ],
  cover: [],
};
