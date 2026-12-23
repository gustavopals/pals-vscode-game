import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { balance } from '@lotg/content';
import type pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { createTestPool, resetTestDb, truncateAll } from './helpers/db';

// As contas são montadas à mão e os números esperados foram feitos no papel, nos comentários.
const SQL = readFileSync(new URL('../../../scripts/retorno.sql', import.meta.url), 'utf8');
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

let pool: pg.Pool;
beforeAll(async () => {
  await resetTestDb();
  pool = createTestPool();
});
beforeEach(() => truncateAll(pool));
afterAll(() => pool.end());

/** Meio-dia em Brasília, `days` dias atrás: longe da virada, a hora do teste não muda a conta. */
async function noon(days: number): Promise<Date> {
  const { rows } = await pool.query<{ at: Date }>(
    `select ((now() at time zone 'America/Sao_Paulo')::date - $1::int + time '12:00')
       at time zone 'America/Sao_Paulo' as at`,
    [days],
  );
  return rows[0]!.at;
}
const after = (from: Date, ms: number) => new Date(from.getTime() + ms);

async function account(
  createdAt: Date,
  options: { name?: string; device?: string; seen?: number; deleted?: boolean } = {},
): Promise<{ id: string; sessionId: string }> {
  const [id, sessionId] = [randomUUID(), randomUUID()];
  await pool.query(
    `insert into accounts (id, display_name, created_at, last_seen_at, deleted_at)
     values ($1, $2, $3, $4, $5)`,
    [
      id,
      options.name ?? 'Senhor Segredo',
      createdAt,
      after(createdAt, options.seen ?? 0),
      options.deleted ? createdAt : null,
    ],
  );
  await pool.query(
    `insert into sessions (id, account_id, device_label, created_at, expires_at)
     values ($1, $2, $3, $4, $5)`,
    [sessionId, id, options.device ?? 'Navegador', createdAt, after(createdAt, 365 * DAY)],
  );
  return { id, sessionId };
}

const opened = (sessionId: string, at: Date) =>
  pool.query(
    `insert into refresh_tokens (token_hash, session_id, created_at, used_at) values ($1, $2, $3, $3)`,
    [randomUUID(), sessionId, at],
  );

async function fief(
  accountId: string,
  createdAt: Date,
  pace: number,
  options: { active?: boolean; seasonId?: string } = {},
): Promise<string> {
  const id = randomUUID();
  await pool.query(
    `insert into games (id, account_id, season_id, status, seed, difficulty, time_scale, timezone,
       vigil_hour, schema_version, state, state_version, last_processed_at, created_at, updated_at)
     values ($1, $2, $3, $4, 's', 'lord', $5, 'UTC', 20, 1, '{}', 1, $6, $6, $6)`,
    [
      id,
      accountId,
      options.seasonId ?? null,
      options.active === false ? 'archived' : 'active',
      pace,
      createdAt,
    ],
  );
  return id;
}

async function order(accountId: string, gameId: string, at: Date): Promise<void> {
  await pool.query(
    `insert into commands (game_id, id, account_id, seq, type, payload, request_hash, server_time,
       result, response_status, response_body)
     select $1, $2, $3, coalesce(max(seq), 0) + 1, 'setWorkers', '{}', 'h', $4, 'accepted', 200, '{}'
     from commands where game_id = $1`,
    [gameId, randomUUID(), accountId, at],
  );
}

async function events(gameId: string, list: readonly [string, Date][]): Promise<void> {
  for (const [index, [kind, at]] of list.entries()) {
    await pool.query(
      `insert into game_events (game_id, seq, at, kind, payload) values ($1, $2, $3, $4, '{}')`,
      [gameId, index + 1, at, kind],
    );
  }
}

type Row = Record<string, string>;
async function run(): Promise<{ weeks: Row[]; measures: string[][]; fields: string[] }> {
  // Vários comandos em um texto só: o driver devolve um resultado por comando.
  const results = (await pool.query(SQL)) as unknown as pg.QueryResult<Row>[];
  const selects = results.filter((result) => result.command === 'SELECT');
  expect(selects).toHaveLength(2);
  return {
    weeks: selects[0]!.rows,
    measures: selects[1]!.rows.map((row) => Object.values(row)),
    fields: selects.flatMap((result) => result.fields.map((field) => field.name)),
  };
}

const many = async (count: number, make: (index: number) => Promise<unknown>) => {
  for (let index = 0; index < count; index += 1) await make(index);
};

/** 21 contas de gente e 20 que ficam fora. */
async function population(): Promise<void> {
  const [d3, d20, d40] = [await noon(3), await noon(20), await noon(40)];
  const seasonId = randomUUID();
  await pool.query(
    `insert into seasons (id, code, starts_at, join_ends_at, ends_at, seed, difficulty, time_scale,
       status, created_at) values ($1, '2026-W01', $2, $2, $2, 's', 'lord', 3, 'closed', $2)`,
    [seasonId, d20],
  );
  // Seis fiéis: há 20 dias, ritmo 3 (o ano dura 56 h). Queda na hora 50, com ordem na 40, e seguem.
  await many(6, async (index) => {
    const { id, sessionId } = await account(d20, { seen: 15 * DAY });
    const game = await fief(id, d20, 3);
    await opened(sessionId, after(d20, DAY));
    for (const ms of [0, DAY, 40 * HOUR, 7 * DAY, 14 * DAY]) await order(id, game, after(d20, ms));
    await events(game, [
      ['dayStarted', after(d20, 8 * HOUR)],
      ['siegeFell', after(d20, 50 * HOUR)],
      ['yearEnded', after(d20, 56 * HOUR)],
      ['yearStarted', after(d20, 56 * HOUR)],
    ]);
    // A partida de Temporada não é segundo feudo nem conta entre as partidas.
    if (index === 0) await fief(id, after(d20, 2 * DAY), 3, { seasonId, active: false });
  });
  // Cinco só olharam no dia 2. O mundo delas chegou sozinho ao fim do ano, sem Queda no Ano 1.
  await many(5, async () => {
    const { id, sessionId } = await account(d20, { seen: DAY });
    const game = await fief(id, d20, 3);
    await order(id, game, d20);
    await opened(sessionId, after(d20, DAY));
    await events(game, [
      ['siegeWon', after(d20, 50 * HOUR)],
      ['yearEnded', after(d20, 56 * HOUR)],
      // A Queda do Ano 2 não é a do Ano 1.
      ['siegeFell', after(d20, 106 * HOUR)],
    ]);
  });
  // Quatro novatos: há 3 dias, ritmo 0,5. O ano de 14 dias ainda não caberia.
  await many(4, async () => {
    const { id } = await account(d3);
    await fief(id, d3, 0.5);
  });
  // Seis de há 40 dias, com dois feudos. O primeiro foi trocado antes do fim; o segundo caiu sem ninguém.
  await many(6, async (index) => {
    const { id } = await account(d40, { seen: 7 * DAY });
    const first = await fief(id, d40, 1, { active: false });
    await order(id, first, after(d40, DAY));
    // Uma das seis fundou o segundo no mesmo dia.
    const founded = after(d40, index === 0 ? 2 * HOUR : 5 * DAY);
    const second = await fief(id, founded, 3);
    await events(second, [
      ['siegeFell', after(founded, 50 * HOUR)],
      ['yearEnded', after(founded, 56 * HOUR)],
    ]);
  });
  await many(7, () => account(d20, { name: 'Bot 1', seen: 15 * DAY }));
  await many(6, () => account(d20, { device: 'sim-cli --smoke', seen: 15 * DAY }));
  await many(7, () => account(d20, { deleted: true, seen: 15 * DAY }));
}

describe('scripts/retorno.sql', () => {
  it('confere com a conta feita à mão', async () => {
    await population();
    const { weeks, measures, fields } = await run();
    // 6 fiéis + 5 que olharam + 4 novatos + 6 antigos = 21 contas. Feudos pessoais que já caberiam em
    // um ano: 6 + 5 + 12 = 23; chegaram ao fim 6 + 5 + 6 = 17; caíram 6 + 6 = 12.
    expect(measures).toEqual([
      ['Contas: deu ordem no dia 2', '21', '12', '57%'],
      ['Contas dos últimos 30 dias: abriu o jogo no dia 2', '15', '11', '73%'],
      ['Contas: abriu o jogo no dia 7 ou depois', '17', '12', '71%'],
      ['Contas: deu ordem no dia 7 ou depois', '17', '6', '35%'],
      ['Contas: abriu o jogo no dia 14 ou depois', '17', '6', '35%'],
      ['Contas: deu ordem no dia 14 ou depois', '17', '6', '35%'],
      ['Contas com feudo: fundou o segundo', '21', '6', '29%'],
      ['Contas com feudo: fundou o segundo em outro dia', '21', '5', '24%'],
      ['Partidas: o mundo chegou ao fim do Ano 1', '23', '17', '74%'],
      ['Partidas: chegou, com ordem nas últimas 24 h do ano', '23', '6', '26%'],
      ['Partidas que chegaram: ordem depois do Ano 1', '17', '6', '35%'],
      ['Partidas que chegaram: Queda no Ano 1', '17', '12', '71%'],
      ['Partidas com Queda no Ano 1: ordem depois dela', '12', '6', '50%'],
      ['Idem, só as com ordem nas 24 h antes da Queda', '6', '6', '100%'],
    ]);
    // As semanas de há 20 e de há 40 dias; a dos quatro novatos fica escondida.
    expect(weeks).toHaveLength(26);
    expect(
      weeks.map((week) => week.contas_novas).filter((count) => count !== 'menos de 5'),
    ).toEqual(['11', '6']);
    expect(weeks[0]!.semana).toBe('em curso');
    expect(weeks[1]!.semana).toBe('completa');
    expect(fields).toEqual([
      'semana_de',
      'contas_novas',
      'semana',
      'medida',
      'base',
      'quantas',
      'porcentagem',
    ]);
    expect(JSON.stringify([weeks, measures])).not.toMatch(/Segredo|Navegador|[0-9a-f]{8}-/);
  });

  it('esconde quatro contas, mesmo com doze partidas, e não diz se é zero', async () => {
    const d20 = await noon(20);
    await many(4, async () => {
      const { id } = await account(d20, { seen: 15 * DAY });
      await many(3, async () => {
        const game = await fief(id, d20, 3, { active: false });
        await events(game, [['yearEnded', after(d20, 56 * HOUR)]]);
      });
    });
    const some = await run();
    await truncateAll(pool);
    const none = await run();
    expect(some).toEqual(none);
    expect(some.measures.every((row) => row.slice(1).join() === 'menos de 5,menos de 5,')).toBe(
      true,
    );
  });

  it('só lê, com prazo curto, e o ano dela é o do jogo', () => {
    expect(SQL).toContain('begin transaction isolation level repeatable read read only;');
    expect(SQL).toContain("set local statement_timeout = '5s';");
    const code = SQL.replace(/--.*$/gm, '').replace(/'[^']*'/g, "''");
    expect(code).not.toMatch(/\b(insert|update|delete|truncate|drop|alter|create|grant|copy)\b/i);
    const yearDays = balance.calendar.seasons.reduce((sum, season) => sum + season.days, 0);
    expect(yearDays * balance.calendar.dayMs).toBe(7 * DAY);
  });
});
