import { half, light, plain, shade } from '../panorama/kit';
import type { SceneDrawing } from '../scenes/kit';
import { figure, stoneWall } from '../years/cast';
import { at } from '../years/kit';
import { charted } from './scoutsCast';

/** O mapa do tamanho de um lençol, que chegou ao Salão aberto, porque de outro jeito não vai. */
export const card: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    stoneWall(kit, 0, 206);
    for (const x of [62, 178]) {
      land
        .area(`M${x - 24} 116V68Q${x - 22} 40 ${x} 34Q${x + 22} 40 ${x + 24} 68V116Z`, light('stone')).area(`M${x - 17} 112V69Q${x - 15} 48 ${x} 43Q${x + 15} 48 ${x + 17} 69V112Z`, kit.url('s'))
        .line(`M${x} 44V112M${x - 17} 76H${x + 17}`, plain('wood'), 2.6);
    }
    land.line('M120 0V40', half('steel'), 2.4).line('M96 44H144M102 44V36M120 44V34M138 44V36', plain('gold'), 3.4);
    for (const x of [102, 120, 138]) kit.flame(x, 35, 0.7);
    land.rect(0, 202, 240, 98, half('log')).line('M0 226H240M0 256H240M46 202L20 300M194 202L220 300M120 202V300', shade('log'), 1.8, 0.6);
    // Atrás, os dois que seguram as pontas de cima: só se lhes vê a teimosia.
    figure(kit, 46, 214, 1.12, { robe: 'red', hair: 'dark', look: 1, eyes: 'wide', mouth: 'flat', hands: [[-20, -64], [20, -66]] });
    figure(kit, 198, 212, 1.12, { robe: 'purple', skin: 'wood', head: 'bun', hair: 'ink', look: -1, mouth: 'open', hands: [[-20, -66], [20, -64]] });
    // O do meio, que já não sabe de que lado está.
    figure(kit, 122, 200, 1.05, { robe: 'blue', head: 'cap', hair: 'steel', look: 0, eyes: 'wide', mouth: 'open', hands: [[-19, -62], [19, -62]] });
    // A sombra e o mapa, em ondas, por cima da mesa, do banco e do resto.
    land
      .area('M8 262Q60 286 120 276T234 262L228 276Q170 292 120 290T14 278Z', shade('ink'), 0.35)
      .area('M16 142Q34 130 58 140T104 134T150 138T196 132T226 138Q234 176 228 206Q238 238 230 262Q208 274 186 264T140 270T92 268T46 272T8 262Q14 232 10 204Q18 172 16 142Z', light('cloth'));
    // As dobras: seis verticais, duas deitadas, e nenhuma obedece.
    land
      .area('M58 140Q82 144 104 134Q98 180 104 206Q98 244 92 268Q70 262 46 272Q54 236 50 206Q58 170 58 140Z', half('cloth'), 0.55)
      .area('M150 138Q174 142 196 132Q190 178 196 204Q194 240 186 264Q164 258 140 270Q150 236 146 206Q152 172 150 138Z', half('cloth'), 0.55)
      .line('M12 182Q60 190 104 180T196 180T231 178M11 226Q56 234 100 226T194 226T232 224', half('cloth'), 2)
      .line('M16 142Q34 130 58 140T104 134T150 138T196 132T226 138', shade('cloth'), 2.4);
    at(kit, 118, 204, 2.1, () => charted(kit));
    land
      .line('M200 246l3.500 -9l3.500 9l9 3l-9 3l-3.500 9l-3.500 -9l-9 -3Z', half('wood'), 2).disc(203.500, 249, 2.4, plain('red'))
      .line('M28 160h20M28 167h13M170 158h16M176 165h12', half('wood'), 1.8);
    // As mãos de quem segura, e uma a sair por um rasgão.
    for (const [x, y, ink] of [[24, 142, 'skin'], [68, 139, 'skin'], [176, 137, 'wood'], [220, 138, 'wood'], [102, 136, 'skin'], [142, 137, 'skin']] as const) land.oval(x, y, 5.4, 6.4, plain(ink)).line(`M${x - 2} ${y - 2}v6M${x + 1.6} ${y - 2}v6`, half(ink), 1);
    // A costureira, com o alfinete, e o guarda que pisou na ponta.
    figure(kit, 42, 298, 1.18, { robe: 'green', head: 'scarf', hair: 'wine', look: 1, mouth: 'flat', hands: [[-22, -34], [32, -58]] });
    land.line('M80 230L94 222', light('steel'), 2).disc(80, 230, 2.4, plain('red')).line('M80 231Q66 250 74 262T58 280', plain('red'), 1.3);
    figure(kit, 194, 300, 1.18, { robe: 'blue', head: 'cap', hair: 'steel', look: -1, eyes: 'closed', mouth: 'open', hands: [[-34, -44], [30, -68]] });
    at(kit, 194, 300, 1.18, () => land.area('M-14 -83Q-15 -98 1 -99Q16 -98 14 -83Q0 -88 -14 -83Z', half('steel')).line('M-17 -83Q0 -89 17 -83', light('steel'), 2.6));
    // Um pedaço do mapa por cima dele: as pontas fazem o que querem.
    land.area('M140 270Q152 250 170 256Q164 268 168 280Q152 272 140 270Z', plain('cloth')).line('M140 270Q152 250 170 256', half('cloth'), 1.6);
  },
}; // prettier-ignore
