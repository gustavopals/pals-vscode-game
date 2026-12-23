import { glowing, half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { figure, plankWall } from '../years/cast';
import { at } from '../years/kit';
import { candle } from '../houses/props';
import { cheese, KEY } from './cellarsCast';

/** A cama do tesoureiro, e embaixo dela o alçapão que não estava na conta. */
export const card: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    plankWall(kit, 176, 'timber');
    // A janela, com o vento de noite.
    land
      .rect(24, 58, 58, 66, plain('wood')).rect(30, 64, 46, 54, kit.url('s')).disc(62, 82, 7, 'p-orb tw').line('M53 64V118M30 91H76', plain('wood'), 3.6)
      .line('M150 88h30M162 98h34M146 108h26', half('timber'), 2.4);
    // O chão do quarto, cortado: por baixo, a passagem.
    land.rect(0, 174, 240, 18, plain('log')).rect(0, 174, 240, 4, light('log')).rect(0, 188, 240, 5, shade('wood'));
    land.rect(0, 193, 240, 107, shade('ink'));
    kit.glow(150, 262, 120, 0.95);
    land
      .area('M0 193H86L70 226L82 300H0Z', half('soil')).area('M240 193H190L206 230L196 300H240Z', half('soil'))
      .area('M86 193L70 226L82 300H92L82 228L98 193Z', shade('soil')).area('M190 193L206 230L196 300H186L194 230L178 193Z', shade('soil'));
    for (const [x, y] of [[22, 218], [48, 250], [18, 278], [222, 226], [218, 268], [60, 286]] as const) land.oval(x, y, 9, 6, half('rock')).oval(x - 2, y - 2, 5, 3, plain('rock'));
    // A tampa aberta e a escada.
    land
      .rect(96, 172, 84, 22, shade('ink')).rect(100, 176, 76, 18, glowing('ember'), 0.35)
      .poly([[96, 174], [100, 122], [106, 122], [103, 174]], light('log')).poly([[96, 174], [100, 122], [94, 124], [89, 174]], plain('log')).disc(103, 134, 3.2, plain('steel'))
      .line('M112 176L104 296M136 176L132 296', plain('pine'), 5).line('M111 196H135M110 214H134M108 232H134M107 250H133M106 268H132M105 286H132', light('pine'), 4);
    // O que nenhum contrabandista deixa estragar.
    land.rect(144, 262, 50, 6, plain('wood')).rect(148, 268, 5, 32, half('wood')).rect(184, 268, 5, 32, half('wood'));
    cheese(kit, 168, 254, 0.88);
    cheese(kit, 168, 238, 0.7);
    land.oval(160, 294, 24, 6, plain('gold')).oval(164, 290, 17, 4.600, light('gold')).oval(150, 291, 7, 2.6, light('gold'));
    candle(kit, 60, 292, 44);
    // A cama, erguida de susto, e ele em cima dela.
    land
      .rect(14, 118, 9, 58, plain('wood')).disc(18.500, 116, 6.500, light('wood')).rect(212, 128, 9, 48, half('wood')).disc(216.500, 126, 6, plain('wood'))
      .rect(18, 146, 198, 12, plain('wood')).rect(18, 154, 198, 4, shade('wood'))
      .area('M22 146Q24 128 46 128H206Q212 128 212 146Z', light('cloth'))
      .area('M88 126H206Q214 128 212 158Q198 164 184 158T156 158T128 158T100 158Q90 160 84 152Z', plain('red')).area('M160 126H206Q214 128 212 158Q198 164 184 158Q170 154 160 126Z', half('red'))
      .line('M96 138H208', plain('gold'), 2.4)
      .area('M26 130Q28 116 46 117Q62 118 62 130Q44 136 26 130Z', light('snow'));
    at(kit, 76, 150, 0.98, () => {
      figure(kit, 0, 0, 1, { robe: 'cloth', head: 'bald', hair: 'steel', beard: true, eyes: 'wide', mouth: 'open', look: 1, hands: [[-19, -92], [26, -30]] });
      land.area('M-13 -84Q-14 -104 4 -110Q22 -112 30 -92Q18 -98 13 -84Q0 -90 -13 -84Z', light('blue')).area('M6 -110Q22 -112 30 -92Q18 -98 13 -84L8 -86Q16 -100 6 -110Z', half('blue')).disc(30, -90, 4, light('cloth')).line('M-14 -84Q0 -90 14 -84', light('cloth'), 3.4);
    });
    // O cheiro, que sobe, e a vigésima primeira chave.
    land.line('M150 168q-7 -10 0 -19q7 -9 0 -19M166 168q-7 -10 0 -19q7 -9 0 -17', light('straw'), 3.2, 0.75);
    at(kit, 196, 100, 1.1, () => land.line('M-2 -18V-8', shade('ink'), 2).line(KEY, light('gold'), 3.2), 1, 90);
  },
}; // prettier-ignore
