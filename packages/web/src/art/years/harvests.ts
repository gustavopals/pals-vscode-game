import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { at } from './kit';
import type { YearArt } from './types';

/** Uma espiga de pé, com 100 de altura. */
export function ear(kit: Kit, green = false): void {
  const { land } = kit;
  const [dark, mid, lit] = green
    ? [shade('furrow'), plain('furrow'), light('furrow')]
    : [shade('straw'), plain('straw'), light('straw')];
  land.line('M0 0Q3 -40 0 -92', dark, 3.4);
  land.area('M1 -22Q18 -30 22 -50Q6 -46 1 -30Z', mid);
  for (let i = 0; i < 6; i++) {
    const y = -50 - i * 9;
    land
      .area(d`M0 ${y + 6}Q-13 ${y + 2} -11 ${y - 11}Q-2 ${y - 8} 0 ${y}Z`, mid)
      .area(d`M0 ${y + 6}Q13 ${y + 2} 11 ${y - 11}Q2 ${y - 8} 0 ${y}Z`, lit)
      .line(d`M-10 ${y - 9}l-5 -9M10 ${y - 9}l5 -9`, mid, 1);
  }
  land.area('M0 -98Q-6 -106 0 -118Q6 -106 0 -98Z', lit).line('M0 -116v-10', mid, 1);
}

/** O feixe de pé no campo, amarrado. */
export function stook(kit: Kit): void {
  kit.land
    .oval(3, 0, 22, 3.6, shade('ink'), 0.3)
    .area('M-18 0Q-6 -20 -7 -28Q-20 -40 -17 -52Q-8 -46 -5 -54Q0 -46 3 -56Q7 -46 14 -52Q20 -38 7 -28Q7 -18 19 0Q0 5 -18 0Z', plain('straw'))
    .area('M4 -50Q8 -46 14 -52Q20 -38 7 -28Q7 -18 19 0Q12 2 6 3Q6 -20 4 -50Z', half('straw'))
    .line('M-11 0L-3 -26M0 1V-26M11 0L4 -26M-12 -44L-4 -30M0 -48V-30M10 -44L4 -30', shade('straw'), 1.4, 0.7)
    .line('M-8 -28Q0 -24 8 -28', plain('red'), 3.6); // prettier-ignore
  if (kit.winter) {
    kit.land.area('M-17 -50Q-8 -45 -5 -53Q0 -46 3 -55Q7 -46 14 -51Q10 -40 0 -42Q-12 -40 -17 -50Z', plain('snow')); // prettier-ignore
  }
}

export const art: YearArt = {
  glyph: {
    tint: 'grain',
    art: 'lM9.500 22.500L17 7M14.500 22.500L7 7|bM5.500 1c3 1.600 4.200 4.300 2.900 7.600C5.200 7 4.100 4.300 5.500 1ZM18.500 1c-3 1.600-4.200 4.300-2.900 7.600C18.800 7 19.900 4.300 18.500 1Z|bM1.500 8.200c3.300-.4 5.700 1 6.900 4.300-3.500.8-6-.7-6.900-4.300ZM22.500 8.200c-3.300-.4-5.700 1-6.900 4.300 3.500.8 6-.7 6.900-4.300Z|lM8.800 18.500h6.400',
  },
  medal(kit) {
    const { land } = kit;
    land
      .rect(8, 8, 52, 104, plain('green'))
      .rect(60, 8, 52, 104, half('red'))
      .disc(46, 32, 9, light('gold'))
      .disc(74, 32, 9, light('fire'))
      .area('M8 92Q34 82 60 90V112H8Z', shade('green'))
      .area('M60 90Q86 82 112 92V112H60Z', shade('red'));
    at(kit, 50, 106, 0.78, () => ear(kit), 1, 27);
    at(kit, 70, 106, 0.78, () => ear(kit), -1, -27);
    land
      .area('M57 88L45 101L52 102L55 109L62 92ZM63 88L75 101L68 102L65 109L58 92Z', half('cloth'))
      .area('M51 81Q60 87 69 81L70 92Q60 97 50 92Z', light('cloth'));
  },
  sign: {
    id: 'harvests',
    back(kit) {
      const { land, winter } = kit;
      // A segunda colheita, na encosta em que ninguém semeou.
      land
        .area('M246 300Q252 276 282 266Q330 260 372 274Q380 288 376 300Q312 292 246 300Z', plain(winter ? 'near' : 'straw', 1))
        .line('M256 294Q262 278 288 268M276 292Q282 278 304 266M300 291Q304 278 320 266M324 291Q328 278 338 267M348 293Q350 282 356 271', shade(winter ? 'near' : 'straw', 1), 1.6, 0.7);
      for (const [x, y] of [[270, 292], [294, 284], [318, 290], [342, 282], [360, 292]] as const) {
        at(kit, x, y, 0.3, () => stook(kit));
      }
    },
    front(kit) {
      for (const [x, y, s] of [[634, 309, 0.34], [648, 315, 0.38], [658, 327, 0.42], [643, 330, 0.44]] as const) {
        at(kit, x, y, s, () => stook(kit));
      }
    },
  },
}; // prettier-ignore
