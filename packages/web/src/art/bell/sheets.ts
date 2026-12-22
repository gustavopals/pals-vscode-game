import { half, light, plain, shade } from '../panorama/kit';

/*
 * Os desenhos do caderno: nanquim e aguada, um por folha. O traço vem da folha de estilos: toda
 * mancha pintada ganha contorno, menos as que só escurecem (`wash`).
 *
 * A chave é o número da folha, e só ele. A folha 2 tem riscos que não dão para contar, o altar está
 * coberto pela toalha e o mergulho não chega ao fundo: o desenho serve a qualquer texto da folha.
 */

const paint = (ink: string, path: string) => `<path class="${ink}" d="${path}"/>`;
const wash = (path: string, ink = shade('ink'), opacity = 0.22) =>
  `<path class="${ink} wash" opacity="${opacity}" d="${path}"/>`;
const pen = (path: string, width = 1.3) =>
  `<path class="ink" stroke-width="${width}" d="${path}"/>`;

/** Traço sobre pano ou papel claro: é escuro também no tema escuro, em que o nanquim é claro. */
const dark = (path: string, width = 1) =>
  `<path class="ink dark" stroke-width="${width}" d="${path}"/>`;

const boots =
  wash('M8 70Q40 58 78 62T140 70Q128 80 74 80T8 70Z', plain('ice'), 0.7) +
  paint(plain('soil'), 'M27 8Q42 4 56 8L54 42Q70 45 74 54Q76 64 68 65H34Q26 64 27 55Q30 30 27 8Z') +
  paint(plain('soil'), 'M82 12Q97 8 111 12L109 45Q124 48 128 57Q130 67 122 68H89Q81 67 82 58Q85 34 82 12Z') +
  paint(half('straw'), 'M25 7Q42 2 58 7L57 18Q42 13 27 18ZM80 11Q97 6 113 11L112 22Q97 17 82 22Z') +
  wash('M44 18L54 16V42Q70 45 74 54Q76 64 68 65H54Q50 38 44 18ZM99 22L110 20L109 45Q124 48 128 57Q130 67 122 68H109Q105 42 99 22Z') +
  pen('M28 58H73M83 61H128M36 26l12 6M36 34l13 6M91 30l12 6M91 38l13 6M14 74q8 -4 16 0t16 0M88 76q8 -4 16 0t16 0') +
  pen('M10 22q-4 6 0 8q4 -2 0 -8M18 40q-3 5 0 7q3 -2 0 -7M136 28q-4 6 0 8q4 -2 0 -8M69 28q-3 5 0 7q3 -2 0 -7', 1); // prettier-ignore

const door =
  wash('M22 77H128L136 80H14Z') +
  paint(half('stone'), 'M32 77V24Q36 -4 74 -4T116 24V77H104V28Q102 8 74 8T44 28V77Z') +
  paint(plain('wood'), 'M44 77V28Q46 8 74 8T104 28V77Z') +
  wash('M80 8Q102 10 104 28V77H88V22Z') +
  pen('M59 11V77M74 8V77M89 11V77M32 40H44M32 58H44M34 20L46 24M104 48H116M104 66H116M102 24L114 20M74 -4V8M54 1L58 11M94 1L90 11') +
  paint(plain('steel'), 'M44 24L62 21V25L44 29ZM44 64L62 61V65L44 69Z') +
  paint(plain('gold'), 'M98 46a3 3 0 1 0 .1 0M96 52q3 8 5 0') +
  pen('M49 33l1 9M52 32l0 10M55 34l-1 8M57 32l1 9M63 30l0 9M66 31l1 9M69 29l-1 10M71 31l1 9M48 47l1 8M51 46l0 9M54 47l1 8M62 44l1 9M65 45l-1 8M68 44l0 9M71 45l1 8M77 30l1 9M80 29l0 10M83 31l-1 8M86 30l1 9M77 44l0 9M80 45l1 8M83 44l-1 9M64 58l1 8M67 59l0 8M70 58l1 9M77 58l1 8M80 59l-1 8M83 58l1 8M49 60l5 -2M92 36l1 8M95 35l-1 8', 0.9) +
  pen('M122 14v12M119 26h6l-1 14l-2 5l-2 -5Z', 1.2); // prettier-ignore

const soup =
  wash('M14 70Q74 60 134 70Q126 80 74 80T14 70Z') +
  paint(plain('log'), 'M28 36H120Q118 60 96 67Q94 72 90 73H58Q54 72 52 67Q30 60 28 36Z') +
  wash('M84 36H120Q118 60 96 67Q94 72 90 73H78Q92 56 84 36Z') +
  paint(light('log'), 'M26 36a48 11 0 1 0 96 0a48 11 0 1 0 -96 0Z') +
  paint(plain('gold'), 'M33 36a41 8 0 1 0 82 0a41 8 0 1 0 -82 0Z') +
  paint(plain('red'), 'M58 34l7 -3l4 4l-6 4ZM84 38l6 -3l5 3l-5 3Z') +
  paint(half('steel'), 'M54 38q-7 1 -9 -4q3 -5 9 -2L10 6l3 -4ZM96 32q8 -2 9 3q-3 5 -10 3L138 12l-3 -5Z') +
  paint(half('steel'), 'M72 40q-5 4 0 8q6 0 6 -6L92 74l4 -2Z') +
  pen('M42 50Q74 60 106 50M58 22q-6 -8 0 -14t0 -12M74 20q-6 -8 0 -14t0 -12M90 22q-6 -8 0 -14t0 -12'); // prettier-ignore

const founder =
  wash('M4 62Q74 54 146 62V80H4Z', plain('ice'), 0.6) +
  paint(half('soil'), 'M2 62Q30 50 82 56Q88 62 74 66Q36 72 2 70Z') +
  paint(plain('cloth'), 'M24 58Q22 34 44 28Q62 26 70 40Q74 50 72 60Q48 66 24 58Z') +
  paint(plain('red'), 'M24 58Q22 34 44 28Q52 27 58 30Q46 44 52 62Q36 62 24 58Z') +
  paint(plain('skin'), 'M56 14Q66 8 76 14Q80 22 76 30Q68 36 58 31Q53 22 56 14Z') +
  paint(half('straw'), 'M72 24L79 25Q80 38 68 39Q60 36 60 30Q68 34 72 24Z') +
  paint(plain('green'), 'M52 17Q54 2 68 3Q80 5 80 14Q66 10 52 17Z') +
  paint(plain('log'), 'M86 -2l5 2L112 54l7 4q8 16 0 20q-8 -2 -10 -15l1 -7Z') +
  paint(plain('skin'), 'M66 46Q78 36 92 26q6 -1 5 5Q88 42 74 54Z') +
  wash('M70 40Q80 36 92 26q6 -1 5 5Q88 42 74 54Z', plain('red'), 0.65) +
  pen('M64 20q-5 -1 -4 5q2 4 5 1M71 18q2 -2 4 0M100 62q12 -6 24 0M94 68q18 -8 36 0M88 74q24 -10 48 0M104 10q6 6 4 14M112 4q9 10 6 24M120 -2q12 14 8 34') +
  pen('M30 50q4 -12 12 -16M36 54q2 -10 8 -16M8 60v-14M12 60q0 -8 5 -12M6 60q-3 -7 -4 -8', 1); // prettier-ignore

const tolling =
  wash('M0 62H148V80H0Z', plain('ice'), 0.6) +
  paint(plain('near'), 'M12 66Q20 54 74 53T136 66Q120 74 74 74T12 66Z') +
  paint(plain('conifer'), 'M20 60L26 40H21L28 24H24L31 6L38 24H34L41 40H36L42 60Z') +
  paint(half('cloth'), 'M58 40h7l-1 24h-6ZM70 42h6l-1 24h-6ZM94 42h6l1 22h-6ZM104 40h7l1 26h-6Z') +
  paint(light('cloth'), 'M54 22Q58 16 74 18Q90 20 100 17L112 8L126 14L130 26Q124 32 116 29Q114 44 102 46Q80 50 62 45Q50 40 54 22Z') +
  wash('M66 18Q82 18 84 26Q80 38 70 35Q58 30 66 18ZM98 18L110 14Q110 30 102 32Q94 28 98 18Z', shade('dark'), 0.85) +
  paint(plain('skin'), 'M122 26q8 -2 9 2q-2 6 -9 4ZM84 46q6 6 12 0Z') +
  paint(plain('gold'), 'M108 32h9l3 11h-15Z') +
  pen('M54 24q-10 4 -8 18q-3 4 -1 8M112 8q-3 -7 1 -11M121 11q5 -5 3 -11M105 26q5 6 13 4M112 43v4M118 18l2 1M4 72q8 -4 16 0t16 0M104 76q8 -4 16 0t16 0M134 36q6 2 6 8M128 40q5 1 5 7'); // prettier-ignore

const skiff =
  wash('M0 66Q74 58 148 68V80H0Z', plain('ice'), 0.6) +
  paint(half('straw'), 'M0 66Q50 56 108 66Q130 70 148 80H0Z') +
  paint(light('wood'), 'M22 34Q74 54 130 28L126 38Q76 60 27 42Z') +
  paint(plain('wood'), 'M22 34Q74 60 130 28Q124 62 100 66H52Q28 62 22 34Z') +
  wash('M27 48Q74 68 126 44Q118 63 100 66H52Q34 63 27 48Z') +
  pen('M25 44Q74 66 128 38M32 54Q74 72 121 50M48 46L92 6M80 46L36 10') +
  paint(plain('log'), 'M92 6l5 -10l5 3l-6 10ZM36 10l-7 -9l4 -4l8 9Z') +
  paint(plain('log'), 'M8 24h9V72H8Z') +
  paint(half('straw'), 'M6 32h13v5H6ZM6 39h13v5H6Z') +
  pen('M19 37Q26 44 24 36M17 42Q10 52 4 50q-3 -6 3 -8') +
  pen('M136 72V30M136 32Q120 38 104 72M136 32Q128 50 118 74M136 44Q124 46 114 56M136 56Q122 58 109 64M136 32Q134 54 130 76', 0.9); // prettier-ignore

const altar =
  wash('M40 76V16Q46 -5 74 -5T108 16V76Z', plain('gold'), 0.28) +
  paint(half('stone'), 'M22 80V20Q28 -6 74 -6T126 20V80H114V22Q108 4 74 4T34 22V80Z') +
  paint(plain('stone'), 'M30 80V46H118V80Z') +
  wash('M92 46H118V80H88Z') +
  paint(light('stone'), 'M25 40H123V47H25Z') +
  paint(light('cloth'), 'M48 40H100V64l-6 5l-7 -5l-6 5l-7 -5l-7 5l-6 -5l-7 5l-6 -5Z') +
  paint(plain('gold'), 'M71 12h6v8h7v6h-7v14h-6V26h-7v-6h7Z') +
  paint(plain('cloth'), 'M37 26h6v14h-6ZM105 22h6v18h-6Z') +
  paint(plain('lamp'), 'M40 25q-5 -6 0 -13q5 7 0 13ZM108 21q-5 -6 0 -13q5 7 0 13Z') +
  dark('M54 56H94', 1.3) +
  pen('M36 54h8M38 64h6M106 56h8M104 68h10M28 30l10 2M29 58H34M114 60h6M116 32l9 -2M74 -6V4M48 0l4 8M100 0l-4 8', 1); // prettier-ignore

const well =
  wash('M6 72Q74 64 144 72Q124 80 74 80T6 72Z') +
  paint(light('plaster'), 'M106 74V30L126 8L146 30V74Z') +
  paint(half('thatch'), 'M100 34L126 2L148 30V38L126 12L104 38Z') +
  paint(shade('dark'), 'M116 36H134V54H116Z') +
  paint(plain('red'), 'M118 54Q118 46 125 46T132 54Z') +
  paint(plain('skin'), 'M125 38a4 4.500 0 1 0 .1 0Z') +
  paint(plain('stone'), 'M34 52H88V74Q61 80 34 74Z') +
  paint(shade('dark'), 'M34 52a27 6 0 1 0 54 0a27 6 0 1 0 -54 0Z') +
  paint(plain('wood'), 'M38 52V14h4V50ZM80 50V14h4V52Z') +
  paint(plain('log'), 'M36 16H86V20H36Z') +
  paint(half('thatch'), 'M28 14L61 -4L94 14Z') +
  paint(plain('green'), 'M8 74Q8 48 20 40Q30 36 36 46L30 74Z') +
  paint(plain('skin'), 'M34 34a7 7.500 0 1 0 .1 0Z') +
  paint(plain('soil'), 'M26 38Q28 28 37 30Q43 32 42 38Q34 34 26 38Z') +
  pen('M61 20V48M57 48h8l-1 7h-6ZM42 62h10M58 58v8M66 66h12M48 70h10M74 58h8M28 52Q36 54 42 50M22 74V60') +
  pen('M50 42l6 2M49 45l5 4M50 39l7 -1M106 34l-6 3M112 48l-8 2M100 44q-5 2 -8 -1', 1); // prettier-ignore

const ledger =
  wash('M4 72Q74 64 146 72Q130 80 74 80T4 72Z') +
  paint(light('cloth'), 'M62 2Q70 -6 82 -2L94 6Q98 14 92 18L84 22Q82 34 74 38H50Q52 14 62 2Z') +
  paint(half('steel'), 'M76 -2Q70 -13 52 -9Q61 -7 65 4ZM70 0Q60 -9 44 -1Q55 -1 61 7Z') +
  paint(half('straw'), 'M66 9Q56 9 50 19Q62 22 70 14Z') +
  paint(half('cloth'), 'M84 20q4 8 -1 15q-6 -5 -4 -13Z') +
  dark('M78 6q3 -2 5 1M92 12l3 1M87 17q4 1 6 -1M56 27q-3 4 -3 8M62 28q-2 4 -2 8') +
  paint(plain('red'), 'M12 40L74 46L136 40V74L74 78L12 74Z') +
  paint(light('cloth'), 'M16 36Q46 30 74 42V74Q46 64 16 69Z') +
  paint(light('cloth'), 'M132 36Q102 30 74 42V74Q102 64 132 69Z') +
  wash('M74 42Q66 38 60 37V69Q68 71 74 74ZM74 42Q82 38 86 37V69Q80 71 74 74Z') +
  dark('M24 43Q40 40 56 45M24 49Q40 46 56 51M24 55Q40 52 56 57M24 61Q36 58 48 61M92 45Q108 40 124 43M92 51Q108 46 124 49M92 57Q108 52 124 55M48 40V66M112 38V64') +
  paint(plain('cloth'), 'M100 58Q112 26 140 2Q142 20 122 38Q112 48 103 59Z') +
  dark('M100 60Q116 32 138 6') +
  paint(plain('gold'), 'M8 72a7 3 0 1 0 14 0v-4a7 3 0 1 0 -14 0ZM8 66a7 3 0 1 0 14 0a7 3 0 1 0 -14 0Z'); // prettier-ignore

const dive =
  wash('M0 14H148V80H0Z', plain('ice'), 0.62) +
  wash('M0 44Q74 36 148 44V80H0Z', shade('ink'), 0.4) +
  wash('M0 60Q74 54 148 60V80H0Z', shade('ink'), 0.62) +
  paint(plain('wood'), 'M18 4Q60 14 104 2Q98 20 84 22H38Q24 18 18 4Z') +
  paint(plain('skin'), 'M94 -5a5 5.500 0 1 0 .1 0Z') +
  pen('M0 14H18M104 14H148M112 8q8 -4 16 0M4 8q6 -3 12 0') +
  pen('M92 14Q104 24 88 34T84 46', 1.8) +
  paint(plain('skin'), 'M70 28Q78 22 84 28Q86 36 78 39Q70 38 70 28Z') +
  paint(plain('soil'), 'M68 30Q66 20 78 20Q88 21 86 30Q78 25 68 30Z') +
  paint(light('cloth'), 'M70 40Q80 36 90 42Q94 54 88 62L72 60Q66 50 70 40Z') +
  paint(plain('skin'), 'M88 60Q104 54 108 62L118 76L112 78L100 66Q92 70 84 68L74 78L68 75L78 58Z') +
  paint(plain('rock'), 'M54 46Q62 40 70 46Q74 56 66 60Q54 60 52 54Z') +
  paint(plain('skin'), 'M72 42Q60 44 58 52L62 55Q68 52 76 50Z') +
  pen('M72 53Q82 56 91 52M74 32h2') +
  pen('M66 22a2 2 0 1 0 .1 0M60 14a2.500 2.500 0 1 0 .1 0M58 26a1.500 1.500 0 1 0 .1 0M26 40q8 -5 14 0l5 -3v7l-5 -3q-6 5 -14 -1M118 34q8 -5 14 0l5 -3v7l-5 -3q-6 5 -14 -1', 1); // prettier-ignore

const SKETCHES: readonly string[] = [
  boots,
  door,
  soup,
  founder,
  tolling,
  skiff,
  altar,
  well,
  ledger,
  dive,
];

export const SKETCH_BOX = '-2 -12 152 94';

/** O desenho de uma folha. Um número que este app ainda não conhece fica sem desenho. */
export const sketchOf = (sheet: number): string => SKETCHES[sheet - 1] ?? '';
