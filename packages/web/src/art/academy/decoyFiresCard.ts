import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneDrawing } from '../scenes/kit';
import { cloud, figure } from '../years/cast';
import { at } from '../years/kit';
import { strawSoldier } from './decoyFiresCast';

/** O exército do morro, em posição de sentido, e o vigia, que já cumprimenta o sargento. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    kit.sky(186, 74, 15);
    cloud(kit, 70, 66, 0.9);
    cloud(kit, 168, 104, 0.6);
    land
      .area('M0 168Q70 138 150 156T240 150V300H0Z', plain('far', 3))
      .area('M-6 214Q36 118 128 112Q214 118 246 196V300H-6Z', plain('mid', 1))
      .area('M128 112Q214 118 246 196V300H150Q196 200 128 112Z', half('mid', 1));
    // As fileiras, da mais alta para a mais próxima.
    const tints = ['red', 'blue', 'cloth', 'green', 'wine', 'log'];
    const rows = [[126, 0.3, 7, 21, 66], [148, 0.38, 7, 27, 48], [176, 0.5, 6, 37, 30]] as const;
    rows.forEach(([y, s, count, gap, west], row) => {
      for (let i = 0; i < count; i++) {
        const x = west + i * gap;
        at(kit, x, y + Math.abs(x - 124) * 0.13, s, () => strawSoldier(kit, tints[(i * 2 + row) % 6]!));
      }
    });
    // Fogueiras apagadas, com o último fio de fumaça.
    for (const [x, y] of [[28, 214], [214, 208]] as const) {
      land.oval(x, y, 15, 4, shade('ink')).line(d`M${x - 10} ${y}l20 -5M${x + 10} ${y}l-20 -5`, shade('wood'), 4);
      kit.smoke(x, y - 4, 0.8);
    }
    land.area('M0 226Q90 206 240 222V300H0Z', plain('near')).area('M0 226Q90 206 240 222V228Q90 212 0 232Z', light('near'));
    // O sargento, com o corvo que ainda não aprendeu a compostura.
    at(kit, 88, 288, 1.62, () => strawSoldier(kit, 'warpaint', true));
    at(kit, 126, 200, 0.92, () =>
      land
        .area('M-13 0Q-15 -13 -3 -17Q1 -26 9 -23L19 -19L9 -16Q12 -5 1 1L-20 7Z', shade('ink')).area('M-11 -2Q-9 -11 1 -12L-3 -2L-18 5Z', plain('ink'))
        .disc(8, -20, 1.4, light('gold')).line('M-2 1V6M3 0V6', shade('gold'), 1.6));
    // O vigia, de lança e continência.
    land.line('M210 294V146', plain('wood'), 4.4).area('M210 128L217 146L210 153L203 146Z', light('steel'));
    figure(kit, 178, 290, 1.24, { robe: 'blue', head: 'cap', hair: 'steel', look: -1, mouth: 'flat', hands: [[-15, -88], [26, -52]] });
    at(kit, 178, 290, 1.24, () => land.area('M-14 -83Q-15 -98 1 -99Q16 -98 14 -83Q0 -88 -14 -83Z', half('steel')).line('M-17 -83Q0 -89 17 -83', light('steel'), 2.6).disc(-14, -87, 4.200, plain('skin')).area('M-7 -52H7V-41Q6 -34 0 -31Q-6 -34 -7 -41Z', plain('gold')));
    // Um menino que deu nome a todos.
    figure(kit, 34, 290, 0.74, { robe: 'green', hair: 'straw', look: 1, mouth: 'open', hands: [[-16, -26], [26, -72]] });
  },
}; // prettier-ignore
