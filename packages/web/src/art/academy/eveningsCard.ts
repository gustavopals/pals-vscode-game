import { glowing, half, light, plain, shade } from '../panorama/kit';
import { house } from '../panorama/buildings';
import type { SceneDrawing } from '../scenes/kit';
import { cloud, figure } from '../years/cast';
import { at } from '../years/kit';

/** A princesa pendurada na janela, e embaixo a aldeia dividida: caiu, ou voou. */
export const card: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    kit.sky(188, 92, 17);
    for (const [x, y] of [[62, 58], [92, 34], [150, 40], [46, 98], [206, 58]] as const) land.disc(x, y, 1.6, 'p-star tw');
    // A torre só existe na história: nasce de uma nuvem.
    land
      .rect(94, 74, 52, 128, half('stone')).rect(94, 74, 18, 128, plain('stone')).rect(130, 74, 16, 128, shade('stone'))
      .rect(88, 66, 64, 11, light('stone')).rect(88, 75, 64, 4, shade('stone'))
      .area('M84 68L120 16L156 68Z', plain('purple')).area('M120 16L156 68H124Z', half('purple')).line('M120 16V4', shade('dark'), 2).area('M120 4L138 9L120 14Z', plain('gold'))
      .line('M94 100h20M126 116h20M96 146h22M124 160h20M98 178h18', shade('stone'), 1.8, 0.6)
      .area('M106 128V104Q108 90 120 89Q132 90 134 104V128Z', shade('ink')).area('M110 128V105Q112 94 120 93Q128 94 130 105V128Z', glowing('lamp')).rect(102, 127, 36, 6, light('stone'));
    // Ela, com as duas mãos no peitoril e o vestido ao vento.
    land.group('transform="rotate(16 120 130)"', () => {
      at(kit, 120, 222, 0.94, () => land.area('M-14 -58Q-34 -36 -30 -4Q-16 -14 -4 -4Q8 -14 26 -2Q30 -36 14 -58Z', plain('rosy')).area('M4 -58H14Q30 -36 26 -2Q16 -10 10 -6Q16 -34 4 -58Z', half('rosy')));
      figure(kit, 120, 222, 0.94, { robe: 'rosy', head: 'long', hair: 'gold', look: 1, eyes: 'wide', mouth: 'open', hands: [[-14, -98], [14, -98]] });
      at(kit, 120, 222, 0.94, () => land.area('M-9 -92L-11 -103L-5 -97L0 -106L5 -97L11 -103L9 -92Q0 -95 -9 -92Z', glowing('lamp')));
    });
    cloud(kit, 88, 208, 1.1);
    cloud(kit, 158, 212, 1.15);
    cloud(kit, 122, 218, 1);
    // A aldeia, com o vão no meio.
    land.area('M0 226Q70 212 120 222T240 218V300H0Z', plain('near'));
    house(kit, 30, 226, 1.2, { roof: 'red' });
    house(kit, 212, 224, 1.2, { roof: 'thatch' });
    land.area('M112 222Q104 256 110 300H132Q136 256 126 222Z', plain('road')).line('M119 226L115 246L123 262L116 280L121 300', shade('soil'), 3.4);
    // À esquerda, com o padeiro, quem diz que caiu; à direita, quem bate as asas.
    figure(kit, 82, 270, 0.76, { robe: 'blue', head: 'hood', look: 1, mouth: 'flat', hands: [[-16, -28], [27, -28]] });
    figure(kit, 26, 272, 0.76, { robe: 'wine', hair: 'dark', look: 1, mouth: 'flat', hands: [[-16, -30], [24, -26]] });
    figure(kit, 156, 268, 0.76, { robe: 'green', head: 'long', hair: 'barn', look: -1, mouth: 'open', hands: [[-34, -76], [34, -76]] });
    figure(kit, 212, 272, 0.76, { robe: 'gold', hair: 'dark', head: 'bun', look: -1, mouth: 'smile', hands: [[-34, -70], [34, -78]] });
    figure(kit, 54, 298, 0.98, { robe: 'cloth', head: 'cap', hair: 'snow', apron: true, look: 1, mouth: 'open', hands: [[-24, -48], [30, -44]] });
    at(kit, 26, 252, 0.9, () => land.oval(0, 0, 16, 9, plain('straw')).oval(-2, -2, 11, 5, light('straw')).line('M-8 -5l4 8M-1 -7l4 9M6 -6l4 7', shade('straw'), 1.8), 1, -14);
    at(kit, 90, 256, 0.8, () => land.line('M0 -14V4M-6 -2L0 6L6 -2', plain('warpaint'), 4.4));
    figure(kit, 182, 298, 0.98, { robe: 'purple', head: 'scarf', hair: 'red', look: -1, mouth: 'open', hands: [[-36, -72], [36, -72]] });
    at(kit, 146, 226, 0.8, () => land.line('M0 6V-12M-6 -6L0 -14L6 -6', light('green'), 4.4));
  },
}; // prettier-ignore
