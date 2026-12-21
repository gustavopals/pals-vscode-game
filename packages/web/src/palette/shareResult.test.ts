import type { GameEvent, LeaderboardResponse, ViewState } from '@lotg/protocol';
import { afterEach, describe, expect, it } from 'vitest';

import type { Controller } from '../app/controller';
import {
  catalogFixture,
  fakeApi,
  gameEvent,
  goldenView,
  makeController,
  scriptedDialogs,
  settle,
} from '../test-helpers';
import { bindCommands, createCommands } from './commands';

const PAGE = 'https://jogo.test/';
const SEASON = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const SEASON_GAME = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const OTHER_GAME = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

const controllers: Controller[] = [];
afterEach(() => {
  for (const controller of controllers.splice(0)) controller.dispose();
});

const feats = {
  catalog: [
    {
      id: 'firstWinter',
      label: 'Primeiro Inverno',
      description: 'Sobreviver ao Cerco do Inverno.',
      scoring: true,
      scope: 'year',
      earned: true,
    },
    {
      id: 'intactWall',
      label: 'Muralha Intacta',
      description: 'Conquistar uma Vitória Gloriosa.',
      scoring: true,
      scope: 'year',
      earned: true,
    },
    {
      id: 'rescue',
      label: 'Resgate',
      description: 'Recuperar um herói capturado.',
      scoring: true,
      scope: 'year',
      earned: false,
    },
    {
      id: 'cartographer',
      label: 'Cartógrafo',
      description: 'Explore tudo.',
      scoring: false,
      scope: 'house',
      earned: true,
    },
  ],
  highlights: [],
} as unknown as NonNullable<ViewState['feats']>;

const yearMarkdown = (siege: string) =>
  [
    '# Crônica do Ano 1 — Pedra Alta',
    '## Primavera',
    '- algo',
    '## Verão',
    '- algo',
    '## Outono',
    '- algo',
    '## Inverno',
    '- algo',
    '## O Cerco do Inverno',
    '',
    siege,
    '',
    '## O ano em números',
    '',
    '| Estatística | Total |',
    '|---|---|',
    '| População máxima | 12 |',
  ].join('\n');

const ended = (year: number, data: Record<string, unknown> = {}): GameEvent =>
  gameEvent(10 * year, 'yearEnded', 'Encerra-se o ano.', {
    year,
    score: 268,
    siegeResult: 'glorious',
    feats: 'firstWinter,intactWall',
    ...data,
  });

async function setup(
  options: {
    seed?: string | null;
    completedYears?: number[];
    clipboard?: 'ok' | 'denied';
    gate?: { current: Promise<void> | null };
    gameSeasonId?: string | null;
    gameId?: string;
    events?: GameEvent[];
  } = {},
) {
  const api = fakeApi();
  const gate = options.gate;
  const fetch: typeof globalThis.fetch = async (input, init) => {
    if (gate?.current != null && String(input).includes('/chronicle.md')) {
      await gate.current;
    }
    return api.fetch(input, init);
  };
  const made = makeController({ api, signedIn: true, overrides: { fetch } });
  controllers.push(made.controller);
  const years = options.completedYears ?? [1];
  api.state.game = {
    ...api.state.game!,
    ...(options.gameId === undefined ? {} : { id: options.gameId }),
    timeScale: 3,
    difficulty: 'lord',
    ...(options.gameSeasonId === undefined ? {} : { seasonId: options.gameSeasonId }),
  };
  api.state.events = options.events ?? [ended(1)];
  api.state.yearChronicles[1] = yearMarkdown('Vitória Gloriosa — nenhuma ala foi rompida.');
  api.state.view = {
    ...goldenView,
    feats,
    ...(options.seed === null ? { seed: undefined } : { seed: options.seed ?? 'pedra-alta-42' }),
    calendar: {
      ...goldenView.calendar,
      year: years.length + 1,
      completedYears: years,
    },
    settlement: {
      ...goldenView.settlement,
      name: 'Pedra Alta',
      difficulty: 'lord',
      difficultyLabel: 'Senhor',
      paceLabel: 'Rápido: um ano em 56 horas',
    },
    map: { ...goldenView.map, scenario: 'standard', scenarioLabel: 'Terras do Feudo' },
  } as ViewState;
  const script = scriptedDialogs();
  const copied: string[] = [];
  const commands = createCommands(made.controller, script.dialogs, {
    download: () => {},
    reload: () => {},
    sleep: async () => {},
    currentTheme: () => 'dark',
    openPalette: () => {},
    reveal: () => {},
    pageUrl: () => PAGE,
    copy: async (text) => {
      if (options.clipboard === 'denied') {
        throw new Error('permissão negada');
      }
      copied.push(text);
    },
  });
  bindCommands(made.controller, commands);
  await made.controller.start();
  await settle(made.controller);
  return {
    ...made,
    ...script,
    copied,
    run: async (id: string, arg?: unknown) => {
      await commands.find((command) => command.id === id)!.run(arg);
    },
    has: (id: string) => commands.some((command) => command.id === id),
    command: (id: string) => commands.find((command) => command.id === id)!,
  };
}

const board = (patch: Partial<LeaderboardResponse['season']> = {}): LeaderboardResponse => ({
  season: {
    id: SEASON,
    code: '2026-W48',
    status: 'open',
    timezone: 'America/Sao_Paulo',
    difficulty: 'lord',
    timeScale: 3,
    startsAt: '2026-11-23T03:00:00.000Z',
    joinEndsAt: '2026-11-25T03:00:00.000Z',
    endsAt: '2026-11-30T02:59:00.000Z',
    rankingPublishedAt: null,
    joinOpen: false,
    seed: null,
    ...patch,
  },
  published: false,
  entries: [],
  me: { position: null, listed: true },
});

describe('copiar o resultado do ano (V6A-T2)', () => {
  it('copia o texto com nome do feudo, Renome, Cerco, Feitos, Votos, prova e link', async () => {
    const t = await setup();
    await t.run('lords.copyYearResult');
    expect(t.copied).toEqual([
      [
        'Pedra Alta fechou o Ano 1 em Lords of the Guild.',
        'Renome: 268 pontos.',
        'Cerco: Vitória Gloriosa.',
        'Feitos: Primeiro Inverno, Muralha Intacta.',
        'Votos: nenhum.',
        'Senhor · Rápido: um ano em 56 horas · Terras do Feudo',
        'Governe a mesma terra: https://jogo.test/#/nova?seed=pedra-alta-42&pace=3&difficulty=lord&scenario=standard',
      ].join('\n'),
    ]);
    expect(t.copied[0]).not.toContain('Gustavo');
    expect(t.controller.toasts.at(-1)?.text).toContain('copiado');
  });

  it('só aparece na paleta com um ano encerrado e recusa o que não está encerrado', async () => {
    const none = await setup({ completedYears: [] });
    expect(none.command('lords.copyYearResult').when?.()).toBe(false);
    await none.run('lords.copyYearResult');
    expect(none.copied).toEqual([]);
    const some = await setup();
    expect(some.command('lords.copyYearResult').when?.()).toBe(true);
    await some.run('lords.copyYearResult', 5);
    expect(some.copied).toEqual([]);
  });

  it('usa o ano escolhido na Crônica, ou o último', async () => {
    const t = await setup({
      completedYears: [1, 2],
      events: [ended(1), ended(2, { score: 90, siegeResult: 'fall', feats: 'rescue' })],
    });
    await t.run('lords.copyYearResult');
    expect(t.copied[0]).toContain('fechou o Ano 2');
    expect(t.copied[0]).toContain('Renome: 90 pontos.');
    expect(t.copied[0]).toContain('Pedra Alta caiu no inverno e ainda está de pé.');
    expect(t.copied[0]).toContain('Feitos: Resgate.');
    // Ano 2 em diante: o link leva ao Ano 1.
    expect(t.copied[0]).toContain('A jornada do link começa no Ano 1');
    await t.controller.selectChronicleYear(1);
    await t.run('lords.copyYearResult');
    expect(t.copied[1]).toContain('fechou o Ano 1');
    expect(t.copied[1]).toContain('Renome: 268 pontos.');
    expect(t.copied[1]).not.toContain('jornada do link');
  });

  it('um ano cujo evento ainda não chegou é lido do servidor, nunca completado com outro ano', async () => {
    const t = await setup({ completedYears: [1, 2], events: [ended(1)] });
    expect(t.controller.yearEvents.some((event) => Number(event.data.year) === 2)).toBe(false);
    await t.run('lords.copyYearResult', 2);
    expect(t.copied).toEqual([]);
    expect(t.controller.toasts.at(-1)?.text).toContain('Ano 2');
    // O servidor passa a ter o evento do Ano 2: a leitura o encontra.
    t.api.state.events = [ended(1), ended(2, { score: 7, feats: '' })];
    await t.run('lords.copyYearResult', 2);
    expect(t.copied[0]).toContain('Renome: 7 pontos.');
    expect(t.copied[0]).toContain('Feitos: nenhum.');
  });

  it('Votos entram pelo nome', async () => {
    const t = await setup({
      completedYears: [1, 2],
      events: [
        ended(1),
        ended(2, { vows: 'noWalls', legacy: 40 }),
        gameEvent(15, 'vowsTaken', 'Pedra Alta firmou para o Ano 2: Sem muralhas.', { year: 2 }),
      ],
    });
    await t.run('lords.copyYearResult', 2);
    expect(t.copied[0]).toContain('Votos: Sem muralhas.');
  });

  it('sem semente na visão, copia sem link', async () => {
    const t = await setup({ seed: null });
    await t.run('lords.copyYearResult');
    expect(t.copied[0]).toContain('Renome: 268 pontos.');
    expect(t.copied[0]).not.toContain('http');
  });

  it('com a área de transferência negada, mostra o texto selecionável com o foco nele', async () => {
    const t = await setup({ clipboard: 'denied' });
    await t.run('lords.copyYearResult');
    expect(t.copied).toEqual([]);
    const info = t.infos.at(-1)!.options;
    expect(info.selectableText?.value).toContain('Renome: 268 pontos.');
    expect(info.selectableText?.label).toBe('Resultado do ano');
    expect(info.paragraphs.join(' ')).toContain('copie');
  });

  it('trocar de feudo durante a leitura cancela: nada é copiado nem mostrado', async () => {
    const gate: { current: Promise<void> | null } = { current: null };
    const t = await setup({ gate });
    let release: () => void = () => {};
    gate.current = new Promise<void>((resolve) => {
      release = resolve;
    });
    t.api.state.nextGameId = OTHER_GAME;
    const copying = t.run('lords.copyYearResult');
    await settle();
    await t.controller.startNewGame('Vale Novo');
    await settle(t.controller);
    release();
    await copying;
    await settle(t.controller);
    expect(t.copied).toEqual([]);
    expect(t.infos).toEqual([]);
    expect(t.controller.toasts.some((toast) => toast.text.includes('copiado'))).toBe(false);
  });
});

describe('Temporada: copiar o resultado (D-27)', () => {
  const seasonSetup = (patch: Parameters<typeof setup>[0] = {}) =>
    setup({ gameSeasonId: SEASON, gameId: SEASON_GAME, seed: null, ...patch });

  it('antes do fecho copia sem link e diz que a semente sai com o ranking', async () => {
    const t = await seasonSetup();
    t.api.state.leaderboards[SEASON] = board();
    await t.run('lords.copyYearResult');
    expect(t.copied).toHaveLength(1);
    expect(t.copied[0]).toContain('fechou o Ano 1 na Temporada 2026-W48');
    expect(t.copied[0]).toContain('A semente da Temporada sai com o ranking');
    expect(t.copied[0]).not.toContain('http');
    expect(t.copied[0]).not.toContain('pedra-alta-42');
  });

  it('depois do fecho a semente vem do resumo da Temporada, com ritmo e dificuldade dela', async () => {
    const t = await seasonSetup();
    t.api.state.leaderboards[SEASON] = board({
      status: 'closed',
      seed: 'semente-da-semana',
      rankingPublishedAt: '2026-11-30T02:59:00.000Z',
    });
    await t.run('lords.copyYearResult');
    expect(t.copied[0]).toContain(
      'Governe a mesma terra: https://jogo.test/#/nova?seed=semente-da-semana&pace=3&difficulty=lord&scenario=standard',
    );
  });

  it('o resumo de outra Temporada não entra na cópia: a Temporada é a do feudo', async () => {
    const t = await seasonSetup();
    t.api.state.leaderboards[SEASON] = board({ seed: null });
    t.api.state.leaderboards['dddddddd-dddd-4ddd-8ddd-dddddddddddd'] = board({
      id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
      status: 'closed',
      seed: 'semente-de-outra-semana',
    });
    await t.run('lords.copyYearResult');
    expect(t.copied[0]).not.toContain('semente-de-outra-semana');
  });

  it('do ranking: copia o bloco privado do próprio jogador, inclusive de quem saiu da lista', async () => {
    const t = await seasonSetup();
    const closed = board({
      status: 'closed',
      seed: 'semente-da-semana',
      rankingPublishedAt: '2026-11-30T02:59:00.000Z',
    });
    t.controller.seasonRanking = {
      status: 'ready',
      value: {
        ...closed,
        published: true,
        me: {
          position: 4,
          listed: false,
          yearResult: {
            year: 1,
            settlementName: 'Vigia do Norte',
            score: 120,
            siegeOutcome: 'victory',
            siegeOutcomeText: 'Vitória',
            feats: ['Resgate'],
            vows: [],
            scenario: 'standard',
          },
        },
      },
    };
    await t.run('lords.copySeasonResult');
    expect(t.copied).toEqual([
      [
        'Vigia do Norte fechou o Ano 1 na Temporada 2026-W48 em Lords of the Guild.',
        'Renome: 120 pontos.',
        'Cerco: Vitória.',
        'Feitos: Resgate.',
        'Votos: nenhum.',
        'Senhor · Rápido: um ano em 56 horas · Terras do Feudo',
        'Governe a mesma terra: https://jogo.test/#/nova?seed=semente-da-semana&pace=3&difficulty=lord&scenario=standard',
      ].join('\n'),
    ]);
  });

  it('do ranking: sem o bloco, avisa em vez de copiar; trocar a Temporada durante a leitura cancela', async () => {
    const t = await seasonSetup();
    const closed = board({ status: 'closed', seed: 'semente-da-semana' });
    t.controller.seasonRanking = {
      status: 'ready',
      value: { ...closed, published: true, me: { position: null, listed: true } },
    };
    await t.run('lords.copySeasonResult');
    expect(t.copied).toEqual([]);
    expect(t.controller.toasts.at(-1)?.text).toContain('Temporada');
    expect(catalogFixture().newGame.paces).toHaveLength(3);
  });
});
