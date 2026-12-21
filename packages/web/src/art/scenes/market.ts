import { house } from '../panorama/buildings';
import { glowing, half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneDrawing, SceneKit } from './kit';

function coin(kit: SceneKit, x: number, y: number): void {
  kit.land
    .oval(x, y + 1.8, 8, 3.2, shade('gold'))
    .oval(x, y, 8, 3.2, plain('gold'))
    .oval(x, y - 0.3, 5, 1.8, light('gold'));
}

const pile = (kit: SceneKit, x: number, y: number, count: number) => {
  for (let i = 0; i < count; i++) {
    coin(kit, x + (i % 3) - 1, y - i * 4);
  }
};

function pan(kit: SceneKit, x: number, top: number, y: number): void {
  kit.land
    .line(d`M${x} ${top}L${x - 27} ${y}M${x} ${top}L${x + 27} ${y}M${x} ${top}V${y}`, half('gold'), 1.4)
    .area(d`M${x - 30} ${y}Q${x} ${y + 24} ${x + 30} ${y}Z`, plain('gold'))
    .area(d`M${x + 4} ${y}Q${x + 6} ${y + 10} ${x + 2} ${y + 12}Q${x + 20} ${y + 10} ${x + 30} ${y}Z`, half('gold'))
    .line(d`M${x - 30} ${y}H${x + 30}`, light('gold'), 2.4); // prettier-ignore
}

/** A banca ao entardecer: a balança, as moedas e a bolsa, com a praça acesa atrás. */
export const market: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    kit.sky(120, 132, 20);
    land.area('M0 150Q60 128 120 146T240 138V240H0Z', plain('far', 3));
    house(kit, 32, 196, 2.1, { roof: 'red', w: 32, smoke: true });
    house(kit, 214, 194, 2, { roof: 'blue', w: 32, tall: 1.3 });
    house(kit, 118, 180, 1.2, { roof: 'thatch', w: 30 });
    land
      .rect(0, 192, 240, 50, plain('road'))
      .oval(120, 206, 90, 8, light('road'), 0.35);
    // Os mastros e o toldo listrado.
    land.rect(12, 40, 8, 190, half('wood')).rect(220, 40, 8, 190, plain('wood'));
    for (let i = 0; i < 8; i++) {
      const x = i * 30;
      const [cloth, red] = [i % 2 === 1, i % 2 === 0];
      land.poly([[x, 58], [x + 30, 58], [120 + (x + 30 - 120) * 0.8, 0], [120 + (x - 120) * 0.8, 0]], plain(red ? 'warpaint' : 'cloth')); // prettier-ignore
      land.area(`M${x} 58h30v10a15 13 0 0 1 -30 0Z`, cloth ? half('cloth') : shade('warpaint'));
    }
    land.line('M0 58H240', shade('dark'), 1.6, 0.5);
    // A lanterna do toldo.
    land.line('M184 70V92', shade('dark'), 1.8);
    kit.glow(184, 106, 46);
    land
      .rect(176, 96, 16, 20, glowing('lamp'))
      .area('M173 97Q184 84 195 97Z', shade('dark'))
      .line('M176 97V116M192 97V116M173 117H195', shade('dark'), 2.4);
    // O balcão.
    land
      .rect(0, 236, 240, 64, half('wood'))
      .line('M0 262H240M0 284H240M46 246V300M128 246V300M198 246V300', shade('wood'), 2)
      .rect(0, 226, 240, 13, plain('log'))
      .rect(0, 226, 240, 4, light('log'));
    // A balança, no fiel.
    land
      .oval(104, 229, 30, 4, shade('wood'), 0.7)
      .area('M80 228Q84 216 100 214H108Q124 216 128 228Z', plain('gold'))
      .area('M106 214Q124 216 128 228H108Z', half('gold'))
      .line('M104 216V112', plain('gold'), 6)
      .line('M106 214V114', shade('gold'), 1.8)
      .line('M46 124Q76 116 104 116T162 124', plain('gold'), 5)
      .line('M46 122.500Q76 114.500 104 114.500T162 122.500', light('gold'), 1.4)
      .disc(104, 108, 7, light('gold'))
      .disc(104, 108, 3, shade('gold'));
    pile(kit, 40, 184, 3);
    pile(kit, 53, 184, 4);
    pan(kit, 46, 125, 186);
    land
      .area('M150 186V172H154V167H170V172H174V186Z', shade('steel'))
      .rect(150, 172, 7, 14, light('steel'));
    pan(kit, 162, 125, 186);
    // A bolsa aberta e o que ela derramou.
    land
      .oval(196, 262, 34, 5, shade('wood'), 0.6)
      .area('M170 262C160 240 172 222 186 216H206C222 222 232 242 222 262Q196 270 170 262Z', plain('ox'))
      .area('M200 216H206C222 222 232 242 222 262Q212 266 202 266Q216 240 200 216Z', shade('ox'))
      .area('M184 217Q176 204 186 206Q196 200 207 206Q216 204 208 217Z', light('ox'))
      .line('M183 217Q196 222 209 217M186 218L178 230M188 219L184 232', plain('gold'), 2.6);
    pile(kit, 148, 262, 5);
    pile(kit, 130, 268, 2);
    pile(kit, 160, 272, 2);
    pile(kit, 26, 262, 3);
    pile(kit, 44, 270, 1);
  },
}; // prettier-ignore
