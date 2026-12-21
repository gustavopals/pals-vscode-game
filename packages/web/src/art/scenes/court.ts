import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneDrawing, SceneKit } from './kit';

function banner(kit: SceneKit, x: number): void {
  const { land } = kit;
  land
    .line(d`M${x - 25} 62H${x + 25}`, plain('gold'), 4.6)
    .area(d`M${x - 21} 62H${x + 21}V204L${x} 184L${x - 21} 204Z`, plain('purple'))
    .area(d`M${x + 6} 62H${x + 21}V204L${x + 6} 190Z`, shade('purple'))
    .line(d`M${x - 17} 64V194L${x} 178L${x + 17} 194V64`, plain('gold'), 1.8)
    .area(d`M${x - 11} 124V106L${x - 5} 113L${x} 102L${x + 5} 113L${x + 11} 106V124Z`, plain('gold'))
    .area(d`M${x - 11} 127h22v4h-22ZM${x} 140l7 9l-7 11l-7 -11Z`, plain('gold')); // prettier-ignore
}

/** O salão da coroa: o vitral, os estandartes, a coroa na almofada e o rolo com o lacre. */
export const court: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    land.rect(0, 0, 240, 300, shade('stone'));
    for (let row = 0; row < 11; row++) {
      for (let i = 0; i < 6; i++) {
        land.rect(i * 46 - (row % 2) * 23 + 2, row * 22 + 2, 42, 18, half('stone'), (i + row * 2) % 3 === 0 ? 0.55 : 0.28); // prettier-ignore
      }
    }
    // O vitral: a luz, os vidros e o chumbo.
    const glass = 'M82 170V70Q82 34 120 16Q158 34 158 70V170Z';
    land.area('M72 178V68Q72 26 120 4Q168 26 168 68V178Z', plain('stone'));
    land.area(glass, kit.url('s'));
    const panes = ['azure', 'gules', 'gold', 'vert', 'azure', 'purpure', 'gold', 'gules'];
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 4; i++) {
        const [x, y] = [82 + i * 19, 74 + row * 19.2];
        land.poly([[x + 9.5, y], [x + 19, y + 9.6], [x + 9.5, y + 19.2], [x, y + 9.6]], light(panes[(i + row * 3) % 8]!), 0.62); // prettier-ignore
      }
    }
    land.disc(120, 52, 18, light('gold')).disc(120, 52, 14, plain('gules'));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      land.disc(120 + 9 * Math.cos(a), 52 + 9 * Math.sin(a), 4, light(i % 2 ? 'gold' : 'azure'));
    }
    let lead = 'M120 70V170M82 74H158';
    for (let i = 0; i < 9; i++) {
      const y = 74 + (i - 3) * 19.2;
      lead += d`M${82 + Math.max(0, 74 - y) * 0.99} ${Math.max(74, y)}L${Math.min(158, 82 + (170 - y) * 0.99)} ${Math.min(170, y + 76.8)}M${158 - Math.max(0, 74 - y) * 0.99} ${Math.max(74, y)}L${Math.max(82, 158 - (170 - y) * 0.99)} ${Math.min(170, y + 76.8)}`;
    }
    land
      .line(lead, shade('ink'), 1.2, 0.5)
      .disc(120, 52, 3, plain('gold'))
      .line(glass, shade('ink'), 3)
      .line('M120 34V16M102 52H86M138 52H154', shade('ink'), 1.6);
    land.poly(
      [
        [72, 178],
        [168, 178],
        [174, 188],
        [66, 188],
      ],
      light('stone'),
    );
    banner(kit, 34);
    banner(kit, 206);
    // O chão e os raios que o vitral deixa passar.
    land
      .rect(0, 240, 240, 60, plain('slate'))
      .line('M0 256H240M0 278H240M40 240L20 300M90 240L82 300M150 240L158 300M200 240L220 300', shade('slate'), 1.6)
      .poly([[84, 150], [156, 60], [240, 300], [120, 300]], light('gold'), 0.16)
      .poly([[84, 60], [130, 40], [170, 300], [50, 300]], light('gold'), 0.14); // prettier-ignore
    // O pedestal, com o pano e o rolo que desce dele.
    land
      .oval(120, 292, 74, 7, shade('ink'), 0.5)
      .rect(64, 280, 112, 14, plain('stone'))
      .rect(64, 280, 112, 4, light('stone'))
      .rect(76, 222, 88, 58, plain('stone'))
      .rect(136, 222, 28, 58, shade('stone'), 0.7)
      .rect(66, 212, 108, 12, light('stone'))
      .rect(66, 221, 108, 3.500, shade('stone'))
      .area('M96 212H160L152 268Q128 276 103 268Z', light('cloth'))
      .area('M142 212H160L152 268Q146 270 138 271Z', half('cloth'))
      .oval(127.500, 269, 26, 5.600, plain('cloth'))
      .oval(127.500, 270, 21, 3, shade('cloth'))
      .line('M106 228H148M107 236H149M107 244H136', shade('dark'), 2, 0.75)
      .area('M137 254l-5 24l7 -4l4 7l3 -26Z', shade('warpaint'))
      .disc(140, 252, 10.500, shade('warpaint'))
      .disc(139.500, 251, 8.600, light('warpaint'))
      .disc(139.500, 251, 5.400, plain('warpaint')); // prettier-ignore
    // A almofada e a coroa.
    land
      .area('M70 212Q60 196 74 190Q120 180 166 190Q180 196 170 212Q120 220 70 212Z', plain('purple'))
      .area('M70 212Q66 206 66 200Q120 212 174 200Q174 206 170 212Q120 220 70 212Z', shade('purple'))
      .line('M69 211Q120 219 171 211', plain('gold'), 2.600)
      .disc(66, 210, 4.600, plain('gold'))
      .disc(174, 210, 4.600, plain('gold'))
      .oval(120, 152, 41, 9, shade('gold'))
      .area('M76 150L66 122L90 138L100 108L120 134L140 108L150 138L174 122L164 150V186Q120 202 76 186Z', plain('gold'))
      .area('M120 134L140 108L150 138L174 122L164 150V186Q144 194 126 195Q134 160 120 134Z', half('gold'))
      .area('M76 168Q120 184 164 168V186Q120 202 76 186Z', light('gold'))
      .line('M76 168Q120 184 164 168M76 186Q120 202 164 186', shade('gold'), 2)
      .line('M80 150L74 134L92 146L101 120', light('gold'), 2.400)
      .disc(66, 120, 5, light('gold'))
      .disc(100, 105, 5.600, light('gold'))
      .disc(140, 105, 5.600, plain('gold'))
      .disc(174, 120, 5, plain('gold')); // prettier-ignore
    for (const [x, y, gem] of [[92, 182, 'azure'], [120, 187, 'gules'], [148, 182, 'azure']] as const) {
      land
        .poly([[x - 8, y], [x, y - 8], [x + 8, y], [x, y + 8]], shade(gem))
        .poly([[x - 6, y], [x, y - 6], [x + 6, y], [x, y + 6]], light(gem));
    } // prettier-ignore
  },
};
