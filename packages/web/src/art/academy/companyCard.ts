import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { bowl } from '../houses/props';
import { figure, plankWall } from '../years/cast';
import { at } from '../years/kit';
import { drum } from './companyCast';

/** A conta da sopa, com acompanhamento: o taverneiro não sabe tocar, e isso não o tem impedido. */
export const card: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    plankWall(kit, 220, 'timber');
    land.rect(0, 20, 240, 12, plain('wood')).rect(0, 29, 240, 4, shade('wood'));
    // A prateleira das canecas, a tremer.
    land.rect(20, 100, 66, 6, light('wood')).rect(20, 105, 66, 3, shade('wood'));
    for (const [x, y, turn] of [[30, 99, -7], [50, 96, 9], [70, 99, -5]] as const) {
      at(kit, x, y, 1, () => land.rect(-7, -18, 14, 18, plain('log')).rect(2, -18, 5, 18, half('log')).line('M7 -14h5v9h-5', half('log'), 2.4).line('M-7 -13H7M-7 -4H7', half('steel'), 1.8), 1, turn);
    }
    // O barril, com a torneira.
    land.disc(196, 92, 27, half('wood')).disc(196, 92, 22.5, plain('log')).line('M178 80h36M175 92h42M178 104h36', shade('log'), 1.8).disc(196, 92, 27, 'p-ink ts', 0.08).rect(193, 105, 6, 12, plain('gold')).line('M190 109h12', plain('gold'), 3).rect(168, 118, 56, 6, half('wood'));
    kit.glow(120, 74, 74, 0.9);
    land.line('M120 32V52', shade('dark'), 2).area('M110 54H130L134 76H106Z', plain('steel')).area('M112 57H128L131 73H109Z', 'p-lamp tw');
    land.rect(0, 216, 240, 84, half('log')).line('M0 240H240M0 270H240M60 216L40 300M180 216L200 300', shade('log'), 1.8, 0.6);
    // Quem mora ao lado, com as mãos nos ouvidos.
    figure(kit, 34, 262, 1.18, { robe: 'purple', head: 'long', hair: 'straw', look: 1, eyes: 'closed', mouth: 'open', hands: [[-14, -82], [16, -81]] });
    figure(kit, 208, 262, 1.18, { robe: 'green', skin: 'wood', hair: 'ink', look: -1, eyes: 'closed', mouth: 'flat', hands: [[-16, -81], [14, -82]] });
    // Ele, atrás do tambor, em plena inspiração.
    figure(kit, 120, 264, 1.52, { robe: 'cloth', head: 'bald', hair: 'barn', apron: true, look: 0, eyes: 'closed', mouth: 'open', hands: [[-34, -98], [31, -62]] });
    at(kit, 120, 264, 1.52, () =>
      land
        .area('M-10 -77Q-5 -81 0 -78Q5 -81 10 -77Q14 -74 15 -79Q15 -70 8 -72Q3 -72 0 -75Q-3 -72 -8 -72Q-15 -70 -15 -79Q-14 -74 -10 -77Z', plain('barn')).oval(-7, -76, 2.6, 1.8, plain('red'), 0.4).oval(7, -76, 2.6, 1.8, plain('red'), 0.4)
        .line('M-15 -60Q0 -53 15 -60', plain('red'), 5));
    // Uma concha e uma colher de pau: as baquetas foram com o Capitão.
    land.line('M69 114L88 78', plain('wood'), 5).oval(91, 71, 8, 10.500, light('log')).oval(91, 71, 5, 7, half('log'));
    land.line('M167 170L150 192', half('steel'), 4.600).oval(147, 196, 9, 6, plain('steel')).oval(146, 194.500, 6, 3, light('steel'));
    at(kit, 120, 280, 1.42, () => drum(kit));
    land
      .line('M112 194L104 182M121 191V178M131 193L140 183', light('gold'), 3.2)
      .line('M56 146Q48 156 56 166M46 140Q34 156 46 172M184 146Q192 156 184 166M194 140Q206 156 194 172', light('straw'), 2.8, 0.85);
    // A conta, em riscos de cinco em cinco, e ainda há rolo.
    land
      .oval(204, 295, 28, 5, shade('ink'), 0.3).area('M186 206H222L226 286H184Z', light('cloth')).area('M212 206H222L226 286H214Z', half('cloth'))
      .oval(204, 205, 21, 5.4, plain('cloth')).oval(222, 205, 3.4, 5.400, half('cloth')).oval(204, 288, 25, 7, plain('cloth')).oval(226, 288, 4, 7, half('cloth')).oval(226, 288, 1.6, 3, shade('cloth'))
      .line('M192 218h20M191 238v9M196 238v9M201 238v9M206 238v9M188 245l22 -6M191 254v9M196 254v9M201 254v9M206 254v9M188 261l22 -6M191 270v8M196 270v8M201 270v8', shade('dark'), 1.8).area('M197 223h12q0 7 -6 7q-6 0 -6 -7Z', plain('red'));
    // A pilha das tigelas, que é a prova.
    land.oval(32, 292, 24, 5, shade('ink'), 0.3);
    for (let i = 0; i < 6; i++) bowl(kit, 32 + (i % 2 ? 2 : -1), 291 - i * 9, 1.3);
  },
}; // prettier-ignore
