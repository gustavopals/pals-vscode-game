import { createHash, randomBytes } from 'node:crypto';

import { BELL_TRUTHS, bellEndings, bellSheets } from '@lotg/content';
import { CURRENT_SCHEMA_VERSION, type GameState } from '@lotg/engine';
import {
  type ChronicleResponse,
  type CommandAccepted,
  type DeleteMeResponse,
  type EventsResponse,
  type GameRuleError,
  type JoinSeasonResponse,
  type ViewResponse,
  ViewResponseSchema,
} from '@lotg/protocol';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { bellEnvelope } from '../src/games/bellEnvelope';
import { advanceStaleGames } from '../src/jobs/advanceStaleGames';
import { purgeAccounts } from '../src/jobs/purgeAccounts';
import { safeError } from '../src/safe-error';
import { loadGame } from '../src/games/repository';
import {
  call,
  councilRecess,
  createTestApp,
  DAY as REAL_DAY,
  fakeClock,
  HOUR,
  newPlayer,
  order,
  type Player,
  quietHorde,
  renew,
  rewriteState,
  send,
  type TestApp,
} from './helpers/app';
import { resetTestDb, truncateAll } from './helpers/db';

const START = '2026-11-23T12:00:00.000Z';
/** Um dia de jogo no ritmo 1. */
const DAY = 2 * HOUR;
const YEAR = 84 * DAY;
const HEX = /^[0-9a-f]{48}$/;
/** A conta do motor (`bell.ts`), que não faz parte da API dele, refeita aqui com `node:crypto`. */
const bellTruth = (envelope: string) =>
  BELL_TRUTHS[
    createHash('sha256').update(`${envelope}:verdade`).digest().readUInt32BE(0) % BELL_TRUTHS.length
  ]!;

describe('O mistério do sino no servidor (V7A-T1)', () => {
  const clock = fakeClock(START);
  let server: TestApp;

  beforeAll(async () => {
    await resetTestDb();
    server = await createTestApp({ clock });
  });
  afterAll(async () => {
    await server?.close();
  });
  beforeEach(async () => {
    await truncateAll(server.pool);
    clock.set(START);
  });

  const stored = async (gameId: string) =>
    (
      await server.pool.query<{ state: GameState; schema_version: number }>(
        'select state, schema_version from games where id = $1',
        [gameId],
      )
    ).rows[0]!;
  const envelopeIn = async (gameId: string) => (await stored(gameId)).state.bell.envelope;
  const view = async (player: Player, target = server) => {
    await renew(target, player);
    const reply = await call<ViewResponse>(target, 'GET', `/games/${player.game.id}/view`, {
      token: player.token,
    });
    expect(reply.status).toBe(200);
    return reply.body;
  };
  /** Volta a linha à forma da versão 49, como a imagem anterior a deixaria. */
  const downgrade = (gameId: string) =>
    server.pool.query(
      "update games set schema_version = 49, state = jsonb_set(state - 'firstNight' - 'gates' - 'bell' - 'years' - 'neighbors' - 'academy' #- '{rules,bell}' #- '{rules,siege}' #- '{rules,years}' #- '{rules,neighbors}' #- '{rules,academy}' #- '{council,seenLastYear}' #- '{settlement,buildings,academy}', '{schemaVersion}', '49') where id = $1",
      [gameId],
    );
  const notes = (count: number) =>
    bellSheets.slice(0, count).map((sheet) => ({
      number: sheet.number,
      year: 1,
      note: sheet.notes[0]!.id,
      bearer: null,
    }));

  it('cada partida pessoal nasce com o seu envelope, mesmo com a mesma semente', async () => {
    const [a, b] = [await newPlayer(server, 'Ana'), await newPlayer(server, 'Beto')];
    expect((await stored(a.game.id)).state.seed).toBe((await stored(b.game.id)).state.seed);
    const [first, second] = [await envelopeIn(a.game.id), await envelopeIn(b.game.id)];
    expect(first).toMatch(HEX);
    expect(second).toMatch(HEX);
    expect(first).not.toBe(second);
    expect(first).toBe(bellEnvelope(server.ctx.config.recoveryCodeSecret, a.game.id));
    // Sem a chave do servidor o identificador não basta.
    expect(bellEnvelope(randomBytes(48), a.game.id)).not.toBe(first);
    // O pedido de criação não aceita envelope de fora.
    const forged = await call(server, 'POST', '/games', {
      token: a.token,
      body: {
        settlementName: 'Pedra Alta',
        timezone: 'America/Sao_Paulo',
        vigilHourLocal: 20,
        bellEnvelope: 'ab'.repeat(24),
      },
    });
    expect(forged.status).toBe(400);
  });

  it('a partida da v49 ganha o envelope na primeira leitura, e outra chave já não o muda', async () => {
    const player = await newPlayer(server);
    const { id } = player.game;
    await downgrade(id);
    await view(player);
    const saved = await stored(id);
    expect(saved.schema_version).toBe(CURRENT_SCHEMA_VERSION);
    expect(saved.state.rules.bell).toBe(2);
    expect(saved.state.rules.siege).toBe(2);
    expect(saved.state.bell).toEqual({
      envelope: bellEnvelope(server.ctx.config.recoveryCodeSecret, id),
      sheets: [],
      order: null,
      endedYear: null,
      scenes: 0,
    });

    const rotated = await createTestApp({
      clock,
      config: { RECOVERY_CODE_SECRET: Buffer.alloc(48, 9).toString('base64') },
    });
    try {
      clock.advance(3 * DAY);
      await view(player, rotated);
      const done = await send<CommandAccepted>(
        rotated,
        player.token,
        id,
        order('setWorkers', { building: 'farm', count: 1 }),
      );
      expect(done.status).toBe(200);
      expect(await envelopeIn(id)).toBe(saved.state.bell.envelope);
    } finally {
      await rotated.close();
    }
  });

  it('o job migra com envelope e entrega a folha a quem está ausente', async () => {
    const player = await newPlayer(server);
    const { id } = player.game;
    await quietHorde(server, id);
    await councilRecess(server, id);
    await downgrade(id);
    clock.advance(YEAR + 9 * DAY);
    expect(await advanceStaleGames(server.ctx)).toMatchObject({ advanced: 1, failed: 0 });
    const { state } = await stored(id);
    expect(state.bell.envelope).toBe(bellEnvelope(server.ctx.config.recoveryCodeSecret, id));
    expect(state.bell.sheets).toMatchObject([{ number: 1, year: 2, note: null }]);
  });

  it('a Temporada nunca abre o mistério, nem nova nem migrada', async () => {
    const player = await newPlayer(server);
    const joined = await call<JoinSeasonResponse>(server, 'POST', '/seasons/current/join', {
      token: player.token,
      body: { settlementName: 'Vigia', timezone: 'America/Sao_Paulo', vigilHourLocal: 20 },
    });
    const id = joined.body.game.id;
    expect(await envelopeIn(id)).toBeNull();
    await downgrade(id);
    const season = { ...player, game: { ...player.game, id } };
    expect((await view(season)).view.bell).toBeUndefined();
    const saved = await stored(id);
    expect(saved.schema_version).toBe(CURRENT_SCHEMA_VERSION);
    expect(saved.state.bell.envelope).toBeNull();
    const refused = await send<GameRuleError>(
      server,
      season.token,
      id,
      order('orderBell', { choice: 'works' }),
    );
    expect(refused.status).toBe(422);
    expect(refused.body.details.code).toBe('BELL_NOT_READY');
  });

  it('da folha ao final, nenhuma resposta da API leva o segredo, e o recibo se repete igual', async () => {
    const player = await newPlayer(server);
    const { id } = player.game;
    await quietHorde(server, id);
    await councilRecess(server, id);
    const envelope = (await envelopeIn(id))!;
    const truth = bellTruth(envelope);
    const wrong = BELL_TRUTHS.find((one) => one !== truth)!;
    const replies: unknown[] = [];
    const watch = <T>(reply: T) => {
      replies.push(reply);
      return reply;
    };
    const read = async () => {
      await renew(server, player);
      const get = <T>(path: string) =>
        call<T>(server, 'GET', `/games/${id}/${path}`, { token: player.token });
      const events: EventsResponse['events'] = [];
      let after = 0;
      for (;;) {
        const page = watch(await get<EventsResponse>(`events?after=${after}&limit=500`)).body;
        events.push(...page.events);
        if (page.events.length === 0) break;
        after = page.events.at(-1)!.seq;
      }
      const chronicle = watch(await get<ChronicleResponse>('chronicle')).body;
      const markdown = watch(await get<string>('chronicle.md')).body;
      const body = watch(await get<ViewResponse>('view')).body;
      return { events, chronicle, markdown, body };
    };

    expect((await read()).body.view.bell).toBeUndefined();
    clock.advance(YEAR + 9 * DAY);
    const arrived = await read();
    expect(ViewResponseSchema.safeParse(arrived.body).error).toBeUndefined();
    expect(arrived.body.view.bell!.sheets).toHaveLength(1);
    expect(arrived.markdown).toContain('ouviu-se um sino debaixo do lago');

    const note = order('noteBellSheet', { sheet: 1, noteId: 'b' });
    const noted = watch(await send<CommandAccepted>(server, player.token, id, note));
    expect(noted.status).toBe(200);
    expect(noted.body.view.bell!.sheets[0]!.margin).toBe('Sapo grande.');
    const replayed = watch(await send<CommandAccepted>(server, player.token, id, note));
    expect(replayed.headers['x-lords-replayed']).toBe('true');
    const again = order('noteBellSheet', { sheet: 1, noteId: 'a' });
    const refused = watch(await send<GameRuleError>(server, player.token, id, again));
    expect(refused.status).toBe(422);
    expect(refused.body.details.code).toBe('BELL_NOT_OPEN');

    await rewriteState(server, id, (state) => {
      state.bell.sheets = notes(7);
    });
    const ordered = watch(
      await send<CommandAccepted>(server, player.token, id, order('orderBell', { choice: wrong })),
    );
    expect(ordered.status).toBe(200);
    expect(ordered.body.view.bell!.ending).toBeUndefined();
    clock.advance(9 * DAY);
    const waiting = await read();
    expect(waiting.body.view.bell!.ending).toBeUndefined();
    // Antes do final, nada do que saiu cita o que só a verdade diria.
    const before = JSON.stringify(replies);
    const { title, honor, place, body: ending } = bellEndings[truth];
    for (const secret of [title, honor, place, ending]) expect(before).not.toContain(secret);

    clock.advance(DAY);
    const ended = await read();
    expect(ended.body.view.bell!.ending!.title).toBe(title);
    clock.advance(2 * YEAR);
    await read();
    expect(JSON.stringify(replies)).not.toContain(envelope);
    expect(JSON.stringify(replies)).not.toMatch(/envelope|"discards"/);

    // Nem fora do estado: eventos e recibos gravados também não o têm.
    for (const table of ['game_events', 'commands'])
      expect(
        (await server.pool.query(`select t::text as row from ${table} t`)).rows
          .map(({ row }) => String(row))
          .join('\n'),
      ).not.toContain(envelope);
    expect(await envelopeIn(id)).toBe(envelope);
  });

  it('um estado estragado falha sem pôr o envelope no que vai para o registro', async () => {
    const player = await newPlayer(server);
    const { id } = player.game;
    const envelope = (await envelopeIn(id))!;
    const [row] = await server.ctx.db.query.games.findMany();
    const broken = { ...(row!.state as object), bell: { envelope, sheets: 'nada' } };
    let failure: unknown;
    try {
      loadGame({ ...row!, state: broken } as typeof row & object, new Uint8Array(32));
    } catch (error) {
      failure = safeError(error);
    }
    expect(failure).toMatchObject({ message: expect.stringContaining('bell') });
    expect(JSON.stringify(failure)).not.toContain(envelope);
  });

  it('a exclusão da conta leva o envelope junto no expurgo', async () => {
    const player = await newPlayer(server);
    const envelope = await envelopeIn(player.game.id);
    const deleted = await call<DeleteMeResponse>(server, 'DELETE', '/me', { token: player.token });
    expect(deleted.status).toBe(202);
    clock.advance(7 * REAL_DAY);
    expect((await purgeAccounts(server.ctx)).accounts).toBe(1);
    const left = await server.pool.query('select 1 from games where state::text like $1', [
      `%${envelope}%`,
    ]);
    expect(left.rowCount).toBe(0);
  });
});
