import { motif } from '../portraitWear';
import { anacleto } from './decoyFiresCast';
import type { LessonArt } from './types';

const FLAME = (x: number, y: number, s: number) => {
  const at = (a: number, b: number) => `${Math.round((x + a * s) * 10) / 10} ${Math.round((y + b * s) * 10) / 10}`;
  return `M${at(-11, 0)}Q${at(-16, -16)} ${at(-2, -30)}Q${at(-1, -20)} ${at(5, -21)}Q${at(15, -12)} ${at(10, 0)}Z`;
}; // prettier-ignore

/** Fogueiras falsas: Anacleto, ator sem companhia. */
export const art: LessonArt = {
  emblem: [
    ['M-35 34V12Q-16 -8 2 8Q20 -4 35 12V34Z', 'leafglass'],
    ['M-35 12Q-16 -8 2 8Q20 -4 35 12', 'green', 2.4],
    ['M12 -34A14 14 0 1 0 26 -14A11 11 0 1 1 12 -34Z', 'cloth'],
    [FLAME(-16, 18, 0.86), 'fire'],
    [FLAME(-15.500, 18, 0.42), 'lamp'],
    [FLAME(16, 22, 0.74), 'ember'],
    [FLAME(16.500, 22, 0.36), 'lamp'],
    [FLAME(0, 34, 1.06), 'fire'],
    [FLAME(0.500, 34, 0.52), 'lamp'],
  ],
  teacher: {
    pieces: { face: 'long', hair: 'short', brow: 'thin', beard: 'none', hash: '00000001', skin: 'fair', hairColor: 'black' },
    mood: { resolve: -2.2, smile: 1.6 },
    tint: 'stage',
    motif: motif('q6 5 0 12q-6 -7 0 -12Z'),
    // A cortina, puxada de lado: o palco vai aonde ele vai.
    behind: [
      ['gules', 'M0 0H30Q26 34 12 60Q16 100 8 150H0Z'],
      ['shade', 'M16 0H30Q26 34 12 60Q14 80 13 104Q8 70 9 56Q18 28 16 0Z'],
      ['gules', 'M120 0H90Q94 34 108 60Q104 100 112 150H120Z'],
      ['shade', 'M104 0H90Q94 34 108 60Q106 80 107 104Q112 70 111 56Q102 28 104 0Z'],
      ['gold', 'M7 58Q12 54 17 58V63Q12 67 6 63ZM113 58Q108 54 103 58V63Q108 67 114 63Z'],
    ],
    clothes: [
      ['purpure', 'M60 118L14 118Q8 132 8 150H52Z'],
      ['gold', 'M58 119L48 150', 2.4],
      ['gold', 'M66 128h12M66 135h12M66 142h12', 2],
      // A gola engomada.
      ['linen', 'M30 108Q28 101 36 101Q38 94 46 98Q52 92 60 97Q68 92 74 98Q82 94 84 101Q92 101 90 108Q92 115 83 115Q79 121 72 117Q66 123 60 118Q54 123 48 117Q41 121 37 115Q28 115 30 108Z'],
      ['linen-2', 'M46 98L49 110M60 97V111M74 98L71 110M36 101L42 111M84 101L78 111M37 115L44 111M83 115L76 111M48 117L52 111M72 117L68 111', 1.1],
      ['shade', 'M61 97Q68 92 74 98Q82 94 84 101Q92 101 90 108Q92 115 83 115Q79 121 72 117Q66 123 61 118Z'],
    ],
    over: [
      // O bigode de pontas viradas e a mosca.
      ['hair', 'M60 73.400Q54 70.600 49 75Q43 79 40.500 72Q39 80 46 81Q55 81 60 76.400Q65 81 74 81Q81 80 79.500 72Q77 79 71 75Q66 70.600 60 73.400Z'],
      ['hair', 'M57.400 85.600H62.600L60 97Z'],
      ['fold', 'M46 65.500q4 1.600 8 .400M66 66q4 1.200 8 -.400', 0.9],
    ],
    // O chapéu, com a pena de quando havia companhia.
    cover: [
      ['purpure', 'M37 39Q35 14 60 12Q84 13 83 39Q60 31 37 39Z'],
      ['shade', 'M62 12Q84 13 83 39Q74 35.500 62 34.500Q70 24 62 12Z'],
      ['gold', 'M36.600 35Q60 26 83.400 35V41Q60 32 36.600 41Z'],
      ['purpure', 'M22 45Q34 32 60 32Q88 32 99 41Q90 47 78 43Q60 38 42 44Q30 50 22 45Z'],
      ['shade', 'M62 32Q88 32 99 41Q90 47 78 43Q70 40.500 62 40Z'],
      ['feather', 'M76 34Q78 8 106 4Q106 14 98 17Q102 22 94 25Q92 32 78 37Z'],
      ['feather-2', 'M77 36Q84 18 104 6', 1.4],
      ['glow', 'M41 30Q43 18 54 15', 1.5],
    ],
    // A outra cara dele, na mão.
    front: [
      ['linen', 'M84 112Q97 106 110 112Q113 130 98 142Q82 131 84 112Z'],
      ['linen-2', 'M99 109.500Q106 109.600 110 112Q113 130 98 142Q103 126 99 109.500Z'],
      ['ink', 'M88 118q4 -3.600 7 0q-3.600 2.400 -7 0ZM100 118q4 -3.600 7 0q-3.600 2.400 -7 0ZM90 126Q98 124 105 126Q104 135 98 136Q91 135 90 126Z'],
      ['gules', 'M93 131Q98 128 102 131.500Q100 135 98 135Q95 135 93 131Z'],
      ['skin', 'M100 138Q108 132 112 138Q115 146 108 152H98Q96 142 100 138Z'],
      ['fold', 'M103 139l6 4M101 143l6 4', 1],
    ],
  },
  figure(kit, x, y, s) {
    anacleto(kit, x, y, s, { hands: [[-34, -84], [30, -52]], look: 1, mouth: 'open' });
  },
}; // prettier-ignore
