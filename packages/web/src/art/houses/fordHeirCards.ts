import { half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import type { SceneKit } from '../scenes/kit';
import { cloud, figure, type Look, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { stub } from './fordCast';
import { river } from './props';
import type { HouseCards } from './types';

function constanca(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look>): void {
  figure(kit, x, y, s, { robe: 'blue', head: 'long', hair: 'barn', apron: true, mouth: 'smile', ...look });
  const side = look.look ?? 0;
  // A pena na orelha.
  at(kit, x, y, s, () => kit.land.area(`M${11 - side} -82Q17 -92 28 -100Q18 -99 11 -90Z`, light('cloth')).line(`M${10 - side} -80L27 -99`, half('wood'), 1.2));
} // prettier-ignore

export const cards: HouseCards = {
  /** A primeira tábua, atravessada inteira: é um passo. */
  fordFirstPlank: {
    hour: 'dawn',
    draw(kit) {
      const { land } = kit;
      kit.sky(58, 96, 16);
      cloud(kit, 170, 74, 0.9);
      outdoors(kit, 170);
      leafy(kit, 18, 172, 1.8, 1);
      conifer(kit, 222, 170, 2, 1);
      conifer(kit, 202, 172, 1.4, 1);
      river(kit, 180);
      stub(kit, 214, 206, 0.6, -1);
      // Os pilares novos, à espera do resto.
      for (const [x, y, h] of [[104, 236, 38], [146, 224, 32], [182, 214, 26]] as const) {
        land.rect(x - 5, y - h, 10, h, light('pine')).rect(x + 1, y - h, 4, h, half('pine')).line(`M${x - 10} ${y}h20`, 'p-glint tw', 2.4);
      }
      land
        .area('M0 226Q44 222 62 246Q78 272 74 300H0Z', plain('near'))
        .area('M0 262Q34 256 48 276Q56 290 54 300H0Z', half('near'), 0.5)
        .rect(66, 210, 9, 56, plain('wood')).rect(71, 210, 4, 56, shade('wood'));
      // A tábua, sozinha e muito olhada.
      at(kit, 88, 214, 1, () => land.rect(-52, -6, 104, 11, light('pine')).rect(-52, 2, 104, 4, half('pine')).line('M-40 -2h26M-4 -3h34M36 -1h10', shade('pine'), 1.2, 0.6).disc(-46, -1, 1.6, shade('ink')).disc(46, -1, 1.6, shade('ink')), 1, -3);
      constanca(kit, 96, 210, 1.22, { look: 1, hands: [[-34, -56], [34, -62]] });
      land.disc(139, 132, 5.4, plain('gold')).disc(139, 132, 2.6, shade('gold')).line('M150 122l5 -4M152 132h6M150 141l5 3', light('gold'), 2);
      // O livro do pedágio, na margem, e quem trouxe as outras cinquenta e nove.
      at(kit, 26, 262, 1, () => land.area('M-20 -6L0 -2L20 -6V6L0 10L-20 6Z', plain('red')).area('M-18 -9Q-8 -11 0 -4Q8 -11 18 -9V3Q8 1 0 7Q-8 1 -18 3Z', light('cloth')).line('M-14 -4q6 -1 10 2M-14 0q6 -1 10 2M4 -2q4 -3 10 -2M4 2q4 -3 10 -2', shade('dark'), 1.1), 1, -6);
      for (let i = 0; i < 5; i++) land.rect(6 + (i % 2) * 4, 292 - i * 6, 48, 5, i % 2 ? plain('pine') : light('pine')).rect(6 + (i % 2) * 4, 295.5 - i * 6, 48, 1.6, shade('pine'));
    },
  },
  /** O livro aberto no nosso capítulo, e a aldeia, que quer ouvir. */
  fordChapter: {
    hour: 'day',
    draw(kit) {
      const { land } = kit;
      kit.sky(190, 64, 12);
      cloud(kit, 56, 78, 0.9);
      outdoors(kit, 176);
      leafy(kit, 14, 180, 1.9, 3);
      leafy(kit, 228, 178, 1.9, 1);
      land.area('M0 206Q80 196 160 206T240 204V300H0Z', plain('road'));
      constanca(kit, 120, 236, 1.5, { look: 0, eyes: 'closed', mouth: 'open', hands: [[-40, -36], [40, -36]] });
      // O livro é da avó: grosso, e com uma fita em cada devedor.
      land
        .oval(120, 262, 78, 7, shade('ink'), 0.3)
        .rect(108, 206, 24, 54, plain('wood')).rect(122, 206, 10, 54, half('wood')).rect(92, 252, 56, 9, plain('wood'))
        .area('M34 172L120 190L206 172V222L120 238L34 222Z', plain('red'))
        .area('M120 190L206 172V222L120 238Z', half('red'))
        .area('M40 164Q86 154 120 180Q154 154 200 164V212Q154 204 120 228Q86 204 40 212Z', light('cloth'))
        .area('M120 180Q154 154 200 164V212Q154 204 120 228Z', plain('cloth'))
        .line('M52 174q30 -4 56 14M52 184q30 -4 56 14M52 194q30 -4 56 14M52 204q26 -3 44 8M132 188q26 -18 56 -14M132 198q26 -18 56 -14M132 208q26 -18 56 -14M132 218q18 -13 34 -14', shade('dark'), 2, 0.8)
        .line('M120 180V228', half('cloth'), 2.4)
        .area('M62 212V238L67 232L72 239V211ZM166 211V236L171 230L176 237V212Z', plain('blue'))
        .area('M86 214V234L90 229L94 236V217Z', plain('gold'));
      // A praça ouve; cada um já sabe a sua linha.
      figure(kit, 30, 326, 1.16, { robe: 'green', head: 'hat', hair: 'straw', back: true });
      figure(kit, 76, 332, 1.16, { robe: 'wine', head: 'bun', hair: 'steel', back: true });
      figure(kit, 166, 332, 1.16, { robe: 'gold', head: 'short', back: true, hands: [[-6, -98], [18, -26]] });
      figure(kit, 212, 326, 1.16, { robe: 'purple', head: 'cap', hair: 'red', back: true });
    },
  },
}; // prettier-ignore
