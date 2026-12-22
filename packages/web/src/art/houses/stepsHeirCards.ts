import { half, light, plain, shade } from '../panorama/kit';
import { plankWall, stoneWall, clothTable } from '../years/cast';
import { at } from '../years/kit';
import { bowl, candle } from './props';
import { baltasar, crown } from './stepsCast';
import type { HouseCards } from './types';

export const cards: HouseCards = {
  /** Entre a porta que ele abre e a cadeira em que se senta para receber. */
  stepsNewLord: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 226);
      land.rect(0, 224, 240, 76, half('wood')).line('M0 250H240M0 276H240', shade('wood'), 1.8, 0.6);
      // A porta aberta, com a escada do lado de fora.
      land
        .area('M10 230V112Q12 70 50 66Q88 70 90 112V230Z', shade('stone'))
        .area('M18 230V114Q20 80 50 76Q80 80 82 114V230Z', kit.url('s'))
        .disc(62, 108, 8, 'p-orb tw')
        .area('M18 196Q50 180 82 190V230H18Z', plain('mid', 1));
      for (let i = 0; i < 6; i++) land.rect(30 - i * 2, 200 + i * 5, 40 + i * 4, 5, i % 2 ? half('stone') : light('stone'));
      land.area('M82 230V114Q80 86 62 78L112 62Q124 76 124 100V252Z', plain('wood')).line('M94 76V238M108 68V246', shade('wood'), 2).disc(116, 172, 4, plain('gold')).line('M82 130L124 120M82 204L124 216', half('steel'), 4);
      // O tapete e a cadeira do Barão, vazia, à espera do dono.
      land.area('M30 246H226L240 300H12Z', plain('purple')).line('M36 252H222M18 292H234', plain('gold'), 2.4);
      at(kit, 194, 250, 1, () => {
        land
          .oval(0, 2, 40, 5, shade('ink'), 0.35)
          .area('M-30 0V-112Q-28 -146 0 -150Q28 -146 30 -112V0H20V-30H-20V0Z', plain('gold')).area('M2 -150Q28 -146 30 -112V0H20V-30H2Z', half('gold'))
          .area('M-21 -52V-110Q-20 -134 0 -138Q20 -134 21 -110V-52Z', plain('red')).area('M2 -138Q20 -134 21 -110V-52H2Z', half('red'))
          .disc(-8, -112, 1.8, plain('gold')).disc(8, -112, 1.8, plain('gold')).disc(0, -94, 1.8, plain('gold')).disc(-8, -76, 1.8, plain('gold')).disc(8, -76, 1.8, plain('gold'))
          .rect(-34, -50, 68, 14, plain('red')).rect(-34, -39, 68, 4, shade('red')).rect(-38, -72, 10, 38, plain('gold')).rect(28, -72, 10, 38, half('gold')).disc(-33, -74, 7, plain('gold')).disc(33, -74, 7, half('gold'));
        crown(kit, 0, -52, 0.8);
      });
      // Baltasar corre de uma para a outra: anunciou-se e já vai receber-se.
      at(kit, 118, 288, 1.36, () => {
        land.oval(4, 2, 34, 4, shade('ink'), 0.3).line('M-6 -26L-26 -12L-34 -22M6 -26L22 -14L20 0', shade('ink'), 9).oval(24, 0, 8, 3.4, shade('dark')).oval(-37, -24, 4, 7, shade('dark'));
        land.group('transform="translate(0 0) rotate(13 0 -30)"', () => {
          land.area('M-17 -22Q-34 -18 -40 -34Q-28 -36 -14 -52Z', half('ink'));
          baltasar(kit, 0, 0, 1, { look: 1, eyes: 'wide', mouth: 'open', hands: [[-32, -46], [34, -54]] });
        });
      });
      land.line('M50 206h22M42 222h26M54 238h18', light('cloth'), 3.4);
    },
  },
  /** Sete nomes, o primeiro sublinhado, e uma cadeira puxada. */
  stepsList: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 220);
      land.rect(0, 218, 240, 82, half('wood')).line('M0 246H240M0 274H240', shade('wood'), 1.8, 0.6);
      land.rect(152, 58, 62, 66, plain('wood')).rect(158, 64, 50, 54, kit.url('s')).disc(194, 82, 7, 'p-orb tw').line('M183 64V118M158 91H208', plain('wood'), 4);
      kit.glow(74, 150, 120, 0.85);
      baltasar(kit, 128, 262, 1.6, { look: -1, mouth: 'flat', hands: [[-34, -72], [20, -46]] });
      clothTable(kit, 120, 232, 224, 66);
      // A lista desce da mão dele, passa pela mesa e ainda sobra.
      land
        .area('M40 96H94V214Q94 230 86 236H74L60 284Q50 292 38 288L48 236Q40 228 40 214Z', light('cloth'))
        .area('M84 96H94V214Q94 230 86 236H76Q84 226 84 212Z', half('cloth'))
        .area('M48 236H74L60 284Q50 292 38 288Z', plain('cloth'))
        .rect(35, 90, 64, 9, plain('wood')).disc(35, 94.5, 5.4, light('wood')).disc(99, 94.5, 5.4, plain('wood'));
      const names = ['l9 0l5 -4l4 5l7 -2l8 1', 'l6 -3l5 4l7 0l8 -2', 'l11 0l5 -3l6 4l5 0', 'l5 -4l5 5l6 -2l5 1', 'l10 1l4 -4l5 4l9 0', 'l7 0l5 -3l4 4', 'l5 -3l6 4l5 -3l9 2'];
      names.forEach((name, i) => land.line(`M48 ${113 + i * 15}${name}`, i === 0 ? plain('red') : shade('dark'), i === 0 ? 3 : 2));
      land.line('M46 120H86M47 124.500H84', plain('red'), 2.4);
      land.disc(94, 136, 7.4, light('snow'));
      candle(kit, 146, 232, 60);
      bowl(kit, 186, 232, 1.24);
      land.line('M180 208q-5 -7 0 -13M191 208q-5 -7 0 -13', light('cloth'), 3, 0.8);
      crown(kit, 118, 230, 0.56, 1, 8);
      // A pena, para riscar.
      land.area('M208 236Q214 206 230 192Q232 216 214 238Z', light('snow')).line('M206 244L227 198', shade('steel'), 1.6).rect(196, 226, 14, 12, shade('ink'));
    },
  },
}; // prettier-ignore
