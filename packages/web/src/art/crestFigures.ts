import { disc, type Shape, turned } from './shapes';

/** As figuras do brasão, centradas em (0, 0), em uma caixa de 60 × 60. */

const rays = Array.from({ length: 12 }, (_, index) => index * 30);
/** Uma espiga e os grãos dela, em três degraus. */
const ear = [
  [0, -15],
  [3.4, -9],
  [4.8, -2],
  [4, 5],
  [0, 10],
  [-4, 5],
  [-4.8, -2],
  [-3.4, -9],
] as const;
const grain = (y: number) =>
  [
    [-4.4, y - 3.4],
    [0, y],
    [4.4, y - 3.4],
    [0, y + 1.7],
  ] as const;

/** As espigas do feixe: onde ficam e quanto se abrem; as do meio por cima. */
const EARS = [
  [-21, -8, -48],
  [21, -8, 48],
  [-13, -15, -26],
  [13, -15, 26],
  [0, -18, 0],
] as const;

const sword = (degrees: number): Shape[] => [
  [1, turned([[-3, 11], [-3, -26], [0, -32], [0, 11]], degrees)], // prettier-ignore
  [2, turned([[0, 11], [0, -32], [3, -26], [3, 11]], degrees)], // prettier-ignore
  [3, turned([[-1.5, 14], [-1.5, 24], [1.5, 24], [1.5, 14]], degrees)], // prettier-ignore
  [1, turned([[-9, 10.5], [9, 10.5], [8, 14.5], [-8, 14.5]], degrees)], // prettier-ignore
  [2, turned([[-3, 23], [0, 21.5], [3, 23], [3, 27], [0, 28.5], [-3, 27]], degrees)], // prettier-ignore
];

export const CREST_FIGURES: Record<string, readonly Shape[]> = {
  tower: [
    [1, 'M-10 -15V-28H-5V-24H-2.5V-28H2.5V-24H5V-28H10V-15Z'],
    [2, 'M0 -28H2.5V-24H5V-28H10V-15H0Z'],
    [1, 'M-16 28L-15 0H-20V-15H-13V-10H-7V-15H7V-10H13V-15H20V0H15L16 28Z'],
    [2, 'M0 -15H7V-10H13V-15H20V0H15L16 28H0Z'],
    [3, 'M-6 28V16Q0 7 6 16V28ZM-11 5H-7.4V12H-11ZM7.4 5H11V12H7.4ZM-1.8 -21H1.8V-15H-1.8Z'],
    [3, 'M-15 0H15', 1.2],
  ],
  oak: [
    [2, 'M-4 3H4Q3 17 6 22Q14 24 17 29Q8 27 0 29Q-8 27 -17 29Q-14 24 -6 22Q-3 17 -4 3Z'],
    [1, 'M0 -30C8 -32 15 -27 15 -20C23 -20 28 -12 22 -5C27 2 20 10 12 7C8 13 -8 13 -12 7C-20 10 -27 2 -22 -5C-28 -12 -23 -20 -15 -20C-15 -27 -8 -32 0 -30Z'], // prettier-ignore
    [2, 'M7 -30C12 -29 15 -25 15 -20C23 -20 28 -12 22 -5C27 2 20 10 12 7C9 11 3 12 -2 11.5C9 7 15 -2 10 -11C12 -18 11 -25 7 -30Z'], // prettier-ignore
    [3, 'M-14 -9q4 4 8 0M-2 -20q4 4 8 0M2 -5q4 4 8 0M-9 2q4 4 8 0M-10 -19q3 3 6 0', 1.6],
  ],
  wolf: [
    [1, 'M-28 3L-14 -8L-9 -26L-1 -14L8 -28L13 -11Q26 4 24 27L15 21L9 29L1 20L-6 27L-7 14L-21 14L-23 10L-28 8Z'], // prettier-ignore
    [2, 'M8 -28L13 -11Q26 4 24 27L15 21L9 29L5 24Q13 6 2 -8L-1 -14Z'],
    [2, 'M-9 -26L-1 -14L-8 -13Z'],
    [3, 'M-11 -3L-3 -5L-6 0ZM-28 3L-23.5 -.5L-22 4L-28 6Z'],
    [3, 'M-22 10L-9 7L-5 9M4 2Q7 9 3 15M12 0Q17 9 14 17', 1.5],
  ],
  raven: [
    [2, 'M-5 13V25M-11 27.5H1M4 13V26M-2 28.5H10', 2.4],
    [1, 'M-30 -11Q-25 -19 -16 -21Q-9 -28 0 -24Q8 -20 9 -11Q18 -2 22 9L27 23L19 21L16 26L11 19Q-6 21 -13 7Q-16 -1 -15 -10Q-23 -12 -30 -11Z'], // prettier-ignore
    [2, 'M0 -9Q14 -6 22 9L27 23L19 21L16 26L11 19Q-1 14 0 -9Z'],
    [3, 'M5 0Q13 6 18 17M4 7Q9 12 13 18M-28 -11.5Q-20 -15 -15 -13', 1.4],
    [3, disc(-8, -18, 2)],
  ],
  sun: [
    ...rays.map((degrees): Shape => [1, turned([[-4, -11], [0, degrees % 60 ? -24 : -30], [0, -11]], degrees)]), // prettier-ignore
    ...rays.map((degrees): Shape => [2, turned([[0, -11], [0, degrees % 60 ? -24 : -30], [4, -11]], degrees)]), // prettier-ignore
    [3, disc(0, 0, 14)],
    [1, disc(0, 0, 12.4)],
    [2, 'M3 -12A12.4 12.4 0 0 1 0 12.4Q12 2 3 -12Z'],
    [3, `${disc(-4.4, -2, 1.5)}${disc(4.4, -2, 1.5)}`],
    [3, 'M-4.8 4.4Q0 8 4.8 4.4M0 -1V2.6', 1.5],
  ],
  key: [
    [1, `${disc(0, -21, 5.6)}${disc(-8.6, -11, 5.6)}`, 4],
    [2, disc(8.6, -11, 5.6), 4],
    [1, 'M-2.6 -7H0V29H-2.6Z'],
    [2, 'M0 -7H2.6V29H0Z'],
    [1, 'M-6 -4H6V0H-6Z'],
    [2, 'M2.6 11H13V17H9.6V14.6H2.6ZM2.6 21H15V28H11.6V25H8.4V28H2.6Z'],
    [3, disc(0, -13, 2)],
  ],
  sheaf: [
    [2, 'M0 9L-19 -6M0 9L-12 -10M0 9V-12M0 9L12 -10M0 9L19 -6', 3],
    ...EARS.map(([x, y, degrees]): Shape => [degrees > 0 ? 2 : 1, turned(ear, degrees, x, y)]),
    [
      3,
      EARS.flatMap(([x, y, degrees]) =>
        [-6, -0.5, 5].map((step) => turned(grain(step), degrees, x, y)),
      ).join(''),
    ],
    [1, 'M-6 9H6Q9 19 17 29Q0 25 -17 29Q-9 19 -6 9Z'],
    [2, 'M0 9H6Q9 19 17 29Q8 27 0 27Z'],
    [3, 'M-3 15L-9 26M0 15V25M3 15L9 26', 1.4],
    [3, 'M-9 4.5H9V12.5H-9Z'],
    [1, 'M-6.5 8.5H6.5', 1.8],
  ],
  swords: [...sword(-40), ...sword(40)],
  stag: [
    [1, 'M-4 -4Q-14 -9 -15 -28M-9.4 -11Q-20 -11 -24 -21M-13.5 -18Q-8 -21 -7 -29', 3.4],
    [2, 'M4 -4Q14 -9 15 -28M9.4 -11Q20 -11 24 -21M13.5 -18Q8 -21 7 -29', 3.4],
    [1, 'M-7 0L-21 -5Q-18 5 -7 7Z'],
    [2, 'M7 0L21 -5Q18 5 7 7Z'],
    [1, 'M-8 -2Q0 -7 8 -2L7 12Q5 27 0 29Q-5 27 -7 12Z'],
    [2, 'M0 -4.5Q5 -4.5 8 -2L7 12Q5 27 0 29Z'],
    [3, `${disc(-4.6, 6, 1.5)}${disc(4.6, 6, 1.5)}M-3.4 22H3.4Q3 26.6 0 27Q-3 26.6 -3.4 22Z`],
  ],
  crown: [
    [1, 'M-22 13L-28 -12L-13 2L0 -20L13 2L28 -12L22 13Z'],
    [2, 'M0 -20L13 2L28 -12L22 13H0Z'],
    [1, `M-22 15H22V25H-22Z${disc(-28, -14, 3.4)}${disc(0, -23, 3.8)}`],
    [2, `M0 15H22V25H0Z${disc(28, -14, 3.4)}`],
    [3, 'M0 4L4 9L0 14L-4 9ZM-14 5L-11 9L-14 13L-17 9ZM14 5L17 9L14 13L11 9Z'],
    [3, 'M-22 14H22M-17 20H17', 1.4],
  ],
};

/** O desenho para uma figura que esta versão do app ainda não conhece: o arco do jogo. */
export const RESERVE_FIGURE: readonly Shape[] = [
  [1, 'M-20 27V-4Q-18 -24 0 -28Q18 -24 20 -4V27H11V-2Q9 -14 0 -17Q-9 -14 -11 -2V27Z'],
  [2, 'M0 -28Q18 -24 20 -4V27H11V-2Q9 -14 0 -17Z'],
];
