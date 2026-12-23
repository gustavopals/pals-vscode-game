import { randomBytes, randomUUID } from 'node:crypto';

import { mapScenarios, mapTexts } from '@lotg/content';
import { advanceTo, createInitialState, type GameState } from '@lotg/engine';
import type { CreateGameRequest, GameSummary } from '@lotg/protocol';
import { and, desc, eq, isNull, sql } from 'drizzle-orm';

import { ApiError, sessionRevoked } from '../api-error';
import { defaultDifficulty, defaultScenario } from '../catalog';
import type { AppContext } from '../context';
import type { Tx } from '../db/client';
import { accounts, games, legacyLedger } from '../db/schema';
import { forgetStats } from '../stats/service';
import {
  type GameSeasonGuard,
  gameTimeAt,
  type LoadedGame,
  loadGameSeason,
  lockGame,
  persistState,
  toGameSummary,
} from './repository';
import { resolveVigilTimezone } from './vigil';
import { bellEnvelope } from './bellEnvelope';

export async function listGames(ctx: AppContext, accountId: string): Promise<GameSummary[]> {
  const rows = await ctx.db
    .select()
    .from(games)
    .where(eq(games.accountId, accountId))
    .orderBy(desc(games.createdAt));
  return rows.map(toGameSummary);
}

/**
 * `POST /games`. Uma partida **pessoal** ativa por conta: com uma já ativa, recusa com
 * `ACTIVE_GAME_EXISTS`, a não ser que venha `replaceActive`, que arquiva a atual. A partida da
 * Temporada (`season_id` preenchido, D-25) não conta aqui e nunca é arquivada por esta rota.
 *
 * Dificuldade e ritmo são os do corpo, que a rota já conferiu contra o conteúdo: a dificuldade
 * pelo schema do protocolo, o ritmo por `OfferedGameRequestSchema`. Sem eles (o app da v0.1, o
 * simulador), valem a dificuldade recomendada e o ritmo do servidor, `GAME_TIME_SCALE` (ADR
 * 0013, decisão 2a). Os dois são gravados na linha da partida e dentro do estado (`settings`),
 * sempre com o mesmo valor, e não mudam mais.
 */
export async function createGame(
  ctx: AppContext,
  accountId: string,
  input: CreateGameRequest,
): Promise<GameSummary> {
  const now = ctx.clock();
  const created = await ctx.db.transaction(async (tx) => {
    // O lock da conta serializa duas criações simultâneas e impede criar para conta excluída.
    const [account] = await tx
      .select({ id: accounts.id })
      .from(accounts)
      .where(and(eq(accounts.id, accountId), isNull(accounts.deletedAt)))
      // `NO KEY UPDATE`, como em toda trava de conta: não bloqueia a inserção de recibos de
      // comando, que referenciam a conta depois de travar a partida.
      .for('no key update');
    if (account === undefined) {
      throw sessionRevoked();
    }
    const scenario = input.scenario ?? defaultScenario();
    const scenarioDef = mapScenarios[scenario];
    if (scenarioDef.legacyCost > 0) {
      const [legacy] = await tx
        .select({
          points: sql<number>`coalesce(sum(${legacyLedger.points}), 0)`.mapWith(Number),
        })
        .from(legacyLedger)
        .where(eq(legacyLedger.accountId, accountId));
      const points = legacy?.points ?? 0;
      if (points < scenarioDef.legacyCost) {
        const format = new Intl.NumberFormat('pt-BR');
        throw new ApiError(
          'FORBIDDEN',
          mapTexts.scenarioInsufficientLegacy
            .replace('{cenario}', scenarioDef.label)
            .replace('{custo}', format.format(scenarioDef.legacyCost))
            .replace('{legado}', format.format(points)),
        );
      }
    }
    const [active] = await tx
      .select({ id: games.id })
      .from(games)
      .where(
        and(eq(games.accountId, accountId), eq(games.status, 'active'), isNull(games.seasonId)),
      );
    if (active !== undefined) {
      if (input.replaceActive !== true) {
        throw new ApiError(
          'ACTIVE_GAME_EXISTS',
          'Você já governa um feudo. Para começar outro, o atual será arquivado.',
        );
      }
      await tx
        .update(games)
        .set({ status: 'archived', updatedAt: now })
        .where(eq(games.id, active.id));
    }

    const seed = input.seed ?? randomBytes(12).toString('hex');
    const difficulty = input.difficulty ?? defaultDifficulty();
    const timeScale = input.timeScale ?? ctx.config.gameTimeScale;
    const id = randomUUID();
    const state = createInitialState(seed, {
      bellEnvelope: bellEnvelope(ctx.config.recoveryCodeSecret, id),
      firstNight: true,
      gates: true,
      settlementName: input.settlementName,
      timezone: input.timezone,
      vigilHourLocal: input.vigilHourLocal,
      difficulty,
      timeScale,
      scenario,
      realOriginMs: now.getTime(),
      vigil: {
        hourLocal: input.vigilHourLocal,
        ...resolveVigilTimezone(input.timezone, now),
      },
    });
    const [row] = await tx
      .insert(games)
      .values({
        id,
        accountId,
        seasonId: null,
        status: 'active',
        seed,
        difficulty,
        timeScale: String(timeScale),
        timezone: input.timezone,
        vigilHour: input.vigilHourLocal,
        schemaVersion: state.schemaVersion,
        state,
        stateVersion: 1,
        lastProcessedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    if (row === undefined) {
      throw new Error('A partida não foi criada.');
    }
    return toGameSummary(row);
  });
  // O feudo novo entra nos totais do Reino desta instância já na próxima leitura: a tela de
  // boas-vindas lê `/v1/stats` (o Legado) antes de fundar, e o cache ficaria um minuto atrás.
  forgetStats(ctx);
  return created;
}

export type GameReading = {
  game: LoadedGame;
  state: GameState;
  /** Tempo de jogo até onde `state` foi avançado. */
  gameNowMs: number;
  stateVersion: number;
};

/**
 * Leitura de uma partida, já sob o lock: avança até agora e só escreve se o avanço produziu
 * eventos ou se o estado acabou de ser migrado de uma versão anterior. Produção contínua sem
 * evento não gera escrita nem muda `state_version`.
 * Uma partida arquivada não avança nem é regravada: é devolvida como ficou, migrada só em memória.
 */
export async function readLockedGame(
  ctx: AppContext,
  tx: Tx,
  game: LoadedGame,
  now: Date = ctx.clock(),
  loadedSeason?: GameSeasonGuard | null,
): Promise<GameReading> {
  if (game.status !== 'active') {
    return {
      game,
      state: game.state,
      gameNowMs: game.state.lastProcessedAt,
      stateVersion: game.stateVersion,
    };
  }
  const season = loadedSeason === undefined ? await loadGameSeason(tx, game) : loadedSeason;
  // Uma partida de Temporada nunca simula depois do fecho da semana, mesmo que o job de
  // arquivamento ainda não tenha rodado.
  const effectiveNow =
    season !== null && now.getTime() > season.endsAt.getTime() ? season.endsAt : now;
  const gameNowMs = gameTimeAt(game, effectiveNow);
  const advanced = advanceTo(game.state, gameNowMs);
  if (advanced.events.length === 0 && game.migratedFrom === null) {
    return { game, state: advanced.state, gameNowMs, stateVersion: game.stateVersion };
  }
  const persisted = await persistState(tx, game, advanced.state, advanced.events, effectiveNow);
  return { game, state: advanced.state, gameNowMs, stateVersion: persisted.stateVersion };
}

/** Autentica a propriedade, trava, avança e entrega a leitura a `use`, tudo em uma transação. */
export async function withGameReading<T>(
  ctx: AppContext,
  accountId: string,
  gameId: string,
  use: (reading: GameReading, tx: Tx) => Promise<T> | T,
): Promise<T> {
  return ctx.db.transaction(async (tx) => {
    const game = await lockGame(tx, accountId, gameId, ctx.config.recoveryCodeSecret);
    return use(await readLockedGame(ctx, tx, game), tx);
  });
}

export function assertActive(game: Pick<LoadedGame, 'status'>): void {
  if (game.status !== 'active') {
    throw new ApiError('CONFLICT', 'Esta partida foi arquivada e não aceita mais ordens.');
  }
}

/** Recusa leitura de visão e novas ordens para partidas arquivadas ou de Temporada encerrada. */
export function assertPlayable(
  game: Pick<LoadedGame, 'status'>,
  season: GameSeasonGuard | null,
  now: Date,
): void {
  assertActive(game);
  if (season !== null && (season.status === 'closed' || now.getTime() >= season.endsAt.getTime())) {
    throw new ApiError(
      'CONFLICT',
      'Esta Temporada foi encerrada e a partida não aceita mais ordens.',
    );
  }
}
