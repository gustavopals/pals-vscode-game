import { useId } from 'preact/hooks';

import { FEAT_ART, RESERVE_FEAT } from './featShapes';
import { disc, Shapes } from './shapes';

const round = (value: number) => Math.round(value * 10) / 10;

/** A borda do metal batido à mão: irregular, sempre a mesma para o mesmo Feito. */
export function rimPath(id: string): string {
  let seed = [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  const next = () => {
    seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
    return seed / 2 ** 32;
  };
  const points = Array.from({ length: 22 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 22;
    const radius = 50 + next() * 2.6;
    return [60 + radius * Math.cos(angle), 56 + radius * Math.sin(angle)] as const;
  });
  const middle = (a: readonly [number, number], b: readonly [number, number]) =>
    `${round((a[0] + b[0]) / 2)} ${round((a[1] + b[1]) / 2)}`;
  return `M${middle(points[21]!, points[0]!)}${points
    .map((p, index) => `Q${round(p[0])} ${round(p[1])} ${middle(p, points[(index + 1) % 22]!)}`)
    .join('')}Z`;
}

/**
 * O selo de um Feito: metal e fita quando ganho, gravação a seco quando falta. Decorativo: o nome,
 * a regra e o "conquistado" vão em texto ao lado.
 */
export function Seal(props: { id: string; earned: boolean }) {
  const uid = useId();
  const { metal, shapes } = FEAT_ART[props.id] ?? RESERVE_FEAT;
  if (!props.earned) {
    return (
      <svg viewBox="0 0 120 138" class="art seal seal-dry" aria-hidden="true" focusable="false">
        <circle class="seal-dry-ring seal-dry-dots" cx="60" cy="56" r="49" />
        <circle class="seal-dry-ring" cx="60" cy="56" r="41.5" />
        <g transform="translate(23 22) scale(.74)">
          <Shapes shapes={shapes} />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 138" class={`art seal art-${metal}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}o`} x1="0" y1="0" x2="1" y2="1">
          <stop class="art-stop-1" offset="0" />
          <stop class="art-stop-2" offset=".45" />
          <stop class="art-stop-3" offset="1" />
        </linearGradient>
        <linearGradient id={`${uid}i`} x1="1" y1="1" x2="0" y2="0">
          <stop class="art-stop-2" offset="0" />
          <stop class="art-stop-3" offset="1" />
        </linearGradient>
      </defs>
      <path class="seal-ribbon" d="M40 92L31 130L37 128L42 134L47 130L54 96Z" />
      <path class="seal-ribbon-dark" d="M66 96L72 132L78 127L83 133L89 129L82 92Z" />
      <path
        class="seal-stitch"
        d="M41 108l8 2M39 114l8.6 2M38 120l8 2M73 108l8 -1.6M74.4 114l8 -1.6M75.6 120l8 -1.6"
      />
      <path class="seal-rim" d={rimPath(props.id)} fill={`url(#${uid}o)`} />
      <circle cx="60" cy="56" r="42.5" fill={`url(#${uid}i)`} />
      {/* As contas da borda: um traço de pontos redondos, em vez de 88 círculos. */}
      <circle class="seal-beads seal-beads-dark" cx="60.5" cy="56.6" r="45.4" />
      <circle class="seal-beads" cx="60" cy="56" r="45.4" />
      <path class="seal-ring" d={disc(60, 56, 41.5)} />
      <g class="art-cast" transform="translate(24.2 23.8) scale(.74)">
        <Shapes shapes={shapes} />
      </g>
      <g transform="translate(23 22) scale(.74)">
        <Shapes shapes={shapes} />
      </g>
      <path class="seal-shine" d="M18 46Q24 18 52 12" />
    </svg>
  );
}
