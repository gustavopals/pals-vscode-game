import {
  academyRules,
  chronicleTemplates,
  featRules,
  lessons,
  type LongFeatId,
  longFeats,
  longFeatTexts,
  SEASON_IDS,
  yearChronicleTexts,
} from '@lotg/content';

import { yearsHeld } from './academy';
import { emit } from './chronicle';
import { YEAR_MS } from './clock';
import { joinList } from './format';
import type { FeatView, GameEvent, GameState, Hero } from './types';

/**
 * Os Feitos longos (v0.7, Fase D; ADR 0029): contam anos, e não cliques, e não dão ponto. Leem o
 * passado que o estado já guarda; o que ele não guarda conta do estado 53 em diante. Cada um sai uma
 * vez por partida, e só de `rules.academy` em diante.
 */
type Progress = { current: number; total: number };

/** Os resultados dos Cercos, ano a ano: `undefined` onde não houve. */
const sieges = (state: GameState): Array<number | undefined> =>
  Array.from({ length: state.clock.year }, (_, i) => state.stats[`siegeResult:${i + 1}`]);
const won = (result: number | undefined): boolean => result !== undefined && result > 0;

/** A maior sequência de anos vencidos e, para a tela, a que ainda corre. */
function winsInARow(state: GameState): { best: number; running: number } {
  let best = 0;
  let running = 0;
  const results = sieges(state);
  for (const [index, result] of results.entries()) {
    // O Cerco deste ano ainda não veio: a sequência continua de pé.
    if (result === undefined && index === results.length - 1) break;
    running = won(result) ? running + 1 : 0;
    best = Math.max(best, running);
  }
  return { best, running };
}

const falls = (state: GameState): number => sieges(state).filter((result) => result === 0).length;

function stoodAgain(state: GameState): boolean {
  let fallen = 0;
  for (const result of sieges(state)) {
    if (won(result) && fallen >= featRules.fallsBefore) return true;
    if (result === 0) fallen += 1;
  }
  return false;
}

/** Quem serve há mais tempo; no empate, o primeiro da lista. */
function eldest(state: GameState): Hero | null {
  return state.guild.heroes.reduce<Hero | null>(
    (best, hero) => (best === null || hero.joinedAtMs < best.joinedAtMs ? hero : best),
    null,
  );
}

const yearsServed = (state: GameState, hero: Hero): number =>
  Math.floor((state.lastProcessedAt - hero.joinedAtMs) / YEAR_MS);

function storiesAnswered(state: GameState): number {
  const { told, open } = state.council.stories;
  const letters = state.neighbors.letters.filter((letter) => letter.optionId !== null).length;
  return told.length - open.length + letters;
}

const seasonOfLesson = (id: string) => lessons.find((lesson) => lesson.id === id)?.season;

/** Há lição para as quatro estações: sem isso o Feito não pode ser ganho e não se mostra. */
const windowsPossible = SEASON_IDS.every((season) =>
  lessons.some((lesson) => lesson.season === season),
);

/** Janelas ocupadas desde antes de `sinceMs`: a troca não deixa vão. */
const windowsSince = (state: GameState, sinceMs: number): number =>
  SEASON_IDS.filter((season) =>
    state.academy.learned.some(
      (entry) => entry.sinceMs <= sinceMs && seasonOfLesson(entry.id) === season,
    ),
  ).length;

const longestCustom = (state: GameState): number =>
  Math.max(
    0,
    ...state.academy.learned
      .filter((entry) => entry.untilMs === null)
      .map((entry) => yearsHeld(entry.sinceMs, state.lastProcessedAt)),
  );

/** Quanto falta, para a tela; `null` em quem não se conta. */
function progressOf(state: GameState, id: LongFeatId): Progress | null {
  const of = (current: number, total: number) => ({ current: Math.min(current, total), total });
  switch (id) {
    case 'threeWinters':
      return of(winsInARow(state).running, featRules.wonInARow);
    case 'standingAgain':
      return of(falls(state), featRules.fallsBefore);
    case 'settledAccounts':
      return null;
    case 'reservedSeat': {
      const hero = eldest(state);
      return of(hero === null ? 0 : yearsServed(state, hero), featRules.heroYears);
    }
    case 'whoListens':
      return of(storiesAnswered(state), featRules.storiesAnswered);
    case 'lordsWord':
      return of(state.stats.promisesKept ?? 0, featRules.promisesKept);
    case 'fourWindows':
      return of(windowsSince(state, state.lastProcessedAt), featRules.windows);
    case 'houseCustom':
      return of(longestCustom(state), featRules.customYears);
  }
}

/** O que já está feito, pelo estado. `settledAccounts` só se vê na hora (`settleSiegeFeats`). */
function done(state: GameState, id: LongFeatId): boolean {
  switch (id) {
    case 'threeWinters':
      return winsInARow(state).best >= featRules.wonInARow;
    case 'standingAgain':
      return stoodAgain(state);
    case 'settledAccounts':
      return false;
    case 'fourWindows':
      // Chamado na virada: o ano que acabou inteiro.
      return windowsSince(state, state.lastProcessedAt - YEAR_MS) >= featRules.windows;
    default: {
      const progress = progressOf(state, id)!;
      return progress.current >= progress.total;
    }
  }
}

const open = (state: GameState): boolean => state.clock.year >= state.rules.academy;
const key = (id: LongFeatId): string => `house:${id}`;
const missing = (state: GameState, id: LongFeatId): boolean => state.stats[key(id)] === undefined;

function earn(
  draft: GameState,
  id: LongFeatId,
  atMs: number,
  events: GameEvent[],
  names: { rival?: string; heroi?: string } = {},
): void {
  if (!open(draft) || !missing(draft, id)) return;
  const feat = longFeats.find((entry) => entry.id === id)!;
  draft.stats[key(id)] = 1;
  const { year } = draft.clock;
  emit(
    events,
    draft,
    atMs,
    'featEarned',
    { year, id, label: feat.label, section: yearChronicleTexts.collection },
    { ano: year, feito: feat.label, ...names },
    `${chronicleTemplates.featEarned} ${'chronicle' in feat ? feat.chronicle : feat.phrase}`,
  );
}

const earnIfDone = (
  draft: GameState,
  ids: readonly LongFeatId[],
  atMs: number,
  events: GameEvent[],
): void => {
  for (const id of ids) {
    if (open(draft) && missing(draft, id) && done(draft, id)) {
      earn(draft, id, atMs, events, id === 'reservedSeat' ? { heroi: eldest(draft)!.name } : {});
    }
  }
};

/** Depois do resultado do Cerco; `avenged` é o rival que caiu devendo a Queda do ano anterior. */
export function settleSiegeFeats(
  draft: GameState,
  avenged: string | null,
  atMs: number,
  events: GameEvent[],
): void {
  earnIfDone(draft, ['threeWinters', 'standingAgain'], atMs, events);
  if (avenged !== null) earn(draft, 'settledAccounts', atMs, events, { rival: avenged });
}

export const settleStoryFeat = (draft: GameState, atMs: number, events: GameEvent[]): void =>
  earnIfDone(draft, ['whoListens'], atMs, events);

/** Uma Promessa cumprida: conta sempre, e o Feito sai na quinta. */
export function countPromise(draft: GameState, atMs: number, events: GameEvent[]): void {
  draft.stats.promisesKept = (draft.stats.promisesKept ?? 0) + 1;
  earnIfDone(draft, ['lordsWord'], atMs, events);
}

/**
 * Na virada do ano, com o ano novo já aberto. No primeiro ano da regra, o que uma partida antiga já
 * tinha feito sai junto, em uma linha só.
 */
export function turnLongFeats(draft: GameState, atMs: number, events: GameEvent[]): void {
  if (draft.clock.year !== draft.rules.academy) {
    earnIfDone(draft, ['reservedSeat', 'fourWindows', 'houseCustom'], atMs, events);
    return;
  }
  const found = longFeats.filter(({ id }) => missing(draft, id) && done(draft, id));
  if (found.length === 0) return;
  for (const { id } of found) draft.stats[key(id)] = 1;
  emit(
    events,
    draft,
    atMs,
    'featsRemembered',
    { year: draft.clock.year, ids: found.map(({ id }) => id).join(',') },
    { feito: joinList(found.map(({ label }) => label)) },
  );
}

/** Os que a coleção mostra: nada antes da regra, e o rumor só depois da segunda Queda. */
export function longFeatViews(state: GameState): FeatView[] {
  if (!open(state)) return [];
  const { academy } = state.rules;
  return longFeats.flatMap((feat) => {
    const { id, label, phrase, visibility } = feat;
    const earned = !missing(state, id);
    if (!earned && visibility === 'rumor' && falls(state) < featRules.fallsBefore - 1) return [];
    if (!earned && id === 'fourWindows' && !windowsPossible) return [];
    // Quem entrou na regra no meio do caminho lê desde que ano a conta corre.
    const description =
      'counts' in feat && academy > academyRules.firstYear
        ? longFeatTexts.since
            .replace('{descricao}', feat.description)
            .replace('{ano}', String(academy - 1))
        : feat.description;
    const progress = progressOf(state, id);
    return [
      {
        id,
        label,
        description,
        scoring: false,
        scope: 'house' as const,
        earned,
        ...(earned ? { phrase } : {}),
        ...(progress === null
          ? {}
          : { progress: earned ? { ...progress, current: progress.total } : progress }),
      },
    ];
  });
}
