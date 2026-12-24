import {
  type ApiError,
  type ChronicleResponse,
  type CommandAccepted,
  type EventsResponse,
  type GameRuleError,
  type JoinSeasonResponse,
  type LeaderboardResponse,
  type SeasonChronicleResponse,
  SeasonChronicleResponseSchema,
  type ViewResponse,
  ViewResponseSchema,
} from '@lotg/protocol';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { runJobsOnce } from '../src/jobs/scheduler';
import {
  call,
  councilRecess,
  createTestApp,
  fakeClock,
  HOUR,
  MINUTE,
  newPlayer,
  order,
  quietHorde,
  renew,
  rewriteState,
  send,
  signUp,
  type TestApp,
} from './helpers/app';
import { resetTestDb, truncateAll } from './helpers/db';

const MONDAY = '2026-11-23T03:00:00.000Z';
const SUNDAY_CLOSE = '2026-11-30T02:59:00.000Z';
const YEAR_HOURS = 84 * 2;

describe('Postos com nome e Oferenda no Santuário na API (V6A-T4 e V6A-T5)', () => {
  const clock = fakeClock(MONDAY);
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
    clock.set(MONDAY);
  });

  async function prepareOutpost(gameId: string) {
    await quietHorde(server, gameId);
    await councilRecess(server, gameId);
    await rewriteState(server, gameId, (state) => {
      state.settlement.buildings.townHall = 5;
      state.settlement.buildings.warehouse = 1;
      state.settlement.resources.wood = 400_000;
      state.settlement.resources.stone = 300_000;
      state.settlement.resources.gold = 300_000;
      state.settlement.resources.food = 400_000;
      state.map.hexes['-3,0']!.fog = 'explored';
      state.map.hexes['0,4']!.fog = 'sighted';
    });
  }

  it('batiza posto em obra, preserva histórico na Crônica do dono, recusa injeção e oculta o nome para terceiros na Temporada (V6A-T4)', async () => {
    const player = await newPlayer(server, 'Dona do Posto');
    const gameId = player.game.id;
    await prepareOutpost(gameId);

    const claim = await send<CommandAccepted>(
      server,
      player.token,
      gameId,
      order('claimOutpost', { hex: '-3,0' }),
    );
    expect(claim.status).toBe(200);

    // Recusa injeção de Markdown pelo motor e caractere nulo pelo schema.
    const badMd = await send<GameRuleError>(
      server,
      player.token,
      gameId,
      order('nameOutpost', { outpostId: 'outpost-1', name: '**[evil](https://x)**' }),
    );
    expect(badMd.status).toBe(422);
    expect(badMd.body.details.code).toBe('INVALID_OUTPOST_NAME');

    const badNull = await send<ApiError>(
      server,
      player.token,
      gameId,
      order('nameOutpost', { outpostId: 'outpost-1', name: 'Vigia\u0000' }),
    );
    expect(badNull.status).toBe(400);

    // Batiza ainda em obra; reenvio do mesmo commandId devolve recibo sem duplicar evento.
    const renameCmd = order('nameOutpost', { outpostId: 'outpost-1', name: "  São D'Oeste-2  " });
    const named = await send<CommandAccepted>(server, player.token, gameId, renameCmd);
    expect(named.status).toBe(200);
    const replayed = await send<CommandAccepted>(server, player.token, gameId, renameCmd);
    expect(replayed.status).toBe(200);
    expect(replayed.headers['x-lords-replayed']).toBe('true');

    const hexAfter = named.body.view.map.hexes.find((h) => h.q === -3 && h.r === 0);
    expect(hexAfter && 'outpost' in hexAfter ? hexAfter.outpost?.name : null).toBe("São D'Oeste-2");
    expect(hexAfter && 'label' in hexAfter ? hexAfter.label : null).toBe("São D'Oeste-2");

    // Conclui a obra (45 min) com o primeiro nome; depois renomeia para outro nome.
    clock.advance(46 * MINUTE);
    await renew(server, player);
    const afterClaim = await call<ViewResponse>(server, 'GET', `/games/${gameId}/view`, {
      token: player.token,
    });
    expect(afterClaim.status).toBe(200);

    const renamedAgain = await send<CommandAccepted>(
      server,
      player.token,
      gameId,
      order('nameOutpost', { outpostId: 'outpost-1', name: 'Marco Novo' }),
    );
    expect(renamedAgain.status).toBe(200);

    // Crônica do dono mostra o nome da época em cada linha (não reescreve o evento anterior).
    const events = await call<EventsResponse>(server, 'GET', `/games/${gameId}/events?limit=200`, {
      token: player.token,
    });
    const claimedEvent = events.body.events.find((e) => e.type === 'outpostClaimed');
    expect(claimedEvent?.text).toContain("São D'Oeste-2");
    expect(claimedEvent?.text).not.toContain('Marco Novo');

    const chronicle = await call<ChronicleResponse>(
      server,
      'GET',
      `/games/${gameId}/chronicle?limit=200`,
      { token: player.token },
    );
    expect(chronicle.body.entries.find((e) => e.type === 'outpostClaimed')?.text).toContain(
      "São D'Oeste-2",
    );

    const md = await call<string>(server, 'GET', `/games/${gameId}/chronicle.md`, {
      token: player.token,
    });
    expect(md.status).toBe(200);
    expect(md.body).toContain("São D'Oeste-2");
    expect(md.body).toContain('Marco Novo');

    // Voltar ao terreno com null.
    const cleared = await send<CommandAccepted>(
      server,
      player.token,
      gameId,
      order('nameOutpost', { outpostId: 'outpost-1', name: null }),
    );
    expect(cleared.status).toBe(200);
    const clearedHex = cleared.body.view.map.hexes.find((h) => h.q === -3 && h.r === 0);
    expect(clearedHex && 'outpost' in clearedHex ? clearedHex.outpost?.name : undefined).toBeNull();
  });

  it('na Temporada, a Crônica lida por outro participante oculta o nome do posto e escapa injeção na do dono (V6A-T4)', async () => {
    const ownerAuth = await signUp(server, 'Cronista');
    const readerAuth = await signUp(server, 'Leitor');
    const owner = {
      token: ownerAuth.accessToken,
      refreshToken: ownerAuth.refreshToken,
    };
    const reader = {
      token: readerAuth.accessToken,
      refreshToken: readerAuth.refreshToken,
    };

    const join = async (token: string, settlementName: string) => {
      const reply = await call<JoinSeasonResponse>(server, 'POST', '/seasons/current/join', {
        token,
        body: { settlementName, timezone: 'America/Sao_Paulo', vigilHourLocal: 20 },
      });
      expect(reply.status).toBe(201);
      await quietHorde(server, reply.body.game.id);
      await councilRecess(server, reply.body.game.id);
      return reply.body;
    };

    const joinedOwner = await join(owner.token, 'Vigia do Norte');
    await join(reader.token, 'Vigia do Sul');
    const seasonId = joinedOwner.season.id;
    const gameId = joinedOwner.game.id;

    await prepareOutpost(gameId);
    expect(
      (await send(server, owner.token, gameId, order('claimOutpost', { hex: '-3,0' }))).status,
    ).toBe(200);
    expect(
      (
        await send(
          server,
          owner.token,
          gameId,
          order('nameOutpost', { outpostId: 'outpost-1', name: 'Posto Secreto' }),
        )
      ).status,
    ).toBe(200);

    // Simula um registro legado/corrompido no banco com caracteres Markdown no data.outpostName.
    await server.pool.query(
      `insert into game_events (game_id, seq, at, kind, payload) values ($1, 9000, now(), 'outpostDamaged', $2::jsonb)`,
      [
        gameId,
        JSON.stringify({
          atMs: 30 * MINUTE,
          text: 'O posto em Veio de Ferro (-3,0) foi danificado no ataque.',
          data: {
            outpostId: 'outpost-1',
            hex: '-3,0',
            outpostName: '**[link](https://evil.test)**\n<script>x</script>',
          },
        }),
      ],
    );

    // Fecha a Temporada no domingo: gera Ano 1 e publica o ranking.
    clock.set(SUNDAY_CLOSE);
    expect(await runJobsOnce(server.ctx)).toMatchObject({ closedSeasons: 1, failed: 0 });
    await renew(server, owner);
    await renew(server, reader);

    const board = await call<LeaderboardResponse>(
      server,
      'GET',
      `/leaderboard?season=${seasonId}`,
      {
        token: owner.token,
      },
    );
    const position = board.body.me.position!;

    // Dono vê seu nome do posto e o texto malicioso escapado (sem link nem tag crua).
    const ownYear = await call<string>(server, 'GET', `/games/${gameId}/years/1/chronicle.md`, {
      token: owner.token,
    });
    expect(ownYear.status).toBe(200);
    expect(ownYear.body).toContain('Posto Secreto');
    expect(ownYear.body).not.toContain('[link](https://evil.test)');
    expect(ownYear.body).not.toContain('<script>');

    // Outro participante da Temporada vê apenas o terreno neutro, nunca o nome do posto.
    const thirdParty = await call<SeasonChronicleResponse>(
      server,
      'GET',
      `/seasons/${seasonId}/chronicles/${position}`,
      { token: reader.token },
    );
    expect(thirdParty.status).toBe(200);
    expect(SeasonChronicleResponseSchema.safeParse(thirdParty.body).error).toBeUndefined();
    expect(thirdParty.body.markdown).toContain('Veio de Ferro (-3,0)');
    expect(JSON.stringify(thirdParty.body)).not.toContain('Posto Secreto');
    expect(thirdParty.body.markdown).not.toContain('evil.test');
    expect(thirdParty.body.markdown).not.toContain('<script>');
  });

  it('makeOffering: névoa, duas abas concorrentes, replay, virada do ano, ordem velha e não repetição (V6A-T5)', async () => {
    const player = await newPlayer(server, 'Ofertante');
    const gameId = player.game.id;
    await quietHorde(server, gameId);
    await councilRecess(server, gameId);

    // 1. Antes de avistar o Santuário: recusa SANCTUARY_HIDDEN.
    const hidden = await send<GameRuleError>(
      server,
      player.token,
      gameId,
      order('makeOffering', { year: 1, blessingId: 'seed' }),
    );
    expect(hidden.status).toBe(422);
    expect(hidden.body.details.code).toBe('SANCTUARY_HIDDEN');

    // 2. Avista Santuário com recursos e envia duas ordens concorrentes (duas abas, commandIds distintos).
    await rewriteState(server, gameId, (state) => {
      state.map.hexes['0,4']!.fog = 'sighted';
      state.settlement.buildings.townHall = 1;
      state.settlement.resources.food = 500_000;
      state.settlement.resources.gold = 500_000;
    });

    const tab1 = order('makeOffering', { year: 1, blessingId: 'seed' });
    const tab2 = order('makeOffering', { year: 1, blessingId: 'road' });
    const [r1, r2] = await Promise.all([
      send<CommandAccepted & GameRuleError>(server, player.token, gameId, tab1),
      send<CommandAccepted & GameRuleError>(server, player.token, gameId, tab2),
    ]);
    const statuses = [r1.status, r2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 422]);
    const winner =
      r1.status === 200
        ? { cmd: tab1, blessing: 'seed' as const, reply: r1 }
        : { cmd: tab2, blessing: 'road' as const, reply: r2 };
    const loser = r1.status === 422 ? r1 : r2;
    expect(loser.body.details.code).toBe('ALREADY_OFFERED');
    expect(
      ViewResponseSchema.safeParse({
        view: winner.reply.body.view,
        stateVersion: winner.reply.body.stateVersion,
      }).error,
    ).toBeUndefined();

    // 3. Reenvio da ordem vencedora devolve o mesmo recibo com x-lords-replayed.
    const replay = await send<CommandAccepted>(server, player.token, gameId, winner.cmd);
    expect(replay.status).toBe(200);
    expect(replay.headers['x-lords-replayed']).toBe('true');

    // 4. Avança para o Ano 2: ordem do Ano 1 é recusada (OFFERING_YEAR) e repetir a bênção do Ano 1 é recusada (BLESSING_REPEATED).
    clock.advance(YEAR_HOURS * HOUR);
    await renew(server, player);

    const staleYear = await send<GameRuleError>(
      server,
      player.token,
      gameId,
      order('makeOffering', { year: 1, blessingId: 'vigil' }),
    );
    expect(staleYear.status).toBe(422);
    expect(staleYear.body.details.code).toBe('OFFERING_YEAR');

    const winnerBlessing = winner.blessing;
    const repeated = await send<GameRuleError>(
      server,
      player.token,
      gameId,
      order('makeOffering', { year: 2, blessingId: winnerBlessing }),
    );
    expect(repeated.status).toBe(422);
    expect(repeated.body.details.code).toBe('BLESSING_REPEATED');

    // O inverno esvaziou o Celeiro: repõe para a recusa anterior não se confundir com falta de comida.
    await rewriteState(server, gameId, (state) => {
      state.settlement.resources.food = 500_000;
      state.settlement.resources.gold = 500_000;
    });
    const nextBlessing = winnerBlessing === 'seed' ? 'road' : 'seed';
    const year2Ok = await send<CommandAccepted>(
      server,
      player.token,
      gameId,
      order('makeOffering', { year: 2, blessingId: nextBlessing }),
    );
    expect(year2Ok.status).toBe(200);

    // Verifica eventos offeringMade e blessingEnded gravados na ordem esperada.
    const ev = await call<EventsResponse>(server, 'GET', `/games/${gameId}/events?limit=300`, {
      token: player.token,
    });
    const offeringEvents = ev.body.events.filter(
      (e) => e.type === 'offeringMade' || e.type === 'blessingEnded',
    );
    expect(offeringEvents.map((e) => e.type)).toEqual([
      'offeringMade',
      'blessingEnded',
      'offeringMade',
    ]);
  });

  it('partida migrada da v46 mantém o altar fechado no ano em curso e recusa ALTAR_CLOSED (V6A-T5)', async () => {
    const player = await newPlayer(server, 'Migrado');
    const gameId = player.game.id;
    await rewriteState(server, gameId, (state) => {
      state.map.hexes['0,4']!.fog = 'sighted';
    });
    await server.pool.query(
      "update games set schema_version = 46, state = jsonb_set(state - 'firstNight' - 'gates' - 'rules' - 'bell' - 'years' - 'neighbors' - 'academy' - 'offering' - 'promise' #- '{council,marks}' #- '{council,stories}' #- '{council,seenLastYear}' #- '{settlement,buildings,academy}' #- '{horde,warlord}' #- '{guild,bonds}', '{schemaVersion}', '46') where id = $1",
      [gameId],
    );

    const view = await call<ViewResponse>(server, 'GET', `/games/${gameId}/view`, {
      token: player.token,
    });
    expect(view.status).toBe(200);
    expect(view.body.view.offering?.text).toContain('próximo ano');
    expect(view.body.view.offering?.options).toEqual([]);

    const closed = await send<GameRuleError>(
      server,
      player.token,
      gameId,
      order('makeOffering', { year: 1, blessingId: 'seed' }),
    );
    expect(closed.status).toBe(422);
    expect(closed.body.details.code).toBe('ALTAR_CLOSED');
  });
});
