import {
  collectionFeats,
  yearChronicleTexts,
  type ChroniclePlaceholder,
  type CollectionFeatId,
  chronicleTemplates,
} from '@lotg/content';

import { calendarAt, ofSeason, seasonWithArticle } from './clock';
import { recordScarcityForFeat, resolvedFeatStreak, rumorStarted } from './featStreaks';
import type { GameEvent, GameEventType, GameState } from './types';
import { recordYearEvent } from './yearStats';

type PhraseParams = Partial<Record<ChroniclePlaceholder, string | number>>;

/**
 * Frase da Crônica de um evento, a partir do modelo em `@lotg/content` e do calendário.
 * `template` troca o modelo do tipo por outro do conteúdo (a obra que ergue um edifício do zero).
 */
export function narrate(
  type: GameEventType,
  state: GameState,
  atMs: number,
  params: PhraseParams = {},
  template: string = chronicleTemplates[type],
): string {
  const date = calendarAt(atMs);
  const values: PhraseParams = {
    dia: date.dayOfSeason,
    estacao: date.season.label,
    aEstacao: seasonWithArticle(date.season),
    daEstacao: ofSeason(date.season),
    ano: date.year,
    feudo: state.settlement.name,
    ...params,
  };
  return template.replace(/\{([^}]*)\}/g, (marker, name: string) => {
    const value = values[name as ChroniclePlaceholder];
    return value === undefined ? marker : String(value);
  });
}

/**
 * Acrescenta um evento à saída. O motor emite a frase dentro do evento e não a guarda no estado:
 * Crônica e eventos vivem fora do `GameState` (GDD §14.11).
 */
export function emit(
  events: GameEvent[],
  state: GameState,
  atMs: number,
  type: GameEventType,
  data: Record<string, string | number> = {},
  params: PhraseParams = {},
  template?: string,
): void {
  // Instantâneo privado, inclusive na frase da incursão que cita o posto.
  const id = data.outpostId ?? data.damagedOutpostId;
  if (typeof id === 'string') {
    const post = state.map.outposts.find((p) => p.id === id);
    if (post?.name) data = { ...data, outpostName: post.name };
  }
  recordYearEvent(state, type, data);
  events.push({ type, atMs, text: narrate(type, state, atMs, params, template), data });
  const completed = resolvedFeatStreak(state, type);
  if (completed) earnFeat(events, state, atMs, completed);
  recordScarcityForFeat(state, type, atMs, data);
  if (type === 'siegeWon' || type === 'siegeGlorious') {
    const siegeYear = typeof data.year === 'number' ? data.year : state.clock.year;
    if (state.settings.difficulty === 'ironKing') {
      earnFeat(events, state, atMs, 'ironKing', siegeYear);
    }
    for (const id of ['byAThread', 'fromTheAshes'] as const) {
      if (rumorStarted(state, id, siegeYear)) earnFeat(events, state, atMs, id, siegeYear);
    }
  }
}

export function featKey(feat: (typeof collectionFeats)[number]): string {
  return `${feat.scope === 'year' ? 'chronicle:' : 'house:'}${feat.id}`;
}

export function earnFeat(
  events: GameEvent[],
  state: GameState,
  atMs: number,
  id: CollectionFeatId,
  year = state.clock.year,
): void {
  const feat = collectionFeats.find((entry) => entry.id === id)!;
  const key = featKey(feat);
  if (state.stats[key]) return;
  state.stats[key] = 1;
  emit(
    events,
    state,
    atMs,
    'featEarned',
    { year, id, label: feat.label, section: yearChronicleTexts.collection },
    { ano: year, feito: feat.label },
  );
}
