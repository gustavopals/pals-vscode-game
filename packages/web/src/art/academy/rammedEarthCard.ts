import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneDrawing } from '../scenes/kit';
import { house } from '../panorama/buildings';
import { cloud, figure } from '../years/cast';
import { at } from '../years/kit';

type Bloom = readonly [x: number, y: number, r: number, petal: string];
const BLOOMS: readonly Bloom[] = [
  [88, 92, 9, 'rosy'], [116, 106, 7.5, 'cloth'], [146, 90, 9.5, 'rosy'], [172, 108, 8, 'gold'], [98, 128, 8, 'gold'], [131, 130, 10, 'rosy'], [160, 138, 8, 'cloth'],
  [82, 160, 8, 'cloth'], [112, 162, 8.5, 'rosy'], [142, 168, 7.5, 'gold'], [176, 166, 9, 'rosy'], [94, 194, 7.5, 'rosy'], [126, 196, 8, 'cloth'], [158, 200, 8, 'rosy'], [196, 132, 7, 'cloth'], [200, 188, 7.5, 'gold'],
]; // prettier-ignore

/** A parede que deu flor, o guarda do regador e o pedreiro, que não sabe se poda ou se reboca. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    kit.sky(46, 72, 14);
    cloud(kit, 150, 30, 0.8);
    land.area('M0 156Q50 130 110 146T240 138V300H0Z', plain('far', 3)).area('M0 184Q60 168 120 178T240 172V300H0Z', plain('mid', 1));
    house(kit, 34, 198, 1.3, { roof: 'thatch' });
    land.area('M0 206Q110 194 240 208V300H0Z', plain('near'));
    // A parede, camada por camada, como ela a socou.
    const clays = ['barn', 'thatch', 'road', 'barn', 'straw', 'thatch', 'road', 'barn'] as const;
    land.area('M62 72Q100 64 150 68T226 64L230 232H58Z', plain('thatch'));
    clays.forEach((clay, i) => {
      const y = 70 + i * 20.5;
      const sway = i % 2 ? 5 : -4;
      land.area(d`M61 ${y}Q104 ${y + sway} 146 ${y}T229 ${y - 3}V${y + 18}Q188 ${y + 19 + sway} 146 ${y + 20.5}T59 ${y + 20.5}Z`, i % 2 ? light(clay) : plain(clay));
    });
    land
      .area('M61 70L58 234H76L78 70Z', shade('barn'), 0.45).poly([[52, 60], [236, 56], [238, 68], [50, 72]], plain('red')).poly([[56, 53], [232, 49], [236, 58], [52, 62]], half('red'))
      .line('M70 54l-3 17M88 53.600l-2 17M106 53l-1 17M124 52.600v17M142 52l1 17M160 51.600l1 17M178 51l2 17M196 50.600l2 17M214 50l3 17', shade('red'), 1.6)
      .line('M92 112h6M150 118h5M108 146h6M186 152h5M120 182h6M176 186h6M90 176h5M196 112h5M140 152h4', shade('barn'), 2.4, 0.6)
      .oval(144, 234, 96, 7, shade('ink'), 0.25);
    // Os ramos primeiro, e depois as flores: rosa, branca e a margarida.
    land.line('M80 232Q72 180 90 130T88 94M112 232Q124 200 108 166T118 108M146 232Q132 190 146 160T146 92M174 232Q188 196 168 160T172 110M202 232Q210 190 194 160T196 134M96 196Q84 176 82 162M128 198Q140 184 142 170M160 202Q150 180 160 140M126 160Q136 146 131 132', half('green'), 3);
    BLOOMS.forEach(([x, y], i) => land.area(d`M${x + 6} ${y + 10}q12 -3 13 7q-10 4 -13 -7ZM${x - 6} ${y + 9}q-12 -1 -12 8q10 3 12 -8Z`, i % 2 ? plain('green') : light('green')));
    for (const [x, y, r, petal] of BLOOMS) {
      for (let i = 0; i < 6; i++) {
        const turn = (i * Math.PI) / 3 + x;
        land.oval(x + Math.cos(turn) * r * 0.62, y + Math.sin(turn) * r * 0.62, r * 0.46, r * 0.46, i % 3 ? light(petal) : plain(petal));
      }
      land.disc(x, y, r * 0.36, plain(petal === 'gold' ? 'barn' : 'gold'));
    }
    // As abelhas, que têm opinião.
    for (const [x, y] of [[74, 40], [204, 34], [128, 44], [218, 92]] as const) {
      land.oval(x - 1.5, y - 4, 2.6, 3.6, light('snow'), 0.9).oval(x + 2.5, y - 4, 2.4, 3.4, light('snow'), 0.9).oval(x, y, 5, 3.4, plain('gold')).line(d`M${x - 1} ${y - 3}v6M${x + 2} ${y - 2.6}v5.200`, shade('ink'), 1.3);
    }
    land.area('M0 236Q110 224 240 238V300H0Z', plain('verge')).area('M0 236Q110 224 240 238V243Q110 230 0 242Z', light('near')).oval(150, 254, 46, 8, shade('soil'), 0.35);
    // O guarda, que rende o outro com um balde.
    land.line('M20 286V148', plain('wood'), 4).area('M20 130L27 148L20 155L13 148Z', light('steel'));
    figure(kit, 58, 288, 1.28, { robe: 'blue', head: 'cap', hair: 'steel', look: 1, mouth: 'smile', hands: [[-28, -52], [34, -62]] });
    at(kit, 58, 288, 1.28, () => land.area('M-14 -83Q-15 -98 1 -99Q16 -98 14 -83Q0 -88 -14 -83Z', half('steel')).area('M5 -98Q16 -97 14 -83Q10 -85 5 -85.600Z', shade('steel')).line('M-17 -83Q0 -89 17 -83', light('steel'), 2.6).area('M-7 -52H7V-41Q6 -34 0 -31Q-6 -34 -7 -41Z', plain('gold')));
    at(kit, 104, 212, 1.12, () =>
      land.line('M-6 -14Q2 -26 12 -14', half('steel'), 3).area('M-9 -13H13L15 9H-10Z', plain('steel')).area('M4 -13H13L15 9H5Z', half('steel')).line('M14 2L30 -12', plain('steel'), 4.6).area('M26 -17L36 -9L32 -4L23 -13Z', light('steel'))
        .line('M35 -7Q42 0 43 14M32 -4Q38 4 38 18M37 -10Q47 -4 49 10', light('ice'), 1.8), 1, 8);
    // O pedreiro, com a colher de um lado, a tesoura do outro, e nenhuma certeza.
    figure(kit, 196, 292, 1.34, { robe: 'barn', head: 'cap', hair: 'log', skin: 'wood', apron: true, look: -1, mouth: 'flat', hands: [[-27, -26], [26, -92]] });
    at(kit, 160, 257, 0.9, () => land.line('M2 4L-6 -6', plain('wood'), 5).area('M-6 -8L-26 -14L-14 -26L-4 -12Z', light('steel')).area('M-6 -8L-26 -14L-20 -20Z', half('steel')));
    at(kit, 231, 168, 1, () => land.line('M-2 2L-8 -18M-2 2L6 -17', half('steel'), 3.6).disc(-5, 7, 4, half('red')).disc(3, 7, 4, half('red')).disc(-5, 7, 1.8, plain('near')).disc(3, 7, 1.8, plain('near')));
    // O balde de reboco, por estrear.
    land.area('M222 274H244V298H225Z', half('wood')).oval(233, 274, 12, 4, light('snow'));
  },
}; // prettier-ignore
