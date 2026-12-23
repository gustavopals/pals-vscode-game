import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { at } from '../years/kit';
import { tamper, veridiana } from './rammedEarthCast';
import type { LessonArt } from './types';

/** Uma parede de taipa em pé, ainda na fôrma, e o monte de barro ao lado. */
function rising(kit: Kit): void {
  const { season, mood } = kit.props;
  if (season !== 'spring' || mood !== 'peace') return;
  const { land } = kit;
  const [x, y] = [893, 366];
  land.oval(x + 12, y + 1, 46, 3.4, shade('verge'), 0.35);
  // As camadas, cada uma de um barro.
  (['barn', 'thatch', 'road', 'barn', 'thatch'] as const).forEach((clay, i) => {
    const top = y - (i + 1) * 4.6;
    land.rect(x - 22, top, 50 - (i === 4 ? 17 : 0), 4.8, i % 2 ? light(clay) : plain(clay)).rect(x - 22, top, 8, 4.8, half(clay));
  });
  land.rect(x + 2, y - 9, 8, 9, shade('dark'));
  // A fôrma, os travessões e quem bate.
  land
    .rect(x + 10, y - 27, 21, 4, light('pine')).rect(x + 10, y - 22.5, 21, 4, plain('pine')).line(d`M${x + 13} ${y}V${y - 30}M${x + 28} ${y}V${y - 30}`, half('wood'), 1.8)
    .area(d`M${x + 36} ${y}q4 -9 12 -9q9 1 11 9Z`, plain('barn')).area(d`M${x + 48} ${y - 9}q9 1 11 9h-8q1 -6 -3 -9Z`, half('barn')).line(d`M${x + 50} ${y - 7}l6 -10`, half('wood'), 1.5)
    .area(d`M${x - 9} ${y - 23}l1 -8q2.500 -2 5 0l1 8Z`, plain('gold')).disc(x - 5.5, y - 33, 2.2, plain('skin')).area(d`M${x - 8} ${y - 33}q2.500 -5 5 0Z`, shade('ink')).line(d`M${x - 1} ${y - 23}v-13`, half('wood'), 1.4).rect(x - 3, y - 25.500, 4, 2.8, plain('wood'));
} // prettier-ignore

/** Taipa: Veridiana, taipeira. */
export const art: LessonArt = {
  emblem: [
    ['M-27 35V25H27V35Z', 'rustglass'],
    ['M-27 25V14Q-8 18 27 13V25Z', 'straw'],
    ['M-27 14V4Q0 0 27 4V13Q-8 18 -27 14Z', 'soil'],
    ['M-27 4V-6Q-6 -2 27 -7V4Q0 0 -27 4Z', 'ember'],
    ['M-31 -10H-24V35H-31ZM24 -10H31V35H24Z', 'log'],
    ['M-3 -36H3V-20H-3Z', 'log'],
    ['M-11 -21H11L13 -6Q0 -3 -13 -6Z', 'slateglass'],
    ['M-10 -36H10', 'log', 4],
  ],
  teacher: {
    pieces: { face: 'oval', hair: 'cropped', brow: 'straight', beard: 'none', hash: '00000003', skin: 'dark', hairColor: 'black' },
    mood: { resolve: 1.2, smile: 2.4 },
    tint: 'clay',
    motif: motif('q6 -3 12 0t12 0'),
    // O cabelo em roda e, atrás, o soquete ao ombro.
    behind: [
      ['wood', 'M101 152L92 34', 5.4],
      ['wood-2', 'M103 152L94 34', 1.8],
      ['wood', 'M78 16L105 12L109 36L83 40Z'],
      ['wood-2', 'M94 14L105 12L109 36L97 38Z'],
      ['gules', 'M79 21L78 16L105 12L106 17Z'],
      ['hair', disc(60, 38, 30) + disc(36, 48, 17) + disc(84, 48, 17) + disc(31, 64, 13) + disc(89, 64, 13) + disc(42, 24, 15) + disc(78, 24, 15)],
      ['hair-2', 'M28 50q4 -12 12 -18M46 14q8 -4 16 -4M80 22q8 6 11 16M96 60q0 8 -4 12M24 66q1 6 5 9', 1.8],
    ],
    clothes: [
      ['skin', 'M7 151Q8 122 44 103L52 98H68L76 103Q112 122 113 151Z'],
      ['skin-2', 'M61 104L68 98L76 103Q112 122 113 151H61Z'],
      ['robe', 'M34 150L38 108L46 104Q52 122 60 122Q68 122 74 104L82 108L86 150Z'],
      ['shade', 'M61 122Q68 122 74 104L82 108L86 150H61Z'],
      ['gules', 'M35 136Q60 146 85 136L86 143Q60 153 34 143Z'],
      // Colar de contas de barro.
      ['flame', disc(48, 106, 2.6) + disc(52.500, 111, 2.6) + disc(60, 113, 3.2) + disc(67.500, 111, 2.6) + disc(72, 106, 2.6)],
    ],
    over: [
      ['wood', 'M71 67l7 -2q1 2 0 3.600l-7 1.800ZM70.500 72l6.500 -1q1 1.600 -.4 3.200l-5.600 .400Z'],
      ['gold', `${disc(39.600, 70, 2.2)}${disc(80.400, 70, 2.2)}`],
      ['linen', 'M55.400 76Q60 77.400 64.600 76Q63.600 79 60 79.200Q56.400 79 55.400 76Z'],
    ],
    cover: [
      ['flame', 'M37.500 47Q60 29 82.500 47L82.500 39Q60 21 37.500 39Z'],
      ['shade', 'M62 29.500Q74 31 82.500 40V47Q74 39 62 37.600Z'],
      ['gules', 'M43 39l5 -4l2 4l-5 3.400ZM56 32.400h8l-2 4h-5ZM72 35l5 4l-2 3.400l-5 -3.400Z'],
      ['wood', 'M52 26q3 -3 6 -1q0 4 -4 4Z'],
    ],
    // A mão, com a prova: um torrão que não se desfaz.
    front: [
      ['skin', 'M8 152L16 128L33 130L34 152Z'],
      ['wood', 'M10 146L16 127Q26 124 34 129V143Q24 140 10 146Z'],
      ['skin', 'M13 128Q8 116 14 112Q19 110 26 112Q36 113 37 121Q37 130 30 132H18Z'],
      ['wood', 'M12 116L15 97L36 95L40 113Q26 120 12 116Z'],
      ['wood-2', 'M27 96L36 95L40 113Q34 116 28 117ZM14 105q12 3 24 -1l.6 3q-12 4 -25 1Z'],
      ['skin', 'M10 119Q9 112 14 111Q18 113 17 120ZM18 122Q17 113 22 113Q26 114 25 122ZM26 122Q25 113 30 112Q34 113 33 121ZM36 108Q42 108 41 115Q39 122 34 122Z'],
      ['fold', 'M17.400 113v8M25.400 114v8M33 113.500l-.4 7', 1],
    ],
  },
  figure(kit, x, y, s) {
    at(kit, x + 40 * s, y, s * 1.02, () => tamper(kit), 1, 4);
    veridiana(kit, x, y, s, { hands: [[-28, -74], [36, -60]], look: -1 });
    at(kit, x - 28 * s, y - 80 * s, s, () => kit.land.area('M-8 -2L-7 -10L6 -11L8 -2Q0 2 -8 -2Z', plain('barn')).area('M1 -11L6 -11L8 -2L2 0Z', half('barn')));
  },
  sign: { id: 'rammedEarth', front: rising },
}; // prettier-ignore
