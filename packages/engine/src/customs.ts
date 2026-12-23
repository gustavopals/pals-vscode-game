import {
  academyRules,
  lessons,
  type Lesson,
  type LessonId,
  type Ratio,
  relics,
  type SeasonDef,
  type SeasonId,
} from '@lotg/content';

import { seasonAt, yearOf, YEAR_MS } from './clock';
import type { GameState, ProductionBuildingId } from './types';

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

const NEUTRAL: Ratio = { num: 1, den: 1 };

/**
 * O centeio só conta no ano que ele já encontrou semeado: quem o aprende no meio do ano não paga a
 * primavera e também não colhe no inverno.
 */
export function ryeSown(state: GameState): boolean {
  const spring = customAt(state, 'spring');
  return (
    spring?.lesson.id === 'winterRye' &&
    spring.since.sinceMs <= (yearOf(state.lastProcessedAt) - 1) * YEAR_MS
  );
}

/** O que os costumes mudam na produção de um edifício naquela estação; `null` quando nada. */
export function customProduction(
  state: GameState,
  building: ProductionBuildingId,
  season: SeasonDef,
): { lesson: Lesson; ratio: Ratio } | null {
  if (state.academy.learned.length === 0) return null;
  const { winterRye, salting } = academyRules;
  if (building === 'farm' && (season.id === 'spring' || season.id === 'winter')) {
    return ryeSown(state) ? { lesson: lessonOf('winterRye')!, ratio: winterRye[season.id] } : null;
  }
  return building === 'goldMine' && season.id === 'summer' && customHeld(state, 'salting')
    ? { lesson: lessonOf('salting')!, ratio: salting.gold }
    : null;
}

/**
 * A Salga e a Pedra de Sal guardam a mesma comida: vale a que guarda mais, com o nome dela, para a
 * conta da tela. Ter as duas nunca dá menos espaço do que ter uma só.
 */
export function foodCapacityFactor(
  state: GameState,
  saltStone: boolean,
): { ratio: Ratio; label: string } | null {
  const stone = saltStone
    ? { ratio: relics.saltStone.foodCapacity, label: relics.saltStone.label }
    : null;
  if (!customHeld(state, 'salting')) return stone;
  const salted = {
    ratio: academyRules.salting.foodCapacity,
    label: lessonOf('salting')!.label,
  };
  return stone === null || lessRatio(stone.ratio, salted.ratio) === stone.ratio ? salted : stone;
}

/** Família viaja devagar fora da primavera. */
export const recruitmentFactor = (state: GameState, season: SeasonDef): Ratio =>
  season.id !== 'spring' && customHeld(state, 'families') ? academyRules.families.slower : NEUTRAL;

export function rebuilding(state: GameState): boolean {
  const until = state.settlement.reconstructionUntilMs;
  return until !== null && state.lastProcessedAt < until;
}

/** Obra começada agora é de taipa. Na Reconstrução vale só o desconto dela. */
export const rammedEarthNow = (state: GameState): boolean =>
  customHeld(state, 'rammedEarth') &&
  seasonAt(state.lastProcessedAt).id === 'spring' &&
  !rebuilding(state);

const lessRatio = (a: Ratio, b: Ratio): Ratio => (b.num * a.den < a.num * b.den ? b : a);

/**
 * O fator da lenha. O Manto e a Panela comum poupam a mesma coisa, e vale o melhor dos dois.
 */
export function firewoodFactor(state: GameState, cloaked: boolean): Ratio {
  let factor = NEUTRAL;
  if (cloaked) factor = relics.wintersCloak.firewood;
  if (customHeld(state, 'commonPot')) factor = lessRatio(factor, academyRules.commonPot.firewood);
  return factor;
}
