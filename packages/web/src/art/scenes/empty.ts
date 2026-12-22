import type { EmptySceneId } from '../EmptyScene';
import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy, mountain, rock } from '../panorama/nature';
import { d } from '../panorama/pen';
import type { SceneDrawing, SceneKit } from './kit';

/* As pinturas das telas ainda vazias: 240 por 150, sem gente, à espera de alguém. */

/** Uma parede de pedra, com as fiadas desencontradas. */
function wall({ land }: SceneKit, height: number): void {
  land.rect(0, 0, 240, height, half('stone'));
  let joints = '';
  for (let row = 0; row * 15 < height; row++) {
    joints += d`M0 ${row * 15}H240`;
    for (let x = row % 2 ? 0 : 18; x < 240; x += 36) {
      joints += d`M${x} ${row * 15}v15`;
    }
  }
  land.line(joints, shade('stone'), 1.3, 0.6);
}

function chair({ land }: SceneKit, x: number, s: number): void {
  land
    .area(d`M${x - 13 * s} 112V${60 - 4 * s}Q${x} ${44 - 16 * s} ${x + 13 * s} ${60 - 4 * s}V112Z`, plain('wood'))
    .area(d`M${x - 9 * s} 110V${64 - 4 * s}Q${x} ${52 - 14 * s} ${x + 9 * s} ${64 - 4 * s}V110Z`, plain('red'))
    .area(d`M${x + 2 * s} 110V${56 - 9 * s}Q${x + 7 * s} ${59 - 8 * s} ${x + 9 * s} ${64 - 4 * s}V110Z`, shade('red'))
    .disc(x - 13 * s, 57 - 4 * s, 3.4 * s, plain('gold'))
    .disc(x + 13 * s, 57 - 4 * s, 3.4 * s, plain('gold')); // prettier-ignore
}

/** O Conselho em silêncio: três cadeiras vazias, o rolo fechado e o gato dono da mesa. */
const council: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land } = kit;
    wall(kit, 120);
    for (const x of [38, 202]) {
      land
        .area(d`M${x - 18} 84V42Q${x} 6 ${x + 18} 42V84Z`, light('stone'))
        .area(d`M${x - 13} 80V44Q${x} 14 ${x + 13} 44V80Z`, kit.url('s'))
        .line(d`M${x} 26V80M${x - 13} 50H${x + 13}M${x - 13} 66H${x + 13}`, shade('ink'), 1.6);
    }
    land.poly([[26, 80], [52, 80], [112, 150], [60, 150]], glowing('lamp'), 0.16); // prettier-ignore
    chair(kit, 84, 0.86);
    chair(kit, 156, 0.86);
    chair(kit, 120, 1.12);
    // A mesa, com a toalha e a barra dourada.
    land
      .area('M0 104H240V122H0Z', light('purple'))
      .area('M0 122H240V150H0Z', plain('purple'))
      .area('M160 122H240V150H160Z', shade('purple'))
      .line('M0 128H240', plain('gold'), 2.4);
    // O gato, enrolado.
    land
      .oval(120, 116, 32, 4, shade('purple'), 0.8)
      .area('M92 114Q88 90 116 90Q148 88 150 107Q150 118 135 118H102Q94 118 92 114Z', light('cloth'))
      .area('M118 118Q148 119 150 106Q151 95 140 92Q144 108 118 111Z', shade('cloth'))
      .area('M112 90Q126 88 134 90Q132 101 122 100Q113 99 112 90Z', plain('fire'))
      .area('M91 113Q84 100 94 96L95 87L103 94H109L117 88L117 99Q122 111 109 115Q96 118 91 113Z', light('cloth'))
      .area('M107 94H109L117 88L117 99Q110 101 107 94Z', plain('fire'))
      .line('M96 105q3 2.500 5.500 0M107 105q3 2.500 5.500 0', shade('ink'), 1.6)
      .line('M103 109.500h3', plain('red'), 1.8)
      .line('M148 110Q146 121 124 118Q114 117 109 119', plain('fire'), 5); // prettier-ignore
    // O rolo lacrado e a pena no tinteiro.
    land
      .rect(168, 108, 34, 8, light('cloth'))
      .rect(168, 113, 34, 3, shade('cloth'))
      .oval(168, 112, 2.4, 4, half('cloth'))
      .oval(202, 112, 2.4, 4, half('cloth'))
      .disc(185, 113, 4.4, plain('red'))
      .area('M44 104h12l2 13h-16Z', shade('ink'))
      .area('M50 106Q46 84 62 70Q68 88 53 106Z', light('cloth'))
      .line('M51 106Q54 88 61 74', shade('cloth'), 1.2);
  },
};

/** Sem heróis: a lareira acesa, as armas na parede e o banco vazio. */
const heroes: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    wall(kit, 118);
    land.rect(0, 0, 240, 9, shade('wood')).rect(0, 9, 240, 3, shade('dark'));
    land.area('M0 118H240V150H0Z', half('wood')).line('M0 128H240M0 139H240M40 118L22 150M104 118L98 150M168 118L178 150M222 118L240 146', shade('wood'), 1.4); // prettier-ignore
    // A lareira.
    land
      .area('M12 120V44H82V120Z', plain('stone'))
      .rect(6, 38, 82, 10, light('stone'))
      .rect(6, 46, 82, 3, shade('stone'))
      .area('M24 120V78Q47 54 70 78V120Z', shade('ink'))
      .line('M32 118L62 111M32 111L62 118', plain('log'), 5);
    kit.glow(47, 100, 62, 0.9);
    kit.flame(41, 112, 1.5);
    kit.flame(54, 112, 1.3);
    kit.flame(47, 113, 2.2);
    // O escudo sobre as armas cruzadas.
    land
      .line('M118 20L180 86M180 20L118 86', plain('steel'), 5)
      .line('M119 21L179 85M179 21L119 85', light('steel'), 1.4)
      .line('M122 74L132 84M176 74L166 84', plain('gold'), 4)
      .line('M118 88L113 93M180 88L185 93', plain('wood'), 5)
      .area('M126 30Q149 38 172 30V52Q170 74 149 84Q128 74 126 52Z', plain('gold'))
      .area('M130 35Q149 42 168 35V52Q166 71 149 79Q132 71 130 52Z', plain('blue'))
      .area('M149 40Q159 40 168 35V52Q166 71 149 79Z', shade('blue'))
      .line('M149 44V72M138 56H160', light('gold'), 4);
    // Os cabides, sem capa nenhuma.
    land.rect(196, 46, 40, 6, plain('wood'));
    for (const x of [203, 216, 229]) {
      land.line(d`M${x} 51v7h4`, shade('dark'), 2.6);
    }
    // O banco, com uma caneca esquecida.
    land
      .oval(164, 141, 62, 5, shade('ink'), 0.35)
      .rect(114, 120, 8, 21, shade('wood'))
      .rect(206, 120, 8, 21, shade('wood'))
      .area('M104 112H224L228 119H100Z', light('log'))
      .rect(100, 119, 128, 5, half('wood'))
      .rect(186, 99, 11, 14, plain('gold'))
      .rect(193, 99, 4, 14, shade('gold'))
      .line('M197 102h5v7h-5', plain('gold'), 2.2)
      .oval(191.5, 99, 5.5, 2.4, light('cloth'));
  },
};

/** Sem caravana: a carroça coberta espera à beira da estrada, com os varais no chão. */
const wagon: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    const { land, winter } = kit;
    kit.sky(44, 32, 11);
    mountain(kit, [96, 34, 70], 86, 'range', 5, 0.4);
    mountain(kit, [30, 48, 60], 86, 'range', 5, 0.4);
    mountain(kit, [196, 40, 76], 86, 'range', 5, 0.4);
    land.area('M0 80Q60 66 128 78T240 72V150H0Z', plain('far', 2)).area('M0 94Q90 80 240 92V150H0Z', plain('near')); // prettier-ignore
    [
      [18, 98, 1.2],
      [36, 94, 0.9],
      [226, 96, 1.2],
    ].forEach(([x, y, s]) => conifer(kit, x!, y!, s!));
    land
      .area('M88 80C66 90 108 96 82 108C54 120 20 128 6 150H122C122 132 146 118 122 104C108 94 94 92 98 80Z', plain('road'))
      .line('M34 150Q52 128 88 114M84 150Q98 130 106 114', shade('road'), 2, 0.5); // prettier-ignore
    leafy(kit, 224, 126, 1.5, 0);
    rock(kit, 26, 118, 0.7);
    // Os varais, o caixote da carroça, a coberta e as rodas.
    land
      .oval(168, 138, 52, 5, shade('verge'), 0.6)
      .line('M130 118L92 139M132 114L98 138', plain('wood'), 4)
      .area('M124 100H214L208 122H130Z', plain('wood'))
      .rect(130, 113, 80, 9, shade('wood'), 0.7)
      .area(
        'M126 102Q116 62 142 58Q172 50 202 58Q224 64 212 102Z',
        winter ? light('snow') : light('cloth'),
      )
      .area('M186 55Q222 58 212 102H190Q202 78 186 55Z', shade('cloth'))
      .area('M130 101Q124 72 142 66Q156 74 150 101Z', shade('dark'))
      .line('M154 56Q166 76 158 102M178 54Q192 76 184 102', shade('cloth'), 1.8);
    for (const [x, r] of [
      [144, 16],
      [198, 16],
    ] as const) {
      land
        .disc(x, 124, r, shade('wood'))
        .disc(x, 124, r - 4, plain('near'))
        .line(d`M${x - r} 124h${2 * r}M${x} ${124 - r}v${2 * r}M${x - 11} 113l22 22M${x + 11} 113l-22 22`, plain('wood'), 2.6)
        .disc(x, 124, 4, plain('gold')); // prettier-ignore
    }
    // A carga que ainda não subiu.
    land
      .rect(66, 116, 24, 21, plain('log'))
      .poly([[66, 116], [71, 111], [95, 111], [90, 116]], light('log'))
      .poly([[90, 116], [95, 111], [95, 132], [90, 137]], shade('log'))
      .line('M68 118L88 135M88 118L68 135', shade('wood'), 2)
      .area('M44 138Q38 122 48 118Q46 112 53 112Q60 112 58 118Q68 122 62 138Z', plain('straw'))
      .line('M47 118H59', shade('wood'), 2); // prettier-ignore
  },
};

/** Sem expedição: o mapa aberto sobre a mesa, com o caminho marcado e a vela acesa. */
const expedition: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    const { land } = kit;
    land.rect(0, 0, 240, 150, half('wood'));
    land.line('M0 28H240M0 60H240M0 92H240M0 124H240M70 0V28M170 28V60M40 60V92M196 92V124M90 124V150', shade('wood'), 2); // prettier-ignore
    // O pergaminho.
    land
      .area('M40 26L196 18L208 128L48 138Z', shade('ink'), 0.35)
      .area(
        'M36 20Q78 26 114 18T194 14Q190 52 200 80T202 124Q160 122 122 130T44 132Q48 96 40 72T36 20Z',
        light('cloth'),
      )
      .area('M36 20Q46 21 54 21Q52 60 58 90T60 132L44 132Q48 96 40 72T36 20Z', shade('cloth'), 0.5);
    // O que o mapa conta: a serra, o bosque, o rio e o caminho até a marca.
    land
      .line('M66 52l11 -18l11 18M82 52l9 -14l9 14M74 40l5 5', shade('dark'), 2.6)
      .line('M194 48Q168 52 166 72T138 98T132 128', plain('blue'), 5)
      .line('M112 40v12M124 36v14M136 42v11', shade('wood'), 2);
    for (const [x, y] of [
      [112, 38],
      [124, 33],
      [136, 39],
    ] as const) {
      land.poly([[x - 7, y + 8], [x, y - 9], [x + 7, y + 8]], plain('green')); // prettier-ignore
    }
    for (const [x, y] of [
      [72, 112],
      [82, 105],
      [93, 100],
      [104, 94],
      [114, 86],
      [126, 81],
      [139, 80],
      [151, 85],
      [162, 92],
    ] as const) {
      land.disc(x, y, 2.6, plain('red'));
    }
    land
      .line('M170 94L186 110M186 94L170 110', plain('red'), 5)
      .area('M56 120V108L64 101L72 108V120Z', plain('red'))
      .rect(62, 112, 4, 8, shade('ink'));
    // A bússola e a vela.
    land
      .disc(207, 46, 20, shade('ink'), 0.4)
      .disc(205, 43, 20, plain('gold'))
      .disc(205, 43, 15.500, light('cloth'))
      .poly([[205, 30], [209, 43], [201, 43]], plain('red'))
      .poly([[205, 56], [209, 43], [201, 43]], plain('blue'))
      .disc(205, 43, 2, shade('ink')); // prettier-ignore
    kit.glow(24, 100, 60);
    land
      .oval(24, 124, 17, 6, shade('steel'))
      .oval(24, 122, 17, 6, plain('gold'))
      .rect(17, 96, 14, 26, light('cloth'))
      .rect(26, 96, 5, 26, shade('cloth'))
      .oval(24, 96, 7, 2.6, plain('cloth'));
    kit.flame(24, 95, 1.3);
  },
};

export const EMPTY_SCENES: Readonly<Record<EmptySceneId, SceneDrawing>> = {
  heroes,
  wagon,
  expedition,
  council,
};
