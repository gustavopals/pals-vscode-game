import {
  academyRules,
  academyTexts,
  buildings,
  eveningTales,
  type Lesson,
  lessons,
  namingTeacher,
  type SeasonId,
  SEASON_IDS,
} from '@lotg/content';

import { bondOf, recordJourney } from './bonds';
import { recordMark } from './choiceMarks';
import { emit } from './chronicle';
import { calendarAt, DAY_MS, seasonAt, yearOf } from './clock';
import { amountsData, missingResources, payResources } from './construction';
import { costView } from './costView';
import { showCustom } from './customNews';
import { companyView } from './company';
import { customAt, customHeld, lessonOf, rebuilding, ryeSown } from './customs';
import { mapDone } from './mapTurn';
import { grantXp } from './outcomes';
import { reject } from './rejections';
import { relicIsActive } from './relics';
import { storable, storeResource } from './storage';
import type {
  AcademyView,
  GameEvent,
  GameState,
  Hero,
  LessonFaceView,
  Rejection,
  RejectionCode,
} from './types';
import { MILLI, realSecondsCeil, scaleDown } from './units';
import { firesNotice, vowIsActive } from './vows';

/**
 * A Academia (v0.7, Fase D; ADR 0029): pedir, cancelar e terminar uma lição, os serões do inverno e
 * a visão. O que cada costume muda mora na regra que ele muda (`customs.ts`). Nada aqui sorteia.
 */

const academyOpen = (state: GameState): boolean => state.clock.year >= state.rules.academy;
const built = (state: GameState): boolean => state.settlement.buildings.academy > 0;

function lessonsLeft(state: GameState, year: number): number {
  const { active, learned } = state.academy;
  const { fastPace, lessonsPerYear } = academyRules;
  const total = state.settings.timeScale >= fastPace ? lessonsPerYear.fast : lessonsPerYear.slow;
  const taken = learned.filter((entry) => entry.year === year).length;
  return Math.max(0, total - taken - (active?.year === year ? 1 : 0));
}

const taughtBefore = (state: GameState, id: string): boolean =>
  state.academy.learned.some((entry) => entry.id === id);

/** Em ouro inteiro: o da vez, e a metade para quem já aprendeu. */
function priceOf(state: GameState, id: string): number {
  const { gold, relearn } = academyRules;
  const full = gold[Math.min(state.academy.learned.length, gold.length - 1)]!;
  return taughtBefore(state, id) ? Math.floor((full * relearn.num) / relearn.den) : full;
}

function blocked(state: GameState, lesson: Lesson, nowMs: number): Rejection | null {
  if (!academyOpen(state)) return reject('ACADEMY_YEAR', { count: state.rules.academy });
  if (!built(state)) return reject('ACADEMY_REQUIRED');
  if (state.academy.active !== null) return reject('LESSON_UNDERWAY');
  if (customHeld(state, lesson.id)) return reject('LESSON_IN_USE');
  // Vale o Voto do ano em que a lição termina, que pode já estar escolhido para o próximo.
  const endsAtMs = nowMs + academyRules.lessonDays * DAY_MS;
  if (lesson.id === 'decoyFires' && vowIsActive(state, 'cunningHorde', endsAtMs)) {
    return reject('LESSON_VOW');
  }
  if (lessonsLeft(state, yearOf(nowMs)) === 0) return reject('LESSONS_SPENT');
  const missing = missingResources(state, { gold: priceOf(state, lesson.id) });
  return missing === null ? null : reject('INSUFFICIENT_RESOURCES', { missing });
}

export function startLesson(
  draft: GameState,
  lessonId: unknown,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  const lesson = typeof lessonId === 'string' ? lessonOf(lessonId) : null;
  if (lesson === null) return reject('INVALID_LESSON');
  const reason = blocked(draft, lesson, nowMs);
  if (reason !== null) return reason;
  const paid = priceOf(draft, lesson.id);
  payResources(draft, { gold: paid });
  const again = taughtBefore(draft, lesson.id);
  draft.academy.active = {
    id: lesson.id,
    year: yearOf(nowMs),
    startedAtMs: nowMs,
    endsAtMs: nowMs + academyRules.lessonDays * DAY_MS,
    paid,
  };
  emit(
    events,
    draft,
    nowMs,
    'lessonStarted',
    { lessonId: lesson.id, ...amountsData('spent', { gold: paid }) },
    { licao: lesson.label },
    again ? namingTeacher(academyTexts.back, lesson.teacher) : lesson.arrival,
  );
  return null;
}

/** Devolve 80% do ouro e a vez do ano. */
export function cancelLesson(
  draft: GameState,
  lessonId: unknown,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  const { active } = draft.academy;
  if (active === null || active.id !== lessonId) return reject('LESSON_NOT_UNDERWAY');
  const refund = scaleDown(active.paid * MILLI, academyRules.cancelRefund);
  const stored = storeResource(draft, 'gold', refund);
  draft.academy.active = null;
  const lesson = lessonOf(active.id);
  emit(
    events,
    draft,
    nowMs,
    'lessonCancelled',
    {
      lessonId: active.id,
      ...amountsData('gained', { gold: stored / MILLI }),
      ...amountsData('lost', { gold: (refund - stored) / MILLI }),
    },
    {},
    namingTeacher(academyTexts.cancelled, lesson?.teacher ?? { name: '', about: '' }),
  );
  return null;
}

export const nextLessonEndAt = (state: GameState): number | null =>
  state.academy.active?.endsAtMs ?? null;

/**
 * O fim da lição: o costume vale neste instante, e quem ensinou o anterior se despede. Vem depois
 * dos postos e antes da forja; na virada do ano, só depois do fecho do ano que acabou.
 */
export function finishLesson(draft: GameState, atMs: number, events: GameEvent[]): void {
  const { active } = draft.academy;
  if (active === null || active.endsAtMs > atMs) return;
  draft.academy.active = null;
  const lesson = lessonOf(active.id);
  // Uma lição que o conteúdo deixou de ter não ocupa lugar nenhum.
  if (lesson === null) return;
  const again = taughtBefore(draft, lesson.id);
  const before = customAt(draft, lesson.season);
  if (before !== null) before.since.untilMs = atMs;
  draft.academy.learned.push({ id: lesson.id, year: active.year, sinceMs: atMs, untilMs: null });
  emit(
    events,
    draft,
    atMs,
    'lessonLearned',
    { lessonId: lesson.id },
    { licao: lesson.label },
    again ? namingTeacher(academyTexts.relearned, lesson.teacher) : lesson.learned,
  );
  if (before === null) return;
  if (before.lesson.id === 'evenings') draft.academy.evenings = null;
  if (before.lesson.id === 'families') draft.academy.families = 0;
  recordMark(draft, `lesson:${before.lesson.id}`, 'left', atMs);
  emit(
    events,
    draft,
    atMs,
    'teacherLeft',
    { lessonId: before.lesson.id },
    {},
    before.lesson.farewell,
  );
}

const atHome = (hero: Hero): boolean => hero.status === 'idle' || hero.status === 'injured';

/** Quem pôs o pé na estrada neste inverno já não conta; comandar no Cerco é estar em casa. */
export function settleEvenings(draft: GameState): void {
  const { academy, guild } = draft;
  if (academy.evenings !== null) {
    academy.evenings = academy.evenings.filter((id) =>
      guild.heroes.some((hero) => hero.id === id && atHome(hero)),
    );
  }
}

/** O começo do inverno: anota quem está em casa para o primeiro serão. */
export function openEvenings(draft: GameState, atMs: number, events: GameEvent[]): void {
  if (!customHeld(draft, 'evenings')) return;
  draft.academy.evenings = draft.guild.heroes.filter(atHome).map((hero) => hero.id);
  showCustom(draft, 'evenings', atMs, events);
}

/**
 * Os dois que mais serões e viagens já dividiram sem decidir o laço; no empate, os mais antigos. Quem
 * já tem par fica de fora: `settleBonds` nunca lhe abriria outra história.
 */
function eveningPair(draft: GameState, heroes: readonly Hero[]): Hero[] {
  let best: { pair: Hero[]; journeys: number } | null = null;
  const free = heroes.filter((hero) => bondOf(draft, hero.id) === null);
  for (const [index, first] of free.entries()) {
    for (const second of free.slice(index + 1)) {
      const bond = draft.guild.bonds.find(
        ({ heroIds }) => heroIds.includes(first.id) && heroIds.includes(second.id),
      );
      if (bond !== undefined && bond.status !== 'new') continue;
      const journeys = bond?.journeys ?? 0;
      if (best === null || journeys > best.journeys) best = { pair: [first, second], journeys };
    }
  }
  return best?.pair ?? [];
}

/** O fim do inverno, antes do fecho do ano: a história, a experiência e a convivência. */
export function closeEvenings(draft: GameState, atMs: number, events: GameEvent[]): void {
  if (draft.academy.evenings === null) return;
  settleEvenings(draft);
  const present = draft.academy.evenings;
  draft.academy.evenings = null;
  const heroes = draft.guild.heroes.filter((hero) => present.includes(hero.id));
  const { year } = draft.clock;
  emit(
    events,
    draft,
    atMs,
    'eveningTale',
    { year, heroes: heroes.length },
    {},
    eveningTales[(year - 1) % eveningTales.length],
  );
  grantXp(draft, heroes, academyRules.evenings.xp, atMs, events);
  const pair = eveningPair(draft, heroes);
  const mood = draft.guild.bonds.find((bond) =>
    pair.length === 2 ? pair.every((hero) => bond.heroIds.includes(hero.id)) : false,
  )?.mood;
  if (pair.length === 2) recordJourney(draft, pair, mood === 'sour');
}

// ——— A visão ————————————————————————————————————————————————————————————————————————

const faceOf = ({ id, season, label, teacher, effect, price, saying }: Lesson): LessonFaceView => ({
  id,
  season,
  label,
  teacher: { name: teacher.name, about: teacher.about },
  effect,
  price,
  saying,
});

const spoken = (text: string, lesson: Lesson, year?: number): string =>
  namingTeacher(text, lesson.teacher)
    .replace('{licao}', lesson.label)
    .replace('{ano}', String(year));

/** Viradas de ano que o costume já atravessou: o Feito Costume da Casa conta as mesmas. */
export const yearsHeld = (sinceMs: number, atMs: number): number => yearOf(atMs) - yearOf(sinceMs);

/** O que a lição tem de saber de quem a escolhe, ou por que o costume não age. */
function noticeOf(state: GameState, lesson: Lesson): string | null {
  if (lesson.id === 'commonPot' && relicIsActive(state, 'wintersCloak')) return academyTexts.cloak;
  if (lesson.id === 'winterRye') return ryeSown(state) ? null : academyTexts.nextSpring;
  if (lesson.id === 'rammedEarth') return rebuilding(state) ? academyTexts.reconstruction : null;
  if (lesson.id === 'scouts') return mapDone(state) ? academyTexts.mapDone : null;
  if (lesson.id === 'salting') {
    return relicIsActive(state, 'saltStone') ? academyTexts.saltStone : null;
  }
  const winter = seasonAt(state.lastProcessedAt).id === 'winter';
  if (lesson.id === 'evenings' && winter && state.academy.evenings === null) {
    return academyTexts.nextWinter;
  }
  if (lesson.id !== 'decoyFires') return null;
  const learning = customHeld(state, lesson.id) ? 0 : academyRules.lessonDays * DAY_MS;
  return firesNotice(state, state.lastProcessedAt + learning);
}

function replacesText(state: GameState, season: SeasonId): string | null {
  const now = customAt(state, season);
  if (now === null) return null;
  const tradition =
    yearsHeld(now.since.sinceMs, state.lastProcessedAt) >= academyRules.traditionYears;
  return [
    spoken(academyTexts.replaces, now.lesson),
    ...(tradition ? [spoken(academyTexts.replacesTradition, now.lesson)] : []),
  ].join(' ');
}

const options = (state: GameState) =>
  lessons
    .filter((lesson) => !customHeld(state, lesson.id) && state.academy.active?.id !== lesson.id)
    .map((lesson) => ({ lesson, block: blocked(state, lesson, state.lastProcessedAt) }));

/**
 * Hoje lembra da Academia só no meio do ano, depois dos Votos e com o caderno do sino em dia. Sem
 * a casa, lembra dela; com a casa, quando há lição que caiba no bolso e na conta do ano.
 */
export function academyReminder(state: GameState): string | null {
  const now = state.lastProcessedAt;
  const { dayOfYear } = calendarAt(now);
  const { from, to } = academyRules.reminderDays;
  if (
    !academyOpen(state) ||
    dayOfYear < from ||
    dayOfYear > to ||
    state.vows.closesAtMs > now ||
    state.bell.sheets.some((sheet) => sheet.note === null)
  ) {
    return null;
  }
  if (built(state)) {
    return options(state).some(({ block }) => block === null) ? academyTexts.reminder : null;
  }
  const needed = buildings.academy.requires.townHall ?? 0;
  const works = [...state.settlement.constructionQueues, ...state.settlement.planned];
  return state.settlement.buildings.townHall >= needed &&
    !works.some((entry) => entry?.building === 'academy')
    ? academyTexts.reminderUnbuilt
    : null;
}

/** Ausente antes do ano em que a Academia abre. */
export function academyView(state: GameState): AcademyView | undefined {
  if (!academyOpen(state)) return undefined;
  const now = state.lastProcessedAt;
  const { timeScale } = state.settings;
  const { active, learned } = state.academy;
  const teaching = active === null ? null : lessonOf(active.id);
  const refund =
    active === null
      ? 0
      : storable(state, 'gold', scaleDown(active.paid * MILLI, academyRules.cancelRefund));
  const seconds = realSecondsCeil(academyRules.lessonDays * DAY_MS, timeScale);
  const company = companyView(state);
  return {
    built: built(state),
    text: !built(state)
      ? academyTexts.unbuilt
      : teaching === null
        ? academyTexts.description
        : spoken(academyTexts.underway, teaching),
    lessonsLeft: lessonsLeft(state, yearOf(now)),
    windows: SEASON_IDS.map((season) => {
      const held = customAt(state, season);
      const base = { season, label: academyTexts.windows[season] };
      if (held === null) {
        const text = lessons.some((lesson) => lesson.season === season)
          ? academyTexts.empty
          : academyTexts.notYet;
        return { ...base, text, custom: null };
      }
      const { lesson, since } = held;
      const sinceYear = yearOf(since.sinceMs);
      const years = yearsHeld(since.sinceMs, now);
      const tradition = years >= academyRules.traditionYears;
      return {
        ...base,
        text: spoken(tradition ? academyTexts.tradition : academyTexts.custom, lesson, sinceYear),
        custom: { ...faceOf(lesson), sinceYear, years, tradition, notice: noticeOf(state, lesson) },
      };
    }),
    active:
      active === null || teaching === null
        ? null
        : {
            ...faceOf(teaching),
            endsInSeconds: realSecondsCeil(active.endsAtMs - now, timeScale),
            totalSeconds: realSecondsCeil(active.endsAtMs - active.startedAtMs, timeScale),
            refundGold: refund / MILLI,
            replaces: replacesText(state, teaching.season),
          },
    options: built(state)
      ? options(state).map(({ lesson, block }) => ({
          ...faceOf(lesson),
          cost: costView(state, { gold: priceOf(state, lesson.id) }),
          durationSeconds: seconds,
          known: taughtBefore(state, lesson.id),
          replaces: replacesText(state, lesson.season),
          notice: noticeOf(state, lesson),
          blockedCode: (block?.code ?? null) as RejectionCode | null,
          blockedReason: block?.message ?? null,
        }))
      : [],
    gallery: learned.flatMap((entry) => {
      const lesson = lessonOf(entry.id);
      return lesson === null || entry.untilMs === null
        ? []
        : [
            {
              id: lesson.id,
              season: lesson.season,
              label: lesson.label,
              teacher: lesson.teacher.name,
              fromYear: yearOf(entry.sinceMs),
              toYear: yearOf(entry.untilMs),
            },
          ];
    }),
    ...(company === undefined ? {} : { company }),
    reminder: academyReminder(state),
  };
}
