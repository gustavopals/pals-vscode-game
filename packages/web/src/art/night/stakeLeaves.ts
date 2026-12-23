import { house } from '../panorama/buildings';
import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { mason, otilia, well } from './nightCast';

/** Os tufos da copa, em volta do alto da estaca. */
const TUFTS = [
  [-44, -92, 19], [-22, -108, 22], [6, -116, 24], [32, -106, 21], [50, -90, 17], [-32, -84, 18], [18, -88, 20], [-4, -94, 20],
] as const; // prettier-ignore

/** A estaca que deu folha: sombra para dois, e uma fila com o regador. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land, winter } = kit;
    kit.sky(196, 74, 16);
    cloud(kit, 40, 78, 0.8);
    outdoors(kit, 196);
    house(kit, 24, 200, 1.7, { roof: 'red', smoke: true });
    house(kit, 214, 196, 1.5, { roof: 'thatch' });
    at(kit, 50, 238, 1, () => well(kit));
    land.area('M0 244Q80 226 140 234T240 230V306H0Z', plain('road'), 0.7).oval(124, 274, 74, 13, shade('verge'), 0.5);
    at(kit, 118, 270, 1.24, () => {
      // O tronco ainda é a estaca: quadrado, com o fio que prendia a bandeirola.
      land
        .area('M-9 2L-6 -74L0 -84L7 -74L9 2Q0 5 -9 2Z', plain('log')).area('M2 -82L7 -74L9 2Q5 4 1 4Z', half('log')).line('M-3 -62v24M-2 -30v18M4 -54v16', shade('log'), 1.5, 0.7)
        .line('M-3 -66Q-20 -74 -32 -86M3 -64Q22 -72 34 -88M0 -78V-98', plain('log'), 5)
        .area('M-9 2q-9 1 -14 6q9 0 15 -4M9 2q8 1 13 6q-8 0 -14 -4', plain('log'));
      if (winter) {
        land.line('M-32 -86l-10 -12M-26 -82l0 -16M34 -88l10 -10M27 -80l-2 -18M0 -98l-9 -14M0 -96l9 -15', half('log'), 3);
        for (const [x, y] of [[-42, -99], [-26, -99], [44, -99], [25, -99], [-9, -113], [9, -112]] as const) land.oval(x, y, 6, 4, plain('green')).oval(x, y - 3, 6, 2.4, plain('snow'));
      } else {
        for (const [x, y, r] of TUFTS) land.disc(x - 2, y + 4, r, shade('leaf0'));
        for (const [x, y, r] of TUFTS) land.disc(x + 1, y - 1, r * 0.84, plain('leaf0'));
        for (const [x, y, r] of TUFTS) land.disc(x + 5, y - 6, r * 0.42, light('leaf0'));
        for (let i = 0; i < 26; i++) land.oval(-48 + ((i * 37) % 100), -118 + ((i * 23) % 42), 3.4, 1.8, i % 2 ? light('leaf0') : half('leaf0'));
      }
      land.line('M-8 -58h16M-8.500 -54h17', light('straw'), 1.8);
    });
    // O chapéu do pedreiro, no galho.
    land.area('M168 178Q168 164 180 163Q193 164 192 178Z', plain('wine')).area('M162 177Q180 171 198 177L200 181Q180 176 160 181Z', half('wine')).disc(180, 162, 2.6, half('wine'));
    mason(kit, 62, 300, 1.24, { look: 1, head: 'bald', hair: 'dark', eyes: 'wide', mouth: 'flat', hands: [[-20, -32], [25, -98]] });
    figure(kit, 220, 286, 1.02, { robe: 'blue', skin: 'wood', hair: 'ink', look: -1, mouth: 'open', hands: [[-32, -60], [16, -30]] });
    otilia(kit, 176, 302, 1.24, { look: -1, mouth: 'smile', hands: [[-30, -48], [15, -34]] });
    // O regador, e quem tem a vez.
    at(kit, 134, 252, 1, () => land.area('M-11 -8H13L11 16H-9Z', plain('steel')).area('M4 -8H13L11 16H4Z', half('steel')).line('M-9 8L-24 -5', plain('steel'), 4.4).line('M-26 -9L-20 1', light('steel'), 4).line('M12 -6Q26 0 11 12', half('steel'), 3).line('M-26 0q-6 6 -7 14M-22 3q-5 5 -5 12M-29 -3q-7 5 -10 13', 'p-glint tw', 1.6));
  },
}; // prettier-ignore
