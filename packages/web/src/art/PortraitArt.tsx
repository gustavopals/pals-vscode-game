import './portraitArt.css';

import { faceEdge, faceMarks, hairBack, hairFront, type Mark } from './portraitFace';
import type { PortraitProps } from './Portrait';
import { CLASS_ART, FRAME, RESERVE_CLASS, SHOULDERS, SHOULDERS_DARK } from './portraitWear';
import { disc } from './shapes';

/** O carregador (`Portrait.tsx`) baixa este módulo só quando há um retrato na tela. */

export function Marks(props: { marks: readonly Mark[] }) {
  return (
    <>
      {props.marks.map(([paint, d, width], index) =>
        width === undefined ? (
          <path key={index} class={`pt pt-${paint}`} d={d} />
        ) : (
          <path key={index} class={`pt-line pt-${paint}`} d={d} stroke-width={width} />
        ),
      )}
    </>
  );
}

/** A flor do Carismático, ao lado do rosto. */
const petals = (x: number, y: number) =>
  [0, 1, 2, 3, 4]
    .map((step) => {
      const angle = (step * 2 * Math.PI) / 5 - Math.PI / 2;
      return disc(
        Math.round((x + 3.6 * Math.cos(angle)) * 10) / 10,
        Math.round((y + 3.6 * Math.sin(angle)) * 10) / 10,
        2.7,
      );
    })
    .join('');

/** Um detalhe por traço, cada um no seu lugar: dois traços nunca disputam o mesmo espaço. */
const TRAIT_BEHIND: Record<string, readonly Mark[]> = {
  prudent: [
    ['wood', 'M2 82Q22 72 42 82V108Q40 130 22 140Q4 130 2 108Z'],
    ['azure', 'M6 85Q22 77 38 85V108Q36 126 22 135Q8 126 6 108Z'],
    ['gold', 'M19 79.6H25V136.5Q22 138 19 136.5ZM6 99H38V105H6Z'],
    ['shade', 'M22 76.9Q32 77 42 82V108Q40 130 22 140Z'],
  ],
};

const TRAIT_FRONT: Record<string, readonly Mark[]> = {
  brave: [
    ['gules', 'M6 150C6 124 22 110 47 103Q53 110 49 118Q38 128 37 150Z'],
    ['shade', 'M47 103Q53 110 49 118Q38 128 37 150H29Q29 124 47 103Z'],
    ['glow', 'M14 140Q17 122 34 113', 1.6],
    ['gold', disc(48, 111, 4.6)],
    ['gold-3', disc(48, 111, 2)],
  ],
  greedy: [
    ['gold-3', 'M44.5 101Q60 121 75.5 101', 4.6],
    ['gold', 'M44.5 100Q60 120 75.5 100', 2.8],
    ['gold-3', disc(60, 114, 6.6)],
    ['gold', disc(60, 113.4, 5.8)],
    ['gold-3', disc(60, 113.4, 2.2)],
  ],
  devout: [
    ['wood pt-beads', 'M44 105Q48 136 60 138Q72 136 76 105', 3.4],
    ['wood', disc(60, 141, 5.4)],
    ['gold', disc(60, 141, 3.2)],
  ],
  loyal: [
    ['gold', 'M79 116Q88 112 97 116V127Q96 136 88 141Q80 136 79 127Z'],
    ['azure', 'M81.5 118Q88 115 94.5 118V127Q93.6 134 88 138Q82.4 134 81.5 127Z'],
    ['gold', 'M88 120l1.8 4l4 .4l-3 2.8l.9 4.2l-3.7 -2.2l-3.7 2.2l.9 -4.2l-3 -2.8l4 -.4Z'],
  ], // prettier-ignore
};

/** O que se prende ao cabelo, medido do contorno do rosto. */
function headTrait(id: string, edge: number): readonly Mark[] {
  const [l, r] = [60 - edge, 60 + edge];
  if (id === 'tracker') {
    return [
      ['feather', `M${l} 56Q${l - 18} 44 ${l - 17} 16Q${l - 1} 26 ${l + 2} 52Z`],
      ['feather-2', `M${l} 56Q${l - 8} 38 ${l - 17} 16Q${l - 1} 26 ${l + 2} 52Z`],
      ['wood', `M${l + 1} 57Q${l - 7} 38 ${l - 16} 18`, 1.2],
      ['wood', `M${l - 13} 38l5 -2M${l - 9} 45l5 -2`, 1],
    ];
  }
  if (id === 'charismatic') {
    return [
      ['vert', `M${r + 1} 57q7 -1 8 6q-7 1 -8 -6Z`],
      ['petal', petals(r + 1, 50)],
      ['gold', disc(r + 1, 50, 2.3)],
    ];
  }
  if (id === 'greedy') {
    return [['gold', disc(l - 1, 69.5, 2.4), 1.6]];
  }
  return [];
}

const BANDAGE = (edge: number): Mark[] => {
  const [l, r] = [60 - edge - 2.4, 60 + edge + 2.4];
  return [
    ['linen', `M${l} 47.5Q60 38 ${r} 40L${r + 0.4} 49Q60 46 ${l + 0.4} 56Z`],
    ['shade', `M62 40.4Q74 38.8 ${r} 40L${r + 0.4} 49Q74 47.2 62 48.4Z`],
    ['linen-2', `M${l + 1} 52Q60 42 ${r} 44.6`, 0.9],
    ['blood', disc(50, 48, 3)],
    ['blood', disc(53.4, 46.4, 1.8)],
  ];
};

const FACE_HOLE = 'M60 34C77 35 80 50 79 63Q77 84 60 93Q43 84 41 63C40 50 43 35 60 34Z';

/**
 * A silhueta de quem ainda não tem rosto na visão (candidato da Taverna, quem está a caminho,
 * recibo antigo): a roupa e o objeto da classe, com a cabeça coberta e em sombra.
 */
const HIDDEN_HEAD: readonly Mark[] = [
  ['hood', 'M60 17C86 19 88 46 85 69Q83 91 73 104L60 112L47 104Q37 91 35 69C32 46 34 19 60 17Z'],
  ['shade', 'M61 17C86 19 88 46 85 69Q83 91 73 104L61 111.4Z'],
  ['night', FACE_HOLE],
  ['deep', FACE_HOLE],
  // Do rosto, só a luz de um lado: nariz e maçã, sem dizer mais nada.
  ['halo-soft', 'M43 60Q46 45 58 42V64L55 71L58 73V88Q45 80 43 60Z'],
  ['glow', 'M39 70Q35 36 55 23', 1.8],
];

export function PortraitArt(props: PortraitProps) {
  const { look, crop } = props;
  const wear = CLASS_ART[props.classId ?? ''] ?? RESERVE_CLASS;
  const traits = props.traitIds ?? [];
  const has = (id: string) => traits.includes(id);
  const edge = look === undefined ? 24 : faceEdge(look.face);
  const mood = {
    resolve: has('brave') ? 1.9 : has('devout') ? -1.5 : 0,
    smile: has('charismatic') || has('loyal') ? 1.8 : has('greedy') ? 1 : 0,
  };
  return (
    <svg
      viewBox={crop ? '18 9 84 84' : '0 0 120 150'}
      class={`art portrait ${crop ? 'portrait-crop' : ''} portrait-${wear.id} ${look === undefined ? '' : `skin-${look.skin} hair-${look.hairColor}`}`}
      aria-hidden="true"
      focusable="false"
    >
      <path class="pt pt-field" d="M0 0H120V150H0Z" />
      <path class="pt pt-cloth" d={wear.motif} />
      <path class="pt pt-halo" d={disc(56, 56, 43)} />
      <Marks marks={wear.object} />
      {traits.map((id) => (
        <Marks key={id} marks={TRAIT_BEHIND[id] ?? []} />
      ))}
      {look === undefined ? null : <Marks marks={hairBack(look)} />}
      <path class="pt pt-robe" d={SHOULDERS} />
      <path class="pt pt-shade" d={SHOULDERS_DARK} />
      {look === undefined ? null : (
        <>
          <path class="pt pt-skin-2" d="M50 74H70V101Q60 112 50 101Z" />
          <path class="pt pt-shade" d="M50 86Q60 98 70 86V101Q60 112 50 101Z" />
        </>
      )}
      <Marks marks={wear.clothes} />
      {traits.map((id) => (
        <Marks key={id} marks={TRAIT_FRONT[id] ?? []} />
      ))}
      {look === undefined ? (
        <>
          <Marks marks={HIDDEN_HEAD} />
          <Marks marks={wear.cover} />
        </>
      ) : (
        <>
          <Marks marks={faceMarks(look, mood, has('veteran'))} />
          <Marks marks={hairFront(look)} />
          {traits.map((id) => (
            <Marks key={id} marks={headTrait(id, edge)} />
          ))}
          {props.injured ? <Marks marks={BANDAGE(edge)} /> : null}
        </>
      )}
      {crop ? null : (
        <>
          <path class="pt-frame" d={FRAME} />
          <path class="pt-frame pt-frame-inner" d="M5.5 144.5V60A54.5 54.5 0 0 1 114.5 60V144.5Z" />
        </>
      )}
    </svg>
  );
}
