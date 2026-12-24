import { balance, gateRules, gateTexts } from '@lotg/content';

import { emit, narrate } from './chronicle';
import { calendarAt, ofSeason, YEAR_MS, yearOf } from './clock';
import type { GameEvent, GameState, GatesView, ScheduledRaid } from './types';
import { realSecondsCeil, realToGameMs } from './units';

/**
 * Portões fechados (v0.8, Fase B; ADR 0031). No Ano 1 de uma partida pessoal, mais de 24 horas reais
 * sem nenhuma ordem aceita fecham os portões: ataque dá meia-volta, e a primeira ordem os abre.
 * Produção, fome e frio seguem iguais. Não sorteia nem cria identidade. `gates: null` é a partida em
 * que a regra não vale: a de Temporada, a do Ano 2 em diante e a de quem não a pediu ao criar.
 */
const LAST_MS = gateRules.lastYear * YEAR_MS;

export const gatesClosed = (state: GameState): boolean =>
  state.gates !== null && state.gates.closure !== null && state.gates.closure.openedAtMs === null;

/** O Cerco que já deu a primeira batalha vai até o fim: os portões esperam por ele. */
const siegeUnderway = ({ siege }: GameState): boolean =>
  siege !== null && siege.result === null && siege.current > 0;

/**
 * O instante em que os portões fecham sem ordem nova: o primeiro **depois** do prazo, para quem dá
 * uma ordem a cada 24 horas exatas nunca os ver fechados.
 */
export function nextGatesCloseAt(state: GameState): number | null {
  if (state.gates === null || state.gates.closure !== null || siegeUnderway(state)) return null;
  const { timeScale } = state.settings;
  const atMs = state.gates.lastOrderAtMs + realToGameMs(gateRules.closeAfterRealMs, timeScale) + 1;
  return atMs < LAST_MS ? atMs : null;
}

export function settleGates(draft: GameState, atMs: number, events: GameEvent[]): void {
  const dueAt = nextGatesCloseAt(draft);
  if (dueAt === null || dueAt > atMs || atMs >= LAST_MS) return;
  draft.gates!.closure = { closedAtMs: atMs, openedAtMs: null, turnedAway: 0, siege: false };
  emit(events, draft, atMs, 'gatesClosed');
}

/** Toda ordem do feudo conta (a resposta à primeira noite, não) e abre os portões antes de fazer efeito; a recusada não passa daqui. */
export function countOrder(draft: GameState, nowMs: number, events: GameEvent[]): void {
  if (draft.gates === null) return;
  if (gatesClosed(draft)) emit(events, draft, nowMs, 'gatesOpened');
  if (nowMs >= LAST_MS) {
    draft.gates = null;
    return;
  }
  draft.gates.closure = null;
  draft.gates.lastOrderAtMs = nowMs;
}

/** O Ano 2 abre os portões sozinho; o fechamento fica guardado para o Relatório até a próxima ordem. */
export function turnGatesYear(draft: GameState, atMs: number, events: GameEvent[]): void {
  if (draft.gates === null || atMs < LAST_MS) return;
  const { closure } = draft.gates;
  if (closure === null) {
    draft.gates = null;
    return;
  }
  draft.gates.noSiege = false;
  if (closure.openedAtMs !== null) return;
  closure.openedAtMs = atMs;
  emit(events, draft, atMs, 'gatesOpened');
}

/**
 * A incursão que acha os portões fechados: sem batalha, perda ou conta de repelida. A Ameaça desce
 * como desce depois de qualquer ataque, para a ausência não acumular outro atrás dele.
 */
export function turnRaidAway(
  draft: GameState,
  raid: ScheduledRaid,
  atMs: number,
  events: GameEvent[],
): void {
  const closure = draft.gates!.closure!;
  draft.map.threat = Math.max(0, draft.map.threat - balance.threat.raidDrop);
  draft.stats.raids_turned = (draft.stats.raids_turned ?? 0) + 1;
  closure.turnedAway += 1;
  // A Crônica conta o primeiro; os seguintes só entram na soma do Relatório.
  if (closure.turnedAway === 1) {
    emit(events, draft, atMs, 'raidTurnedAway', { raidId: raid.id, enemy: raid.enemy });
  }
}

/** A primeira onda acha os portões fechados: não há Cerco neste ano, nem Vitória nem Queda. */
export function turnSiegeAway(draft: GameState, atMs: number, events: GameEvent[]): void {
  const gates = draft.gates!;
  gates.noSiege = true;
  gates.closure!.siege = true;
  draft.siege = null;
  delete draft.stats.militiaReady;
  delete draft.stats.militiaReadyYear;
  draft.horde.wavePlan = null;
  draft.horde.omens = [];
  delete draft.map.tiles.hordeFortress;
  emit(events, draft, atMs, 'siegeTurnedAway', { year: yearOf(atMs) });
}

/** O Cerco deste ano não vem mais: já teve resultado ou foi embora diante dos portões. */
export const siegeOver = (state: GameState, year: number = state.clock.year): boolean =>
  (state.siege?.year === year && state.siege.result !== null) ||
  (state.gates?.noSiege === true && state.clock.year === year);

export function gatesView(state: GameState): GatesView | undefined {
  if (state.gates === null) return undefined;
  const { closure, noSiege } = state.gates;
  if (closure === null && !noSiege) return undefined;
  const { report } = gateTexts;
  const turnedAway = closure?.turnedAway ?? 0;
  // Os portões podem fechar outra vez no mesmo inverno: o Cerco que foi embora continua contado.
  const siegeSkipped = noSiege || closure?.siege === true;
  const lines: string[] = [];
  if (closure !== null) {
    const phrase = turnedAway === 0 && !closure.siege ? report.quiet : report.turned;
    lines.push(narrate('gatesClosed', state, closure.closedAtMs, {}, phrase));
    if (turnedAway > 0) {
      lines.push(
        turnedAway === 1
          ? report.countOne
          : report.countMany.replace('{quantidade}', String(turnedAway)),
      );
    }
    if (closure.siege) lines.push(report.noSiege);
  }
  const date = closure === null ? null : calendarAt(closure.closedAtMs);
  const closed = gatesClosed(state);
  return {
    closed,
    closedSince:
      closure === null || date === null
        ? null
        : {
            year: date.year,
            season: date.season.id,
            dayOfSeason: date.dayOfSeason,
            text: `${date.dayOfSeason}º dia ${ofSeason(date.season)}`,
            secondsAgo: realSecondsCeil(
              state.lastProcessedAt - closure.closedAtMs,
              state.settings.timeScale,
            ),
          },
    turnedAway,
    text: closed ? gateTexts.closed : null,
    returnText: closed ? gateTexts.onReturn : null,
    explanation: closed ? gateTexts.explanation : null,
    siegeWarning:
      closed && state.siege?.year === state.clock.year && state.siege.result === null
        ? gateTexts.siegeWarning
        : null,
    noSiegeText: siegeSkipped ? report.noSiege : null,
    report: lines,
  };
}
