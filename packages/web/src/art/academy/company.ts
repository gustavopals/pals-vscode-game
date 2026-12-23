import { wrinkles } from '../houses/face';
import { type Kit, light, plain, shade } from '../panorama/kit';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { at } from '../years/kit';
import { campChair, ildefonso, tent } from './companyCast';
import type { LessonArt } from './types';

/**
 * Fora da muralha, na encosta entre o rio e a pedreira. No verão, o costume põe ali a cadeira do Capitão
 * e o estandarte, à espera de contrato; com `company`, em qualquer estação, está lá o acampamento.
 */
function camp(kit: Kit): void {
  const { season, mood, company = false } = kit.props;
  if (!company && (season !== 'summer' || mood === 'siege')) return;
  const { land } = kit;
  if (company) {
    for (const [x, y, s] of [[947, 298, 0.36], [972, 301, 0.42], [959, 312, 0.44], [998, 310, 0.46], [984, 325, 0.6]] as const) {
      land.oval(x, y, 32 * s, 4 * s, shade('verge'), 0.35);
      at(kit, x, y, s, () => tent(kit));
      if (kit.winter) land.line(`M${x - 10 * s} ${y - 32 * s}L${x} ${y - 46 * s}L${x + 10 * s} ${y - 32 * s}`, light('snow'), 2);
    }
    // A panela do cozinheiro e a guarda, que pergunta do almoço.
    land.line('M999 327l5 -10l5 10M1004 317v3', shade('wood'), 1.4).area('M1000.500 320h7q0 4.500 -3.500 4.500q-3.500 0 -3.500 -4.500Z', shade('ink'));
    kit.flame(1004, 328, 0.34);
    kit.smoke(1004, 317, 0.42);
    for (const x of [1020, 1027]) {
      land.line(`M${x + 3} 328V312`, shade('wood'), 1).area(`M${x - 2.600} 328l.8 -8q1.800 -1.600 3.600 0l.8 8Z`, plain('red')).disc(x, 317.500, 1.9, plain('skin')).area(`M${x - 2.4} 317.500q2.400 -4.600 4.800 0Z`, plain('steel'));
    }
    if (kit.torches) kit.glow(984, 314, 30, 0.6);
  } else {
    land.oval(970, 322, 8, 1.6, shade('verge'), 0.35);
    at(kit, 970, 322, 0.27, () => campChair(kit));
  }
  land.line('M957 320V284', shade('dark'), 1.6);
  kit.live.moving('pan-flag', 957, 284, () => kit.live.area('M0 0C6 -3 11 3 20 0L15 5L20 10C11 13 6 7 0 10Z', plain('fire')).area('M0 3.600C6 .6 11 6.600 16 4L15 5L16 6.400C11 9.600 6 3.600 0 6.600Z', light('cloth')));
} // prettier-ignore

/** Companhia de passagem: o Capitão Ildefonso, vinte homens e uma cadeira. */
export const art: LessonArt = {
  emblem: [
    ['M-35 24Q0 14 35 24V35H-35Z', 'leafglass'],
    ['M-30 28L0 -20L-14 29Z', 'red'],
    ['M-14 29L0 -20L14 29Z', 'cloth'],
    ['M14 29L0 -20L30 28Z', 'red'],
    ['M-7 29L0 2L7 29Z', 'nightpit'],
    ['M0 -20V-37', 'log', 3],
    ['M1 -37L21 -31L1 -24Z', 'lamp'],
    ['M-33 -14L-19 12M-37 -2L-24 -9', 'steel', 4],
    ['M33 -14L19 12M37 -2L24 -9', 'steel', 4],
  ],
  teacher: {
    pieces: { face: 'square', hair: 'cropped', brow: 'thick', beard: 'none', hash: '00000002', skin: 'fair', hairColor: 'grey' },
    mood: { resolve: 2.2, smile: 0.2 },
    tint: 'campaign',
    motif: motif('v8M-4 4h8'),
    // Os piques dos vinte, em ordem.
    behind: [
      ['wood', 'M12 150V34M24 150V22M96 150V22M108 150V34', 2.6],
      ['steel-2', 'M12 20L16 33L12 38L8 33ZM24 8L28 21L24 26L20 21ZM96 8L100 21L96 26L92 21ZM108 20L112 33L108 38L104 33Z'],
      ['steel-3', 'M12 20L16 33L12 38ZM24 8L28 21L24 26ZM96 8L100 21L96 26ZM108 20L112 33L108 38Z'],
      ['gules', 'M24 27L36 31L24 36ZM96 27L84 31L96 36Z'],
    ],
    clothes: [
      ['robe', 'M2 150Q4 116 34 105L46 101H74L86 105Q116 116 118 150Z'],
      ['shade', 'M61 101H74L86 105Q116 116 118 150H61Z'],
      ['steel', 'M33 150Q26 126 38 107Q60 122 82 107Q94 126 87 150Z'],
      ['steel-3', 'M61 115Q72 114 82 107Q94 126 87 150H61Z'],
      ['steel-1', 'M41 116Q36 130 40 146M60 117V150', 1.6],
      ['steel', 'M42 98Q60 112 78 98L82 108Q60 124 38 108Z'],
      ['steel-3', 'M61 107Q70 105 78 98L82 108Q72 116 61 116.400Z'],
      ['gold', 'M36 109L46 104L92 146L84 152Z'],
      ['gold-3', 'M84 139L92 146L84 152L78 146Z'],
      ['gold', `${disc(47, 113, 1.6)}${disc(73, 113, 1.6)}`],
    ],
    over: [
      ...wrinkles(),
      ['fold', 'M57.600 51l1 -4M62.400 51l-1 -4', 1.2],
      ['blush', disc(60.200, 67.600, 3.8)],
      ['blush', disc(60.200, 68, 2.8)],
      // As suíças e o bigode.
      ['hair', 'M38 58Q36 74 45 84L48 78Q42 70 42 58ZM82 58Q84 74 75 84L72 78Q78 70 78 58Z'],
      ['hair', 'M60 72Q51 66 42 73Q35 78 30 70Q28 86 43 85Q54 85 60 77Q66 85 77 85Q92 86 90 70Q85 78 78 73Q69 66 60 72Z'],
      ['hair-dark', 'M61 77Q66 85 77 85Q92 86 90 70Q88 81 78 80Q68 80 61 74Z'],
      ['hair-2', 'M56 74Q48 73 41 79M52 78Q46 80 40 82M64 74Q72 73 79 79M68 78Q74 80 80 82', 1.1],
      ['hair', 'M56 86H64L60 95Z'],
    ],
    // O morrião, com a crista e a pluma.
    cover: [
      ['gules', 'M74 30Q78 2 108 6Q103 13 107 20Q97 18 95 27Q88 26 82 36Z'],
      ['shade', 'M80 33Q86 12 106 8Q103 13 107 20Q97 18 95 27Q88 26 82 36Z'],
      ['steel', 'M36 46Q32 12 60 11Q88 12 84 46Q60 36 36 46Z'],
      ['steel-3', 'M62 11Q88 12 84 46Q74 41 62 40Q74 26 62 11Z'],
      ['steel-1', 'M41 37Q41 22 51 17', 2.4],
      ['gold', 'M55.500 40Q53 22 56 9Q60 5 64 9Q67 22 64.500 40Q60 38.600 55.500 40Z'],
      ['gold-3', 'M60 6.500Q62.400 7 64 9Q67 22 64.500 40Q62.500 39.200 60.500 39.200Z'],
      ['steel', 'M23 43Q38 45 60 40Q82 45 97 43Q90 55 60 49.500Q30 55 23 43Z'],
      ['steel-3', 'M62 40.400Q82 45 97 43Q90 55 62 49.700Z'],
      ['gold', 'M36 48h.1M48 46.600h.1M60 45h.1M72 46.600h.1M84 48h.1', 2.8],
    ],
    // O contrato: quatro folhas, e três falam de sopa.
    front: [
      ['linen-2', 'M13 112L41 106L48 146L20 152Z'],
      ['linen', 'M9 113L37 109L42 149L14 153Z'],
      ['ink', 'M14 119l18 -2.600M15 125l19 -2.700M16 131l12 -1.700M17 137l19 -2.700', 1.2],
      ['gules', disc(33, 143, 4.6)],
      ['gold', disc(33, 143, 1.8)],
      ['skin', 'M4 136Q5 126 13 129Q24 132 23 138Q22 142 14 141Q12 148 5 146Z'],
      ['fold', 'M10 132.500l11 3M9 137l12 1.500', 1.1],
    ],
  },
  figure(kit, x, y, s) {
    at(kit, x - 44 * s, y, s * 1.12, () => campChair(kit));
    ildefonso(kit, x, y, s, { hands: [[-24, -34], [33, -80]], look: 1 });
    at(kit, x + 35 * s, y - 88 * s, s, () => kit.land.rect(-8, -14, 17, 24, light('cloth')).line('M-5 -9h11M-5 -4h11M-5 1h7', shade('dark'), 1.3).disc(5, 6, 2.6, plain('red')), 1, 8);
  },
  sign: { id: 'company', front: camp },
}; // prettier-ignore
