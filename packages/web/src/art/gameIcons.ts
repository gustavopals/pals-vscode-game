/**
 * A família de ícones do jogo (v0.7). Todos na mesma grade de 24, com o mesmo traço (1,8) e as
 * mesmas pontas redondas. Cada desenho é uma linha: a tinta de preenchimento e as peças, separadas
 * por `|`. A primeira letra da peça diz como ela é pintada:
 *
 * - `b` corpo: cheio com a tinta e contornado com o traço;
 * - `p` pigmento: cheio com a tinta, sem contorno;
 * - `l` linha: só o traço;
 * - `k` miúdo: cheio com a cor do traço (olho, porta, fecho).
 *
 * O traço é a cor do texto em volta (`currentColor`), então o desenho tem o contraste do texto em
 * qualquer fundo, até na linha escolhida da árvore; a tinta vem de `theme/themes.css`. A inicial
 * `@45` gira o desenho em torno do meio.
 */
export type IconTint =
  'grain' | 'gold' | 'wood' | 'stone' | 'ember' | 'red' | 'leaf' | 'azure' | 'plum';

const drawn = (tint: IconTint, art: string, turn = 0) => ({ tint, art, turn }) as const;

const disc = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** O rosto da moral, abaixo do que ele tem na cabeça. */
const face = (mouth: string, y = 12, r = 9.2) =>
  `b${disc(12, y, r)}|k${disc(8.8, y - 1.8, 1.4)}|k${disc(15.2, y - 1.8, 1.4)}|l${mouth}`;

const SWORD = 'bM9.3 15V1.5L12-2.5l2.7 4V15Z|lM5.8 15.7h12.4M12 16.2v5.5|k' + disc(12, 23.5, 2);
const SHIELD = 'M3.5 3.5h17c0 9-1.8 14-8.5 18.2C5.3 17.5 3.5 12.5 3.5 3.5Z';

export const GAME_ICONS = {
  // Recursos
  food: drawn(
    'grain',
    'lM12 22.5V9|bM12 1.5c2.6 2.4 2.6 4.8 0 7.2-2.6-2.4-2.6-4.8 0-7.2Z|bM12 14.5c-4 0-6.5-2-6.5-6 3.8 0 6.5 2 6.5 6Zc4 0 6.5-2 6.5-6-3.8 0-6.5 2-6.5 6Z|bM12 20.5c-4 0-6.5-2-6.5-6 3.8 0 6.5 2 6.5 6Zc4 0 6.5-2 6.5-6-3.8 0-6.5 2-6.5 6Z',
  ),
  wood: drawn(
    'wood',
    `bM8 5.5h11.5a3 6.5 0 0 1 0 13H8Z|lM15.5 5.5l2-4M15.5 12H19|b${disc(8, 12, 6.5)}|l${disc(8, 12, 2.4)}`,
    -18,
  ),
  stone: drawn(
    'stone',
    'bM7 4.5h10v7H7Z|bM2 11.5h9.5v8H2Z|bM11.5 11.5H22v8H11.5Z|lM10 7.5h2M5 14.5h2M15 14.5h2',
  ),
  iron: drawn('azure', 'bM7.5 6h9l2.5 4.5H5Z|bM5 10.5h14L22 19H2Z|lM7.5 14h4'),
  gold: drawn('gold', `b${disc(15.3, 8.7, 6.5)}|b${disc(8.7, 14.8, 6.7)}|lM8.7 11.5v6.6`),
  population: drawn(
    'grain',
    'lM8 8.5v2a4 4 0 0 0 8 0v-2|bM3.5 22c0-4.5 3-6 8.5-6s8.5 1.5 8.5 6Z|bM8 7.5C8 4 9.5 2.5 12 2.5S16 4 16 7.5Z|lM4 8h16',
  ),

  // Edifícios
  townHall: drawn(
    'stone',
    'lM12 9V2|kM12 1.5l6 2.3-6 2.3Z|bM4 22V9h3.5v2.5h2.7V9h3.6v2.5h2.7V9H20v13Z|kM9.5 22v-4a2.5 2.5 0 0 1 5 0v4Z',
  ),
  farm: drawn(
    'grain',
    'bM8 22.5l1.5-13h5l1.5 13Z|bM12 9.5L7 1.5 3.5 5Zl8.5-4.5L17 1.5Zl5 8 3.5-3.5Zl-8.5 4.5L7 17.5Z|k' +
      disc(12, 9.5, 1.5),
  ),
  lumberMill: drawn(
    'wood',
    'lM9 2v22.5|bM7 5h4.5c2.5 0 4.5-1 6.5-3 2 4 2 8.5 0 12.5-2-2-4-3-6.5-3H7Z',
    35,
  ),
  quarry: drawn('stone', 'lM12 6v16.5|bM1.5 10.5C6 2 18 2 22.5 10.5 16 7 8 7 1.5 10.5Z', 45),
  goldMine: drawn(
    'gold',
    `bM4.5 11.5L7 6l3.5 1L13 3l4 2.5 2.5 6Z|lM2 11.5h20l-2.8 6.5H4.8Z|k${disc(8, 20.5, 2)}|k${disc(16, 20.5, 2)}`,
  ),
  housing: drawn(
    'red',
    'lM4.8 11.5V21.5h14.4V11.5M17 7V3.5|bM1.8 12.5L12 3l10.2 9.5Z|kM9.7 21.5v-5a2.3 2.3 0 0 1 4.6 0v5Z',
  ),
  granary: drawn(
    'grain',
    'bM8.2 8C2.5 13 2 21.5 7 21.5h10c5 0 4.5-8.5-1.2-13.5Z|bM8.2 8L6.5 2.5 12 4.3l5.5-1.8L15.8 8Z|lM12 18.5v-6M9 13c0 2 1 3 3 3s3-1 3-3',
  ),
  warehouse: drawn(
    'wood',
    'bM6 3h12c3 6 3 12 0 18H6C3 15 3 9 6 3Z|lM4.3 8h15.4M4.3 16h15.4M12 3v5M9 16v5M15 16v5',
  ),
  watchtower: drawn(
    'stone',
    'bM8 10h8l2 12H6Z|bM4.5 10V3.5H8V6h2.3V3.5h3.4V6H16V3.5h3.5V10Z|kM10.5 13.5h3v4h-3Z',
  ),
  palisade: drawn(
    'wood',
    'bM2 21.5V7.5L5.3 3l3.4 4.5v14Z|bM8.7 21.5V7.5L12 3l3.3 4.5v14Z|bM15.3 21.5V7.5L18.7 3 22 7.5v14Z|lM2 15.5h20',
  ),
  tavern: drawn(
    'gold',
    'bM4 9.5h12.5V19a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 19Z|lM16.5 11.5h2a2.5 2.5 0 0 1 2.5 2.5v2a2.5 2.5 0 0 1-2.5 2.5h-2|lM8.2 13v5M12.3 13v5|lM4 9.5a3.2 3.2 0 0 1 1.8-5.5 4.5 4.5 0 0 1 8-.5 3.3 3.3 0 0 1 2.7 6',
  ),
  guild: drawn('red', `l${disc(12, 12, 9.8)}|bM17.5 6.5l-3 8-8 3 3-8Z|k${disc(12, 12, 1.3)}`),
  market: drawn(
    'red',
    'lM4 12v9.5h16V12M4 16.5h16|bM4.5 3h15L22 9.5a2.5 2.5 0 0 1-5 .5 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5-.5Z|lM9 3L7 10M15 3l2 7M12 3v7',
  ),
  smithy: drawn(
    'azure',
    'bM1.8 7h6.7V5h13.5c0 3.5-2.8 5.5-6.5 6v3.5L19 20H6l3.5-5.5V11.5C5.5 11.5 2.3 10 1.8 7Z',
  ),
  barracks: drawn(
    'stone',
    'bM4.5 19V11a7.5 8.5 0 0 1 15 0v8L12 22.3Z|kM7.2 11h9.6v2.8h-3.2v5.5h-3.2v-5.5H7.2Z',
  ),
  chapel: drawn(
    'plum',
    'lM12 1v6M9.7 3.2h4.6|bM12 6.5l7.5 7V22h-15v-8.5Z|kM9.7 22v-4.5a2.3 2.3 0 0 1 4.6 0V22Z',
  ),
  // A janela de quatro vidros: a mesma figura serve ao edifício e à aba.
  academy: drawn(
    'azure',
    'bM4 22V11.5C4 6.5 8 3.500 12 1.500C16 3.500 20 6.500 20 11.500V22Z|lM12 1.500V22M4 14.500H20|pM12 15.500H19V21H12Z|k' +
      disc(12, 14.5, 2.2) +
      '|lM2 22.300H22',
  ),

  // Abas e assuntos
  today: drawn(
    'gold',
    'bM5.5 16a6.5 6.5 0 0 1 13 0Z|lM1.8 16h20.4M6 20.5h12M12 3v3M4 7l2 2M20 7l-2 2',
  ),
  fief: drawn('azure', `b${SHIELD}|kM12 7.5l6 5.2v3.8l-6-5.2-6 5.2v-3.8Z`),
  council: drawn(
    'red',
    `lM12 20.5H5V2.5h14v9M8.5 7h7M8.5 11h4|b${disc(16.5, 17, 4.5)}|k${disc(16.5, 17, 1.4)}`,
  ),
  army: drawn(
    'stone',
    'bM2.5 2.5l4.5 1L17 13.8 13.8 17 3.5 7Z|bM21.5 2.5l-4.5 1L7 13.8 10.2 17 20.5 7Z|lM12.5 19l6.5-6.5M11.5 19L5 12.5M16.3 16.3l5 5M7.7 16.3l-5 5',
  ),
  map: drawn(
    'grain',
    'bM2.5 5c3.5-2 6 1.5 9.5 0s6-2 9.5 0v14.5c-3.5-2-6-1.5-9.5 0s-6 2-9.5 0Z|lM6 15.5c1-3.5 3.5-1 5.5-3.5M14.5 7.5l4 4M18.5 7.5l-4 4',
  ),
  chronicle: drawn(
    'ember',
    'bM12 6C9.5 4 5.5 3.5 1.8 4v15c3.7-.5 7.7 0 10.2 2 2.5-2 6.5-2.5 10.2-2V4C18.5 3.5 14.5 4 12 6Z|lM12 6v15M5 9l3.5.6M5 13.5l3.5.6M19 9l-3.5.6M19 13.5l-3.5.6',
  ),
  kingdom: drawn('gold', 'bM3.5 20L1.8 7.5l5.7 4L12 4l4.5 7.5 5.7-4L20.5 20Z|lM3 16h18'),
  news: drawn(
    'red',
    'bM4 9.5h7.5V21l-3.8-3L4 21Z|lM1.5 9.5H13|bM13 7.5c4-.5 6.5-2.5 9-5.5v15c-2.5-3-5-5-9-5.5Z',
  ),
  welcome: drawn(
    'stone',
    'bM2.5 21.5V3.5h4V6h3.3V3.5h4.4V6h3.3V3.5h4v18Z|kM7.5 21.5v-6a4.5 4.5 0 0 1 9 0v6Z',
  ),
  threat: drawn(
    'stone',
    'bM2.5 2.5l6 4.5h7l6-4.5-.5 10.5-4.5 4L12 22l-4.5-5-4.5-4Z|kM6.5 11.5l4 1.2-1 2Z|kM17.5 11.5l-4 1.2 1 2Z|kM10.3 18h3.4L12 20.5Z',
  ),
  fog: drawn(
    'stone',
    'bM6.5 14.5a4.5 4.5 0 0 1 .5-9 5.5 5.5 0 0 1 10.5 1.5 3.8 3.8 0 0 1 0 7.5Z|lM3.5 18h11M18 18h2.5M7.5 21.5h11',
  ),
  siege: drawn(
    'red',
    'bM2 21.5V8h4.5v3h3V8h5v3h3V8H22v13.5Z|lM13.5 11l-3 3.5 3.5 2-2.5 5M12 1.5v3M6 2.5l1 2.5M18 2.5l-1 2.5',
  ),
  workers: drawn('wood', 'lM12 9v13.5|bM4 3h12.5c2.5 0 4 2 4.5 6H4Z', -35),
  caravan: drawn(
    'grain',
    `bM2.5 13C1.5 6 5 3 12 3s10.5 3 9.5 10Z|lM8.5 3.5V13M15.5 3.5V13M1.5 13h21l-1.5 4H3Z|b${disc(7, 18.8, 2.9)}|b${disc(17, 18.8, 2.9)}`,
  ),
  expedition: drawn(
    'wood',
    'bM7 2h8.5v9.5c0 2.5 6.5 2.5 6.5 7V21.5H4c0-6.5 3-7.5 3-19.5Z|lM4.5 18.3H22M7 6.5h8.5',
  ),
  crossroads: drawn('wood', 'lM12 1.5v21|bM9 3.5h9.5l3 3-3 3H9Z|bM15 11.5H5.5l-3 3 3 3H15Z'),
  chest: drawn(
    'wood',
    'bM2.5 11V9.5A5.5 5.5 0 0 1 8 4h8a5.5 5.5 0 0 1 5.5 5.5V11Z|bM2.5 11h19v9.5h-19Z|kM10 9h4v6h-4Z',
  ),
  relic: drawn('plum', 'bM7 4h10l5 6.5L12 22 2 10.5Z|lM2 10.5h20M8.5 10.5L12 22l3.5-11.5L12 4Z'),
  master: drawn(
    'gold',
    'bM12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.2L12 18l-6.4 3.5L7 14.3l-5.3-5 7.2-.9Z',
  ),
  objective: drawn('red', `b${disc(11, 13, 9.2)}|l${disc(11, 13, 4.6)}|lM11 13L21 3M17.5 2.5v4h4`),
  vow: drawn('plum', 'bM5.5 4h13v17.5L12 17l-6.5 4.5Z|lM3 4h18|kM12 7l3 3.5-3 3.5-3-3.5Z'),
  flag: drawn('leaf', 'bM5.5 3h15l-4 4.7 4 4.8h-15Z|lM5.5 1.8v20.7'),
  injured: drawn(
    'red',
    'bM12 21.5C4.5 16 2 12 2 8.2A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 10 2.2c0 3.8-2.5 7.8-10 13.3Z|lM12 9v6.5M8.7 12.2h6.6',
  ),
  famine: drawn(
    'ember',
    `bM6.5 12L1.8 7v10Z|bM16 6.5c3.5.5 6.5 5.5 6.5 5.5s-3 5-6.5 5.5Z|lM6 12h10M9 8.5v7M12.5 7.5v9|k${disc(18.5, 11, 1.1)}`,
  ),
  hearth: drawn(
    'ember',
    'lM3.5 22.5l17-4M3.5 18.5l17 4|bM12 1.5c.5 4 6.5 6 6.5 11.5a6.5 6 0 0 1-13 0c0-3 2-4 2.5-6.5 1 .5 1.5 1.5 1.7 2.5C11.5 7 12 4.5 12 1.5Z',
  ),

  // Gente
  hero: drawn(
    'azure',
    'bM12 1.8C7 1.8 5.8 6 6.3 10.2 3.5 13 2.5 17 2.5 22h19c0-5-1-9-3.8-11.8C18.2 6 17 1.8 12 1.8Z|kM12 5.8c-2.8 0-3.5 2.5-3 5 .5 2.6 1.7 3.4 3 3.4s2.5-.8 3-3.4c.5-2.5-.2-5-3-5Z',
  ),
  warrior: drawn(
    'red',
    'lM12 2v20.5|bM12 5.5C9 5.5 6.5 4.5 5 2.5c-4 4-4 9 0 13 1.5-2 4-3 7-3Zc3 0 5.5-1 7-3 4 4 4 9 0 13-1.5-2-4-3-7-3Z',
  ),
  mage: drawn(
    'plum',
    'bM5 17.5C8 13.5 8.5 7 15 1.5c-.5 3 .5 5 1.5 8s1.5 6 2.5 8Z|bM1.8 18.5c4-2.5 16.4-2.5 20.4 0-3 4-17.4 4-20.4 0Z|kM12 8.5l1.2 2.3 2.3 1.2-2.3 1.2L12 15.5l-1.2-2.3L8.5 12l2.3-1.2Z',
  ),
  cleric: drawn(
    'gold',
    'bM5 2.5h14c0 7-2.5 10.5-7 10.5S5 9.5 5 2.5Z|lM12 13v8M7 21.5h10M12 5v5M9.8 7h4.4',
  ),
  spearman: drawn('stone', 'lM12 26V9|bM12-3l4.5 7L12 11 7.5 4Z|lM8 14h8', 45),
  swordsman: drawn('stone', SWORD, 45),
  archer: drawn(
    'wood',
    'bM7 1.8c13.5 4 13.5 16.4 0 20.4 7.5-5.5 7.5-14.9 0-20.4Z|lM7 1.8v20.4M1.8 12H21.5M18 8.5l3.5 3.5-3.5 3.5',
  ),
  knight: drawn(
    'wood',
    `bM6.5 22c0-6 4.5-6.5 4-10.5l-5 2.7L2.5 11 8 5.5l.5-4 3 2.5C19 4.5 21.5 11 20 22Z|k${disc(11, 7.8, 1.4)}|lM15 8c1.5 2.5 2 6 1.5 9.5`,
  ),
  shieldbearer: drawn('red', `b${disc(12, 12, 10)}|lM12 2v20M2 12h20|k${disc(12, 12, 3)}`),

  // Estações
  spring: drawn(
    'leaf',
    'lM12 22.5V11|bM12 15C12 9 8.5 6.5 2 6.5 2 12.5 5.5 15.5 12 15Z|bM12 11.5c0-6 3.5-8.5 10-8.5 0 6-3.5 9-10 8.5Z',
  ),
  summer: drawn(
    'gold',
    `b${disc(12, 12, 5)}|lM12 1.5v2.7M12 19.8v2.7M1.5 12h2.7M19.8 12h2.7M4.6 4.6l1.9 1.9M17.5 17.5l1.9 1.9M4.6 19.4l1.9-1.9M17.5 6.5l1.9-1.9`,
  ),
  autumn: drawn(
    'ember',
    'bM5.5 18.5C1.5 9 8.5 2.5 21 3c.5 12-6 19.5-15.5 15.5Z|lM2.5 22L15 9.5M10 14.5V9.5M10 14.5h5',
  ),
  winter: drawn(
    'azure',
    'lM12 1.8v20.4M3.2 6.9l17.6 10.2M20.8 6.9L3.2 17.1M9 3l3 2.7L15 3M9 21l3-2.7 3 2.7|bM12 8l3.5 2v4L12 16l-3.5-2v-4Z',
  ),

  // Moral
  desperate: drawn('red', face('M8 17.2c2-2.7 6-2.7 8 0')),
  restless: drawn('ember', face('M8.3 16.2h7.4')),
  content: drawn('leaf', face('M7.5 14.5c2 3.3 7 3.3 9 0')),
  proud: drawn(
    'gold',
    `${face('M8.5 17c1.5 2 5.5 2 7 0', 15, 7.6)}|bM6 8.5L4.8 1.8l4 2.7L12 1l3.2 3.5 4-2.7L18 8.5Z`,
  ),

  // Terrenos do mapa
  forest: drawn('leaf', 'lM12 17v5.5|bM12 1.5l6 7.5h-2.5l5 8h-17l5-8H6Z'),
  hills: drawn(
    'leaf',
    'bM8 20.5C10 11 13 7 16 7s5 4 6.5 13.5Z|bM1.5 20.5C3 13 5.5 10 8.5 10s6 4 7.5 10.5Z',
  ),
  fields: drawn(
    'grain',
    'bM1.8 21V11.5c6-4 14.4-4 20.4 0V21Z|lM12 8.5V21M7 9.5L5.5 21M17 9.5L18.5 21',
  ),
  lake: drawn(
    'azure',
    'bM1.5 13c0-4.5 5-6.5 10.5-6.5S22.5 8.5 22.5 13 17.5 19.5 12 19.5 1.5 17.5 1.5 13Z|lM6 13c2-2 3.5-2 6 0s4 2 6 0',
  ),
  swamp: drawn(
    'wood',
    'lM8 11v9M16 14v6M12 20c0-7-.5-9-2-12M2 21c3.5-2 6 1.5 10 0s6.5-2 10 0|bM8 2c3 0 3 9 0 9s-3-9 0-9Z|bM16 5c3 0 3 9 0 9s-3-9 0-9Z',
  ),
  ruins: drawn(
    'stone',
    'bM5 20.5V7h5.5v13.5Z|bM3 3h9.5v4H3Z|bM14.5 20.5V13l3 1.8 2.5-3.3v9Z|lM1.8 21h20.4',
  ),
  ironVein: drawn(
    'stone',
    'bM2 20.5l2-9L9.5 4l8 2 4.5 9-1.5 5.5Z|kM9 9l2.5 2.5L9 14l-2.5-2.5Z|kM15.5 12l2.3 2.3-2.3 2.3-2.3-2.3Z',
  ),
  sanctuary: drawn(
    'stone',
    'bM3.5 22V9.5H8V22Z|bM16 22V9.5h4.5V22Z|bM1.8 4.5h20.4v5H1.8Z|kM12 12.5l2 3-2 3-2-3Z',
  ),

  // Equipamento
  weapon: drawn('stone', SWORD, 45),
  armor: drawn(
    'stone',
    'bM7.5 2.5c0 2.5 2 3.5 4.5 3.5s4.5-1 4.5-3.5l5 3-2.3 5.5v10.5H4.8V11L2.5 5.5Z|lM12 6v9.5M4.8 15.5h14.4',
  ),
  accessory: drawn('gold', `l${disc(12, 15, 7)}|bM8.5 2h7l2.5 3.5-6 5.5-6-5.5Z`),

  /** Para o identificador que esta versão ainda não conhece: um escudo sem armas. */
  reserve: drawn('stone', `b${SHIELD}`),
} as const;

export type GameIconId = keyof typeof GAME_ICONS;
