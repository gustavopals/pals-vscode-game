import type { FastifyInstance } from 'fastify';

import { balance, choiceMarks } from '../../../packages/content/src/index';
import { advanceTo, type GameState, migrateState } from '../../../packages/engine/src/index';
import { buildApp } from '../../../packages/server/src/app';
import { runJobsOnce } from '../../../packages/server/src/jobs/scheduler';
import { testConfig } from '../../../packages/server/test/helpers/app';
import { createTestPool, resetTestDb, truncateAll } from '../../../packages/server/test/helpers/db';

/**
 * A API de verdade para as capturas de tela da página de apresentação. É o servidor dos testes
 * em navegador (tests/e2e/server.ts) com três diferenças: o ritmo é o da produção (ADR 0011), e
 * não o do GDD; o vínculo GitHub fica desligado; e o relógio só anda quando o roteiro manda, para
 * o brasão e os rostos, que saem do instante da fundação, serem os mesmos a cada execução. Nada
 * disto está no código de produção.
 */

process.env.TEST_DATABASE_URL ??= 'postgres://lotg:lotg@localhost:5433/lotg_test';

const PORT = Number(process.env.CAPTURE_API_PORT ?? 3190);

/**
 * O instante em que o feudo das capturas é fundado. O brasão (torre de ouro em campo azul) e os
 * rostos da equipe saem dele: outro instante, outro feudo. O roteiro o lê de `/__test/reset`.
 */
const FOUNDED_AT = Date.parse('2026-09-23T06:12:53-03:00');
let offsetMs = 0;
const clock = () => new Date(FOUNDED_AT + offsetMs);

await resetTestDb();
const pool = createTestPool();
const { app, ctx } = await buildApp({
  config: testConfig({ PUBLIC_URL: `http://localhost:${PORT}`, GAME_TIME_SCALE: '3' }),
  pool,
  clock,
  logger: false,
});

// As rotas de controle ficam fora de `/v1`: o app nunca as alcança pelo repasse.
const control = app as unknown as FastifyInstance;

control.post('/__test/reset', async () => {
  await truncateAll(pool);
  offsetMs = 0;
  return { now: clock().toISOString() };
});

/** Adianta o relógio do servidor. O roteiro acerta o do navegador à parte. */
control.post('/__test/advance', async (request) => {
  const { ms } = request.body as { ms: number };
  offsetMs += ms;
  return { now: clock().toISOString() };
});

/**
 * Roda os jobs do servidor, que levam o feudo até agora e gravam o que aconteceu. `edit` só guarda o
 * estado: o que precisa ficar na Crônica (os quadros do ano) passa por aqui antes.
 */
control.post('/__test/jobs', () => runJobsOnce(ctx));

/**
 * Leva o feudo das capturas até agora pelo motor, muda-o por fora e grava o que saiu, se a guarda
 * do motor (`migrateState`) o aceitar: um estado que o jogo não saberia carregar derruba o
 * roteiro aqui, e não na tela.
 */
async function edit(change: (state: GameState, nowMs: number) => void) {
  const games = await pool.query<{ id: string; created_at: Date; state: GameState }>(
    'select id, created_at, state from games',
  );
  for (const game of games.rows) {
    const { timeScale } = game.state.settings;
    const nowMs = Math.floor((clock().getTime() - game.created_at.getTime()) * timeScale);
    const { state } = advanceTo(game.state, nowMs);
    change(state, nowMs);
    migrateState(state, { timeScale });
    await pool.query('update games set state = $2::jsonb where id = $1', [
      game.id,
      JSON.stringify(state),
    ]);
  }
  return { ok: true };
}

/**
 * Cala o que chega por sorteio (cartas e incursões): a captura não pode depender da semente. É o
 * que `/__test/council-recess` e `/__test/horde-quiet` fazem nos testes em navegador.
 */
const NEVER_GAME_MS = 1000 * 84 * 2 * 3_600_000;
control.post('/__test/quiet', () =>
  edit((state) => {
    state.council.nextDrawAtMs = NEVER_GAME_MS;
    state.horde.scheduledRaids = [
      {
        id: 'never',
        atMs: NEVER_GAME_MS,
        kind: 'threat',
        enemy: 'wolves',
        size: 'light',
        composition: null,
        announcedAtMs: null,
      },
    ];
  }),
);

/**
 * Põe o feudo no porte pedido, como ele estaria anos depois: edifícios, gente, estoques, ofícios,
 * soldados e formações. O que não vem no pedido fica como está. Daí em diante produção, custos, consumo e
 * o que a tela diz são os do motor.
 */
control.post('/__test/estate', async (request) => {
  const estate = request.body as {
    villagers?: number;
    buildings?: Partial<GameState['settlement']['buildings']>;
    stock?: Partial<GameState['settlement']['resources']>;
    workers?: Partial<GameState['settlement']['workers']>;
    units?: Partial<GameState['army']['units']>;
    morale?: number;
    /** Soldados em cada posto das formações; 4 se não vier. */
    post?: number;
  };
  return edit((state, nowMs) => {
    const { settlement } = state;
    // A mesa do Conselho fica limpa, com a próxima audiência a algumas horas, como de costume.
    state.council.pending = [];
    state.council.nextDrawAtMs = nowMs + 5 * 3_600_000 * state.settings.timeScale;
    // Duas formações salvas, uma delas a Defesa ativa: é com elas que o feudo espera o Cerco.
    const count = estate.post ?? 4;
    const wing = (front: string) => ({
      front: { unit: front, count },
      back: { unit: 'archer', count },
    });
    state.army.formations = [
      { name: 'Muralha Firme', center: 'swordsman' },
      { name: 'Guarda do Inverno', center: 'spearman' },
    ].map((entry, index) => ({
      id: `formation-${index + 1}`,
      name: entry.name,
      posts: { left: wing('spearman'), center: wing(entry.center), right: wing('spearman') },
      commanders: { left: null, center: null, right: null },
    })) as GameState['army']['formations'];
    state.ids.formation = 2;
    state.army.activeFormationId = 'formation-1';
    if (estate.villagers !== undefined) settlement.population.villagers = estate.villagers;
    if (estate.morale !== undefined) settlement.morale = estate.morale;
    Object.assign(settlement.buildings, estate.buildings);
    Object.assign(settlement.workers, estate.workers);
    Object.assign(state.army.units, estate.units);
    for (const [resource, amount] of Object.entries(estate.stock ?? {})) {
      settlement.resources[resource as keyof typeof settlement.resources] = amount * 1000;
    }
    const wall = balance.wall.hpByLevel[settlement.buildings.palisade - 1] ?? 0;
    settlement.wall.hp = { left: wall, center: wall, right: wall };
  });
});

/**
 * Desenha o mapa conhecido por anéis, como quem explorou aos poucos: perto do feudo, tudo; no
 * meio, uma parte; longe, só o que se avistou; na borda, névoa. E ergue os postos pedidos. O
 * terreno de cada hexágono continua sendo o que a semente gerou.
 */
control.post('/__test/map', async (request) => {
  const { outposts } = request.body as { outposts: Array<{ hex: string; name: string | null }> };
  return edit((state) => {
    for (const [key, hex] of Object.entries(state.map.hexes)) {
      const [q = 0, r = 0] = key.split(',').map(Number);
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      const seen = (q * 7 + r * 13 + 1000) % 5;
      if (ring === 0) continue;
      if (ring <= 2 || (ring === 3 && seen < 3)) hex.fog = 'explored';
      else if ((ring <= 4 && seen !== 4) || seen === 2) hex.fog = 'sighted';
      else hex.fog = 'unknown';
    }
    state.map.outposts = outposts.map(({ hex, name }, index) => {
      const key = hex as keyof typeof state.map.hexes;
      state.map.hexes[key]!.fog = 'claimed';
      return { id: `outpost-${index + 1}`, hex: key, name, status: 'active', readyAtMs: null };
    });
    state.ids.outpost = outposts.length;
  });
});

/** Põe uma carta do catálogo na mesa do Conselho, com um dia de relógio de prazo. */
control.post('/__test/card', async (request) => {
  const { cardId } = request.body as { cardId: string };
  return edit((state, nowMs) => {
    state.council.pending.push({
      instanceId: `${cardId}-posta-${nowMs}`,
      cardId,
      drawnAtMs: nowMs,
      expiresAtMs: nowMs + 24 * 3_600_000 * state.settings.timeScale,
      origin: null,
    } as GameState['council']['pending'][number]);
  });
});

/**
 * Lembra uma resposta dada no ano corrente a uma carta, como se o senhor a tivesse escolhido. A
 * história que ela traz de volta chega sozinha, pelo motor, quando os anos passam.
 */
control.post('/__test/remember', async (request) => {
  const { cardId, optionId } = request.body as { cardId: string; optionId: string };
  const mark = choiceMarks.find((entry) => entry.cardId === cardId && entry.optionId === optionId);
  if (mark === undefined) throw new Error(`O Conselho não lembra de ${cardId}/${optionId}.`);
  return edit((state) => {
    state.council.marks.push({ id: mark.id, year: state.clock.year, names: [] });
  });
});

type Hero = GameState['guild']['heroes'][number];

/** Põe um herói no feudo, pronto, sem carta nem Taverna: a equipe da captura da Guilda. */
control.post('/__test/hero', async (request) => {
  const { name, classId, level, gender, traits } = request.body as Pick<
    Hero,
    'name' | 'classId' | 'level' | 'gender' | 'traits'
  >;
  return edit((state) => {
    const number = (state.ids.hero ?? 0) + 1;
    state.ids.hero = number;
    state.guild.heroes.push({
      id: `hero-${number}`,
      name,
      gender,
      classId,
      level,
      xp: 0,
      traits,
      status: 'idle',
      injury: null,
      captivity: null,
      equipment: { weapon: null, armor: null, accessory: null },
      joinedAtMs: state.lastProcessedAt,
      freedAtMs: null,
      discontent: false,
    });
  });
});

/**
 * Abre a história entre dois heróis, sem jogar as jornadas que ela leva: `warm` se a última correu
 * bem, `sour` se correu mal. O texto, as respostas e o efeito são os do motor.
 */
control.post('/__test/bond', async (request) => {
  const { pair, mood } = request.body as { pair: [string, string]; mood: 'warm' | 'sour' };
  return edit((state) => {
    const heroIds = pair.map(
      (name) => state.guild.heroes.find((hero) => hero.name === name)!.id,
    ) as [string, string];
    state.guild.bonds.push({ heroIds, journeys: 3, mood, status: 'open', names: null });
  });
});

/**
 * Põe os dois primeiros heróis do feudo na encruzilhada da primeira variante da Floresta Antiga,
 * com a Postura Equilibrada e o prazo de 12 h de relógio: é a folha que a página mostra. Daí em
 * diante tudo é do motor.
 */
control.post('/__test/crossroads', () =>
  edit((state, nowMs) => {
    const team = state.guild.heroes.filter((entry) => entry.status === 'idle').slice(0, 2);
    const number = (state.ids.expedition ?? 0) + 1;
    for (const hero of team) hero.status = 'expedition';
    state.ids.expedition = number;
    state.guild.expeditions.push({
      id: `expedition-${number}`,
      modelId: 'oldForest',
      variant: 0,
      heroIds: team.map((hero) => hero.id),
      posture: 'balanced',
      sentAtMs: state.lastProcessedAt,
      durationFactor: { num: 1, den: 1 },
      status: 'atCrossroads',
      nodeId: 'fork',
      nodeEndsAtMs: null,
      crossroads: { decidesAtMs: nowMs + 12 * 3_600_000 * state.settings.timeScale },
      loot: { resources: { food: 0, wood: 0, stone: 0, iron: 0, gold: 0 }, items: [] },
      log: [],
    } as GameState['guild']['expeditions'][number]);
  }),
);

/**
 * Abre o caderno do sino na primeira folha, ainda por anotar: é tudo o que a página mostra dele. O
 * envelope é um qualquer, e nada na tela depende da verdade que ele guarda.
 */
control.post('/__test/bell', () =>
  edit((state) => {
    state.bell = {
      envelope: '0'.repeat(48),
      sheets: [{ number: 1, year: state.clock.year, note: null, bearer: null }],
      order: null,
      endedYear: null,
      scenes: 0,
    };
  }),
);

/**
 * Dá nome aos anos que passaram, até o de agora, e escolhe o que o sinal do outono anuncia. O texto e
 * o emblema são os do jogo.
 */
control.post('/__test/years', async (request) => {
  const { lived, next } = request.body as { lived: string[]; next: string };
  return edit((state) => {
    const first = state.clock.year - lived.length + 1;
    state.years = {
      lived: lived.map((id, index) => ({ id, year: first + index })),
      next,
    } as GameState['years'];
  });
});

/**
 * As cartas que os vizinhos já mandaram neste ano, `[carta, resposta]`, em ordem; só a última pode
 * esperar resposta (`null`).
 */
control.post('/__test/neighbors', async (request) => {
  const { letters } = request.body as { letters: [string, string | null][] };
  return edit((state) => {
    state.neighbors = { letters: [], regard: {} };
    letters.forEach(([id, optionId], index) => {
      const number = (state.ids.story ?? 0) + 1;
      state.ids.story = number;
      state.neighbors.letters.push({
        id,
        instanceId: `story-${number}`,
        atMs: state.lastProcessedAt - (letters.length - index) * 1000,
        optionId,
      });
    });
  });
});

/**
 * Põe o feudo às vésperas do Cerco do Inverno: as três ondas marcadas para daqui a pouco, no ano
 * corrente. O painel, o Plano, as batalhas e o
 * que a tela diz são os do jogo. Com `chief: false` quem conduz a Horda fica no acampamento, e a
 * vitória é a de quem o vê ir embora.
 */
control.post('/__test/siege', async (request) => {
  const { inMinutes, chief = true } = request.body as { inMinutes: number; chief?: boolean };
  return edit((state) => {
    // Os presságios falavam das ondas que o motor preparou, e não das que entram aqui.
    state.horde.omens = [];
    const atMs = state.lastProcessedAt + inMinutes * 60_000 * state.settings.timeScale;
    const waves = [
      ['raider', 'raider', 'banditArcher'],
      ['wolf', 'ogre', 'wolf'],
      ['blackKnight', chief ? 'warlord' : 'raider', 'skeleton'],
    ] as const;
    const line = (unit: string) => (unit === 'banditArcher' ? 'back' : 'front');
    state.siege = {
      year: state.clock.year,
      atMs,
      current: 0,
      nextWaveAtMs: atMs,
      plan: { 1: null, 2: null, 3: null },
      result: null,
      breached: false,
      deaths: 0,
      endedAtMs: null,
      aftermathUntilMs: null,
      waves: waves.map(([left, center, right], index) => ({
        number: index + 1,
        composition: [
          { wing: 'left', line: line(left), unit: left, count: 6 },
          { wing: 'center', line: 'front', unit: center, count: center === 'warlord' ? 1 : 8 },
          { wing: 'right', line: line(right), unit: right, count: 6 },
        ],
      })),
    } as GameState['siege'];
  });
});

await app.listen({ port: PORT, host: '127.0.0.1' });
console.log(`API das capturas em http://127.0.0.1:${PORT}`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void app
      .close()
      .then(() => pool.end())
      .finally(() => process.exit(0));
  });
}
