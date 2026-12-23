import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { figure, stoneWall } from '../years/cast';
import { at } from '../years/kit';
import { ham } from './saltingCast';

/** O presunto no chão do Salão, com cuidado, por causa do chão. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    stoneWall(kit, 0, 204);
    land
      .area('M88 128V76Q92 42 120 36Q148 42 152 76V128Z', light('stone')).area('M97 122V78Q100 52 120 46Q140 52 143 78V122Z', kit.url('s')).line('M120 47V122M97 84H143', plain('wood'), 3)
      .poly([[97, 122], [143, 122], [196, 250], [44, 250]], 'p-snow tw', 0.14).rect(84, 126, 72, 7, light('stone'));
    for (const x of [44, 196]) land.rect(x - 14, 40, 28, 74, plain('red')).area(`M${x - 14} 114L${x} 104L${x + 14} 114Z`, half('stone')).rect(x - 14, 40, 28, 5, plain('gold')).disc(x, 74, 7.500, plain('gold'));
    land.rect(0, 200, 240, 100, half('rock')).line('M0 222H240M0 252H240M0 284H240M40 200L24 222M100 200L94 222M160 200L166 222M212 200L226 222M64 222L48 252M136 222L138 252M196 222L212 252M20 252L4 284M86 252L76 284M170 252L182 284', shade('rock'), 1.8, 0.7);
    // Os que o carregaram: um senta-se, outro sopra as mãos.
    figure(kit, 17, 238, 1.14, { robe: 'green', hair: 'straw', look: 1, eyes: 'closed', mouth: 'open', hands: [[-8, -70], [10, -70]] });
    figure(kit, 216, 238, 1.14, { robe: 'purple', skin: 'wood', head: 'cap', hair: 'blue', look: -1, eyes: 'wide', mouth: 'open', hands: [[-24, -62], [20, -30]] });
    // O ferreiro, pensativo.
    figure(kit, 166, 244, 1.42, { robe: 'steel', skin: 'log', head: 'bald', hair: 'ink', beard: true, look: -1, mouth: 'flat', hands: [[-14, -68], [20, -40]] });
    at(kit, 166, 244, 1.42, () => land.area('M-10 -56H9L12 -4Q0 0 -13 -4Z', half('dark')).line('M-15 -38H15', shade('wood'), 3).line('M-10 -56L-7 -64M9 -56L8 -64', half('dark'), 3).disc(-14, -67, 4.4, plain('log')).line('M-10 -88l5 1M0 -87l5 -2', shade('ink'), 1.8));
    // O lenhador, com o que era o melhor machado dele.
    figure(kit, 82, 252, 1.4, { robe: 'barn', head: 'hat', hair: 'pine', beard: true, look: 1, eyes: 'wide', mouth: 'open', hands: [[-32, -44], [22, -60]] });
    at(kit, 82, 252, 1.4, () => land.line('M-32 -14V-76', plain('pine'), 4.4).area('M-35 -75H-29V-60H-35Z', half('steel')).area('M-29 -74L-20 -78Q-15 -74 -16 -69L-21 -66L-17 -62L-20 -57L-29 -61Z', light('steel')).area('M-29 -66L-21 -66L-17 -62L-20 -57L-29 -61Z', half('steel')).disc(-32, -44, 4.2, plain('skin')));
    // O chão, que não aguentou, e ele, que nem sentiu.
    land
      .oval(122, 282, 60, 12, shade('ink'), 0.4)
      .line('M68 280L44 270L36 276M74 288L52 294M176 280L200 268L210 274M170 290L192 296M122 292L118 300M98 270L88 258M146 270L158 260', shade('ink'), 3)
      .area('M58 284l-10 -9l12 -2ZM186 284l10 -10l-13 -1ZM92 292l-12 6l16 2ZM150 292l14 6l-17 2Z', light('rock'));
    at(kit, 172, 226, 1.62, () => ham(kit), 1, 62);
    land
      .line('M96 238l-5 -8M108 230l-1 -10M120 228l4 -9', light('gold'), 3.2)
      .line('M100 256l10 4M112 250l8 5', half('red'), 2.4);
    // As duas facas, dobradas, e a lasca do machado.
    at(kit, 40, 288, 1, () => land.line('M-14 4L-2 0', plain('wood'), 6).area('M-2 -3L12 -8Q22 -10 20 -20L15 -18Q16 -13 9 -12L-3 -7Z', light('steel')).area('M-2 -3L12 -8Q22 -10 20 -20Q18 -12 10 -10L-2 -5Z', half('steel')));
    at(kit, 206, 292, 1, () => land.line('M14 2L3 0', plain('wood'), 6).area('M3 -3L-10 -2Q-20 -2 -22 -14L-17 -13Q-15 -7 -9 -8L3 -8Z', light('steel')));
    at(kit, 146, 212, 1, () => land.area('M0 0L9 -7L7 3Z', light('steel')), 1, 20);
    // O gato mede a distância: aprendeu a não parar.
    land.disc(24, 262, 1.5, light('snow')).disc(214, 262, 1.5, light('snow')).disc(82, 276, 1.7, light('snow')).disc(168, 272, 1.7, light('snow')).disc(128, 288, 1.7, light('snow'));
  },
}; // prettier-ignore
