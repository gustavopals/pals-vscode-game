import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy, mountain, rock } from '../panorama/nature';
import { d } from '../panorama/pen';
import type { SceneDrawing } from './kit';

/** A estrada ao amanhecer: a placa de dois caminhos, a lanterna e alguém já a meio da subida. */
export const road: SceneDrawing = {
  hour: 'dawn',
  draw(kit) {
    const { land, winter } = kit;
    kit.sky(76, 116, 17);
    for (const [x, y, s] of [
      [172, 58, 0.44],
      [54, 74, 0.36],
    ] as const) {
      land.group(`transform="translate(${x} ${y}) scale(${s})" opacity=".85"`, () =>
        land.area('M-90 0C-78 -9 -60 -9 -52 -12C-46 -28 -20 -31 -9 -19C4 -34 34 -28 38 -12C56 -15 66 -6 92 0C60 7 -56 7 -90 0Z', 'p-cloud tw')); // prettier-ignore
    }
    mountain(kit, [150, 86, 86], 170, 'range', 5, 0.42);
    mountain(kit, [222, 104, 74], 170, 'range', 5, 0.4);
    mountain(kit, [22, 116, 62], 170, 'range', 5, 0.36);
    land
      .area('M0 154Q50 138 104 150T240 142V300H0Z', plain('far', 3))
      .area('M0 178Q60 154 130 168T240 162V300H0Z', plain('mid', 2));
    [[16, 174, 1.1], [34, 170, 0.8], [226, 168, 1], [208, 170, 0.8]].forEach(([x, y, s]) => conifer(kit, x!, y!, s!, 2)); // prettier-ignore
    land.area('M0 204Q70 182 140 196T240 188V300H0Z', plain('near'));
    // A estrada, da serra até os nossos pés.
    land
      .area('M118 158C104 166 130 172 124 182C112 198 62 200 64 222C68 246 104 254 96 300H214C206 262 150 246 142 226C136 206 156 196 152 180C148 168 124 168 128 158Z', plain('road'))
      .area('M118 158C104 166 130 172 124 182C112 198 62 200 64 222C68 246 104 254 96 300H112C116 252 82 244 78 222C78 204 124 200 134 182C138 172 114 166 124 158Z', shade('road'), 0.35)
      .line('M122 300Q124 264 100 238M176 300Q160 262 122 238', shade('road'), 2, 0.45); // prettier-ignore
    leafy(kit, 30, 226, 1.5, 0);
    rock(kit, 46, 244, 0.7);
    // Quem vai pela estrada, com o cajado e a trouxa.
    const [x, y] = [104, 226];
    land
      .oval(x + 9, y + 1, 19, 3, shade('road'), 0.6)
      .line(d`M${x + 15} ${y}L${x + 11} ${y - 48}`, shade('dark'), 2.4)
      .area(d`M${x - 12} ${y}Q${x - 11} ${y - 26} ${x - 5} ${y - 34}H${x + 5}Q${x + 11} ${y - 26} ${x + 12} ${y}Z`, plain('blue'))
      .area(d`M${x - 12} ${y}Q${x - 11} ${y - 26} ${x - 5} ${y - 34}H${x - 1}Q${x - 5} ${y - 18} ${x - 4} ${y}Z`, light('blue'))
      .oval(x + 1, y - 21, 8.4, 9, plain('ox'))
      .line(d`M${x - 7} ${y - 22}h16M${x + 1} ${y - 30}v18`, shade('dark'), 1.4)
      .area(d`M${x - 7} ${y - 32}Q${x - 8} ${y - 47} ${x} ${y - 48}Q${x + 8} ${y - 47} ${x + 7} ${y - 32}Q${x} ${y - 28} ${x - 7} ${y - 32}Z`, half('blue')); // prettier-ignore
    // A placa: os dois caminhos, sem dizer para onde vão.
    land
      .oval(188, 288, 30, 5, shade('verge'), 0.6)
      .rect(180, 92, 12, 196, plain('wood'))
      .rect(187, 92, 5, 196, shade('wood'))
      .poly([[177, 94], [186, 82], [195, 94]], winter ? plain('snow') : light('wood'))
      .poly([[214, 104], [214, 128], [142, 132], [126, 117], [142, 102]], plain('log'))
      .poly([[214, 122], [214, 128], [142, 132], [136, 126]], shade('log'))
      .line('M150 112L206 111M156 120L198 119', shade('dark'), 1.8, 0.7)
      .poly([[160, 140], [224, 144], [240, 157], [224, 168], [160, 164]], light('log'))
      .poly([[160, 159], [232, 162], [224, 168], [160, 164]], shade('log'))
      .line('M168 149L216 153', shade('dark'), 1.8, 0.7)
      .disc(186, 116, 2.6, shade('ink'))
      .disc(186, 153, 2.6, shade('ink')); // prettier-ignore
    if (winter) {
      land.line('M143 101L213 103M161 139L223 143', plain('snow'), 3.4);
    }
    kit.glow(160, 192, 40);
    land
      .line('M182 172H160V180', shade('dark'), 2.6)
      .rect(153, 184, 14, 18, glowing('lamp'))
      .area('M150 185Q160 174 170 185Z', shade('dark'))
      .line('M153 185V202M167 185V202M150 203H170', shade('dark'), 2.2);
    // O capim da beira.
    for (let i = 0; i < 34; i++) {
      const gx = i < 17 ? i * 5.4 : 122 + i * 3.6;
      if (gx > 92 && gx < 212 && i < 22) {
        continue;
      }
      land.line(d`M${gx} 302q${(i % 5) - 2} -10 ${((i * 3) % 9) - 4} ${-18 - ((i * 7) % 14)}`, i % 2 ? plain('verge') : half('verge'), 2.8); // prettier-ignore
    }
    rock(kit, 214, 286, 1);
  },
};
