import {
  choiceMarks,
  MARK_SOURCES,
  stories,
  terrains,
  type ChoiceMark,
  type ChroniclePlaceholder,
  type Story,
} from '@lotg/content';

import { yearOf } from './clock';
import type { GameState } from './types';

/**
 * As escolhas que o Conselho lembra. Separado de `stories.ts` porque o Conselho grava a marca e a
 * história usa os efeitos do Conselho: juntos, os dois módulos se importariam em círculo.
 */
export type Memory = { readonly marks: readonly ChoiceMark[]; readonly stories: readonly Story[] };
export const MEMORY: Memory = { marks: choiceMarks, stories };

/** A marca que esta opção deixa, se deixa. */
export function markOf(cardId: string, optionId: string, memory: Memory = MEMORY): string | null {
  return (
    memory.marks.find((mark) => mark.cardId === cardId && mark.optionId === optionId)?.id ?? null
  );
}

/** Grava a escolha; refeita em outro ano, continua com o primeiro. */
export function recordMark(
  draft: GameState,
  cardId: string,
  optionId: string,
  atMs: number,
  memory: Memory = MEMORY,
  names: string[] = [],
): void {
  const id = markOf(cardId, optionId, memory);
  const { marks } = draft.council;
  if (id !== null && !marks.some((mark) => mark.id === id)) {
    marks.push({ id, year: yearOf(atMs), names });
  }
}

/**
 * As palavras que a leitura de uma marca pode citar. O posto sai com o nome de agora, e só na visão
 * do dono: por isso `forOwner` (roadmap da v0.6, E-11).
 */
export function markWords(
  state: GameState,
  markId: string,
  forOwner: boolean,
  memory: Memory = MEMORY,
): Partial<Record<ChroniclePlaceholder | 'posto', string>> {
  const source = memory.marks.find((mark) => mark.id === markId)?.cardId ?? '';
  const names = state.council.marks.find((mark) => mark.id === markId)?.names ?? [];
  if (!Object.hasOwn(MARK_SOURCES, source)) {
    return {};
  }
  const keys = MARK_SOURCES[source as keyof typeof MARK_SOURCES];
  if (source === 'outpost') {
    const post = state.map.outposts.find((entry) => entry.id === names[0]);
    return forOwner && post !== undefined
      ? { posto: post.name ?? terrains[state.map.hexes[post.hex]!.terrain].label }
      : {};
  }
  return Object.fromEntries(keys.map((key, index) => [key, names[index] ?? '']));
}
