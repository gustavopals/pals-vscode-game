import { half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import type { SceneKit } from '../scenes/kit';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { perpetua, stub } from './fordCast';
import { river, sheet } from './props';
import type { HouseCards } from './types';

/** A mula, de lado, com o focinho para a direita e os cascos em (0,0). */
function mule(kit: SceneKit): void {
  kit.land
    .oval(0, 0, 50, 5, shade('ink'), 0.3)
    .line('M-24 -34L-26 -4M22 -34L20 -4', shade('ox'), 8)
    .area('M-46 -54Q-48 -78 -22 -74Q0 -70 22 -74Q42 -76 42 -52Q38 -26 0 -24Q-38 -26 -46 -54Z', plain('ox'))
    .area('M-44 -44Q-20 -30 40 -44Q34 -25 0 -24Q-34 -25 -44 -44Z', light('ox'))
    .line('M-34 -36V-4M32 -38V-4', plain('ox'), 9)
    .line('M-34 -6V-1M32 -6V-1M-26 -5V-1M20 -5V-1', shade('ink'), 9)
    .line('M-45 -62Q-58 -52 -54 -32', half('ox'), 4)
    .area('M-57 -36Q-62 -22 -54 -16Q-48 -24 -51 -36Z', shade('dark'))
    .area('M16 -70Q28 -82 32 -106L54 -100Q54 -72 40 -46Z', plain('ox'))
    .area('M44 -104L54 -100Q54 -72 40 -46Q42 -80 44 -104Z', half('ox'))
    .line('M20 -76Q27 -86 31 -106', shade('dark'), 6)
    .area('M42 -112Q42 -136 52 -146Q60 -132 54 -110Z', half('ox'))
    .area('M31 -106Q34 -122 50 -119L79 -99Q87 -90 79 -83Q69 -79 60 -88L46 -89Q32 -92 31 -106Z', plain('ox'))
    .area('M66 -108L79 -99Q87 -90 79 -83Q70 -79 62 -86Q70 -94 66 -108Z', light('cloth'))
    .disc(76, -95, 1.7, shade('dark'))
    .line('M80 -88q-6 3 -12 0', shade('dark'), 1.6)
    .oval(53, -106, 3, 3.6, light('cloth'))
    .disc(54, -106, 2.2, shade('ink'))
    .line('M48 -110q5 -4 10 -1', shade('dark'), 2)
    .area('M32 -108Q22 -132 28 -150Q41 -138 42 -112Z', plain('ox'))
    .area('M33 -112Q27 -130 30 -142Q38 -132 38 -114Z', light('red'))
    // A albarda, que ela trouxe de volta escovada.
    .area('M-18 -76Q0 -84 14 -76L16 -48Q0 -42 -20 -48Z', plain('red'))
    .line('M-19 -52Q0 -46 15.5 -52', light('straw'), 2.6);
} // prettier-ignore

export const cards: HouseCards = {
  /** A mula sozinha, com a conta na orelha; do lado de lá, quem cobrou. */
  fordToll: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(196, 62, 12);
      cloud(kit, 64, 76, 0.9);
      outdoors(kit, 158);
      conifer(kit, 16, 160, 1.7, 1);
      leafy(kit, 224, 158, 1.5, 1);
      perpetua(kit, 172, 163, 0.62, { look: -1, hands: [[-24, -56], [16, -28]] });
      river(kit, 164, 222);
      stub(kit, 30, 190, 0.62);
      stub(kit, 224, 186, 0.62, -1);
      land
        .area('M0 220Q70 210 140 220T240 216V300H0Z', plain('near'))
        .area('M44 300Q80 250 150 234L186 230Q140 262 150 300Z', plain('road'))
        .line('M14 262l4 -10l4 10M212 254l4 -10l4 10M196 284l4 -9l4 9M20 290l4 -9l4 9', shade('verge'), 2.4);
      at(kit, 104, 288, 1.02, () => mule(kit));
      // A conta, presa com cordel: comprida, porque são onze anos.
      land.line('M136 140q-10 6 -8 16', light('cloth'), 1.6);
      at(kit, 122, 178, 1, () => sheet(kit, 30, 50, 7), 1, 8);
      land.disc(120, 199, 4, plain('red'));
    },
  },
  /** O fiscal magro na ponte emprestada, que duas costas seguram. */
  fordInspector: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(52, 74, 12);
      cloud(kit, 168, 66, 0.95);
      cloud(kit, 92, 108, 0.55);
      outdoors(kit, 168);
      conifer(kit, 14, 170, 1.8, 1);
      leafy(kit, 226, 168, 1.7, 2);
      river(kit, 176);
      land
        .area('M0 178Q30 180 38 206Q44 240 34 300H0Z', plain('near'))
        .area('M240 174Q208 180 202 206Q196 240 206 300H240Z', plain('near'));
      // Quem segura a ponte, com água pelo peito.
      figure(kit, 84, 314, 1.02, { robe: 'red', head: 'cap', hair: 'gold', look: 1, eyes: 'closed', mouth: 'flat', hands: [[-20, -98], [20, -98]] });
      figure(kit, 158, 314, 1.02, { robe: 'green', head: 'bald', hair: 'ox', beard: true, look: -1, eyes: 'wide', mouth: 'flat', hands: [[-20, -98], [20, -98]] });
      land.area('M38 268Q80 260 120 267T204 265V300H36Z', kit.url('w')).line('M62 270h42M136 270h44M70 284h30M150 288h30', 'p-glint tw', 2.4, 0.9);
      // A ponte até quinta-feira: tábuas de todo tamanho, uma porta e uma estaca torta.
      const planks = [[22, 200, 4, 'pine'], [48, 203, -3, 'log'], [74, 207, 5, 'wood'], [100, 209, -2, 'pine'], [126, 209, 3, 'log'], [152, 207, -5, 'pine'], [178, 203, 2, 'wood'], [204, 200, -3, 'log']] as const;
      land.line('M20 208Q120 226 222 206', shade('wood'), 6);
      for (const [x, y, turn, ink] of planks) {
        at(kit, x + 12, y, 1, () => land.rect(-15, -5, 30, 11, plain(ink)).rect(-15, 3, 30, 3, shade(ink)).disc(-11, -1, 1.3, shade('ink')).disc(11, -1, 1.3, shade('ink')), 1, turn);
      }
      land.line('M34 200V162M206 200V164M34 170Q120 196 206 172', light('straw'), 2.6);
      // O fiscal, que é magro, com o chapéu mais alto que ele.
      at(kit, 118, 206, 1, () => {
        land
          .area('M-10 -2L-8 -62Q0 -70 8 -62L10 -2Z', plain('ink'))
          .line('M-4 0V-20M4 0V-20', half('ink'), 6)
          .line('M-8 -58L-18 -34L-6 -42M8 -58L22 -48', plain('ink'), 5)
          .rect(-3, -74, 6, 10, half('skin'))
          .oval(1, -82, 8, 11, plain('skin'))
          .disc(-1, -84, 1.4, shade('ink')).disc(6, -84, 1.4, shade('ink'))
          .area('M3 -82L11 -77L4 -76Z', half('skin'))
          .line('M0 -74.500h6', shade('dark'), 1.3)
          .rect(-8, -118, 17, 28, plain('ink')).rect(3, -118, 6, 28, half('ink')).rect(-8, -97, 17, 5, plain('red')).oval(0, -91, 15, 3.4, plain('ink'))
          .area('M-10 -52H8V-28H-10Z', light('cloth')).line('M-7 -46H5M-7 -41H5M-7 -36H1', shade('dark'), 1.3)
          .line('M22 -48L12 -60', light('cloth'), 2.4)
          .disc(22, -48, 3.2, plain('skin')).disc(-8, -41, 3.2, plain('skin'));
      });
      // Dona Perpétua, na outra margem, sorrindo pela primeira vez em onze anos.
      perpetua(kit, 24, 262, 1.02, { look: 1, eyes: 'wide', mouth: 'smile', hands: [[-8, -46], [8, -46]] });
      land.line('M42 172q3 5 0 8M47 180q3 4 0 7', light('ice'), 2.6);
      figure(kit, 216, 260, 0.96, { robe: 'gold', head: 'hat', hair: 'straw', look: -1, eyes: 'wide', mouth: 'open', hands: [[-7, -68], [7, -68]] });
    },
  },
  /** A cadeira na margem, virada para nós. */
  fordChair: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      kit.sky(120, 96, 26);
      cloud(kit, 42, 92, 0.7);
      cloud(kit, 202, 74, 0.7);
      outdoors(kit, 186);
      conifer(kit, 20, 186, 2, 1);
      conifer(kit, 42, 184, 1.5, 1);
      conifer(kit, 222, 184, 2.1, 1);
      stub(kit, 28, 214, 0.7);
      land.area('M0 214Q60 202 120 208T240 206V244H0Z', plain('near'));
      // Alta como um trono, porque a cadeira também olha.
      land
        .oval(120, 236, 46, 6, shade('ink'), 0.35)
        .area('M88 236V116Q88 92 120 88Q152 92 152 116V236H143V200H97V236Z', plain('wood'))
        .area('M122 88Q152 92 152 116V236H143V200H122Z', half('wood'))
        .line('M98 118H142M98 134H142M106 118V198M120 112V198M134 118V198', shade('wood'), 3)
        .disc(88, 112, 6, light('wood')).disc(152, 112, 6, plain('wood'));
      perpetua(kit, 120, 236, 1.24, { mouth: 'flat', hands: [[-7, -34], [7, -34]] });
      land
        .area('M95 188Q120 176 145 188L152 236Q120 244 88 236Z', plain('blue'))
        .area('M122 180Q136 181 145 188L152 236Q138 240 122 240Z', half('blue'))
        .line('M104 194L99 234M120 188V238M136 194L141 234', shade('blue'), 1.8, 0.6)
        .oval(120, 188, 13, 6, plain('skin'))
        .line('M76 192V204H94M164 192V204H146', plain('wood'), 6);
      // O xale, com a franja, e as sobrancelhas de quem espera uma resposta.
      land.line('M109 133l8 3.400M131 133l-8 3.4', shade('ink'), 2.6);
      river(kit, 244);
      land.area('M100 250H140L134 292Q120 298 106 292Z', shade('ink'), 0.24).line('M96 262h48M102 274h38M108 286h26', 'p-glint tw', 2, 0.8);
      // Do lado de cá, a fiada que saiu torta.
      land.rect(0, 286, 240, 14, half('stone')).rect(0, 286, 240, 3, light('stone')).line('M30 286V300M74 288L78 300M112 286V300M156 286l-5 14M198 286V300', shade('stone'), 2);
      at(kit, 60, 284, 1, () => land.rect(-14, -11, 28, 12, plain('stone')).rect(-14, -2, 28, 3, shade('stone')), 1, 9);
      at(kit, 176, 284, 1, () => land.rect(-14, -11, 28, 12, plain('stone')).rect(-14, -2, 28, 3, shade('stone')), 1, -13);
    },
  },
}; // prettier-ignore
