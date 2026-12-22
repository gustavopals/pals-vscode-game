import { half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { hermogenes, rosaura, turnip } from './halfWallCast';
import { rampart, shirt, washing } from './props';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** Um ataque de favor: a muralha aguenta, e do lado dela há um varal. */
  halfWallAttack: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(200, 58, 11);
      cloud(kit, 150, 88, 0.8);
      outdoors(kit, 196);
      conifer(kit, 226, 196, 1.8, 1);
      // O outro lado: a casa, a porta aberta e a roupa.
      at(kit, 196, 214, 0.86, () => land.rect(-26, -40, 52, 40, plain('plaster')).rect(8, -40, 18, 40, half('plaster')).area('M-34 -38L0 -66L34 -38Z', plain('thatch')).area('M0 -66L34 -38H8Z', half('thatch')).rect(-8, -26, 14, 26, shade('dark')).rect(12, -30, 9, 9, shade('pane')));
      land.line('M166 226V170M236 224V172', plain('wood'), 4);
      washing(kit, 166, 172, 238, 174, ['cloth', 'blue', 'red']);
      rampart(kit, -6, 146, 150, 238);
      // Onde a vida acabou, a muralha acaba junto.
      land.area('M130 132H150V240H138L144 224L134 210L146 196L136 180L144 164L134 150Z', plain('near', 1), 0).area('M144 238L156 238L152 222L144 222ZM150 238H170L164 226L156 224Z', half('stone'));
      hermogenes(kit, 62, 146, 1.16, { look: 1, eyes: 'wide', hands: [[-26, -88], [27, -92]] });
      land.line('M92 154V20', half('wood'), 4).area('M92 22L128 30L118 40L128 50L92 46Z', plain('red')).area('M98 42V34H101V37H104V34H107V42Z', plain('gold'));
      // Nabos no ar, com a trajetória, e os que já engrossam a sopa.
      land.line('M62 278Q84 210 104 192M168 284Q160 220 134 186M120 286Q132 232 122 206', light('cloth'), 2.2, 0.75);
      turnip(kit, 106, 188, 1, 40);
      turnip(kit, 131, 178, 0.9, -60);
      turnip(kit, 24, 184, 0.9, 20);
      land.line('M18 168l-5 -5M30 168l5 -6M10 184h-6', light('snow'), 2.6);
      for (const [x, y, t] of [[26, 236, 95], [54, 240, -80], [98, 238, 100]] as const) turnip(kit, x, y, 0.8, t);
      land.area('M0 244Q80 236 160 244T240 240V300H0Z', plain('near'));
      figure(kit, 46, 318, 1.16, { robe: 'green', head: 'hat', hair: 'straw', back: true, hands: [[-22, -34], [18, -98]] });
      figure(kit, 114, 324, 1.16, { robe: 'gold', head: 'short', back: true, hands: [[-20, -92], [20, -34]] });
      figure(kit, 180, 320, 1.16, { robe: 'purple', head: 'scarf', hair: 'cloth', back: true, hands: [[-18, -96], [20, -40]] });
      turnip(kit, 67, 196, 0.86, 12);
      at(kit, 218, 292, 1, () => { turnip(kit, -9, -14, 0.8, -20); turnip(kit, 7, -16, 0.8, 14); land.area('M-20 -12H20L15 10H-15Z', plain('log')).line('M-18 -5H18M-16 2H16', shade('log'), 1.8); });
    },
  },
  /** O pai culpa o inimigo; a filha, a chuva; as camisas não culpam ninguém. */
  halfWallLaundry: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(214, 40, 9);
      // A culpada, saindo de mansinho.
      at(kit, 168, 82, 1.2, () => land.area('M-50 4C-46 -14 -28 -14 -22 -18C-16 -34 8 -34 14 -20C26 -28 38 -18 38 -8C50 -10 54 0 50 6C30 12 -34 12 -50 4Z', half('steel')).area('M-50 4C-20 6 20 4 50 6C30 12 -34 12 -50 4Z', shade('steel')));
      land.line('M124 102l-5 14M142 104l-5 14M160 104l-5 14M178 104l-5 14M196 104l-5 14M132 126l-4 11M152 126l-4 11M172 126l-4 11M192 126l-4 11', light('ice'), 2.8);
      outdoors(kit, 190);
      leafy(kit, 226, 194, 1.7, 0);
      rampart(kit, -8, 128, 84, 226);
      land.area('M76 110L70 128L80 142L66 158L82 176L72 196L86 226H60V110Z', plain('mid', 2), 0);
      // O varal rebentado e o monte de pedra em cima dele.
      land.line('M222 232V164', plain('wood'), 5).line('M222 170Q190 190 164 226', light('cloth'), 2).line('M60 224L84 206', light('cloth'), 2);
      const rocks = [[66, 232, 1.4], [92, 236, 1.7], [122, 238, 1.8], [152, 238, 1.5], [178, 240, 1.1], [80, 216, 1.3], [108, 216, 1.6], [136, 220, 1.3], [98, 198, 1.2], [120, 202, 1]] as const;
      rocks.forEach(([x, y, s], i) => at(kit, x, y, s, () => land.rect(-13, -9, 26, 15, i % 2 ? plain('stone') : light('stone')).rect(-13, 2, 26, 4, shade('stone')).rect(8, -9, 5, 15, half('stone')), 1, ((i * 47) % 40) - 20));
      at(kit, 90, 214, 0.86, () => shirt(kit, 'snow'), 1, 32);
      at(kit, 142, 214, 0.86, () => shirt(kit, 'red'), 1, -40);
      at(kit, 118, 234, 0.8, () => shirt(kit, 'blue'), 1, 84);
      at(kit, 184, 210, 0.8, () => shirt(kit, 'cloth'), 1, 18);
      land.area('M0 252Q90 240 170 248T240 246V300H0Z', plain('near'));
      hermogenes(kit, 52, 292, 1.46, { look: -1, eyes: 'wide', hands: [[-32, -86], [22, -36]] });
      rosaura(kit, 184, 292, 1.46, { look: 1, mouth: 'flat', hands: [[-20, -34], [20, -112]] });
      // Uma ceroula, que chegou longe.
      at(kit, 122, 268, 1, () => land.area('M-14 -8H14L17 20H5L0 2L-5 20H-17Z', light('cloth')).area('M4 -8H14L17 20H5L2 8Z', half('cloth')).line('M-14 -5H14', plain('red'), 2), 1, 14);
    },
  },
  /** A guerra vai até as seis. Agora é a sesta. */
  halfWallWar: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(120, 44, 13);
      cloud(kit, 34, 92, 0.6);
      cloud(kit, 204, 82, 0.7);
      outdoors(kit, 174);
      conifer(kit, 16, 178, 1.7, 1);
      rampart(kit, 104, 154, 150, 236);
      washing(kit, 14, 176, 104, 172, ['cloth', 'red', 'blue']);
      land.line('M14 214V170', plain('wood'), 4);
      land.area('M0 224Q80 214 160 222T240 218V300H0Z', plain('near'));
      // O estandarte, o escudo e a lança, encostados.
      land.line('M224 260L206 92', half('wood'), 4.4).area('M206 94L164 102L174 113L166 126L210 124Z', plain('red')).area('M180 119V109H184V112H188V109H192V119Z', plain('gold'));
      // A cadeira de campanha.
      land
        .oval(142, 288, 50, 7, shade('ink'), 0.3)
        .area('M104 178Q104 148 142 146Q180 148 180 178V244H104Z', plain('green')).area('M146 146Q180 148 180 178V244H150Z', half('green'))
        .rect(94, 214, 18, 66, plain('green')).rect(172, 214, 18, 66, half('green')).rect(96, 278, 10, 10, shade('wood')).rect(178, 278, 10, 10, shade('wood'));
      hermogenes(kit, 142, 286, 1.44, { look: 0, eyes: 'closed', hands: [[-8, -34], [9, -36]] });
      land.area('M112 238Q142 228 172 238V282Q142 290 112 282Z', plain('red')).line('M142 236V286M126 238L122 282M158 238L162 282', shade('red'), 1.8, 0.6).oval(132, 240, 7, 5, plain('log')).oval(152, 240, 7, 5, plain('log'));
      land.line('M92 146h10l-10 12h10M70 120h13l-13 15h13', light('snow'), 3.6);
      // O mapa das nossas posições, a ampulheta e o exército, que é um nome só.
      land.oval(48, 290, 50, 5, shade('ink'), 0.25).rect(12, 236, 7, 54, shade('wood')).rect(78, 236, 7, 54, shade('wood')).rect(4, 230, 88, 8, plain('wood')).rect(4, 236, 88, 3, shade('wood'));
      at(kit, 38, 206, 1, () => {
        land.area('M-32 -28L-11 -23L11 -28L32 -23V22L11 17L-11 22L-32 17Z', light('straw')).area('M-11 -23L11 -28V17L-11 22Z', half('straw'), 0.55);
        land.area('M6 8V-6H9V-3H12V-6H15V-3H18V-6H21V8Z', plain('blue')).line('M-26 10Q-14 -14 0 2', plain('red'), 2.6).line('M-4 -3l5 5l-7 2', plain('red'), 2.6).line('M-25 -14l5 5M-20 -14l-5 5', plain('red'), 2.6);
      }, 1, -3);
      at(kit, 80, 230, 1, () => land.area('M-8 -26H8L1.5 -14L8 -2H-8L-1.5 -14Z', light('ice')).area('M-6 -2L0 -9L6 -2Z', plain('gold')).line('M-10 -28H10M-10 0H10', plain('wood'), 3.4));
      // As botas, que não saem nem na sesta.
      land.oval(118, 291, 10, 4.5, shade('dark')).oval(166, 291, 10, 4.5, shade('dark'));
    },
  },
}; // prettier-ignore
