import type { Mark } from '../portraitFace';
import { disc } from '../shapes';

/** Peças de rosto que os retratos de herói não têm: a idade, os óculos e o sono. */

/** As rugas: as de quem já viveu e, com `deep`, as de quem está no fim. */
export const wrinkles = (deep = false): Mark[] => [
  ['fold', 'M51.4 69.6Q48 73.6 49.4 78.4M68.6 69.6Q72 73.6 70.6 78.4', 1.1],
  ['fold', 'M45 64.6Q49.6 67 54 65M66 65Q70.4 67 75 64.6', 0.9],
  ['fold', 'M42.6 57.6l-2.6 -1.4M42.4 60.2l-2.6 .6M77.4 57.6l2.6 -1.4M77.6 60.2l2.6 .6', 0.9],
  ...(deep
    ? ([
        ['fold', 'M50 45.4Q60 42.8 70 45.4M52 41.6Q60 39.6 68 41.6M57.6 50l.6 -3.600M62.4 50l-.6 -3.6', 1],
        ['fold', 'M46 70Q44.6 74 46.8 78M74 70Q75.4 74 73.2 78M56 84.4Q60 82.8 64 84.4', 1],
      ] as const)
    : []),
]; // prettier-ignore

export const glasses: Mark[] = [
  ['pane', `${disc(50, 60, 6.6)}${disc(70, 60, 6.6)}`],
  ['steel-3', `${disc(50, 60, 6.6)}${disc(70, 60, 6.6)}M56.6 59Q60 56.6 63.4 59M43.4 59L39 57M76.6 59L81 57`, 1.4],
  ['spark', 'M46.6 57.6l3 -2.200M66.6 57.600l3 -2.2', 1],
]; // prettier-ignore

/** Os olhos fechados de quem dorme, por cima dos abertos. */
export const asleep: Mark[] = [
  ['skin', 'M43.4 60.400Q49.7 52.4 56.4 60Q50 66 43.4 60.400Z'],
  ['skin-2', 'M63.6 60Q70 52.4 76.4 60.400Q70 66 63.6 60Z'],
  ['lash', 'M44.4 59.800Q50 64.2 55.8 59.800M64.2 59.800Q70 64.2 75.6 59.8', 1.6],
  ['lash', 'M46 61.600l-1.4 1.800M50 62.600v2M54 61.600l1.2 1.800M66 61.600l-1.2 1.800M70 62.600v2M74 61.600l1.4 1.8', 1],
]; // prettier-ignore

/** O contorno do hábito: o pano branco em volta do rosto, com o buraco dele, e o véu por cima. */
export const wimple = (veil: string): Mark[] => [
  [
    'linen hole',
    'M60 21C91 21 92 56 88 80Q86 104 100 118Q60 134 20 118Q34 104 32 80C28 56 29 21 60 21ZM60 35C41 35 38 50 39 63Q41 85 60 89.500Q79 85 81 63C82 50 79 35 60 35Z',
  ],
  ['shade', 'M81 63C82 50 79 35 60 35V21C91 21 92 56 88 80Q86 104 100 118Q86 124 70 126Q84 100 81 63Z'],
  ['linen-2', 'M42 86Q50 98 60 99Q70 98 78 86M36 104Q48 114 60 114.600Q72 114 84 104', 1.3],
  [veil, 'M60 12C98 12 101 52 97 84Q98 108 112 130H92Q94 100 89 68Q84 31 60 30Q36 31 31 68Q26 100 28 130H8Q22 108 23 84C19 52 22 12 60 12Z'],
  ['shade', 'M60 12C98 12 101 52 97 84Q98 108 112 130H92Q94 100 89 68Q84 31 60 30Z'],
  ['glow', 'M29 60Q30 24 54 17', 1.8],
]; // prettier-ignore

/** A gola de arminho, com os remendos que a casa não comenta. */
export const ermine = (patches: number): Mark[] => {
  const tails = [
    [27, 121], [39, 116], [35, 127], [49, 123], [44, 133], [81, 116], [71, 123], [93, 121], [85, 127], [76, 133], [60, 129],
  ]; // prettier-ignore
  return [
    ['linen', 'M44 101Q60 119 76 101Q98 107 108 126Q92 134 84 142Q72 138 60 142Q48 138 36 142Q28 134 12 126Q22 107 44 101Z'],
    ['shade', 'M61 111Q70 109 76 101Q98 107 108 126Q92 134 84 142Q72 138 61 142Z'],
    ['ink', tails.map(([x, y]) => `M${x} ${y! - 3}q2 3 0 6.400q-2 -3.4 0 -6.400Z`).join('')],
    ...(patches > 0
      ? ([
          ['purpure', 'M18 121l11 -5l5 9l-11 5Z'],
          ['linen-2', 'M20.6 121.400l7.6 -3.400l3.4 6.200l-7.6 3.400Z', 0.8],
        ] as const)
      : []),
    ...(patches > 1
      ? ([
          ['vert', 'M84 118l12 3l-3 10l-12 -3Z'],
          ['linen-2', 'M85.8 120l8.2 2l-2 7l-8.2 -2Z', 0.8],
        ] as const)
      : []),
  ];
}; // prettier-ignore

/** Uma coroa de barão, em volta de (0,0), com uma ponta a menos quando `worn`. */
export const coronet = (x: number, y: number, s: number, worn = false): Mark[] => {
  const at = (path: string) => path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n(x + Number(a) * s)} ${n(y + Number(b) * s)}`); // prettier-ignore
  const ball = (px: number, py: number) => disc(n(x + px * s), n(y + py * s), n(2.5 * s));
  return [
    [
      'steel',
      at(
        `M-21 6L-24 -9L-13 -1L-8 -13L0 -2L${worn ? '4 -5L9 -3' : '8 -13'}L13 -1L24 -9L21 6Q0 0 -21 6Z`,
      ),
    ],
    ['steel-3', at(`M1 -2L${worn ? '4 -5L9 -3' : '8 -13'}L13 -1L24 -9L21 6Q10 3 1 3Z`)],
    ['steel-1', `${ball(-24, -10)}${ball(-8, -14)}${worn ? '' : ball(8, -14)}${ball(24, -10)}`],
    ['steel-1', at('M-21 6Q0 0 21 6L20 11Q0 5 -20 11Z')],
    ['purpure', `${ball(-11, 5.6)}${ball(0, 4.4)}${ball(11, 5.6)}`],
  ];
};

const n = (value: number) => Math.round(value * 10) / 10;

/** Uma lousa de moldura de madeira, centrada em (x, y), com o traço a giz. */
export const slate = (x: number, y: number, w: number, h: number, chalk: string): Mark[] => [
  ['wood', `M${x - w / 2} ${y - h / 2}H${x + w / 2}V${y + h / 2}H${x - w / 2}Z`],
  ['wood-2', `M${x - w / 2} ${y + h / 2 - 2}H${x + w / 2}V${y + h / 2}H${x - w / 2}Z`],
  ['slate', `M${x - w / 2 + 3.5} ${y - h / 2 + 3.5}H${x + w / 2 - 3.5}V${y + h / 2 - 3.5}H${x - w / 2 + 3.5}Z`],
  ['white', chalk, 2],
]; // prettier-ignore
