import { wrinkles } from '../houses/face';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { zulmira } from './eveningsCast';
import type { LessonArt } from './types';

/** Uma estrela de quatro pontas em (x, y). */
const star = (x: number, y: number, r: number) => {
  const c = r * 0.26;
  return `M${x} ${y - r}l${c} ${r - c}l${r - c} ${c}l${c - r} ${c}l${-c} ${r - c}l${-c} ${c - r}l${c - r} ${-c}l${r - c} ${-c}Z`;
};

/** Serões: Zulmira, que conta histórias. */
export const art: LessonArt = {
  emblem: [
    ['M8 -35A33 33 0 1 0 33 12A26 26 0 1 1 8 -35Z', 'cloth'],
    ['M-3 30H15V10H-3Z', 'dawnglass'],
    ['M6 9Q-4 0 6 -17Q16 0 6 9Z', 'fire'],
    ['M6 7Q1 2 6 -7Q11 2 6 7Z', 'lamp'],
    ['M-10 30H22V35H-10Z', 'gold'],
    ['M24 -30L26.500 -23L33 -22L28 -18L30 -11L24 -15L18 -11L20 -18L15 -22L21.500 -23Z', 'lamp'],
    ['M-9 -13L-7.500 -9L-3 -8L-7 -5L-6 -1L-10 -4L-14 -1L-12.500 -5L-16 -8L-11.500 -9Z', 'lamp'],
  ],
  teacher: {
    pieces: { face: 'oval', hair: 'braided', brow: 'thin', beard: 'none', hash: '00000002', skin: 'olive', hairColor: 'white' },
    mood: { resolve: -2.4, smile: 1.4 },
    tint: 'nightfall',
    motif: motif('l1.6 3.400l3.600 .400l-2.700 2.400l.800 3.600l-3.300 -1.900l-3.300 1.900l.800 -3.600l-2.700 -2.400l3.600 -.400Z'),
    // A lua, na janela atrás dela.
    behind: [
      ['flame', 'M94 24A17 17 0 1 0 106 54A20 20 0 0 1 94 24Z'],
      ['steel-1', star(20, 24, 5) + star(28, 50, 3) + star(12, 62, 3.4)],
    ],
    clothes: [
      ['azure', 'M42 102Q60 122 78 102Q104 110 112 150H8Q16 110 42 102Z'],
      ['shade', 'M61 113Q71 111 78 102Q104 110 112 150H61Z'],
      ['gold', 'M41 104Q60 126 79 104M38 108Q60 133 82 108', 1.6],
      ['flame', star(30, 124, 4.6) + star(90, 126, 4.6) + star(46, 138, 4) + star(74, 142, 4) + star(20, 142, 3.4) + star(102, 144, 3.4) + star(60, 134, 3)],
    ],
    over: [
      ...wrinkles(true),
      // A boca aberta no meio de uma frase.
      ['blood', 'M55 76.400Q60 74.800 65.400 76.400Q64.600 82.600 60.200 83Q55.800 82.600 55 76.400Z'],
      ['linen', 'M56.200 76.600Q60 75.400 64.200 76.600L63.600 78.200Q60 77.400 56.800 78.200Z'],
      ['gold', `${disc(39.500, 71, 1.9)}${disc(80.500, 71, 1.9)}`],
    ],
    cover: [
      ['gules', 'M37 45Q60 29 83 45L83.600 50Q60 35 36.400 50Z'],
      ['gold', 'M40 45.500h.1M47 41.400h.1M54.500 39.200h.1M62 39h.1M69.500 40.800h.1M77 44.800h.1', 2.2],
    ],
    // O dedo no ar, e a luz da vela por baixo.
    front: [
      ['azure', 'M80 152L88 126L106 130L108 152Z'],
      ['gold', 'M87 128L106.600 132', 2.2],
      ['skin', 'M88 127Q85 116 91 111L92 96Q92.500 91 96 91.400Q99 92 98.600 97L98 108Q106 109 106.600 116Q107 124 103 130Z'],
      ['skin-2', 'M98 108Q106 109 106.600 116Q107 124 103 130L97 128.600Q101 118 98 108Z'],
      ['fold', 'M98 113h7M97 118h8M96.600 123h7M94 112Q90 116 91.500 120', 1.1],
    ],
  },
  figure(kit, x, y, s) {
    zulmira(kit, x, y, s, { hands: [[-21, -42], [27, -90]], look: -1 });
  },
}; // prettier-ignore
