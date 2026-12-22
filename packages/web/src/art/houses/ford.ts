import { half, light, plain, shade } from '../panorama/kit';
import type { FacePieces, Mark } from '../portraitFace';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { glasses, wrinkles } from './face';
import { at } from '../years/kit';
import type { HouseArt, HouseFace } from './types';

/** A Casa do Vau: a viúva, o véu de renda, a chave do pedágio e a ponte que não há. */

export const WAVES = motif('q3 -4 6 0t6 0t6 0');

/** A chave da casa, presa ao pescoço. */
export const KEY: Mark[] = [
  ['gold-3', 'M46 104Q52 124 60 127Q68 124 74 104', 1.6],
  ['gold', disc(60, 130, 3.8), 2.6],
  ['gold', 'M58.7 133H61.300V148H58.700ZM61 140h4.600v2.600h-4.600ZM61 144.400h5.600v2.800h-5.600Z'],
]; // prettier-ignore

const scallops = [
  [18, 100], [21, 88], [23.5, 76], [24, 63], [26, 50], [31, 37], [39, 25], [50, 16.5], [62, 13.5], [74, 16.5], [84, 25],
  [91, 37], [95, 50], [97, 63], [97.5, 76], [100, 88], [103, 100],
] as const; // prettier-ignore
const pieces: FacePieces & { hairColor: string } = {
  face: 'long',
  hair: 'tied',
  brow: 'thin',
  beard: 'none',
  hash: '00000002',
  skin: 'fair',
  hairColor: 'grey',
};

const posts: Mark[] = [
  ['wood', 'M4 150V78L9 72L14 78V150Z'],
  ['wood-2', 'M9.5 72.500L14 78V150H9.500Z'],
  ['wood', 'M108 150V66L113 60L118 66V150Z'],
  ['wood-2', 'M113 60L118 66V150H113Z'],
  ['linen-2', 'M14 88Q20 96 22 108', 2],
]; // prettier-ignore

const veil: Mark[] = [
  ['sable', 'M60 12C93 11 97 46 97 74Q98 98 108 122H12Q22 98 23 74C23 46 28 11 60 12Z'],
  ['sable', scallops.map(([x, y]) => disc(x, y, 4)).join('')],
  ['steel-3', scallops.map(([x, y]) => disc(x, y, 1.2)).join('')],
  ['shade', 'M62 12C93 11 97 46 97 74Q98 98 108 122H80Z'],
];

const shawl: Mark[] = [
  ['linen', 'M46 96Q60 108 74 96L77 106Q60 121 43 106Z'],
  ['linen-2', 'M45 101Q52 109 60 110Q68 109 75 101', 1.2],
  ['sable', 'M43 102Q26 108 14 124L10 150H52Q56 126 43 102ZM77 102Q94 108 106 124L110 150H68Q64 126 77 102Z'],
  ['shade', 'M77 102Q94 108 106 124L110 150H68Q64 126 77 102Z'],
  ['steel-3', 'M46 108Q56 128 52.5 148M74 108Q64 128 67.5 148', 1.3],
  ['glow', 'M18 126Q26 114 38 108', 1.4],
  ...KEY,
]; // prettier-ignore

const elder: HouseFace = {
  pieces,
  mood: { resolve: 1.6, smile: -0.9 },
  tint: 'azure',
  motif: WAVES,
  behind: [...posts, ...veil],
  clothes: shawl,
  over: wrinkles(),
};

export const art: HouseArt = {
  elder,
  aged: {
    ...elder,
    pieces: { ...pieces, hairColor: 'white' },
    over: [...wrinkles(true), ...glasses],
    stoop: 5,
    // A bengala, com que aponta para a ponte que não há.
    front: [
      ['wood-2', 'M97 152L91 112', 5.4],
      ['wood', 'M96 152L90 112', 3.4],
      ['steel', 'M79 110Q80 102 89 102Q99 103 98 111L92 113Q92 108.6 88.4 108.600Q84.6 108.8 84.4 112Z'],
      ['skin', 'M84 118Q84 110 91 110Q100 111 100 119Q99 127 91 127Q85 126 84 118Z'],
      ['fold', 'M88 113.500v8M92 113v9M96 114.500v7', 1],
    ],
  },
  sign: {
    id: 'ford',
    back(kit) {
      at(kit, 779, 229, 1, () =>
        kit.land
          .area('M-34 3Q-14 -3 6 0T36 1V6H-34Z', kit.url('w')).line('M-22 2h9M10 3h10', 'p-glint tw', 1)
          .rect(-30, -12, 18, 13, light('plaster', 1)).rect(-19, -12, 7, 13, half('plaster', 1)).rect(-25, -7, 4, 8, shade('dark', 1))
          .area('M-33 -11L-27 -21H-15L-9 -11Z', plain('blue', 1))
          .line('M-12 -7H1M22 -7H33', plain('wood', 1), 2.4).line('M-7 -7V3M-1 -7V3M25 -7V3M31 -7V3', plain('timber', 1), 1.6));
    },
  },
}; // prettier-ignore
