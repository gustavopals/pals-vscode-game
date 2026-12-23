import { ownerText } from './chronicleMarkdown';
import { YearEndedDataSchema } from '@lotg/content';
import {
  advanceTo,
  deriveViewState,
  type GameEvent as EngineEvent,
  type GameState,
  migrateState,
  StateMigrationError,
  type ViewState,
} from '@lotg/engine';
import { CHRONICLE_HIDDEN_EVENT_TYPES, type GameEvent, type GameSummary } from '@lotg/protocol';
import { and, desc, eq, gt, gte, lt, notInArray, sql } from 'drizzle-orm';

import { notFound } from '../api-error';
import type { Tx } from '../db/client';
import {
  commands,
  type GameEventRow,
  gameEvents,
  type GameRow,
  games,
  legacyLedger,
  seasons,
} from '../db/schema';
import { resolveVigilTimezone } from './vigil';
import { bellEnvelope } from './bellEnvelope';

/** Uma partida travada, com o estado já na versão que o motor desta imagem simula. */
export type LoadedGame = Omit<GameRow, 'state'> & {
  state: GameState;
  /**
   * Versão em que o estado estava gravado, quando era anterior à do motor; `null` se a linha já
   * está em dia. A migração aconteceu só em memória: a próxima escrita desta transação a grava.
   */
  migratedFrom: number | null;
};

/**
 * Leva o estado gravado até a versão do motor (GDD §15.4). Só é chamada com a linha travada.
 *
 * Um estado de versão **mais nova** que a do motor, ou que não tem a forma da versão que
 * declara (a atual inclusive: ela é conferida a cada leitura), faz `migrateState` lançar
 * `StateMigrationError`: a requisição termina em 500 e a transação é desfeita, sem nada gravado
 * por cima. É o que protege o banco quando alguém volta a imagem da API para antes de uma
 * migração (deploy/README.md, "Reverter depois de uma migração de estado").
 *
 * `secret` é a chave de onde sai o envelope do mistério do sino, usado só quando a linha ainda não
 * passou pelo estado 50. É obrigatório de propósito: esquecê-lo gravaria uma partida sem mistério.
 *
 * O ritmo existe em dois lugares, e os dois têm de ser o mesmo número: o servidor converte o
 * relógio de parede pela coluna `time_scale`, e o motor converte prazos de tempo real pelo
 * `settings.timeScale` do estado. Se divergirem, a partida é recusada do mesmo jeito.
 */
export function loadGame(row: GameRow, secret: Uint8Array): LoadedGame {
  const timeScale = Number(row.timeScale);
  const state = migrateState(row.state, {
    timeScale,
    realOriginMs: row.createdAt.getTime(),
    ...resolveVigilTimezone(row.timezone, row.createdAt),
    // Só a partida pessoal: a Temporada é arquivada antes do final e fica sem mistério.
    personal: row.seasonId === null,
    ...(row.seasonId === null ? { bellEnvelope: bellEnvelope(secret, row.id) } : {}),
  });
  if (state.settings.timeScale !== timeScale) {
    throw new StateMigrationError(
      'invalid',
      'O ritmo gravado no estado (settings.timeScale) não é o da linha da partida (games.time_scale).',
    );
  }
  const stored: unknown = row.state;
  return { ...row, state, migratedFrom: state === stored ? null : row.state.schemaVersion };
}

/**
 * O que vai para `games.state` tem de ser o que `loadGame` aceitaria de volta. A conferência é
 * feita sobre o JSON, que é o que o banco guarda: um `NaN` de um defeito de regra viraria `null`
 * lá dentro, e a partida ficaria ilegível com o último estado bom já apagado. Lançar aqui
 * desfaz a transação e deixa a linha como estava.
 */
function assertStorable(state: GameState, game: LoadedGame): void {
  const timeScale = Number(game.timeScale);
  const stored = migrateState(JSON.parse(JSON.stringify(state)), { timeScale });
  if (stored.settings.timeScale !== timeScale) {
    throw new StateMigrationError(
      'invalid',
      'O estado a gravar mudou o ritmo da partida (settings.timeScale), que é imutável.',
    );
  }
}

/**
 * Trava a partida com `SELECT … FOR UPDATE`, já filtrando pela conta: quem não é o dono recebe
 * 404 antes de qualquer consulta a recibos ou eventos. Leituras e comandos passam por aqui (o
 * job tem a própria trava, com `SKIP LOCKED`), então nunca dois deles avançam nem migram a
 * mesma partida ao mesmo tempo.
 */
export async function lockGame(
  tx: Tx,
  accountId: string,
  gameId: string,
  secret: Uint8Array,
): Promise<LoadedGame> {
  const [row] = await tx
    .select()
    .from(games)
    .where(and(eq(games.id, gameId), eq(games.accountId, accountId)))
    .for('update');
  if (row === undefined) {
    throw notFound('Partida');
  }
  return loadGame(row, secret);
}

/** Tempo de jogo, em ms inteiros, no instante `now` do relógio do servidor. */
export function gameTimeAt(game: LoadedGame, now: Date): number {
  const elapsed = Math.max(0, now.getTime() - game.createdAt.getTime());
  const gameTime = Math.floor(elapsed * Number(game.timeScale));
  // O relógio nunca anda para trás do ponto de vista da partida.
  return Math.max(gameTime, game.state.lastProcessedAt);
}

/** Instante real em que um evento de jogo aconteceu. */
function wallTimeOf(game: LoadedGame, atMs: number): Date {
  return new Date(game.createdAt.getTime() + Math.round(atMs / Number(game.timeScale)));
}

export function toApiEvent(row: GameEventRow): GameEvent {
  return {
    seq: row.seq,
    type: row.kind as GameEvent['type'],
    at: row.at.toISOString(),
    atMs: row.payload.atMs,
    text: ownerText(row.payload),
    data: row.payload.data,
  };
}

async function lastEventSeq(tx: Tx, gameId: string): Promise<number> {
  const [row] = await tx
    .select({ seq: sql<number>`coalesce(max(${gameEvents.seq}), 0)`.mapWith(Number) })
    .from(gameEvents)
    .where(eq(gameEvents.gameId, gameId));
  return row?.seq ?? 0;
}

export async function nextCommandSeq(tx: Tx, gameId: string): Promise<number> {
  const [row] = await tx
    .select({ seq: sql<number>`coalesce(max(${commands.seq}), 0)`.mapWith(Number) })
    .from(commands)
    .where(eq(commands.gameId, gameId));
  return (row?.seq ?? 0) + 1;
}

/**
 * Escreve o estado completo, os eventos e os créditos de Legado sob o lock da partida. Incrementa
 * `state_version` exatamente uma vez. `last_processed_at` recebe o relógio de parede do avanço.
 * O estado que chega aqui já está na versão do motor: se a linha guardava uma versão anterior,
 * é esta escrita que grava a migração, junto com `schema_version`. Um estado fora da forma da
 * versão atual não é gravado: `assertStorable` lança antes de qualquer escrita.
 */
export async function persistState(
  tx: Tx,
  game: LoadedGame,
  state: GameState,
  events: EngineEvent[],
  now: Date,
): Promise<{ stateVersion: number; events: GameEvent[] }> {
  assertStorable(state, game);
  let inserted: GameEventRow[] = [];
  if (events.length > 0) {
    const firstSeq = (await lastEventSeq(tx, game.id)) + 1;
    inserted = await tx
      .insert(gameEvents)
      .values(
        events.map((event, index) => ({
          gameId: game.id,
          seq: firstSeq + index,
          at: wallTimeOf(game, event.atMs),
          kind: event.type,
          payload: { atMs: event.atMs, text: event.text, data: event.data },
        })),
      )
      .returning();

    const credits = events
      .filter((event) => event.type === 'yearEnded')
      .map((event) => {
        const { year, legacy, score } = YearEndedDataSchema.parse(event.data);
        return { accountId: game.accountId, gameId: game.id, year, points: legacy ?? score };
      })
      .filter(({ year }) => game.seasonId === null || year === 1);
    if (credits.length > 0) {
      await tx
        .insert(legacyLedger)
        .values(credits)
        .onConflictDoNothing({ target: [legacyLedger.gameId, legacyLedger.year] });
    }
  }
  const stateVersion = game.stateVersion + 1;
  await tx
    .update(games)
    .set({
      state,
      schemaVersion: state.schemaVersion,
      stateVersion,
      lastProcessedAt: now,
      updatedAt: now,
    })
    .where(eq(games.id, game.id));
  return {
    stateVersion,
    events: inserted.sort((a, b) => a.seq - b.seq).map(toApiEvent),
  };
}

export async function eventsAfter(
  tx: Tx,
  gameId: string,
  after: number,
  limit: number,
): Promise<GameEventRow[]> {
  return tx
    .select()
    .from(gameEvents)
    .where(and(eq(gameEvents.gameId, gameId), gt(gameEvents.seq, after)))
    .orderBy(gameEvents.seq)
    .limit(limit);
}

/** Sequência do evento que abriu um ano de jogo; `null` se esse ano ainda não começou. */
async function yearStartSeq(tx: Tx, gameId: string, year: number): Promise<number | null> {
  if (year <= 1) {
    return 0;
  }
  const [row] = await tx
    .select({ seq: gameEvents.seq })
    .from(gameEvents)
    .where(
      and(
        eq(gameEvents.gameId, gameId),
        eq(gameEvents.kind, 'yearStarted'),
        sql`${gameEvents.payload} -> 'data' ->> 'year' = ${String(year)}`,
      ),
    );
  return row?.seq ?? null;
}

/**
 * Linhas da Crônica, da mais antiga para a mais nova: uma por evento. Com `limit`, só as últimas;
 * com `year`, só as daquele ano de jogo. O ano não é calculado aqui: quem delimita os anos são
 * os eventos `yearStarted` que o motor emitiu.
 */
export async function chronicleRows(
  tx: Tx,
  gameId: string,
  options: { limit?: number | undefined; year?: number | undefined } = {},
): Promise<GameEventRow[]> {
  // As viradas de dia e o fecho diário do desperdício continuam em `GET /events`, mas não
  // entram na Crônica (ADRs 0007 e 0015).
  const conditions = [
    eq(gameEvents.gameId, gameId),
    notInArray(gameEvents.kind, [...CHRONICLE_HIDDEN_EVENT_TYPES]),
  ];
  if (options.year !== undefined) {
    const from = await yearStartSeq(tx, gameId, options.year);
    if (from === null) {
      return [];
    }
    conditions.push(gte(gameEvents.seq, from));
    const until = await yearStartSeq(tx, gameId, options.year + 1);
    if (until !== null) {
      conditions.push(lt(gameEvents.seq, until));
    }
  }
  const query = tx
    .select()
    .from(gameEvents)
    .where(and(...conditions))
    .orderBy(desc(gameEvents.seq));
  const rows = options.limit === undefined ? await query : await query.limit(options.limit);
  return rows.reverse();
}

export function toGameSummary(row: GameRow | LoadedGame): GameSummary {
  return {
    id: row.id,
    status: row.status,
    settlementName: row.state.settlement.name,
    difficulty: row.difficulty,
    timeScale: Number(row.timeScale),
    timezone: row.timezone,
    vigilHourLocal: row.vigilHour,
    stateVersion: String(row.stateVersion),
    createdAt: row.createdAt.toISOString(),
    seasonId: row.seasonId ?? null,
  };
}

/** Dados mínimos da Temporada de uma partida para limitar o avanço e o acesso ao fim dela. */
export type GameSeasonGuard = {
  id: string;
  status: 'open' | 'closed';
  endsAt: Date;
};

/** Carrega a Temporada de uma partida sazonal; `null` para partidas pessoais (sem consulta). */
export async function loadGameSeason(
  tx: Tx,
  game: Pick<GameRow, 'seasonId'>,
): Promise<GameSeasonGuard | null> {
  if (game.seasonId == null) {
    return null;
  }
  const [row] = await tx
    .select({ id: seasons.id, status: seasons.status, endsAt: seasons.endsAt })
    .from(seasons)
    .where(eq(seasons.id, game.seasonId));
  return row ?? null;
}

/**
 * Deriva a visão do motor respeitando a névoa da Temporada (D-27): partidas de Temporada nunca
 * expõem a semente no `ViewState` (nem em `/view`, nem em respostas ou recibos de `/commands`).
 */
export function deriveGameView(
  game: Pick<LoadedGame, 'timeScale' | 'seasonId'>,
  state: GameState,
  gameNowMs: number,
): ViewState {
  const view = deriveViewState(state, gameNowMs, { timeScale: Number(game.timeScale) });
  if (game.seasonId == null) {
    return view;
  }
  const { seed: _hidden, ...withoutSeed } = view;
  void _hidden;
  return withoutSeed;
}

/**
 * Avança uma partida ativa já travada até o instante `advanceUntil` (tipicamente o fecho da
 * Temporada), grava eventos/Legado se houver avanço ou migração, e a arquiva na mesma transação.
 */
export async function archiveGameAt(
  tx: Tx,
  game: LoadedGame,
  advanceUntil: Date,
  now: Date,
): Promise<{ events: number }> {
  const targetGameMs = gameTimeAt(game, advanceUntil);
  const advanced = advanceTo(game.state, targetGameMs);
  if (
    advanced.events.length > 0 ||
    game.migratedFrom !== null ||
    targetGameMs > game.state.lastProcessedAt
  ) {
    await persistState(tx, game, advanced.state, advanced.events, advanceUntil);
  }
  await tx.update(games).set({ status: 'archived', updatedAt: now }).where(eq(games.id, game.id));
  return { events: advanced.events.length };
}
