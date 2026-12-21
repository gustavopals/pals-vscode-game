import { glowing, half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneDrawing, SceneKit } from './kit';

/** Alguém de costas para nós, no banco, com a luz do fogo no contorno. `side` é o lado do fogo. */
function sitter(
  kit: SceneKit,
  x: number,
  y: number,
  s: number,
  side: 1 | -1,
  cloak: string,
  hair: string,
): void {
  const { land } = kit;
  const at = (a: number) => x + a * s * side;
  land
    .area(d`M${at(-27)} ${y}C${at(-30)} ${y - 34 * s} ${at(-24)} ${y - 58 * s} ${at(-8)} ${y - 64 * s}H${at(8)}C${at(24)} ${y - 58 * s} ${at(29)} ${y - 34 * s} ${at(27)} ${y}Z`, shade(cloak))
    .area(d`M${at(10)} ${y - 63 * s}C${at(24)} ${y - 58 * s} ${at(29)} ${y - 34 * s} ${at(27)} ${y}H${at(17)}C${at(21)} ${y - 30 * s} ${at(20)} ${y - 50 * s} ${at(10)} ${y - 63 * s}Z`, light(cloak))
    .line(d`M${at(-12)} ${y - 48 * s}Q${at(-16)} ${y - 24 * s} ${at(-14)} ${y - 2}M${at(2)} ${y - 50 * s}Q${at(4)} ${y - 26 * s} ${at(2)} ${y - 2}`, shade('ink'), 1.6 * s, 0.4)
    .area(d`M${at(-12)} ${y - 62 * s}Q${at(0)} ${y - 54 * s} ${at(13)} ${y - 62 * s}L${at(8)} ${y - 70 * s}H${at(-8)}Z`, plain(cloak))
    .oval(at(6), y - 80 * s, 10 * s, 12 * s, light('skin'))
    .area(d`M${at(-13)} ${y - 68 * s}C${at(-18)} ${y - 92 * s} ${at(-6)} ${y - 100 * s} ${at(3)} ${y - 98 * s}C${at(13)} ${y - 97 * s} ${at(15)} ${y - 88 * s} ${at(12)} ${y - 84 * s}C${at(6)} ${y - 86 * s} ${at(8)} ${y - 72 * s} ${at(7)} ${y - 67 * s}Q${at(-3)} ${y - 62 * s} ${at(-13)} ${y - 68 * s}Z`, shade(hair))
    .line(d`M${at(2)} ${y - 97 * s}Q${at(12)} ${y - 97 * s} ${at(13)} ${y - 86 * s}`, plain(hair), 2.6 * s); // prettier-ignore
}

/** O lar, tarde da noite: o fogo, o caldeirão, dois no banco e o gato no tapete. */
export const hearth: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    // A parede de pedra na penumbra.
    land.rect(0, 0, 240, 300, shade('plaster'));
    for (let row = 0; row < 12; row++) {
      for (let i = 0; i < 6; i++) {
        const [x, y] = [i * 44 - (row % 2) * 22 + 3, row * 20 + 3];
        land.rect(x, y, 39, 15, (i * 3 + row) % 4 === 0 ? half('timber') : shade('timber'), 0.5);
      }
    }
    kit.glow(120, 190, 190, 0.8);
    // A coifa e a viga da lareira.
    land
      .poly([[84, 0], [156, 0], [186, 100], [54, 100]], half('stone'))
      .poly([[128, 0], [156, 0], [186, 100], [138, 100]], shade('stone'))
      .line('M80 18H160M74 38H166M68 58H172M62 78H178M104 0V18M136 18V38M96 38V58M142 58V78M88 78V100M118 78V100', shade('stone'), 1.4, 0.7)
      .rect(36, 98, 168, 16, plain('wood'))
      .rect(36, 98, 168, 4, light('wood'))
      .rect(36, 111, 168, 3, shade('wood')); // prettier-ignore
    // O que se guarda em cima dela.
    land
      .area('M50 98V84Q50 76 58 76T66 84V98Z', plain('blue'))
      .line('M66 82q7 1 4 9', plain('blue'), 2.4)
      .oval(58, 77, 6, 2, light('blue'))
      .disc(100, 85, 12.500, plain('steel'))
      .disc(100, 85, 8, half('steel'))
      .rect(150, 82, 7, 16, light('cloth'))
      .rect(170, 87, 7, 11, light('cloth'));
    kit.flame(153.5, 82, 0.8);
    kit.flame(173.5, 87, 0.8);
    // A boca, o fogo e o caldeirão.
    land
      .rect(44, 114, 152, 128, plain('stone'))
      .rect(44, 114, 152, 128, shade('stone'), 0.35)
      .line('M44 134H70M44 156H66M44 178H66M44 200H66M44 222H66M170 134H196M174 156H196M174 178H196M174 200H196M174 222H196', shade('stone'), 1.6)
      .area('M66 242V160Q66 128 120 128T174 160V242Z', shade('ink'));
    kit.glow(120, 214, 96);
    land
      .line('M88 236L150 226M92 226L152 237M104 232H138', plain('dark'), 9)
      .line('M88 235L110 231M136 233L152 236', glowing('ember'), 2.4);
    kit.flame(98, 232, 3.2);
    kit.flame(142, 232, 3.4);
    kit.flame(120, 232, 5);
    land
      .line('M120 130V158M96 172Q98 156 120 156T144 172', shade('steel'), 2.6)
      .area('M92 172H148Q154 206 132 210H108Q86 206 92 172Z', shade('pane'))
      .oval(120, 172, 29, 5, half('steel'))
      .oval(120, 172, 24, 3.4, shade('log'))
      .line('M100 204Q120 212 140 204', glowing('ember'), 2);
    // O chão e o tapete.
    land
      .rect(0, 240, 240, 60, shade('wood'))
      .line('M0 256H240M0 276H240M52 240V256M150 240V256M96 256V276M206 256V276', shade('dark'), 1.6)
      .poly([[66, 242], [174, 242], [222, 300], [18, 300]], glowing('ember'), 0.26)
      .oval(122, 280, 78, 15, plain('warpaint'))
      .line('M56 280a66 10.500 0 0 0 132 0a66 10.500 0 0 0 -132 0', plain('gold'), 2);
    // O gato.
    land
      .oval(138, 279, 17, 8, plain('log'))
      .oval(134, 276.500, 12, 5, light('log'))
      .disc(151, 274, 6.500, plain('log'))
      .poly([[146, 270], [147, 263], [151, 268]], plain('log'))
      .poly([[152, 268], [156, 263], [157, 270]], plain('log'))
      .line('M123 282Q128 289 142 287', half('log'), 4.4)
      .line('M149 275q1.500 1 3 0M154 275q1 1 2 0', shade('ink'), 1);
    // O banco e quem está nele.
    sitter(kit, 82, 286, 0.72, 1, 'green', 'gold');
    sitter(kit, 42, 290, 1.12, 1, 'blue', 'dark');
    sitter(kit, 202, 290, 1.04, -1, 'purple', 'cloth');
    land
      .rect(0, 284, 104, 9, plain('dark'))
      .rect(0, 284, 104, 2.500, light('wood'))
      .rect(172, 284, 68, 9, plain('dark'))
      .rect(172, 284, 68, 2.500, light('wood'))
      .rect(0, 293, 240, 7, shade('ink'), 0.35);
  },
}; // prettier-ignore
