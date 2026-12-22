import {
  BELL_TRUTHS,
  bellEndings,
  bellMistakes,
  bellRules,
  bellSheets,
  type BellSheet,
  type BellTruth,
} from '@lotg/content';

import { emit } from './chronicle';
import { calendarAt, DAY_MS, nextDayBoundary, YEAR_MS, yearOf } from './clock';
import { addMoraleEffect } from './morale';
import { reject } from './rejections';
import { sha256Words } from './secretSeed';
import type { GameEvent, GameState, Rejection } from './types';

/**
 * O mistério do Sino Submerso (v0.7, estado 50). Nada aqui sorteia: tudo já está decidido no
 * **envelope**, um segredo que o servidor dá a cada partida pessoal e que nunca sai na visão, em
 * evento, em recusa ou no resultado copiado. O mesmo estado dá sempre o mesmo futuro.
 *
 * - **A semente não serve de segredo:** a da partida pessoal é visível, e o código é público.
 * - **Sem envelope, o mistério não abre** e nada mais muda. É o caso da Temporada, arquivada antes do
 *   final, e de quem não o recebeu.
 * - **Uma folha por vez.** A seguinte espera a anterior ser anotada; a atrasada chega na virada do dia.
 * - Não dá ponto, recurso, Feito nem Legado; só a moral do final, igual para quem acerta e quem erra.
 */

const FIRM_COUNT = 2;

/** A verdade da partida. Só o motor a lê, e só para escolher textos e o final. */
export function bellTruth(envelope: string): BellTruth {
  return BELL_TRUTHS[sha256Words(`${envelope}:verdade`)[0]! % BELL_TRUTHS.length]!;
}

/**
 * A leitura de uma folha nesta partida. A pista firme nunca descarta a verdade; quando ela não fala da
 * verdade, o envelope escolhe qual das duas explicações erradas cai.
 */
export function bellReading(envelope: string, sheet: BellSheet): number {
  if (sheet.readings.length < FIRM_COUNT) {
    return 0;
  }
  const truth = bellTruth(envelope);
  const against = sheet.readings.findIndex((reading) => reading.discards === truth);
  return against === -1
    ? sha256Words(`${envelope}:folha:${sheet.number}`)[0]! % FIRM_COUNT
    : 1 - against;
}

const daysFor = (timeScale: number): readonly number[] =>
  timeScale >= 2
    ? bellRules.days.fast
    : timeScale > 0.75
      ? bellRules.days.normal
      : bellRules.days.slow;

const firstYear = (state: GameState) => Math.max(bellRules.firstYear, state.rules.bell);

/** A virada do dia em que a folha `number` pode chegar. */
function dueAt(state: GameState, number: number): number {
  const days = daysFor(state.settings.timeScale);
  const index = number - 1;
  const year = firstYear(state) + Math.floor(index / days.length);
  return (year - 1) * YEAR_MS + (days[index % days.length]! - 1) * DAY_MS;
}

export const openSheet = (state: GameState) =>
  state.bell.sheets.find((entry) => entry.note === null) ?? null;

/** Quem mergulha ou traz a notícia, decidido na chegada: o herói pode partir depois. */
function bearerOf(state: GameState, sheet: BellSheet): string | null {
  if (sheet.number === 10) {
    return state.guild.heroes.find((hero) => hero.status === 'idle')?.name ?? null;
  }
  if (sheet.number === 7) {
    const seen = Object.values(state.map.hexes).some(
      (hex) => hex.terrain === 'sanctuary' && hex.fog !== 'unknown',
    );
    return seen ? 'sanctuary' : null;
  }
  return null;
}

/** Devolve se chegou folha nova: nesse dia, a história do Conselho espera. */
export function turnBell(draft: GameState, atMs: number, events: GameEvent[]): boolean {
  const { bell } = draft;
  if (bell.envelope === null) {
    return false;
  }
  if (bell.order !== null) {
    if (bell.endedYear === null) {
      if (atMs >= bell.order.endsAtMs) endBell(draft, atMs, events);
    } else {
      turnScene(draft, atMs, events);
    }
    return false;
  }
  const next = bellSheets.find((sheet) => sheet.number === bell.sheets.length + 1);
  if (next === undefined || openSheet(draft) !== null || atMs < dueAt(draft, next.number)) {
    return false;
  }
  bell.sheets.push({
    number: next.number,
    year: yearOf(atMs),
    note: null,
    bearer: bearerOf(draft, next),
  });
  // O número é público. Qual das leituras saiu nunca vai no evento.
  emit(events, draft, atMs, 'bellSheetArrived', { sheet: next.number }, {}, next.chronicle);
  return true;
}

export function noteBellSheet(
  draft: GameState,
  number: unknown,
  noteId: unknown,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  const entry = openSheet(draft);
  const sheet = bellSheets.find((candidate) => candidate.number === entry?.number);
  if (entry === null || sheet === undefined || entry.number !== number) {
    return reject('BELL_NOT_OPEN');
  }
  const note = sheet.notes.find((candidate) => candidate.id === noteId);
  if (note === undefined) {
    return reject('INVALID_OPTION', { label: sheet.title });
  }
  entry.note = note.id;
  emit(events, draft, nowMs, 'bellSheetNoted', { sheet: sheet.number }, { carta: sheet.title });
  return null;
}

export const canDecideBell = (state: GameState): boolean =>
  state.bell.envelope !== null &&
  state.bell.order === null &&
  state.bell.sheets.some((entry) => entry.number >= bellRules.decisionSheet && entry.note !== null);

export function orderBell(
  draft: GameState,
  choice: unknown,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  if (!canDecideBell(draft)) {
    return reject('BELL_NOT_READY');
  }
  const truth = BELL_TRUTHS.find((candidate) => candidate === choice);
  if (truth === undefined) {
    return reject('INVALID_OPTION', { label: 'O sino' });
  }
  draft.bell.order = {
    choice: truth,
    endsAtMs: nextDayBoundary(nowMs) + (bellRules.endingDays - 1) * DAY_MS,
  };
  // A folha aberta, se havia, fica sem nota: quem decide antes não a lê.
  draft.bell.sheets = draft.bell.sheets.filter((entry) => entry.note !== null);
  emit(events, draft, nowMs, 'bellOrdered', { choice: truth });
  return null;
}

function endBell(draft: GameState, atMs: number, events: GameEvent[]): void {
  const { bell } = draft;
  const truth = bellTruth(bell.envelope!);
  const right = bell.order!.choice === truth;
  const ending = bellEndings[truth];
  bell.endedYear = yearOf(atMs);
  addMoraleEffect(draft, {
    id: 'bell',
    label: ending.title,
    amount: bellRules.morale.amount,
    untilMs: atMs + bellRules.morale.durationDays * DAY_MS,
  });
  emit(
    events,
    draft,
    atMs,
    'bellEnded',
    { morale: bellRules.morale.amount, moraleDays: bellRules.morale.durationDays },
    { titulo: right ? ending.honor : bellMistakes[bell.order!.choice].honor },
    ending.chronicle,
  );
}

/** Uma cena por ano, no verão, até a terceira. */
function turnScene(draft: GameState, atMs: number, events: GameEvent[]): void {
  const { bell } = draft;
  const { year, dayOfYear } = calendarAt(atMs);
  if (bell.scenes < 3 && year > bell.endedYear! + bell.scenes && dayOfYear >= bellRules.sceneDay) {
    bell.scenes += 1;
    emit(events, draft, atMs, 'bellScene', { scene: bell.scenes });
  }
}

/** A linha do lago no fim do ano, para a Crônica do Ano; antes do fecho, como os quadros. */
export function closeBellYear(draft: GameState, year: number, atMs: number, events: GameEvent[]) {
  const { envelope, endedYear } = draft.bell;
  if (envelope === null || endedYear === null || year <= endedYear) {
    return;
  }
  const { yearly } = bellEndings[bellTruth(envelope)];
  emit(
    events,
    draft,
    atMs,
    'bellYear',
    { year },
    {},
    yearly[(year - endedYear - 1) % yearly.length],
  );
}
