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
 * O brasão do feudo (ADR 0023), calculado na visão a partir da semente: sem sorteio, sem estado e
 * sem mudar nada da partida. Renomear o feudo não o troca, e o nome de fundação não fica no
 * estado, então o nome não entra na conta.
 *
 * **A semente da Temporada continua escondida (D-27).** O brasão é um número entre 0 e
 * `CREST_COUNT - 1`: quem o vê, quantas vezes for e com quantas contas for, aprende no máximo
 * log2(CREST_COUNT) bits (menos de 11), e a semente da Temporada tem 96. Todos os feudos da mesma
 * Temporada têm o mesmo brasão, então entrar com outra conta não acrescenta nada; se o nome
 * entrasse na conta, cada conta nova daria mais bits.
 *
 * Também não ajuda a prever sorteios. Os fluxos do motor saem de `hashText(seed + ':' + nome)`,
 * que continua de um estado de 32 bits comum a todos eles. Aqui o texto começa por outro prefixo
 * (`brasao:` antes da semente), o que parte de outro estado, e `scramble` espalha os 32 bits antes
 * da redução: sem ela, os bits baixos do FNV-1a, que só dependem de bits baixos, passariam direto.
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

/** Quantos brasões diferentes existem: é também o teto do que um brasão diz sobre a semente. */
export const CREST_COUNT = DIVISIONS.length * METALS.length * FIGURES.length;

/** O embaralhamento final do MurmurHash3: cada bit da entrada mexe em todos os da saída. */
function scramble(value: number): number {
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
  const { partition, field, other } = DIVISIONS[Math.floor(rest / METALS.length)]!;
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

export function crestView(seed: string): CrestView {
  return crestAt(scramble(hashText(`brasao:${seed}`)) % CREST_COUNT);
}
