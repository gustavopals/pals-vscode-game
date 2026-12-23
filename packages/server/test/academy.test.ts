import type { CommandAccepted, GameRuleError } from '@lotg/protocol';
import { ViewResponseSchema } from '@lotg/protocol';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';

import {
  councilRecess,
  createTestApp,
  fakeClock,
  HOUR,
  newPlayer,
  order,
  quietHorde,
  renew,
  rewriteState,
  send,
  type TestApp,
} from './helpers/app';
import { resetTestDb, truncateAll } from './helpers/db';

const START = '2026-12-22T12:00:00.000Z';
/** Um ano de jogo no ritmo 1. */
const YEAR = 168 * HOUR;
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

it('a lição na API: fechada no Ano 1, cobrada uma vez no reenvio e em curso para a outra aba', async () => {
  const player = await newPlayer(server, 'Aluna');
  const { id } = player.game;
  await quietHorde(server, id);
  await councilRecess(server, id);
  const learn = (lessonId: string) => order('startLesson', { lessonId });
  const early = await send<GameRuleError>(server, player.token, id, learn('cellars'));
  expect(early.status).toBe(422);
  expect(early.body.details.code).toBe('ACADEMY_YEAR');

  clock.advance(YEAR);
  await renew(server, player);
  await send(
    server,
    player.token,
    id,
    order('setAutoStart', { building: 'farm', autoStart: true }),
  );
  await rewriteState(server, id, (state) => {
    state.settlement.buildings.academy = 1;
    state.settlement.resources.gold = 2_000_000;
  });
  const first = learn('cellars');
  const accepted = await send<CommandAccepted>(server, player.token, id, first);
  expect(accepted.status).toBe(200);
  const { view, stateVersion } = accepted.body;
  expect(ViewResponseSchema.safeParse({ view, stateVersion }).error).toBeUndefined();
  expect(view.academy!.active).toMatchObject({ id: 'cellars', refundGold: 400 });

  const replay = await send<CommandAccepted>(server, player.token, id, first);
  expect(replay.status).toBe(200);
  expect(replay.headers['x-lords-replayed']).toBe('true');
  const other = await send<GameRuleError>(server, player.token, id, learn('ditches'));
  expect(other.status).toBe(422);
  expect(other.body.details.code).toBe('LESSON_UNDERWAY');
  const { rows } = await server.pool.query<{ gold: number; learned: number }>(
    "select (state #>> '{settlement,resources,gold}')::float as gold, jsonb_array_length(state #> '{academy,learned}') as learned from games where id = $1",
    [id],
  );
  // Cobrada uma vez: do ouro posto, saíram os 500 da lição.
  expect(rows[0]!.gold).toBeLessThan(1_600_000);
  expect(rows[0]!.gold).toBeGreaterThan(1_400_000);
  expect(rows[0]!.learned).toBe(0);
});
