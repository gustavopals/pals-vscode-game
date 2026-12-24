import type { CommandAccepted, GameRuleError, JoinSeasonResponse } from '@lotg/protocol';
import { ViewResponseSchema } from '@lotg/protocol';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';

import {
  call,
  createTestApp,
  fakeClock,
  HOUR,
  newPlayer,
  order,
  renew,
  send,
  type TestApp,
} from './helpers/app';
import { resetTestDb, truncateAll } from './helpers/db';

/** Segunda-feira de manhã: a Temporada da semana aceita entradas. */
const START = '2026-12-21T12:00:00.000Z';
const MINUTE = HOUR / 60;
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

const answer = (scene: string, optionId: string) => order('answerFirstNight', { scene, optionId });
const stateOf = async (id: string) => {
  const { rows } = await server.pool.query<{ first: unknown; gates: unknown }>(
    "select state -> 'firstNight' as first, state -> 'gates' as gates from games where id = $1",
    [id],
  );
  return rows[0]!;
};

it('a primeira noite na API: a resposta vale uma vez, e a cena que não chegou é recusada', async () => {
  const player = await newPlayer(server, 'Otília');
  const { id } = player.game;
  clock.advance(MINUTE);
  const first = answer('stake', 'well');
  const accepted = await send<CommandAccepted>(server, player.token, id, first);
  expect(accepted.status).toBe(200);
  const { view, stateVersion } = accepted.body;
  expect(ViewResponseSchema.safeParse({ view, stateVersion }).error).toBeUndefined();
  expect(view.firstNight!.panorama.stake).toBe('well');
  const replay = await send<CommandAccepted>(server, player.token, id, first);
  expect(replay.headers['x-lords-replayed']).toBe('true');
  const again = await send<GameRuleError>(server, player.token, id, answer('stake', 'road'));
  expect(again.status).toBe(422);
  expect(again.body.details.code).toBe('FIRST_NIGHT_ANSWERED');
  const early = await send<GameRuleError>(server, player.token, id, answer('visitor', 'bench'));
  expect(early.body.details.code).toBe('FIRST_NIGHT_NOT_OPEN');

  clock.advance(8 * MINUTE);
  const visited = await send<CommandAccepted>(server, player.token, id, answer('visitor', 'bench'));
  expect(visited.status).toBe(200);
  const { rows } = await server.pool.query<{ type: string; count: number }>(
    "select kind as type, count(*)::int as count from game_events where game_id = $1 and kind like 'firstNight%' group by kind order by kind",
    [id],
  );
  expect(rows).toEqual([
    { type: 'firstNightAnswered', count: 2 },
    { type: 'firstNightArrived', count: 2 },
  ]);
});

it('os portões da partida pessoal fecham depois de um dia, e a primeira ordem os abre', async () => {
  const player = await newPlayer(server, 'Ausente');
  const { id } = player.game;
  clock.advance(24 * HOUR + MINUTE);
  await renew(server, player);
  const read = await call<CommandAccepted>(server, 'GET', `/games/${id}/view`, {
    token: player.token,
  });
  expect(read.body.view.gates).toMatchObject({ closed: true, turnedAway: 0 });
  // Olhar não abre; a ordem recusada também não.
  await send(server, player.token, id, answer('stake', 'nada'));
  expect(await stateOf(id)).toMatchObject({ gates: { closure: { openedAtMs: null } } });
  // Nem a resposta à primeira noite, que não tem preço.
  const answered = await send<CommandAccepted>(server, player.token, id, answer('stake', 'road'));
  expect(answered.body.view.gates).toMatchObject({ closed: true });
  const opened = await send<CommandAccepted>(
    server,
    player.token,
    id,
    order('renameSettlement', { name: 'Vau Fundo' }),
  );
  expect(opened.status).toBe(200);
  expect(opened.body.view.gates).toBeUndefined();
  expect(await stateOf(id)).toMatchObject({ gates: { closure: null } });
});

it('a Temporada aberta agora tem a primeira noite, a de antes não, e nenhuma tem portões', async () => {
  const join = async (name: string) => {
    const player = await newPlayer(server, name);
    const { status, body } = await call<JoinSeasonResponse>(
      server,
      'POST',
      '/seasons/current/join',
      {
        token: player.token,
        body: { settlementName: 'Vau', timezone: 'America/Sao_Paulo', vigilHourLocal: 20 },
      },
    );
    expect(status).toBe(201);
    return stateOf(body.game.id);
  };
  expect(await join('Segunda')).toMatchObject({
    first: { scenes: [{ id: 'stake' }] },
    gates: null,
  });
  // A linha que uma versão anterior abriu ficou com o padrão da coluna.
  await server.pool.query('update seasons set first_night = default');
  expect(await join('Terça')).toEqual({ first: null, gates: null });
});
