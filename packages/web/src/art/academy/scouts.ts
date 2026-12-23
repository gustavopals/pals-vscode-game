import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import { motif } from '../portraitWear';
import { disc } from '../shapes';
import { at } from '../years/kit';
import { charted, jordao } from './scoutsCast';
import type { LessonArt } from './types';

/** No verão, dois batedores na encosta e as bandeirolas do caminho novo, colina acima. */
function trail(kit: Kit): void {
  const { season, mood } = kit.props;
  if (season !== 'summer' || mood === 'siege') return;
  const { land } = kit;
  land.line('M333 277Q345 272 338 264T322 246T336 232', `${light('cloth')} dash`, 1.7, 0.9);
  for (const [x, y, s] of [[340, 264, 0.95], [322, 247, 0.75], [337, 232, 0.6]] as const) {
    land.line(d`M${x} ${y}v${-15 * s}`, shade('dark'), 1.3 * s).poly([[x, y - 15 * s], [x + 9 * s, y - 12 * s], [x, y - 8.5 * s]], plain('red'));
  }
  for (const [x, robe, tall] of [[326, 'blue', 1], [339, 'gold', 0.9]] as const) {
    const y = 292;
    land
      .oval(x, y, 4, 1.2, shade('verge'), 0.35).area(d`M${x - 3.2} ${y}L${x - 2} ${y - 9.6 * tall}Q${x} ${y - 11.6 * tall} ${x + 2} ${y - 9.6 * tall}L${x + 3.2} ${y}Z`, plain(robe))
      .disc(x, y - 13 * tall, 2.3, plain('skin')).area(d`M${x - 2.500} ${y - 13 * tall}q2.500 -4.800 5 0Z`, plain('fire'));
  }
  // Um segura o mapa, o outro aponta para onde não é.
  land.poly([[328, 281], [337, 280], [338, 286.500], [329, 287.500]], light('cloth')).line('M329.500 285l3 -2.400l2 1.200l2 -2', plain('red'), 0.7).line('M341 283L348 277', plain('gold'), 1.5).line('M321 293V275', half('wood'), 1.3);
} // prettier-ignore

/** Batedores: Jordão, que faz mapas a pé. */
export const art: LessonArt = {
  emblem: [
    ['M-34 -20L-12 -28V22L-34 30Z', 'cloth'],
    ['M-12 -28L11 -20V30L-12 22Z', 'straw'],
    ['M11 -20L34 -28V22L11 30Z', 'cloth'],
    ['M-28 6L-20 -8L-12 6L-5 -4L3 8Z', 'green'],
    ['M-24 19L-17 16M-7 17L0 19M9 16L14 11', 'red', 3.2],
    ['M17 -12L28 -1M28 -12L17 -1', 'red', 4.6],
  ],
  teacher: {
    pieces: { face: 'long', hair: 'short', brow: 'straight', beard: 'stubble', hash: '00000001', skin: 'pale', hairColor: 'red' },
    mood: { resolve: -2.6, smile: 2.8 },
    tint: 'atlas',
    motif: motif('l1.600 4.400l4.400 1.600l-4.400 1.600l-1.600 4.400l-1.600 -4.400l-4.400 -1.600l4.400 -1.600Z'),
    // Os rolos, que saem da mochila para todo lado.
    behind: [
      ['linen', 'M20 118L6 56L17 53L32 114Z'],
      ['linen-2', 'M12 54.500L17 53L32 114L26 116Z'],
      ['wood-2', 'M8.500 55.500q3 -3 6 -1.600', 2],
      ['linen', 'M34 112L25 34L37 32.500L46 110Z'],
      ['linen-2', 'M32 33L37 32.500L46 110L40 111Z'],
      ['wood-2', 'M27.500 33.600q3.500 -2.600 7 -1', 2],
      ['gules', 'M9.500 72l11 -3l1.200 5l-11 3ZM28.600 60l12 -1.500l.6 5l-12 1.500Z'],
      ['linen', 'M88 112L99 48L110 50L102 116Z'],
      ['linen-2', 'M105 49L110 50L102 116L96 115Z'],
      ['gules', 'M95.500 68l11.600 2l-.8 5l-11.600 -2Z'],
    ],
    clothes: [
      ['leather', 'M30 108L40 150H49L38 104ZM90 108L80 150H71L82 104Z'],
      // O lenço de quem anda ao vento.
      ['flame', 'M43 100Q60 116 77 100Q83 108 80 114Q60 130 40 114Q37 108 43 100Z'],
      ['shade', 'M61 112Q70 109 77 100Q83 108 80 114Q71 121 61 122Z'],
      ['gules', 'M46 108l5 5M56 114l3 6M66 114l-2 6M75 108l-5 5', 2],
      ['flame', 'M44 114Q34 122 22 119Q30 126 25 133Q40 132 50 119Z'],
      ['shade', 'M44 114Q38 122 25 133Q40 132 50 119Z'],
    ],
    over: [
      // As sardas, o nariz queimado de sol.
      ['fold', 'M46 68h.1M49 70.500h.1M52 67.500h.1M44.600 71.500h.1M68 67.500h.1M71 70.500h.1M74 68h.1M75.400 71.500h.1M57.500 64.500h.1M62 65.500h.1', 1.7],
      ['blush', disc(60.300, 67.600, 3.6)],
      ['blush', disc(60.300, 68, 2.6)],
    ],
    // O cabelo no vento, a pena na orelha.
    cover: [
      ['hair', 'M40 56Q34 40 41 30Q36 24 44 22Q46 12 58 17Q66 8 74 17Q86 14 84 26Q92 34 82 56Q82 42 73 38Q64 42 56 35Q50 42 45 41Q40 46 40 56Z'],
      ['hair-dark', 'M62 14Q68 10 74 17Q86 14 84 26Q92 34 82 56Q82 42 73 38Q68 40 63 38.600Q76 28 62 14Z'],
      ['hair-2', 'M48 36Q46 26 54 21M58 34Q58 25 66 20M74 36Q76 28 72 21', 1.2],
      ['feather', 'M79 62Q88 38 108 27Q109 40 100 46Q98 54 82 63Z'],
      ['feather-2', 'M79 64Q90 44 106 30', 1.4],
    ],
    // O mapa aberto, e as duas mãos que o seguram.
    front: [
      ['linen', 'M8 128L34 121L60 128L86 121L113 128V156H8Z'],
      ['linen-2', 'M34 121L60 128V156H34ZM86 121L113 128V156H86Z'],
      ['vert', 'M18 146l5 -9l5 9ZM26 149l5 -9l5 9Z'],
      ['azure', 'M104 126Q92 134 96 142T86 154', 2.8],
      ['gules', 'M38 148l5 -3M48 142l5 -2M58 140l5 2M67 144l5 1', 2.2],
      ['gules', 'M75 141l7 7M82 141l-7 7', 2.6],
      ['wood-2', 'M64 135l5 -7l4 5l4 -6l5 7M38 133h9M38 137h6', 1.6],
      ['skin', 'M4 132Q6 124 14 127Q21 131 18 139Q12 145 5 141ZM116 132Q114 124 106 127Q99 131 102 139Q108 145 115 141Z'],
      ['fold', 'M9 131l7 3M8 135.500l7 2M111 131l-7 3M112 135.500l-7 2', 1],
    ],
  },
  figure(kit, x, y, s) {
    kit.land.line(d`M${x + 34 * s} ${y}L${x + 38 * s} ${y - 104 * s}`, plain('pine'), 4 * s);
    jordao(kit, x, y, s, { hands: [[-30, -72], [36, -62]], look: -1 });
    at(kit, x - 38 * s, y - 72 * s, s * 0.52, () => {
      kit.land.poly([[-48, -30], [-16, -36], [16, -30], [48, -36], [48, 28], [16, 34], [-16, 28], [-48, 34]], light('cloth')).poly([[-16, -36], [16, -30], [16, 34], [-16, 28]], half('cloth'));
      charted(kit);
    });
  },
  sign: { id: 'scouts', front: trail },
}; // prettier-ignore
