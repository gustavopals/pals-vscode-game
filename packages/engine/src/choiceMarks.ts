import { choiceMarks, stories, type ChoiceMark, type Story } from '@lotg/content';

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
): void {
  const id = markOf(cardId, optionId, memory);
  const { marks } = draft.council;
  if (id !== null && !marks.some((mark) => mark.id === id)) {
    marks.push({ id, year: yearOf(atMs) });
  }
}
