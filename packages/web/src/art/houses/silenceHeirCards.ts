import { glowing, half, light, plain, shade } from '../panorama/kit';
import type { SceneKit } from '../scenes/kit';
import { clothTable, stoneWall } from '../years/cast';
import { at } from '../years/kit';
import { candle, sheet } from './props';
import { nun } from './silenceCast';
import type { HouseCards } from './types';

/** Clemência na cama, com o rosto para nós, em volta de (0,0): a cabeça no travesseiro. */
function sleeper(kit: SceneKit): void {
  kit.land
    .area('M-34 -14Q-36 -30 -18 -30H22Q38 -30 36 -12Q38 6 22 8H-18Q-36 6 -34 -14Z', light('snow'))
    .area('M6 -30H22Q38 -30 36 -12Q38 6 22 8H8Z', half('snow'))
    .area('M-19 6Q-22 -26 0 -27Q22 -26 19 6Z', light('cloth')).area('M4 -27Q22 -26 19 6H4Z', plain('cloth'))
    .oval(0, -7, 12, 13, plain('wood'))
    .line('M-8.5 -8q3 3 6 0M2.5 -8q3 3 6 0', shade('ink'), 1.8)
    .oval(0, 0.5, 3.4, 3.8, shade('dark'));
} // prettier-ignore

export const cards: HouseCards = {
  /** Ela fala, e o convento inteiro finge que ronca. */
  silenceCell: {
    hour: 'dusk',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 220);
      land.rect(0, 218, 240, 82, half('stone')).line('M0 242H240M0 268H240M60 218V242M160 218V242M110 242V268M30 268V300M190 268V300', shade('stone'), 1.6, 0.6);
      land.area('M16 158V104Q18 74 40 70Q62 74 64 104V158Z', shade('stone')).area('M21 154V106Q23 80 40 76Q57 80 59 106V154Z', glowing('blue')).disc(46, 100, 8, glowing('lamp')).disc(50, 97, 7, glowing('blue')).disc(30, 116, 1.2, glowing('star')).disc(48, 130, 1.2, glowing('star')).disc(32, 94, 1.2, glowing('star')).line('M40 76V154M21 120H59', shade('ink'), 2.6);
      // O que ela conta esta noite: gente, uma casa, um coração, uma estrada.
      land
        .area('M72 96Q66 44 116 40Q150 26 184 44Q226 48 220 92Q218 132 170 132Q150 140 132 132L108 152L112 130Q74 128 72 96Z', light('cloth'))
        .area('M88 98V84L100 74L112 84V98Z', plain('red')).rect(97, 88, 6, 10, light('cloth'))
        .area('M134 98L124 87Q120 78 128 76Q133 76 134 81Q135 76 140 76Q148 78 144 87Z', plain('wine'))
        .area('M156 74H176V98H156ZM159 80H173M159 86H173M159 92H168', plain('gold')).line('M160 80H172M160 86H172M160 92H168', shade('gold'), 1.8)
        .area('M186 100Q200 94 192 86Q184 80 198 72H204Q194 80 201 86Q208 96 198 100Z', half('road'))
        .line('M92 60h24M126 58h36M172 60h28M92 112h30M132 114h40M182 112h18', shade('dark'), 3, 0.7);
      // A cama, no meio do dormitório.
      land
        .oval(120, 262, 92, 7, shade('ink'), 0.35)
        .area('M42 196Q42 158 58 154V262H42Z', plain('wood')).rect(190, 206, 12, 56, half('wood')).disc(196, 204, 7, plain('wood'))
        .rect(54, 216, 140, 30, half('wood')).rect(54, 206, 138, 16, light('snow'));
      at(kit, 92, 196, 1.16, () => sleeper(kit));
      land
        .area('M112 200Q140 184 170 194Q194 198 194 214V242Q150 250 108 242Q104 218 112 200Z', plain('blue'))
        .area('M160 192Q194 196 194 214V242Q178 245 164 245.500Q172 214 160 192Z', half('blue'))
        .line('M112 202Q108 220 110 240', light('snow'), 7).line('M134 194Q130 220 134 244M154 192Q152 220 156 245M176 197Q174 220 178 243', light('ice'), 2, 0.6);
      // Quem finge que ronca, com a orelha de fora e a pena na mão.
      nun(kit, 30, 306, 1.24, { look: 1, eyes: 'closed', mouth: undefined, hands: [[-10, -40], [17, -74]] });
      nun(kit, 86, 318, 1.24, { look: 0, eyes: 'wide', mouth: undefined, hands: [[-20, -34], [16, -44]] });
      nun(kit, 152, 318, 1.24, { look: -1, eyes: 'closed', mouth: undefined, hands: [[-18, -74], [16, -36]] });
      nun(kit, 212, 308, 1.24, { look: -1, eyes: 'wide', mouth: undefined, hands: [[-14, -46], [16, -36]] });
      at(kit, 190, 254, 1, () => sheet(kit, 22, 28, 4), 1, -8);
      land.line('M200 254L212 236', light('snow'), 3);
    },
  },
  /** Dezoito folhas sobre nós, com a fita na melhor. */
  silenceSheets: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      stoneWall(kit, 0, 214);
      land.rect(0, 212, 240, 88, half('wood')).line('M0 246H240M0 274H240', shade('wood'), 1.8, 0.6);
      // Atrás, pela porta da cela, quem ainda não acordou.
      land.area('M146 212V104Q148 66 184 62Q220 66 222 104V212Z', light('stone')).area('M153 212V106Q155 74 184 70Q213 74 215 106V212Z', shade('ink'));
      kit.glow(184, 140, 50, 0.6);
      land.rect(153, 184, 62, 28, half('wood')).rect(153, 174, 62, 14, light('snow'));
      at(kit, 178, 164, 0.8, () => sleeper(kit));
      land.area('M190 168Q206 162 215 170V198H186Q184 180 190 168Z', plain('blue')).line('M176 112h10l-10 12h10M194 94h12l-12 14h12', light('snow'), 3);
      nun(kit, 70, 256, 1.6, { look: 1, eyes: 'closed', hands: [[-24, -50], [26, -52]] });
      land.line('M84 121q4 5 1 9M89 117q4 5 1 9', light('ice'), 2.6);
      clothTable(kit, 120, 232, 226, 66);
      // A pilha, um pouco torta, e a folha da fita por cima.
      for (let i = 0; i < 17; i++) {
        const [dx, turn] = [((i * 37) % 9) - 4, ((i * 53) % 7) - 3];
        at(kit, 104 + dx, 229 - i * 3.4, 1, () => land.rect(-34, -2, 68, 3.6, i % 2 ? light('cloth') : light('snow')).rect(-34, 1, 68, 1.2, shade('cloth'), 0.6), 1, turn * 0.5);
      }
      at(kit, 108, 142, 1, () => {
        sheet(kit, 56, 66, 8);
        land.area('M10 -40H20V12L15 6L10 12Z', plain('red')).area('M15 -40H20V12L15 6Z', half('red'));
      }, 1, -5);
      land.disc(78, 158, 7, plain('skin')).disc(137, 154, 7, plain('skin'));
      // Penas gastas, tinta seca e vela no fim: foi uma noite comprida.
      candle(kit, 206, 232, 36);
      land.rect(160, 218, 18, 14, shade('ink')).rect(158, 215, 22, 4, half('ink')).area('M170 216Q172 190 188 178Q190 200 175 217Z', light('snow')).line('M28 228l22 -7M22 222l25 2', light('snow'), 3.4).oval(188, 236, 8, 2, shade('ink'), 0.7);
    },
  },
}; // prettier-ignore
