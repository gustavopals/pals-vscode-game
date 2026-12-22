import {
  crestFields,
  crestFigures,
  crestMetals,
  crestPartitions,
  type CrestFieldId,
  type CrestFigureId,
  type CrestMetalId,
  type CrestPartitionId,
} from '@lotg/content';

import { hashText } from './hash';
import type { CrestView } from './types';

/**
 * O brasão do feudo (ADR 0023), calculado na visão a partir do instante da fundação: sem sorteio,
 * sem estado novo e sem mudar nada da partida. O instante é próprio de cada feudo e nunca muda, então
 * dois feudos da mesma Temporada têm brasões diferentes e renomear o feudo não troca o dele.
 *
 * **A semente não entra na conta**, de propósito: a da Temporada é secreta até o fecho (D-27).
 */

const FIELDS = Object.keys(crestFields) as CrestFieldId[];
const METALS = Object.keys(crestMetals) as CrestMetalId[];
const PARTITIONS = Object.keys(crestPartitions) as CrestPartitionId[];
const FIGURES = Object.keys(crestFigures) as CrestFigureId[];

type Division = { partition: CrestPartitionId; field: CrestFieldId; other: CrestFieldId | null };

/** Todas as divisões do campo: com peça de metal, uma por esmalte; partidas, uma por par. */
const DIVISIONS: readonly Division[] = PARTITIONS.flatMap((partition) =>
  FIELDS.flatMap((field): Division[] =>
    crestPartitions[partition].second === 'metal'
      ? [{ partition, field, other: null }]
      : FIELDS.filter((other) => other !== field).map((other) => ({ partition, field, other })),
  ),
);

/** Quantos brasões diferentes existem. */
export const CREST_COUNT = DIVISIONS.length * METALS.length * FIGURES.length;

/** O embaralhamento final do MurmurHash3: cada bit da entrada mexe em todos os da saída. */
export function scramble(value: number): number {
  let mixed = value;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

/** O brasão de número `index` (de 0 a `CREST_COUNT - 1`), com a descrição por extenso. */
export function crestAt(index: number): CrestView {
  const figure = FIGURES[index % FIGURES.length]!;
  const rest = Math.floor(index / FIGURES.length);
  const metal = METALS[rest % METALS.length]!;
  return crestOf({ figure, metal, ...DIVISIONS[Math.floor(rest / METALS.length)]! });
}

/** Um brasão a partir das peças; sem `other`, a segunda cor é o metal que a figura não usa. */
export function crestOf({
  partition,
  field,
  other = null,
  figure,
  metal,
}: {
  partition: CrestPartitionId;
  field: CrestFieldId;
  other?: CrestFieldId | null;
  figure: CrestFigureId;
  metal: CrestMetalId;
}): CrestView {
  const second = other ?? METALS.find((candidate) => candidate !== metal)!;
  const secondLabel = other === null ? crestMetals[second as CrestMetalId] : crestFields[other];
  return {
    partition,
    figure,
    colors: { field, second, figure: metal },
    description: `${crestPartitions[partition].text
      .replace('{campo}', crestFields[field])
      .replace('{segunda}', secondLabel)
      .replace('{figura}', `${crestFigures[figure]} de ${crestMetals[metal]}`)}.`,
  };
}

export function crestView(foundedAtMs: number): CrestView {
  return crestAt(scramble(hashText(`brasao:${foundedAtMs}`)) % CREST_COUNT);
}
