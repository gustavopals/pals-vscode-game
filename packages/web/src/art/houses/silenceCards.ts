import { half, light, plain, shade } from '../panorama/kit';
import { leafy } from '../panorama/nature';
import type { SceneKit } from '../scenes/kit';
import { cloud, figure, outdoors, plankWall } from '../years/cast';
import { at } from '../years/kit';
import { board } from './props';
import { abbess, arcade, friar, nun } from './silenceCast';
import type { HouseCards } from './types';

/** Uma casa da aldeia, de frente, com o pé em (0,0). */
function cottage(kit: SceneKit, pigment: string): void {
  kit.land
    .rect(-34, -46, 68, 46, plain('plaster')).rect(10, -46, 24, 46, half('plaster'))
    .line('M-34 -46V0M34 -46V0M-34 -23H34M-10 -46V0M12 -46V0', shade('timber'), 3)
    .area('M-42 -44L-26 -84H26L42 -44Z', plain(pigment)).area('M8 -84H26L42 -44H16Z', half(pigment))
    .rect(-6, -32, 14, 32, shade('dark')).rect(-28, -38, 11, 11, shade('pane')).rect(18, -38, 11, 11, shade('pane'));
} // prettier-ignore

export const cards: HouseCards = {
  /** A freira atravessa a aldeia com a pergunta; o padeiro atravessa com mais pressa. */
  silenceSlate: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(190, 58, 11);
      cloud(kit, 70, 66, 0.85);
      outdoors(kit, 170);
      at(kit, 36, 190, 1.06, () => cottage(kit, 'red'));
      at(kit, 206, 188, 1.06, () => cottage(kit, 'slate'));
      leafy(kit, 122, 172, 1.4, 1);
      land.area('M0 200Q80 186 160 196T240 194V300H0Z', plain('road')).area('M0 200Q80 186 160 196T240 194V206Q120 200 0 214Z', half('road'), 0.4);
      // Quem não sabia de nada, e agora não fala de outra coisa.
      figure(kit, 68, 222, 0.92, { robe: 'green', head: 'scarf', hair: 'gold', look: -1, eyes: 'wide', mouth: 'open', hands: [[-10, -70], [14, -38]] });
      figure(kit, 36, 224, 0.92, { robe: 'wine', head: 'bun', hair: 'steel', look: 1, eyes: 'wide', mouth: 'open', hands: [[-14, -34], [9, -68]] });
      // O padeiro, de touca e com o pão que não largou.
      at(kit, 196, 232, 1.04, () => {
        land.group('transform="rotate(11)"', () => {
          figure(kit, 0, 0, 1, { robe: 'cloth', head: 'cap', hair: 'snow', apron: true, look: 1, eyes: 'wide', mouth: 'flat', hands: [[-20, -44], [18, -40]] });
          land.area('M-15 -86Q-22 -106 -6 -106Q2 -114 12 -106Q24 -104 15 -86Q0 -92 -15 -86Z', light('snow')).area('M6 -108Q24 -106 15 -86Q10 -88 6 -89Z', half('snow'));
          land.oval(22, -38, 18, 6.5, plain('log')).line('M12 -41l4 5M20 -42l4 5M28 -42l4 5', shade('log'), 1.6);
        });
      });
      land.line('M158 196h13M154 208h15M160 220h12', light('cloth'), 3);
      nun(kit, 112, 288, 1.6, { mouth: undefined, hands: [[-31, -38], [31, -38]] });
      at(kit, 112, 226, 1, () =>
        board(kit, 100, 62, 'M-36 -14h20M-36 -5h15M-36 4h20M-36 13h11M14 -8Q14 -18 24 -18Q35 -17 34 -8Q33 -1 25 2V8M25 15v.4', 3.2));
      land.disc(62, 227, 7, plain('skin')).disc(162, 227, 7, plain('skin'));
    },
  },
  /** Nove dias com a mão na boca. O gato não diz nada, e podia. */
  silenceGuess: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(120, 96, 10);
      outdoors(kit, 178);
      leafy(kit, 44, 184, 2, 1);
      leafy(kit, 200, 184, 2, 0);
      arcade(kit, 66, 214);
      land.rect(0, 212, 240, 88, half('stone'));
      for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) land.rect(x * 32 - 8, 212 + y * 18, 32, 18, plain('stone'), 0.6);
      land.rect(0, 210, 240, 5, light('stone'));
      // As freiras, que temem pelo voto.
      nun(kit, 32, 236, 1.1, { look: 1, eyes: 'wide', hands: [[-7, -44], [7, -44]] });
      nun(kit, 208, 236, 1.1, { look: -1, eyes: 'wide', hands: [[-7, -44], [7, -44]] });
      abbess(kit, 120, 258, 1.62, { eyes: 'wide', mouth: undefined, hands: [[-4, -73], [5, -72]] });
      land.line('M70 128l-9 -6M66 144h-11M170 128l9 -6M174 144h11M84 112l-6 -8M156 112l6 -8', plain('gold'), 3.4);
      // Uma já tentou explicar na lousa: um círculo, um rabisco e um ponto de interrogação.
      at(kit, 38, 208, 1, () => board(kit, 44, 34, 'M-12 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M4 -6l5 5l4 -5M4 6h9', 2), 1, -7);
      // Quem veio adivinhar.
      figure(kit, 70, 306, 1.02, { robe: 'red', head: 'short', hair: 'straw', back: true, hands: [[-24, -84], [22, -88]] });
      figure(kit, 112, 316, 0.92, { robe: 'green', head: 'bun', hair: 'ox', back: true, hands: [[-18, -30], [20, -92]] });
      figure(kit, 152, 310, 0.96, { robe: 'gold', head: 'short', back: true, hands: [[-22, -78], [18, -30]] });
      friar(kit, 206, 290, 1.12);
    },
  },
  /** A lousa na porta do estábulo, com o jantar de ontem. A cozinheira confirma. */
  silenceNotice: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      plankWall(kit, 262, 'barn');
      land
        .rect(0, 0, 240, 34, half('thatch')).line('M10 0l4 36M34 0l-3 38M58 0l4 36M84 0l-3 38M108 0l4 36M132 0l-3 38M158 0l4 36M184 0l-3 38M210 0l4 36M232 0l-3 38', light('straw'), 3)
        .rect(0, 34, 240, 9, shade('timber'))
        .rect(40, 58, 160, 206, plain('timber')).rect(48, 66, 144, 198, half('wood'))
        .line('M72 66V264M96 66V264M120 66V264M144 66V264M168 66V264', shade('wood'), 1.8)
        .rect(48, 78, 144, 10, plain('wood')).rect(48, 232, 144, 10, plain('wood'))
        .area('M0 260Q80 252 160 260T240 258V300H0Z', plain('road'));
      // O cavalo, que também leu.
      at(kit, 214, 178, 1, () => land.rect(-24, -48, 40, 54, shade('ink')).area('M-10 6V-12Q-14 -34 2 -42L18 -36V6Z', plain('ox')).area('M-10 -10Q-26 -4 -30 8Q-28 16 -18 14L-4 6Z', plain('ox')).area('M-22 0Q-30 4 -30 10Q-28 16 -18 14Z', light('cloth')).area('M-2 -40L0 -54L8 -40Z', plain('ox')).disc(-6, -18, 2.4, shade('ink')).line('M6 -42Q18 -30 16 4', shade('dark'), 6).disc(-25, 8, 1.2, shade('dark')));
      land.disc(120, 66, 4, plain('steel')).line('M120 66L86 84M120 66L154 84', light('straw'), 2.4);
      at(kit, 120, 138, 1, () => {
        board(kit, 132, 110, 'M-54 -38h28M-54 -30h20M-54 -8h28M-54 0h22M-54 22h28M-54 30h18');
        // Peixe, broa e a manga de alguém.
        land
          .area('M2 -34Q16 -46 34 -34L44 -42V-26L34 -34Q16 -22 2 -34Z', light('snow')).disc(11, -35, 1.6, shade('pane'))
          .area('M4 4Q4 -12 22 -12Q42 -12 42 4Q22 8 4 4Z', light('snow')).line('M14 -8l4 8M22 -10l4 8M30 -8l4 7', shade('pane'), 2)
          .area('M2 20H28Q36 20 38 28V38H26V32H2Z', light('snow')).oval(42, 36, 9, 5, light('straw'))
          .line('M52 -36l3 4l5 -8M52 -4l3 4l5 -8M52 28l3 4l5 -8', plain('gold'), 2.6);
      });
      // Embaixo, a única assinatura.
      land.line('M70 208l6 -5l4 6l5 -7l5 6l8 -2l4 -4l6 5l12 -3', light('cloth'), 2.6).line('M68 216h60', light('cloth'), 1.6);
      figure(kit, 190, 308, 1.36, { robe: 'red', head: 'scarf', hair: 'snow', apron: true, look: -1, eyes: 'closed', mouth: 'smile', hands: [[-40, -60], [22, -34]] });
      land.line('M126 217L137 228', light('snow'), 5).line('M220 262V226', plain('steel'), 4).area('M212 228H228Q228 240 220 240Q212 240 212 228Z', plain('steel'));
      figure(kit, 26, 306, 1.24, { robe: 'blue', head: 'bald', hair: 'ox', look: 1, eyes: 'wide', mouth: 'open', hands: [[-14, -30], [10, -66]] });
      figure(kit, 74, 316, 1.24, { robe: 'gold', head: 'cap', hair: 'green', back: true, hands: [[-16, -26], [14, -100]] });
    },
  },
}; // prettier-ignore
