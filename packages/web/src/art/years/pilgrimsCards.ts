import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { leafy } from '../panorama/nature';
import { cloud, figure, outdoors, plankWall, stoneWall } from './cast';
import { at } from './kit';
import { shell } from './pilgrims';
import type { YearCards } from './types';

/** Uma galinha de 40, virada para a direita; a santa é branca. */
function hen(kit: Kit, white: boolean): void {
  const coat = white ? 'cloth' : 'ox';
  kit.land
    .oval(0, 0, 18, 3, shade('ink'), 0.3)
    .line('M-3 -6V-1l-4 1M5 -6V-1l4 1', plain('gold'), 2.4)
    .area('M-24 -30Q-20 -14 -8 -6Q8 0 17 -10Q22 -18 18 -30L14 -38Q6 -34 4 -26Q-8 -20 -16 -34Z', light(coat))
    .area('M-24 -30Q-20 -14 -8 -6Q8 0 17 -10Q8 -8 -2 -13Q-16 -20 -24 -30Z', half(coat))
    .area('M-8 -22Q4 -24 8 -14Q-2 -6 -10 -13Z', half(coat))
    .disc(14, -36, 7, light(coat))
    .area('M7 -40Q8 -48 12 -44Q14 -50 17 -44Q21 -46 20 -39Z', plain('warpaint'))
    .poly([[20, -38], [28, -35], [20, -32]], plain('gold'))
    .oval(19, -29, 2.4, 3.6, plain('warpaint'))
    .disc(16, -37, 1.4, shade('ink')); // prettier-ignore
}

export const cards: YearCards = {
  /** O altar cheio e a santa que cisca lá fora. */
  spring: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 226);
      land
        .area('M128 226V120Q128 62 180 62T232 120V226Z', shade('stone'))
        .area('M137 226V122Q137 72 180 72T223 122V226Z', kit.url('s'))
        .area('M137 176Q170 158 196 170T223 166V226H137Z', plain('mid', 1))
        .area('M137 196Q176 186 223 194V226H137Z', plain('near'));
      cloud(kit, 182, 108, 0.6);
      leafy(kit, 214, 186, 1, 1);
      land.area('M160 226Q172 204 176 194H188Q190 208 214 226Z', light('road')).rect(0, 224, 240, 76, half('road')).line('M0 248H240M0 276H240M56 224V248M136 224V248M96 248V276M186 248V276', shade('road'), 1.6, 0.6);
      at(kit, 178, 216, 0.94, () => hen(kit, true));
      land.line('M150 218l5 -2M200 214l5 2M196 220l4 1', light('straw'), 2);
      // O altar, com ovos, milho e um retrato dela em ouro.
      land
        .area('M22 204V112Q22 66 62 66T102 112V204Z', plain('purple'))
        .area('M30 204V114Q30 76 62 76T94 114V204Z', half('gold'))
        .disc(62, 122, 34, light('gold'));
      at(kit, 58, 152, 1.16, () => hen(kit, true));
      land
        .oval(62, 288, 68, 6, shade('ink'), 0.3)
        .rect(6, 204, 112, 80, plain('stone'))
        .rect(80, 204, 38, 80, half('stone'))
        .rect(0, 196, 124, 13, light('cloth'))
        .area('M4 208H120V226L106 236L92 226L77 236L62 226L47 236L32 226L18 236L4 226Z', plain('red'));
      for (const [x, y] of [[36, 190], [48, 192], [42, 181], [80, 191], [91, 190]] as const) land.oval(x, y, 6, 7.6, light('cloth'));
      for (const x of [14, 110]) {
        land.rect(x - 4, 172, 8, 25, light('cloth')).oval(x, 166, 4, 7.5, glowing('fire')).oval(x, 168, 2, 4, glowing('lamp'));
      }
      // Quem veio de longe, de joelhos e virada para o altar.
      figure(kit, 158, 296, 1.28, { robe: 'wine', head: 'scarf', hair: 'blue', look: -1, eyes: 'closed', hands: [[-10, -44], [-5, -43]] });
      land.line('M190 298L182 176', plain('pine'), 4.4);
      at(kit, 182, 200, 0.32, () => shell(kit));
    },
  },
  /** O livro grosso, a cama e a lama no tapete. */
  summer: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 212);
      land
        .rect(142, 56, 72, 72, shade('dark'))
        .rect(148, 62, 60, 60, kit.url('s'))
        .line('M178 62V122M148 92H208', shade('dark'), 3.6)
        .rect(136, 126, 84, 7, plain('wood'))
        .rect(0, 210, 240, 90, half('wood'))
        .line('M0 232H240M0 258H240M0 284H240', shade('wood'), 1.8, 0.6);
      // A cama com dossel, de lençol trocado.
      land
        .rect(4, 74, 9, 178, shade('wood'))
        .rect(112, 74, 8, 160, shade('wood'))
        .area('M0 66H124V82L112 92L100 82L87 92L74 82L62 92L50 82L37 92L24 82L12 92L0 82Z', plain('red'))
        .rect(0, 62, 124, 7, plain('gold'))
        .area('M12 82H40Q42 150 16 212H12Z', plain('red'))
        .area('M26 82H40Q42 150 16 212Q32 140 26 82Z', half('red'))
        .area('M13 180Q60 170 118 184V242H13Z', light('cloth'))
        .area('M44 196Q80 186 118 194V244H44Z', plain('blue'))
        .area('M44 196Q80 186 118 194V203Q80 196 44 206Z', light('blue'))
        .area('M18 182Q20 162 44 164Q60 168 56 184Q38 192 18 182Z', light('snow'))
        .rect(4, 238, 118, 12, plain('wood'));
      // O tapete e as pegadas.
      land.area('M56 262H224L240 296H38Z', plain('purple')).area('M68 267H212L224 291H54Z', light('purple')).line('M74 279H216', plain('gold'), 3, 0.8);
      for (const [x, y] of [[80, 291], [96, 279], [118, 288], [132, 275]] as const) land.oval(x, y, 6.5, 3.4, shade('soil')).oval(x - 7, y + 1, 2.600, 2.200, shade('soil'));
      figure(kit, 168, 280, 1.62, { robe: 'green', head: 'hood', look: -1, mouth: 'smile', hands: [[-23, -42], [17, -40]] });
      land
        .line('M212 286L200 122', plain('pine'), 5)
        .disc(195, 214, 6.500, plain('skin'));
      at(kit, 201, 150, 0.42, () => shell(kit));
      // O livro de viagem, com todas as camas do reino.
      land
        .area('M104 190Q124 180 142 192Q158 178 180 184V222Q158 216 142 230Q124 218 104 228Z', shade('wood'))
        .area('M107 188Q126 178 142 190V226Q126 216 107 224Z', light('cloth'))
        .area('M142 190Q158 176 177 182V218Q158 212 142 226Z', half('cloth'))
        .line('M113 196Q124 190 136 197M113 204Q124 198 136 205M113 212Q124 206 136 213M148 197Q158 190 171 191M148 205Q158 198 171 199M148 213Q156 208 166 207', shade('ink'), 1.4, 0.6)
        .disc(170, 210, 3.5, plain('warpaint'));
    },
  },
  /** Os que vão e a que vem, no meio da estrada. */
  autumn: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      kit.sky(120, 118, 19);
      cloud(kit, 54, 74, 0.9);
      cloud(kit, 196, 92, 0.7);
      outdoors(kit, 182);
      leafy(kit, 22, 190, 2, 2);
      leafy(kit, 222, 188, 2, 3);
      land.area('M112 178Q132 176 138 180Q150 230 216 300H24Q92 230 112 178Z', light('road')).area('M128 178L138 180Q150 230 216 300H160Q132 230 128 178Z', half('road'), 0.6);
      // O marco: para lá e para cá.
      land
        .line('M150 208V150', plain('wood'), 6)
        .area('M134 154H164L171 160L164 166H134Z', light('log'))
        .area('M168 169H138L131 175L138 181H168Z', plain('log'));
      // Lá longe, os que já se decidiram.
      for (const [x, y, s, robe] of [[108, 192, 0.26, 'wine'], [118, 194, 0.27, 'blue'], [111, 202, 0.32, 'ox']] as const) figure(kit, x, y, s, { robe, head: 'hood', back: true });
      // O casal que vai, com a trouxa às costas.
      figure(kit, 52, 266, 1.2, { robe: 'blue', head: 'hat', hair: 'straw', back: true, hands: [[-18, -30], [21, -58]] });
      figure(kit, 92, 258, 1.12, { robe: 'red', head: 'scarf', hair: 'gold', back: true, hands: [[-18, -30], [18, -30]] });
      land.line('M76 262L36 142', plain('pine'), 4.400).area('M36 142Q10 138 12 160Q16 178 36 174Q52 166 46 150Z', plain('purple')).area('M36 142Q52 150 46 158Q44 172 30 175Q44 158 36 142Z', half('purple')).disc(36, 143, 4, light('purple'));
      // E a que chega para ficar.
      figure(kit, 164, 290, 1.5, { robe: 'gold', head: 'scarf', hair: 'red', look: -1, mouth: 'smile', hands: [[-16, -34], [23, -48]] });
      land.line('M202 292L196 168', plain('pine'), 5).disc(199, 217, 6, plain('skin'));
      at(kit, 196, 194, 0.4, () => shell(kit));
      land.oval(136, 245, 13, 9, half('log')).line('M126 239Q136 225 146 239', shade('wood'), 3);
      for (const [x, y] of [[40, 284], [88, 290], [212, 286], [116, 286]] as const) land.oval(x, y, 5, 2.600, plain('leaf2')).oval(x + 8, y - 5, 4, 2.200, plain('leaf0'));
    },
  },
}; // prettier-ignore
