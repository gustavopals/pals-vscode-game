import type { ViewState } from '@lotg/protocol';

import { Arch } from './Arch';
import { CREST_FIGURES, RESERVE_FIGURE } from './crestFigures';
import { disc, Shapes, star } from './shapes';

export type CrestPieces = NonNullable<ViewState['settlement']['crest']>;

const OUTER = 'M6 6Q50 -4 94 6V54Q92 92 50 114Q8 92 6 54Z';
const INNER = 'M12 11Q50 3 88 11V54Q86 87 50 107Q14 87 12 54Z';

/** A peça que divide o campo; a cor dela é a segunda do brasão. */
const PARTITIONS: Record<string, { part: string; onPart?: string }> = {
  chief: {
    part: 'M12 11Q50 3 88 11V33Q50 25 12 33Z',
    onPart: `${star(28, 19)}${star(50, 17)}${star(72, 19)}`,
  },
  bordure: {
    part: `${INNER}M21 19V54Q23 80 50 96Q77 80 79 54V19Q50 12 21 19Z`,
    onPart: [
      [16.5, 30], [16.5, 48], [20, 66], [30, 82], [50, 10], [32, 11.6], [68, 11.6],
      [83.5, 30], [83.5, 48], [80, 66], [70, 82],
    ].map(([x, y]) => disc(x!, y!, 1.7)).join(''), // prettier-ignore
  },
  waves: {
    part: 'M14.5 71Q23.4 64 32.2 71T50 71T67.8 71T85.5 71Q78 92 50 107Q22 92 14.5 71Z',
    onPart:
      'M19 81Q26.8 75 34.5 81T50 81T65.5 81T81 81L79 84.6Q72 80 65.5 85T50 85T34.5 85Q28 80 21 84.6ZM30 93Q35 88.6 40 93T50 93T60 93T70 93L65 97Q62 94 60 97T50 97T40 97Q38 94 35 97Z',
  },
  perPale: { part: 'M50 7Q70 7 88 11V54Q86 87 50 107Z' },
  quarterly: { part: 'M50 7Q70 7 88 11V54H50ZM12 54H50V107Q14 87 12 54Z' },
  perBend: { part: 'M12 11Q50 3 88 11V54Q87 70.5 77.5 83.75Z' },
};

/** Onde a figura cabe em cada divisão: [x, y, escala]. */
const SEATS: Record<string, readonly [number, number, number]> = {
  chief: [50, 63, 0.98],
  bordure: [50, 54, 0.88],
  waves: [50, 39, 0.92],
};

export function CrestBody(props: { crest: CrestPieces }) {
  const { partition, figure, colors } = props.crest;
  const division = PARTITIONS[partition];
  const [x, y, scale] = SEATS[partition] ?? [50, 54, 1.08];
  const shapes = CREST_FIGURES[figure] ?? RESERVE_FIGURE;
  return (
    <g class={`crest-field-${colors.field} crest-second-${colors.second}`}>
      <path class="crest-rim" d={OUTER} />
      <path class="crest-rim-light" d="M8 7.500Q50 -1.8 92 7.5" />
      <path class="crest-field" d={INNER} />
      {division === undefined ? null : (
        <>
          <path class="crest-second" fill-rule="evenodd" d={division.part} />
          {division.onPart === undefined ? null : <path class="crest-field" d={division.onPart} />}
        </>
      )}
      {/* A luz vem da esquerda: metade do escudo em sombra, uma aresta acesa. */}
      <path class="crest-shade" d="M50 7Q70 7 88 11V54Q86 87 50 107Z" />
      <path class="crest-shine" d="M15 54V14Q30 10.5 44 9.8" />
      <g transform={`translate(${x} ${y}) scale(${scale})`} class={`art-${colors.figure}`}>
        <g class="art-cast" transform="translate(1.4 2)">
          <Shapes shapes={shapes} />
        </g>
        <Shapes shapes={shapes} />
      </g>
      <path class="crest-edge" d={INNER} />
    </g>
  );
}

/** O brasão sozinho. Decorativo: quem o usa diz `crest.description` em texto. */
export function Crest(props: { crest: CrestPieces }) {
  return (
    <svg viewBox="0 0 100 118" class="art crest" aria-hidden="true" focusable="false">
      <CrestBody crest={props.crest} />
    </svg>
  );
}

/** O brasão pendurado no nicho em arco, para o Reino e a Crônica do Ano. */
export function CrestNiche(props: { crest: CrestPieces }) {
  return (
    <Arch class="crest-niche">
      <g transform="translate(17 29) scale(.86)">
        <path class="crest-floor" d="M10 60Q10 100 54 120Q98 98 98 60Z" />
        <CrestBody crest={props.crest} />
      </g>
    </Arch>
  );
}
