import type { HouseFace } from './types';
import { KEY, WAVES } from './ford';

/** Constança, a neta: o livro do pedágio, a pena na orelha e a primeira tábua. */
export const heir: HouseFace = {
  pieces: {
    face: 'oval',
    hair: 'braided',
    brow: 'straight',
    beard: 'none',
    hash: '00000002',
    skin: 'fair',
    hairColor: 'chestnut',
  },
  mood: { resolve: 0.2, smile: 1.7 },
  tint: 'azure',
  motif: WAVES,
  // A ponte nova, com o corrimão ainda claro.
  behind: [
    ['wood', 'M0 84H120V92H0Z'],
    ['linen-2', 'M0 84H120V86.400H0Z'],
    ['wood', 'M2 150V70H13V150ZM107 150V70H118V150Z'],
    ['wood-2', 'M8.5 150V70H13V150ZM113.5 150V70H118V150Z'],
    ['linen-2', 'M2 70h11v3h-11ZM107 70h11v3h-11Z'],
  ],
  clothes: [
    ['linen', 'M44 102Q60 122 76 102L81 111Q60 136 39 111Z'],
    ['shade', 'M61 113Q70 111 76 102L81 111Q72 123 61 124Z'],
    ...KEY.slice(0, 1),
  ],
  // A pena, onde a avó punha o lápis.
  cover: [
    ['feather', 'M79 58Q92 44 104 24Q88 26 80 40Q76 48 77 58Z'],
    ['feather-2', 'M79 58Q92 44 104 24Q90 34 77 58Z'],
    ['wood', 'M74 66L103 25', 1.1],
  ],
  front: [
    ['azure', 'M24 124L60 131L96 124V152H24Z'],
    ['shade', 'M60 131L96 124V152H60Z'],
    ['linen', 'M28 119Q46 116 60 125Q74 116 92 119V150H28Z'],
    ['linen-2', 'M60 125Q74 116 92 119V150H60Z'],
    ['wood', 'M34 127Q46 125 54 130M34 133Q46 131 54 136M34 139Q46 137 54 142M66 130Q74 125 86 127M66 136Q74 131 86 133M66 142Q74 137 80 139', 1.2],
    ['skin', 'M20 132Q20 125 27 126Q34 128 33 135Q31 141 25 140Q20 138 20 132ZM100 132Q100 125 93 126Q86 128 87 135Q89 141 95 140Q100 138 100 132Z'],
  ],
}; // prettier-ignore
