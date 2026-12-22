import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { cloud, figure, outdoors } from './cast';
import { bunting, marquee } from './fair';
import { at } from './kit';
import type { YearCards } from './types';

/** O dente do santo, na almofada; 40 de altura. */
function tooth(kit: Kit, pillow: string): void {
  kit.land
    .area('M-30 -4Q-34 -16 -26 -15Q0 -20 26 -15Q34 -16 30 -4Q34 4 26 3Q0 7 -26 3Q-34 4 -30 -4Z', plain(pillow))
    .area('M4 -17Q20 -17 26 -15Q34 -16 30 -4Q34 4 26 3Q16 5 6 5Q14 -6 4 -17Z', half(pillow))
    .disc(-31, -15, 2.600, plain('gold'))
    .disc(31, -15, 2.600, plain('gold'))
    .area('M-12 -42Q-6 -47 0 -42Q6 -47 12 -42Q17 -34 11 -24Q9 -10 5 -10Q3 -20 0 -20Q-3 -20 -5 -10Q-9 -10 -11 -24Q-17 -34 -12 -42Z', light('cloth'))
    .area('M3 -44Q8 -46 12 -42Q17 -34 11 -24Q9 -10 5 -10Q5 -26 3 -44Z', half('cloth'))
    .line('M0 -58V-52M-19 -50L-15 -46M19 -50L15 -46', glowing('lamp'), 2.4); // prettier-ignore
}

/** Uma cadeira de pau, de três quartos. */
function chair(kit: Kit): void {
  kit.land
    .oval(2, 0, 20, 3.4, shade('ink'), 0.28)
    .line('M-12 0V-22M12 0V-22M16 -6V-26', shade('wood'), 3.6)
    .line('M-12 -22V-54M10 -24V-54', plain('wood'), 3.8)
    .line('M-12 -50H10M-12 -40H10M-12 -31H10', plain('log'), 3.4)
    .area('M-15 -24H13L20 -18H-10Z', light('log'))
    .area('M-15 -24L-10 -18H20V-15H-11L-15 -21Z', shade('log')); // prettier-ignore
}

export const cards: YearCards = {
  /** A vara, a sombra riscada a giz e quem a vende. */
  spring: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(196, 78, 13);
      cloud(kit, 70, 76, 0.8);
      outdoors(kit, 176);
      at(kit, 40, 188, 0.56, () => marquee(kit, 'blue', 'red'));
      at(kit, 204, 190, 0.62, () => marquee(kit, 'green', 'red'));
      at(kit, 122, 184, 0.42, () => marquee(kit, 'purple', 'gold'));
      land.area('M0 190Q120 180 240 190V300H0Z', light('road'));
      // A sombra que ele mede, repartida em palmos.
      land
        .area('M128 278L34 262L-6 286L-6 312H60Z', shade('ink'), 0.42)
        .line('M116 291L14 268', light('cloth'), 2.2, 0.9)
        .line('M104 282l-6 12M82 277l-7 12M60 272l-7 12M38 267l-8 12', light('cloth'), 2.2, 0.9);
      figure(kit, 134, 282, 1.55, {
        robe: 'wine',
        head: 'hat',
        hair: 'ink',
        look: -1,
        mouth: 'smile',
        hands: [[-34, -50], [19, -38]],
      }); // prettier-ignore
      // A vara, com as marcas, e o rolo das vendas.
      land
        .line('M81 116V292', plain('pine'), 5.4)
        .line('M79 132h5M79 148h5M79 164h5M79 180h5M79 212h5M79 228h5M79 244h5M79 260h5M79 276h5', plain('red'), 2.4)
        .disc(81, 113, 4.600, plain('gold'))
        .area('M152 206L184 200L190 240Q174 246 158 244Z', light('cloth'))
        .line('M159 214L179 210M160 222L181 218M162 230L176 227', shade('ink'), 1.6, 0.7)
        .oval(168, 203, 17, 4, half('cloth'));
      land.disc(158, 222, 6, plain('skin'));
    },
  },
  /** O mesmo dente, três vezes. */
  summer: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(120, 60, 12);
      outdoors(kit, 170);
      at(kit, 24, 178, 0.5, () => marquee(kit, 'purple', 'gold'));
      at(kit, 216, 178, 0.5, () => marquee(kit, 'green', 'gold'));
      land.area('M0 182Q120 174 240 182V300H0Z', light('road'));
      bunting(kit, [0, 92], [120, 74], 14, 1.9);
      bunting(kit, [120, 74], [240, 92], 14, 1.9);
      // Os três donos, muito amigos.
      const men = [
        [44, 'blue', 'cap', 'red', 1], [120, 'red', 'bald', 'dark', 0], [196, 'green', 'cap', 'gold', -1],
      ] as const;
      for (const [x, robe, head, hair, look] of men) {
        figure(kit, x, 222, 1.06, { robe, head, hair, look, beard: head === 'bald', mouth: 'smile' });
      }
      // As bancas: a mesma almofada e a mesma placa.
      men.forEach(([x, robe], i) => {
        const y = i === 1 ? 246 : 234;
        land
          .oval(x, y + 52, 38, 5, shade('ink'), 0.28)
          .rect(x - 34, y - 6, 68, 56, plain('wood'))
          .rect(x + 8, y - 6, 26, 56, half('wood'))
          .rect(x - 37, y - 11, 74, 8, light('log'))
          .area(`M${x - 34} ${y - 3}H${x + 34}V${y + 13}L${x + 23} ${y + 22}L${x + 11} ${y + 13}L${x} ${y + 22}L${x - 11} ${y + 13}L${x - 23} ${y + 22}L${x - 34} ${y + 13}Z`, plain(robe));
        at(kit, x, y - 14, 0.92, () => tooth(kit, robe === 'red' ? 'purple' : 'red'));
      });
    },
  },
  /** O menino, as cadeiras e a balança torta. */
  autumn: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      kit.sky(66, 116, 17);
      cloud(kit, 156, 70, 0.9);
      outdoors(kit, 184);
      // A feira, já na curva da estrada.
      land.area('M240 176Q176 178 168 190Q160 206 210 224L240 240V300H0V206Q90 196 140 192Q160 178 240 170Z', light('road'));
      for (const [x, y, s, ink] of [[196, 180, 0.24, 'red'], [214, 178, 0.2, 'blue'], [228, 176, 0.17, 'green']] as const) {
        at(kit, x, y, s, () => {
          land.rect(-34, -40, 68, 32, plain('wood')).area('M-38 -38Q0 -84 38 -38Z', light(ink)).disc(-20, -4, 12, shade('dark')).disc(20, -4, 12, shade('dark'));
        });
      }
      for (const [x, y, s, side] of [[24, 218, 0.7, 1], [58, 214, 0.66, -1], [100, 212, 0.62, 1], [146, 220, 0.7, -1], [30, 254, 0.96, -1]] as const) {
        at(kit, x, y, s, () => chair(kit), side);
      }
      // A balança, que pesa a favor de quem vende.
      land
        .oval(194, 284, 34, 5, shade('ink'), 0.3)
        .area('M176 284Q178 274 190 272H198Q210 274 212 284Z', half('gold'))
        .line('M194 274V196', plain('gold'), 5.4)
        .line('M160 214L228 190', plain('gold'), 4.4)
        .disc(194, 200, 5.4, light('gold'))
        .line('M160 214L148 246M160 214L172 246M228 190L216 214M228 190L238 214', shade('gold'), 1.6)
        .area('M144 246H176Q170 258 160 258T144 246Z', plain('gold'))
        .area('M212 214H242Q236 226 227 226T212 214Z', plain('gold'));
      at(kit, 104, 286, 1.5, () => chair(kit));
      // Sentado, com os pés longe do chão e a trouxa no colo.
      land
        .line('M100 252L118 256L120 274M108 250L130 253L133 270', shade('dark'), 8.4)
        .oval(123, 277, 7, 3.600, shade('ink'))
        .oval(137, 273, 7, 3.600, shade('ink'))
        .area('M84 254Q82 222 94 214H112Q124 224 120 254Z', plain('blue'))
        .area('M108 214H112Q124 224 120 254H110Q116 232 108 214Z', half('blue'))
        .line('M92 222Q92 240 108 242M114 222Q120 236 112 243', half('blue'), 7)
        .disc(110, 244, 4.600, plain('skin'))
        .disc(104, 200, 14, plain('skin'))
        .area('M89 202Q86 182 104 182T119 199Q112 190 102 192Q94 194 89 202Z', shade('wood'))
        .disc(105, 201, 1.8, shade('ink'))
        .disc(114, 201, 1.8, shade('ink'))
        .line('M107 208h5', shade('dark'), 1.6)
        .area('M104 252Q104 238 116 238T130 252Q118 258 104 252Z', plain('red'))
        .line('M112 238l-3 -6M118 238l4 -6', plain('red'), 4);
      land.line('M116 218Q128 216 134 226T148 230', light('blue'), 3); // A fita azul da mãe.
    },
  },
}; // prettier-ignore
