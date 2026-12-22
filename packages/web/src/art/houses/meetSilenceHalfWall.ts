import { half, light, plain, shade } from '../panorama/kit';
import { leafy } from '../panorama/nature';
import type { SceneKit } from '../scenes/kit';
import { cloud, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { hermogenes } from './halfWallCast';
import { rampart } from './props';
import { nun } from './silenceCast';
import type { HouseCards } from './types';

/** Uma galinha de lado, com os pés em (0,0). */
function hen(kit: SceneKit, pigment: string): void {
  kit.land
    .line('M-3 -5V0M4 -5V0', plain('gold'), 2)
    .area('M-20 -26Q-22 -10 -8 -5H6Q18 -8 17 -22L15 -34Q12 -42 5 -38Q4 -26 -8 -24Q-16 -24 -20 -34Z', light(pigment))
    .area('M-14 -16Q-2 -10 8 -16Q6 -8 -2 -7Q-12 -8 -14 -16Z', half(pigment))
    .area('M5 -39Q4 -47 8 -44Q10 -49 12 -44Q16 -46 14 -38Z', plain('red'))
    .area('M16 -36L24 -33L16 -30Z', plain('gold')).area('M14 -29q4 2 2 7q-4 -2 -2 -7Z', plain('red'))
    .disc(11, -35, 1.7, shade('ink'));
} // prettier-ignore

export const cards: HouseCards = {
  /** Sete freiras no galinheiro, muito bem tratadas, por falta de senha. */
  meetSilenceHalfWall: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(204, 56, 11);
      cloud(kit, 58, 62, 0.8);
      outdoors(kit, 176);
      leafy(kit, 10, 182, 1.8, 0);
      rampart(kit, 176, 148, 80, 236);
      land.area('M0 226Q80 216 160 226T240 222V306H0Z', plain('near'));
      // O galinheiro: telhado, poleiros e a tramela por fora.
      land
        .oval(92, 262, 92, 7, shade('ink'), 0.3)
        .rect(10, 116, 164, 144, shade('wood'))
        .area('M-2 120L28 76H156L186 120Z', plain('thatch')).area('M120 76H156L186 120H136Z', half('thatch')).line('M14 104H172M22 90H164', shade('thatch'), 2, 0.7)
        .rect(12, 180, 160, 6, plain('log')).rect(12, 222, 160, 6, plain('log'));
      const faces = [[36, 184, 0.86, 1], [74, 184, 0.86, 0], [112, 184, 0.86, 0], [150, 184, 0.86, -1], [50, 228, 0.92, 1], [94, 228, 0.92, 0], [138, 228, 0.92, -1]] as const;
      faces.forEach(([x, y, s, look], i) => {
        land.group(`clip-path="url(#scene-meetSilenceHalfWall-r${y})"`, () => nun(kit, x, y + 34, s, { look, eyes: i % 3 === 1 ? 'closed' : undefined, mouth: i === 5 ? 'smile' : 'flat', hands: [[-7, -38], [7, -38]] }));
      });
      at(kit, 74, 146, 0.52, () => hen(kit, 'snow'));
      at(kit, 116, 226, 0.7, () => hen(kit, 'log'), -1);
      // A grade, por cima de todas.
      let mesh = '';
      for (let x = 30; x < 172; x += 20) mesh += `M${x} 120V258`;
      land.line(mesh, light('pine'), 2.4).rect(6, 114, 8, 146, plain('wood')).rect(170, 114, 8, 146, plain('wood')).rect(6, 252, 172, 9, plain('wood')).rect(6, 114, 172, 7, plain('wood')).rect(158, 188, 28, 7, light('wood')).disc(182, 191.5, 3, shade('ink'));
      hermogenes(kit, 204, 292, 1.46, { look: -1, hands: [[-16, -34], [22, -60]] });
      land.line('M237 296V128', plain('wood'), 4.6).area('M237 104L246 130H228Z', light('steel')).area('M237 104L246 130H237Z', half('steel')).area('M228 134Q214 128 212 144Q222 150 232 144Z', plain('steel'));
      at(kit, 40, 292, 1, () => hen(kit, 'snow'));
      at(kit, 92, 296, 0.96, () => hen(kit, 'log'), -1);
      land.oval(134, 290, 6, 7.5, light('cloth')).oval(145, 292, 6, 7.5, light('snow')).line('M126 298q14 6 28 0', light('straw'), 4);
      land.insert('<clipPath id="scene-meetSilenceHalfWall-r184"><path d="M12 60H172V181H12Z"/></clipPath><clipPath id="scene-meetSilenceHalfWall-r228"><path d="M12 120H172V223H12Z"/></clipPath>');
    },
  },
}; // prettier-ignore
