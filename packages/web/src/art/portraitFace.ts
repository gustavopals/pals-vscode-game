import { disc } from './shapes';

/**
 * O rosto em peças, calculado das medidas de cada formato: o mesmo cabelo e a mesma barba seguem o
 * contorno de qualquer rosto, e por isso toda combinação encaixa. Nenhuma peça é gênero.
 */

/** A tinta (classe `pt-*` de `portraitArt.css`) e o caminho; com `width`, é um traço. */
export type Mark = readonly [paint: string, d: string, width?: number];

/** Metade da largura nos olhos, metade no canto do queixo e a altura dele, a ponta e a base. */
type Frame = { w: number; j: number; y: number; c: number; b: number };

const FRAMES: Record<string, Frame> = {
  oval: { w: 19.6, j: 13.6, y: 78, c: 8, b: 88 },
  round: { w: 22, j: 18, y: 74.5, c: 11.5, b: 85.5 },
  square: { w: 20.6, j: 18.4, y: 78.5, c: 14.5, b: 87.5 },
  long: { w: 17.8, j: 13.4, y: 82, c: 8, b: 94 },
};

const n = (value: number) => Math.round(value * 10) / 10;
/** Números soltos em um caminho, com uma casa. */
const p = (parts: TemplateStringsArray, ...values: number[]) =>
  parts.reduce((text, part, index) => `${text}${n(values[index - 1]!)}${part}`);

/** O lado direito do rosto, do alto da cabeça à ponta do queixo. */
const rightSide = ({ w, j, y, c, b }: Frame) =>
  p`C${60 + w} 30 ${60.6 + w} 47 ${60 + w} 60C${59.6 + w} 67 ${61.4 + j} ${y - 4} ${60 + j} ${y}Q${60 + c} ${b} 60 ${b}`;

const outline = (frame: Frame) => {
  const { w, j, y, c, b } = frame;
  return `M60 30${rightSide(frame)}${p`Q${60 - c} ${b} ${60 - j} ${y}C${58.6 - j} ${y - 4} ${60.4 - w} 67 ${60 - w} 60C${59.4 - w} 47 ${60 - w} 30 60 30Z`}`;
};

/** Barba que acompanha o queixo: `drop` é quanto desce abaixo dele. */
const beardShape = ({ w, j, y, c, b }: Frame, drop: number, cheek: number) =>
  p`M${59.4 - w} 60C${59.4 - w} 67 ${57.8 - j} ${y - 4} ${58.6 - j} ${y}Q${60 - c} ${b + drop} 60 ${b + drop}Q${60 + c} ${b + drop} ${61.4 + j} ${y}C${62.2 + j} ${y - 4} ${60.6 + w} 67 ${60.6 + w} 60L${60 + w - 1.8} 61Q${60 + w - 4} ${cheek} ${60 + j - 5} ${cheek + 1}Q67 72 60 73.4Q53 72 ${65 - j} ${cheek + 1}Q${64 - w} ${cheek} ${61.8 - w} 61Z`;

const MOUSTACHE =
  'M47.6 77.6Q51.6 70.6 60 72.6Q68.4 70.6 72.4 77.6Q66 77.4 60 75.2Q54 77.4 47.6 77.6Z';

function beardOf(kind: string, frame: Frame): Mark[] {
  const { j, y, b, c } = frame;
  switch (kind) {
    case 'stubble':
      return [['hair pt-stubble', beardShape(frame, 0, 72)]];
    case 'short':
      return [
        ['hair', beardShape(frame, 2.6, 73)],
        ['hair-dark', p`M60 ${b + 2.6}Q${60 + c} ${b + 2.6} ${61.4 + j} ${y}L${60 + j - 4} 73Q68 ${y + 4} 60 ${b - 5}Z`],
      ]; // prettier-ignore
    case 'full':
      return [
        [
          'hair',
          beardShape(frame, 6, 72.4) +
            p`M${58.4 - j} ${y - 5}Q${58 - j} ${b + 9} 60 ${b + 17}Q${62 + j} ${b + 9} ${61.6 + j} ${y - 5}L60 ${y + 3}Z`,
        ],
        ['hair-dark', p`M60 ${b + 17}Q${62 + j} ${b + 9} ${61.6 + j} ${y - 5}Q${59 + j} ${b} 62 ${b + 3}Z`],
        ['glow', p`M${62 - j} ${b - 3}Q${64 - j} ${b + 5} 54 ${b + 9}M54 ${b - 2}Q55 ${b + 5} 58 ${b + 10}`, 1.2],
        ['hair-2', p`M66 ${b - 2}Q66 ${b + 6} 62 ${b + 11}`, 1.2],
      ]; // prettier-ignore
    default:
      return [];
  }
}

const BROWS: Record<string, readonly [width: number, arch: number]> = {
  thin: [1.5, 3.2],
  straight: [2.5, 0.6],
  thick: [4, 2.4],
};

/** O jeito do rosto: vem dos traços do herói, nunca do nome. */
export type Mood = { resolve: number; smile: number };

export type FacePieces = {
  face: string;
  hair: string;
  brow: string;
  beard: string;
  /** Os oito dígitos da aparência: daqui sai só a cor dos olhos. */
  hash: string;
  skin: string;
};

const LIGHT_EYES = ['eye-brown', 'eye-green', 'eye-blue', 'eye-hazel'];

function eyePaint({ hash, skin }: FacePieces): string {
  const pick = parseInt(hash.slice(-2), 16) || 0;
  return skin === 'brown' || skin === 'dark'
    ? LIGHT_EYES[(pick % 2) * 3]!
    : (LIGHT_EYES[pick % 4] ?? 'eye-brown');
}

export function faceMarks(pieces: FacePieces, mood: Mood, scar: boolean): Mark[] {
  const frame = FRAMES[pieces.face] ?? FRAMES.oval!;
  const { w, b } = frame;
  const [browWidth, arch] = BROWS[pieces.brow] ?? BROWS.straight!;
  const eye = eyePaint(pieces);
  const gap = w > 21 ? 10.6 : w < 18 ? 9.4 : 10;
  const marks: Mark[] = [
    ['skin', disc(n(59.4 - w), 61.5, 4)],
    ['skin-2', disc(n(60.6 + w), 61.5, 4)],
    ['shade', p`M${58 - w} 59.6q2 1.4 1 4.6`, 1],
    ['skin', outline(frame)],
    // A luz vem da esquerda: o lado direito, a testa sob o cabelo e o queixo ficam em sombra.
    ['skin-2', `M62 30${rightSide(frame)}L61 ${b - 7}Q67 76 63.4 70L66.6 65Q66 55 62.6 50Z`],
    ['blush', disc(n(62 - w + 5), 69, 4)],
    ['blush', disc(n(58 + w - 5), 69, 4)],
    ...beardOf(pieces.beard, frame),
  ];
  for (const side of [-1, 1]) {
    const x = 60 + side * gap;
    marks.push(
      ['eye', p`M${x - 5.2} 60Q${x} 55 ${x + 5.2} 60Q${x} 63.6 ${x - 5.2} 60Z`],
      [eye, disc(n(x + 0.3), 59.5, 2.5)],
      ['pupil', disc(n(x + 0.3), 59.5, 1.2)],
      ['spark', disc(n(x - 0.6), 58.5, 0.7)],
      ['lash', p`M${x - 5.6} 60.2Q${x} 54.4 ${x + 5.6} 60.2`, 1.4],
      // Resolvido, o lado de dentro da sobrancelha desce; sereno, sobe.
      [
        'brow',
        p`M${x + side * 6.4} ${53.6 - mood.resolve * 0.5}Q${x + side * 1.4} ${52.8 - arch} ${x - side * 5.6} ${53 + mood.resolve}`,
        browWidth,
      ],
    );
  }
  const { smile } = mood;
  marks.push(
    ['nose', 'M58.6 60C58 64 56.8 67 56.4 69Q59 71.2 63 69.8', 1.4],
    ...(pieces.beard === 'moustache' || pieces.beard === 'short' || pieces.beard === 'full'
      ? [['hair', MOUSTACHE] as const, ['hair-2', 'M60 73.6V75M50 76Q54 73 58 73.8', 0.9] as const]
      : []),
    [
      'lip',
      p`M53.8 ${78 - smile}Q57.6 76.4 60 77.2Q62.4 76.4 66.2 ${78 - smile}Q60 ${81.6 + smile} 53.8 ${78 - smile}Z`,
    ],
    ['smile', p`M53 ${78 - smile}Q60 ${78.8 + smile} 67 ${78 - smile}`, 1.2],
  );
  if (scar) {
    marks.push(
      ['scar-2', p`M${60 - gap - 4.4} 48.6L${60 - gap + 0.8} 55.4M${60 - gap + 1} 64L${60 - gap + 4} 72`, 2.6],
      ['scar', p`M${60 - gap - 4.4} 48L${60 - gap + 0.8} 54.8M${60 - gap + 1} 63.4L${60 - gap + 4} 71.4`, 1.5],
    ); // prettier-ignore
  }
  return marks;
}

/** O que do cabelo passa por trás do pescoço e dos ombros. */
export function hairBack(pieces: FacePieces): Mark[] {
  const { w } = FRAMES[pieces.face] ?? FRAMES.oval!;
  switch (pieces.hair) {
    case 'long':
      return [
        [
          'hair-2',
          p`M60 24C${70 + w} 24 ${68 + w} 60 ${68 + w} 78Q${69 + w} 100 ${72 + w} 113H${48 - w}Q${51 - w} 100 ${52 - w} 78C${52 - w} 60 ${50 - w} 24 60 24Z`,
        ],
      ];
    case 'tied':
      return [
        ['hair', disc(62, 18.6, 8.6)],
        ['hair-2', 'M62 10.2a8.6 8.6 0 0 1 3 16.6Q69 18 62 10.2Z'],
        ['glow', 'M57 17Q58 13 62 12.6', 1.4],
        ['accent', 'M54.6 25.6Q61 22.4 68.6 25', 3],
      ];
    default:
      return [];
  }
}

/** O cabelo sobre a testa e os lados do rosto. */
export function hairFront(pieces: FacePieces): Mark[] {
  const { w } = FRAMES[pieces.face] ?? FRAMES.oval!;
  const [l, r] = [60 - w, 60 + w];
  switch (pieces.hair) {
    case 'bald':
      return [['glow', p`M${l + 7} 41Q${l + 10} 34.4 55 33`, 2.6]];
    case 'cropped':
      return [
        [
          'hair',
          p`M${l - 1} 58C${l - 2.6} 38 ${l + 1} 26 60 26C${r - 1} 26 ${r + 2.6} 38 ${r + 1} 58L${r - 2.2} 50Q${r - 3} 42.6 ${r - 9} 41.4Q60 38 ${l + 9} 41.4Q${l + 3} 42.6 ${l + 2.2} 50Z`,
        ],
        ['hair-dark', p`M62 26C${r - 1} 26 ${r + 2.6} 38 ${r + 1} 58L${r - 2.2} 50Q${r - 3} 42.6 ${r - 9} 41.4Q68 34 62 26Z`],
        ['glow', p`M${l + 4} 38Q${l + 8} 31 56 29.4`, 1.6],
      ]; // prettier-ignore
    case 'long':
      return [
        [
          'hair',
          p`M58 21C${l - 1} 21 ${l - 8} 42 ${l - 6} 64C${l - 5} 82 ${l - 10} 96 ${l - 7} 114Q${l + 1} 116 ${l + 5} 109C${l - 3} 96 ${l + 1} 80 ${l + 0.6} 64Q${l + 3} 47 57 34.4Q${r - 5} 42 ${r - 0.6} 64C${r - 1} 80 ${r + 3} 96 ${r - 5} 109Q${r - 1} 116 ${r + 7} 114C${r + 10} 96 ${r + 5} 82 ${r + 6} 64C${r + 8} 42 ${r + 1} 21 58 21Z`,
        ],
        [
          'shade',
          p`M58 21C${r + 1} 21 ${r + 8} 42 ${r + 6} 64C${r + 5} 82 ${r + 10} 96 ${r + 7} 114Q${r - 1} 116 ${r - 5} 109C${r + 3} 96 ${r - 1} 80 ${r - 0.6} 64Q${r - 5} 42 57 34.4Z`,
        ],
        ['glow', p`M54 25Q${l} 30 ${l - 3} 54M${l - 3.4} 74Q${l - 4} 88 ${l - 5} 102`, 1.6],
        ['hair-2', p`M55 29Q${l + 4} 36 ${l - 1} 56M${l - 1} 76Q${l - 3} 92 ${l - 1} 106M${r + 2} 76Q${r + 4} 92 ${r + 1} 106`, 1],
      ]; // prettier-ignore
    case 'braided': {
      const lobes = [0, 1, 2, 3, 4, 5].map((step) => ({
        x: l - 5.4 - Math.sin(step * 0.6) * 1.6,
        y: 71 + step * 7.4,
        r: 5 - step * 0.3,
      }));
      return [
        [
          'hair',
          p`M58 22.6C${l + 1} 22.6 ${l - 5} 40 ${l - 4} 58Q${l - 8} 64 ${l - 7} 70L${l - 1} 71Q${l} 52 57 35Q${r - 1} 45 ${r + 0.6} 64Q${r + 5} 62 ${r + 4} 52C${r + 4} 36 ${r - 1} 22.6 58 22.6Z`,
        ],
        ['hair-dark', p`M58 22.6C${r - 1} 22.6 ${r + 4} 36 ${r + 4} 52Q${r + 5} 62 ${r + 0.6} 64Q${r - 1} 45 57 35Z`],
        ['glow', p`M54 26.4Q${l + 2} 31 ${l - 1} 50`, 1.6],
        ['hair-2', p`M55 30Q${l + 5} 38 ${l - 0.6} 58`, 1],
        ['hair', lobes.map((lobe) => disc(n(lobe.x), n(lobe.y), n(lobe.r))).join('')],
        [
          'hair-2',
          lobes
            .map((lobe, step) => {
              const side = step % 2 === 0 ? 1 : -1;
              return p`M${lobe.x - side * lobe.r * 0.9} ${lobe.y - 2.6}Q${lobe.x + side} ${lobe.y - 1} ${lobe.x + side * lobe.r * 0.6} ${lobe.y + 4}`;
            })
            .join(''),
          1.3,
        ],
        ['accent', p`M${l - 8.4} 113.4H${l - 2.6}`, 3],
        ['hair', p`M${l - 8} 115Q${l - 9} 121 ${l - 5} 125Q${l - 1.6} 120 ${l - 3} 115Z`],
      ]; // prettier-ignore
    }
    case 'tied':
      return [
        [
          'hair',
          p`M${l - 1} 60C${l - 4} 40 ${l} 23.4 60 23.4C${r} 23.4 ${r + 4} 40 ${r + 1} 60Q${r - 0.6} 48 ${r - 6} 41.6Q66 36.6 60 37.6Q54 36.6 ${l + 6} 41.6Q${l + 0.6} 48 ${l - 1} 60Z`,
        ],
        ['hair-dark', p`M63 23.4C${r} 23.4 ${r + 4} 40 ${r + 1} 60Q${r - 0.6} 48 ${r - 6} 41.6Q67 32 63 23.4Z`],
        ['hair-2', p`M${l + 3} 44Q${l + 7} 32 58 25M54 38Q55 31 60 25M${r - 7} 41Q69 31 63 25`, 1],
        ['glow', p`M${l + 1.4} 43Q${l + 4} 31 54 26.4`, 1.5],
      ]; // prettier-ignore
    // Curto, e a reserva de um corte que esta versão ainda não conhece.
    default:
      return [
        [
          'hair',
          p`M${l - 1} 60C${l - 8} 44 ${l - 5} 27 ${l + 7} 24Q53 17 62 20.4Q${r - 1} 18 ${r + 1} 28C${r + 8} 34 ${r + 5} 50 ${r + 1} 60Q${r + 0.4} 50 ${r - 4} 45Q68 44.6 ${63} 37Q56 45.4 ${l + 6} 45.6Q${l + 1} 50 ${l - 1} 60Z`,
        ],
        ['hair-dark', p`M66 20Q${r - 1} 18 ${r + 1} 28C${r + 8} 34 ${r + 5} 50 ${r + 1} 60Q${r + 0.4} 50 ${r - 4} 45Q68 44.6 63 37Q68 29 66 20Z`],
        ['hair-2', p`M63 37Q59 32 62 25M${l + 6} 45.6Q${l + 5} 36 ${l + 13} 30M54 41Q51 35 55 28`, 1.1],
        ['glow', p`M${l - 1.4} 44Q${l} 31 ${l + 11} 27`, 1.7],
      ]; // prettier-ignore
  }
}

/** Onde as peças de fora (pena, flor, brinco) se prendem ao rosto. */
export const faceEdge = (face: string): number => (FRAMES[face] ?? FRAMES.oval!).w;
