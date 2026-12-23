import {
  academyRules,
  lessons,
  type Lesson,
  type LessonId,
  type Ratio,
  relics,
  type SeasonId,
} from '@lotg/content';

import type { GameState } from './types';

/**
 * Os costumes da Academia em vigor (v0.7, Fase D; ADR 0029): só leitura do estado, para as regras
 * que eles mudam (a batalha, a lenha, a obra, a Queda) não importarem as ordens da Academia.
 */
export type LearnedLesson = GameState['academy']['learned'][number];

export const lessonOf = (id: string): Lesson | null =>
  lessons.find((lesson) => lesson.id === id) ?? null;

/** O costume de um lugar: a última lição daquela estação, enquanto ninguém a trocou. */
export function customAt(
  state: GameState,
  season: SeasonId,
): { lesson: Lesson; since: LearnedLesson } | null {
  for (const since of state.academy.learned) {
    const lesson = since.untilMs === null ? lessonOf(since.id) : null;
    if (lesson !== null && lesson.season === season) {
      return { lesson, since };
    }
  }
  return null;
}

export const customHeld = (state: GameState, id: LessonId): boolean =>
  state.academy.learned.some((entry) => entry.id === id && entry.untilMs === null);

/** As valas valem em uma onda só; depois dela estão cheias. */
export const ditchesAt = (state: GameState, wave: number | undefined): boolean =>
  wave === academyRules.ditches.wave && customHeld(state, 'ditches');

const lessRatio = (a: Ratio, b: Ratio): Ratio => (b.num * a.den < a.num * b.den ? b : a);

/**
 * O fator da lenha. O Manto e a Panela comum poupam a mesma coisa, e vale o melhor dos dois.
 */
export function firewoodFactor(state: GameState, cloaked: boolean): Ratio {
  let factor: Ratio = { num: 1, den: 1 };
  if (cloaked) factor = relics.wintersCloak.firewood;
  if (customHeld(state, 'commonPot')) factor = lessRatio(factor, academyRules.commonPot.firewood);
  return factor;
}
