import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { figure, plankWall } from '../years/cast';
import { at } from '../years/kit';
import { awns, grains } from './winterRyeCast';

/** O saco sem nome, cada um numa ponta, e o gato, que não dá opinião. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    plankWall(kit, 218, 'timber');
    // A janela do Celeiro, e a luz dela na palha.
    land
      .rect(84, 40, 72, 62, plain('wood')).rect(90, 46, 60, 50, kit.url('s')).area('M90 96V80Q110 66 128 76T150 74V96Z', plain('mid', 2)).line('M120 46V96M90 71H150', plain('wood'), 4).rect(80, 100, 80, 6, light('wood'))
      .poly([[90, 106], [150, 106], [196, 236], [44, 236]], 'p-snow tw', 0.12);
    // As vigas, o centeio pendurado e as prateleiras.
    land.rect(0, 18, 240, 11, plain('wood')).rect(0, 26, 240, 4, shade('wood')).rect(14, 0, 12, 218, half('wood')).rect(214, 0, 12, 218, shade('wood'));
    for (const [x, s] of [[46, 1], [66, 0.85], [176, 0.9], [197, 1]] as const) {
      at(kit, x, 30, s, () => {
        land.line('M-3 4L4 -27M0 4V-27M3 4L-4 -27', half('straw'), 2);
        land.area(grains(-6, -26, 2.2) + grains(0, -24, 2.4) + grains(6, -26, 2.2), light('gold')).rect(-5, -14, 10, 4, plain('red'));
      }, 1, 180);
    }
    // O monte de grão, no fundo.
    land.area('M-4 222Q20 168 58 184Q82 196 96 222Z', plain('gold')).area('M30 172Q62 176 96 222H56Q60 192 30 172Z', half('gold')).area('M244 222Q226 176 196 188Q168 200 160 222Z', half('gold'));
    land.rect(0, 216, 240, 84, half('log')).line('M0 238H240M0 268H240M52 216L34 300M120 216V300M188 216L206 300', shade('log'), 1.8, 0.6);
    // O padeiro e a parteira, cada um com a sua certeza.
    figure(kit, 46, 270, 1.36, { robe: 'cloth', head: 'cap', hair: 'snow', apron: true, look: 1, mouth: 'open', hands: [[-20, -44], [23, -59]] });
    figure(kit, 196, 270, 1.36, { robe: 'wine', skin: 'wood', head: 'scarf', hair: 'green', apron: true, look: -1, mouth: 'open', hands: [[-23, -59], [20, -44]] });
    at(kit, 46, 270, 1.36, () => land.area('M-9 -76.500q4.500 -3.500 9 0q4.500 -3.500 9 0q2 1 4 0q-3 6 -8 4.500q-5 1 -7 -1.500', plain('dark')));
    // O raminho de remédio, no avental dela.
    at(kit, 206, 214, 1, () => land.line('M0 10V-8', half('green'), 2).area('M0 2Q-9 0 -9 -8Q0 -7 0 2ZM0 -2Q9 -4 9 -12Q0 -10 0 -2Z', light('green')));
    // O saco: grande, remendado e sem uma palavra.
    land
      .oval(121, 285, 62, 8, shade('ink'), 0.35)
      .area('M80 204Q70 196 74 188Q86 196 96 194Q120 204 146 194Q156 196 168 188Q172 197 162 205Q186 240 176 276Q170 290 120 290Q72 290 66 276Q56 240 80 204Z', plain('straw'))
      .area('M146 194Q156 196 168 188Q172 197 162 205Q186 240 176 276Q170 290 126 290Q160 270 154 236Q152 214 140 203Z', half('straw'))
      .line('M78 226Q84 254 78 276M96 216Q98 236 94 252M160 224Q164 246 160 268', half('thatch'), 2, 0.7)
      .line('M82 205Q120 220 160 205', half('wood'), 5).line('M84 203Q120 217 158 203', light('log'), 1.6)
      .rect(98, 240, 30, 26, plain('log')).line('M98 246l-4 0M98 254l-4 0M98 262l-4 0M128 246l4 0M128 254l4 0M128 262l4 0M104 240v-4M113 240v-4M122 240v-4M104 266v4M113 266v4M122 266v4', shade('wood'), 1.8)
      .line('M108 249q0 -5 5 -5q6 0 5 5q-1 3 -5 5v3M113 261v.4', light('cloth'), 2.6);
    // As duas mãos, que não largam.
    for (const [x, ink] of [[76, 'skin'], [166, 'wood']] as const) land.oval(x, 194, 6.4, 7.4, plain(ink)).line(`M${x - 4} 192h7M${x - 4} 196h7`, half(ink), 1.2);
    // Pelo canto roto escapa uma espiga, ou o que parece ser uma.
    land.line('M166 268Q182 262 188 250', half('green'), 2.4).area(grains(189, 251, 2.4), light('gold')).line(awns(189, 251, 2.4), plain('gold'), 0.9);
    // O gato, que dorme.
    at(kit, 121, 204, 1.14, () =>
      land
        .area('M-30 0Q-32 -20 -6 -23Q24 -25 31 -6Q32 2 20 3H-22Q-29 3 -30 0Z', plain('steel')).area('M4 -23.500Q26 -23 31 -6Q32 2 20 3H10Q24 -8 4 -23.500Z', half('steel'))
        .line('M-2 -22q3 5 1 9M7 -22.500q3 5 1 9M16 -20q3 5 0 9', shade('steel'), 2.6)
        .area('M-34 -2Q-38 -13 -33 -18L-33 -27L-25 -21Q-20 -22 -16 -20L-9 -25L-9 -16Q-6 -9 -10 -2Q-22 5 -34 -2Z', light('steel')).area('M-31 -23l5 4l-5 2ZM-11 -22l-4 4l4 2Z', plain('rosy'))
        .line('M-29 -10q3 3 6 0M-19 -10q3 3 6 0', shade('ink'), 1.6).area('M-23 -6.500h4l-2 2.400Z', plain('rosy')).line('M-30 -5l-9 -1M-30 -3l-8 2M-12 -5l8 -1M-12 -3l7 2', light('snow'), 0.8)
        .line('M28 -2Q38 6 22 7Q4 8 -4 5', half('steel'), 5.4).disc(-4, 5, 2.7, light('snow')));
    land.line('M150 172h8l-8 9h8M164 156h10l-10 11h10', light('cloth'), 2.4, 0.85);
    land.line('M20 288l14 -4M30 294l10 3M212 290l12 3M200 294l-8 4', light('straw'), 2);
  },
}; // prettier-ignore
