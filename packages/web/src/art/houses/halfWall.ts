import { half, plain } from '../panorama/kit';
import type { FacePieces, Mark } from '../portraitFace';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { wrinkles } from './face';
import { at } from '../years/kit';
import type { HouseArt, HouseFace } from './types';

/** A Casa do Meio-Muro: o soldado, o elmo amassado e a metade da muralha que dá para nós. */

export const BRICKS = motif('h20m-10 0v8');

/** Meia muralha: acaba no meio do quadro. */
export const halfWall: Mark[] = [
  ['steel-3', 'M0 150V52H9V44H20V52H28V44H39V58H46V72H40V88H48V104H42V150Z'],
  ['steel', 'M0 56H28V66H0ZM0 82H18V92H0ZM22 82H38V92H22ZM8 69H32V79H8Z'],
  ['shade', 'M39 44V58H46V72H40V88H48V104H42V150H34V44Z'],
];

const pieces: FacePieces & { hairColor: string } = {
  face: 'square',
  hair: 'cropped',
  brow: 'thick',
  beard: 'full',
  hash: '00000002',
  skin: 'tan',
  hairColor: 'grey',
};

const moustache: Mark[] = [
  ['hair', 'M60 72Q50 68 42 76Q36 83 30 80Q34 92 47 87Q56 84 60 77Q64 84 73 87Q86 92 90 80Q84 83 78 76Q70 68 60 72Z'],
  ['hair-2', 'M60 73V77M38 84.500Q48 84 56 76.500M82 84.500Q72 84 64 76.5', 1.2],
  ['glow', 'M40 80Q46 73 54 72.6', 1.4],
]; // prettier-ignore

/** O elmo de aba, com a mossa que ele atribui ao inimigo. */
const helm: Mark[] = [
  ['steel', 'M36 44Q34 12 60 9Q86 12 84 44Z'],
  ['steel-3', 'M62 9Q86 12 84 44H62Z'],
  ['steel-1', 'M42 36Q43 21 55 15', 2.6],
  ['steel-3', 'M46 19Q53 22 56 29Q48 29 43.5 25Z'],
  ['steel-2', 'M22 47Q60 31 98 47Q99 54 91 54Q60 43 29 54Q21 54 22 47Z'],
  ['steel-3', 'M60 39Q80 39.5 98 47Q99 54 91 54Q76 48.6 60 48Z'],
  ['steel-1', 'M26 47.600Q44 40.4 60 40', 1.4],
  ['gold', [30, 45, 60, 75, 90].map((x) => disc(x, 42.5 + Math.abs(x - 60) * 0.19, 1.3)).join('')],
]; // prettier-ignore

const tabard: Mark[] = [
  ['steel', 'M44 101Q60 114 76 101L84 110Q60 134 36 110Z'],
  ['steel-3', 'M61 109Q70 107 76 101L84 110Q74 121 61 122Z'],
  ['steel-1', 'M42 106q3 3.4 6 0q3 3.4 6 1q3 3.4 6 0q3 3 6 -1q3 3 6 -2M44 113q3 3.4 6 1q3 3.4 6 1q3 3.4 6 0q3 3 6 -1', 1],
  // A torre da casa: metade bordada, metade alinhavada.
  ['gold', 'M46 150V134H50V130H54V134H58V130H60V150Z'],
  ['gold', 'M62 130H66M70 130v3M74 134v4M74 142v4', 1.4],
]; // prettier-ignore

const elder: HouseFace = {
  pieces,
  mood: { resolve: 2.1, smile: 0 },
  tint: 'gules',
  motif: BRICKS,
  behind: halfWall,
  clothes: tabard,
  over: [...wrinkles(), ...moustache],
  cover: helm,
};

export const art: HouseArt = {
  elder,
  aged: {
    ...elder,
    pieces: { ...pieces, hairColor: 'white' },
    mood: { resolve: 0.4, smile: 0 },
    over: [...wrinkles(true), ...moustache],
    stoop: 6,
    // A manta sobre os ombros. Ele diz que é capa.
    front: [
      ['vert', 'M46 116Q26 108 12 124L4 152H52Q58 134 46 116ZM74 116Q94 108 108 124L116 152H68Q62 134 74 116Z'],
      ['shade', 'M74 116Q94 108 108 124L116 152H68Q62 134 74 116Z'],
      ['gold', 'M20 118Q28 130 26 152M36 113Q44 130 40 152M8 136Q30 128 54 132M100 118Q92 130 94 152M84 113Q76 130 80 152M112 136Q90 128 66 132', 1.4],
      ['gold', disc(60, 122, 4.4)],
      ['gold-3', disc(60, 122, 1.8)],
      ['gold', 'M47 118Q54 124 60 122Q66 124 73 118', 2],
    ],
  },
  sign: {
    id: 'halfWall',
    back(kit) {
      at(kit, 180, 221, 1, () => {
        const { land } = kit;
        for (let i = 0; i < 4; i++) land.rect(-22 + i * 7, -14, 4.4, 5, plain('stone', 1));
        land
          .rect(-22, -10, 27, 12, plain('stone', 1)).rect(-22, -3, 27, 5, half('stone', 1))
          .rect(-30, -22, 9, 25, plain('stone', 1)).rect(-25, -22, 4, 25, half('stone', 1))
          .area('M-32 -21L-25.5 -29L-19 -21Z', plain('red', 1))
          .line('M5 -7Q14 -3 23 -7M23 2V-10', plain('timber', 1), 1)
          .area('M8 -5.500h4.500v5h-4.500ZM15 -5h4.500v5h-4.500Z', plain('cloth', 1));
      });
    },
  },
}; // prettier-ignore
