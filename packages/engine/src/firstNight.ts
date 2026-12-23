import {
  FIRST_NIGHT_SCENE_IDS,
  firstNight,
  type FirstNightPlace,
  firstNightRules,
  type FirstNightSceneId,
  type FirstNightTelling,
  firstNightTexts,
  storyTexts,
} from '@lotg/content';

import { recordMark } from './choiceMarks';
import { emit } from './chronicle';
import { reject } from './rejections';
import type { FirstNightView, GameEvent, GameState, Rejection } from './types';
import { realToGameMs } from './units';

/**
 * A primeira noite (v0.8, Fase B; ADR 0031): quatro cenas entre a fundação e a primeira carta. Só
 * mexe em `firstNight` e nas marcas do Conselho: não sorteia, não cria identidade e não toca em
 * recurso, moral ou ponto. Os prazos contam em tempo real e não ficam guardados: saem das respostas.
 */
type Scene = NonNullable<GameState['firstNight']>['scenes'][number];

const sceneOf = (state: GameState, id: FirstNightSceneId): Scene | undefined =>
  state.firstNight?.scenes.find((scene) => scene.id === id);

const placeOf = (state: GameState): FirstNightPlace =>
  sceneOf(state, 'stake')?.optionId === 'road' ? 'road' : 'well';

function tellingOf(state: GameState, id: FirstNightSceneId): FirstNightTelling {
  return id === 'visitor' ? firstNight.visitor[placeOf(state)] : firstNight[id];
}

/** A próxima cena por chegar e a hora dela; no empate, a que vem antes na história. */
function nextScene(state: GameState): { id: FirstNightSceneId; atMs: number } | null {
  if (state.firstNight === null) return null;
  const after = (fromMs: number | null | undefined, realMs: number) =>
    fromMs === null || fromMs === undefined
      ? null
      : fromMs + realToGameMs(realMs, state.settings.timeScale);
  const due: Record<FirstNightSceneId, number | null> = {
    stake: 0,
    visitor: after(sceneOf(state, 'stake')?.answeredAtMs, firstNightRules.visitorAfterRealMs),
    light: after(0, firstNightRules.lightAfterRealMs),
    answer: after(sceneOf(state, 'light')?.answeredAtMs, firstNightRules.answerAfterRealMs),
  };
  let next: { id: FirstNightSceneId; atMs: number } | null = null;
  for (const id of FIRST_NIGHT_SCENE_IDS) {
    const atMs = due[id];
    if (atMs === null || sceneOf(state, id) !== undefined) continue;
    if (next === null || atMs < next.atMs) next = { id, atMs };
  }
  return next;
}

export const nextFirstNightAt = (state: GameState): number | null => nextScene(state)?.atMs ?? null;

function announce(
  draft: GameState,
  id: FirstNightSceneId,
  atMs: number,
  events: GameEvent[],
): void {
  emit(events, draft, atMs, 'firstNightArrived', { scene: id }, {}, tellingOf(draft, id).arrival);
}

/** As cenas que chegam neste instante. Depois das caravanas e antes das planejadas. */
export function settleFirstNight(draft: GameState, atMs: number, events: GameEvent[]): void {
  for (let next = nextScene(draft); next !== null && next.atMs <= atMs; next = nextScene(draft)) {
    draft.firstNight!.scenes.push({
      id: next.id,
      arrivedAtMs: atMs,
      optionId: null,
      answeredAtMs: null,
    });
    announce(draft, next.id, atMs, events);
  }
}

/**
 * A estaca nasce aberta com a partida, e a criação não emite eventos: a linha da Crônica sai quando o
 * tempo anda pela primeira vez, ou com a resposta, se ela vier antes.
 */
export function openFirstNight(draft: GameState, events: GameEvent[]): void {
  if (draft.lastProcessedAt === 0 && sceneOf(draft, 'stake')?.answeredAtMs === null) {
    announce(draft, 'stake', 0, events);
  }
}

export function answerFirstNight(
  draft: GameState,
  sceneId: unknown,
  optionId: unknown,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  const scene = draft.firstNight?.scenes.find(({ id }) => id === sceneId);
  if (scene === undefined) return reject('FIRST_NIGHT_NOT_OPEN');
  if (scene.optionId !== null) return reject('FIRST_NIGHT_ANSWERED');
  const telling = tellingOf(draft, scene.id);
  const option = telling.options.find(({ id }) => id === optionId);
  if (option === undefined) return reject('INVALID_OPTION', { label: telling.title });
  openFirstNight(draft, events);
  scene.optionId = option.id;
  scene.answeredAtMs = nowMs;
  recordMark(draft, `firstNight:${scene.id}`, option.id, nowMs);
  emit(
    events,
    draft,
    nowMs,
    'firstNightAnswered',
    { scene: scene.id, optionId: option.id },
    {},
    option.chronicle,
  );
  return null;
}

/** As cenas cuja resposta volta anos depois: só nelas a tela promete lembrança. */
const REMEMBERED: ReadonlySet<FirstNightSceneId> = new Set(['stake', 'answer']);

/** O que já chegou e o que se respondeu. Nada aqui diz que outra cena virá, nem quando. */
export function firstNightView(state: GameState): FirstNightView | undefined {
  if (state.firstNight === null) return undefined;
  const choice = (id: FirstNightSceneId) => sceneOf(state, id)?.optionId ?? null;
  const { panorama, reduced, waiting } = firstNightTexts;
  const stake = choice('stake') as FirstNightPlace | null;
  const met = sceneOf(state, 'answer') !== undefined;
  const lit = sceneOf(state, 'light') !== undefined;
  const sent = choice('light');
  return {
    scenes: state.firstNight.scenes.map(({ id, optionId }) => {
      const telling = tellingOf(state, id);
      const opening = id === 'answer' && sent !== null ? firstNight.answer.openings[sent] : null;
      const chosen = telling.options.find((option) => option.id === optionId);
      return {
        id,
        title: telling.title,
        theme: telling.theme,
        text: opening ? `${opening} ${telling.text}` : telling.text,
        reducedText: reduced[id],
        chosen: chosen === undefined ? null : { id: chosen.id, label: chosen.label },
        options:
          chosen !== undefined
            ? []
            : telling.options.map((option) => ({
                id: option.id,
                label: option.label,
                hint: option.hint,
                ...(option.effect === undefined ? {} : { effectText: option.effect }),
                ...(REMEMBERED.has(id) ? { remembered: storyTexts.remembered } : {}),
              })),
      };
    }),
    waiting: sent !== null && !met ? (waiting[sent] ?? null) : null,
    panorama: {
      stake,
      visitor: choice('visitor'),
      light: met ? 'brigida' : lit ? 'unknown' : null,
      night: lit && sent === null,
      texts: [
        ...(stake === null ? [] : [panorama[stake]]),
        ...(met ? [panorama.brigida] : lit ? [panorama.light] : []),
      ],
    },
  };
}
