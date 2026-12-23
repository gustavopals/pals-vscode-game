import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { bowl } from '../houses/props';
import { cloud, figure, stoneWall } from '../years/cast';
import { at } from '../years/kit';
import { pig } from './familiesCast';

/** O afilhado que sobrou: a porta aberta para a estrada, o prato vazio e o porco, que já mudou de nome. */
export const card: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    kit.sky(150, 96, 14);
    cloud(kit, 96, 74, 0.7);
    // A estrada, e nela, já miúdos, a madrinha e os outros. Ninguém olhou para trás.
    land
      .area('M30 150Q80 122 130 138T220 130V240H30Z', plain('far', 3)).area('M30 172Q90 150 150 164T220 158V240H30Z', plain('mid', 1)).area('M30 200Q110 186 220 198V240H30Z', plain('near'))
      .area('M98 240Q90 214 122 200Q152 188 134 176Q120 168 130 158L133 159Q128 167 142 174Q166 188 136 204Q118 216 146 240Z', plain('road'));
    ([[134, 162, 0.17, 'rosy'], [139, 167, 0.11, 'blue'], [143, 171, 0.14, 'red'], [148, 176, 0.12, 'gold'], [151, 182, 0.17, 'cloth'], [148, 190, 0.14, 'wine'], [142, 196, 0.17, 'blue']] as const).forEach(([x, y, s, robe]) =>
      figure(kit, x, y, s, { robe, back: true, hair: 'dark' }));
    // A parede do Salão, com a porta aberta no meio.
    land.group('clip-path="url(#scene-door)"', () => stoneWall(kit, 0, 226));
    land.insert('<defs><clipPath id="scene-door"><path d="M0 0H240V226H186V122Q184 58 120 54Q56 58 54 122V226H0Z"/></clipPath></defs>');
    land
      .line('M54 226V122Q56 58 120 54Q184 58 186 122V226', shade('stone'), 13).line('M54 226V122Q56 58 120 54Q184 58 186 122V226', light('stone'), 8)
      .area('M186 226V122Q185 92 172 74L204 60Q216 84 216 118V238Z', plain('wood')).line('M196 66Q205 92 205 120V232', shade('wood'), 2).line('M186 134L216 130M186 200L216 204', half('steel'), 5).disc(193, 170, 3.4, plain('gold'));
    // As capas dos doze ganchos: onze vazios, um com o casaco dele.
    land.rect(8, 116, 34, 5, plain('wood')).line('M13 121v7M25 121v7M37 121v7', half('steel'), 2.6);
    at(kit, 25, 126, 0.66, () => land.area('M-10 0H10L21 26L12 30V44H-12V30L-21 26Z', plain('blue')).area('M2 0H10L21 26L12 30V44H4Z', half('blue')));
    land.rect(0, 224, 240, 76, half('timber')).line('M0 246H240M0 274H240', shade('timber'), 1.8, 0.6).poly([[70, 224], [170, 224], [204, 300], [36, 300]], 'p-lamp tw', 0.14);
    // O porco, com a tabuleta riscada duas vezes.
    at(kit, 184, 284, 1.16, () => pig(kit), -1);
    at(kit, 171, 256, 1, () => land.line('M-12 -12Q0 2 12 -12', shade('wood'), 2).rect(-13, -4, 26, 19, light('log')).line('M-9 1h14M-9 0l14 2M-9 6h15M-9 7l14 -2', half('wood'), 1.5).line('M-8 11h17', plain('red'), 2));
    // Ele: seis anos, um casaco emprestado e uma colher que não é brinquedo.
    figure(kit, 76, 288, 1.5, { robe: 'gold', hair: 'barn', look: 1, eyes: 'wide', mouth: 'open', hands: [[-24, -36], [27, -92]] });
    at(kit, 76, 288, 1.5, () =>
      land
        .area('M-13 -82Q-18 -92 -11 -95L-13 -102L-5 -98Q0 -105 5 -98L13 -101L11 -94Q17 -90 13 -78Q8 -89 0 -87Q-8 -89 -13 -82Z', plain('barn')).area('M5 -98L13 -101L11 -94Q17 -90 13 -78Q10 -87 4 -87Z', half('barn'))
        .disc(-4.500, -76, 1, half('barn')).disc(-2, -75, .8, half('barn')).disc(11, -76, 1, half('barn'))
        .area('M-15 -58L-6 -66L0 -56L6 -66L15 -58L13 -46Q0 -40 -13 -46Z', plain('red')).area('M4 -62L6 -66L15 -58L13 -46Q8 -43 4 -42.600Z', half('red')).rect(3, -30, 10, 9, light('blue')).line('M3 -28h-2M3 -23h-2M13 -28h2M13 -23h2', shade('wood'), 1.3)
        .line('M27 -86V-108', plain('wood'), 3.6).oval(27, -114, 5.4, 7.6, light('log')).oval(27, -114, 3.4, 5.400, half('log')));
    bowl(kit, 40, 243, 1.35);
    // As duas tigelas que já foram, e a terceira, na mão, à espera.
    land.rect(4, 282, 28, 5, light('wood')).line('M8 287V300M28 287V300', half('wood'), 4);
    bowl(kit, 18, 281, 0.9);
    bowl(kit, 18, 271.500, 0.9);
  },
}; // prettier-ignore
