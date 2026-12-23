import { gateTexts } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { nextGatesCloseAt } from './gates';
import { currentShape } from './migrations';
import { readySiege } from './siege.test-helpers';
import { cloneState, createInitialState } from './state';
import { accept, AUTUMN, command, DAY, HOUR, refuse, settings, WINTER, YEAR } from './test-helpers';
import { nextEventAt } from './timeline';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { calendarAt } from './clock';
import { calculateYearScore } from './yearScore';

/** No ritmo Rápido, um dia real são 36 dias de jogo: o Ano 1 inteiro cabe em 56 horas. */
const REAL_DAY = 72 * HOUR;
const start = (gates = true, seed = 'portoes') =>
  createInitialState(seed, { ...settings, timeScale: 3, gates });
const rename = (state: GameState, name = 'Pedra Alta') =>
  accept(state, command('renameSettlement', { name }));
const see = (state: GameState) => deriveViewState(state, state.lastProcessedAt).gates;
const typed = (events: readonly GameEvent[], ...types: string[]) =>
  events.filter(({ type }) => types.includes(type));

describe('o prazo', () => {
  it('fecha no primeiro instante depois de um dia real sem ordens, em qualquer ritmo', () => {
    for (const timeScale of [0.5, 1, 3]) {
      const state = createInitialState('portoes', { ...settings, timeScale, gates: true });
      const due = 24 * HOUR * timeScale;
      expect(nextGatesCloseAt(state)).toBe(due + 1);
      expect(advanceTo(state, due).state.gates!.closure).toBeNull();
      const { state: shut, events } = advanceTo(state, due + 1);
      expect(shut.gates!.closure).toEqual({
        closedAtMs: due + 1,
        openedAtMs: null,
        turnedAway: 0,
        siege: false,
      });
      expect(typed(events, 'gatesClosed')).toHaveLength(1);
      expect(currentShape(shut, '')).toBeNull();
    }
  });

  it('uma ordem por dia, na hora exata, nunca vê os portões e joga o mesmo ano', () => {
    const play = (gates: boolean) => {
      let state = start(gates);
      const events: GameEvent[] = [];
      for (let atMs = 0; atMs < YEAR; atMs += REAL_DAY) {
        const step = advanceTo(state, atMs);
        const order = rename(step.state);
        state = order.state;
        events.push(...step.events, ...order.events);
      }
      const end = advanceTo(state, YEAR + DAY);
      return { state: end.state, events: [...events, ...end.events] };
    };
    const [plain, guarded] = [play(false), play(true)];
    expect(typed(guarded.events, 'gatesClosed')).toEqual([]);
    expect(guarded.events).toEqual(plain.events);
    // A regra saiu com a virada do ano: o estado é o mesmo, campo a campo.
    expect(guarded.state).toEqual(plain.state);
    expect(plain.state.stats.siegesFallen).toBe(1);
  });

  it('só conta a ordem aceita, e a Temporada (sem a regra) nunca fecha', () => {
    const half = advanceTo(start(), REAL_DAY / 2).state;
    refuse(half, command('renameSettlement', { name: '' }));
    expect(half.gates!.lastOrderAtMs).toBe(0);
    expect(rename(half).state.gates!.lastOrderAtMs).toBe(REAL_DAY / 2);
    const { state, events } = advanceTo(start(false), YEAR);
    expect(state.gates).toBeNull();
    expect(typed(events, 'gatesClosed', 'gatesOpened', 'raidTurnedAway')).toEqual([]);
    expect(see(state)).toBeUndefined();
  });

  it('avançar de uma vez ou aos pedaços dá o mesmo estado e os mesmos eventos', () => {
    const whole = advanceTo(start(), YEAR + 10 * DAY);
    let state = start();
    const events: GameEvent[] = [];
    const cuts = [REAL_DAY, REAL_DAY + 1, REAL_DAY + 2, AUTUMN + 7, WINTER, YEAR - 1, YEAR];
    for (const atMs of [...cuts, YEAR + 10 * DAY]) {
      const step = advanceTo(state, atMs);
      state = step.state;
      events.push(...step.events);
      expect(nextEventAt(state)).toBeGreaterThan(state.lastProcessedAt);
    }
    expect(state).toEqual(whole.state);
    expect(events).toEqual(whole.events);
  });
});

describe('enquanto estão fechados', () => {
  it('todo ataque dá meia-volta, sem perda, e a Crônica conta só o primeiro', () => {
    const shut = advanceTo(start(), REAL_DAY + 1);
    const before = shut.state.stats;
    const { state, events } = advanceTo(shut.state, AUTUMN + 20 * DAY);
    const { closure } = state.gates!;
    expect(closure!.turnedAway).toBeGreaterThan(1);
    expect(state.stats.raids_turned).toBe(closure!.turnedAway);
    expect(state.stats.raids_suffered).toBe(before.raids_suffered);
    expect(state.stats.raids_repelled).toBe(before.raids_repelled);
    expect(typed(events, 'raidRepelled', 'raidSuffered', 'villagerInjured')).toEqual([]);
    expect(typed(events, 'raidTurnedAway')).toHaveLength(1);
    expect(state.army.reports).toEqual(shut.state.army.reports);
    // Cada incursão ainda tem o próprio nome, para o aviso da Torre não repetir um.
    expect(new Set(state.horde.scheduledRaids.map(({ id }) => id)).size).toBe(
      state.horde.scheduledRaids.length,
    );
  });

  it('a Ameaça desce como depois de qualquer ataque', () => {
    const shut = advanceTo(start(), REAL_DAY + 1).state;
    shut.map.threat = 60;
    const atMs = shut.lastProcessedAt + 1;
    shut.horde.scheduledRaids = [
      {
        id: 'threat-90',
        atMs,
        kind: 'threat',
        enemy: 'wolves',
        size: 'light',
        composition: null,
        announcedAtMs: null,
      },
    ];
    const { state } = advanceTo(shut, atMs);
    expect(state.map.threat).toBeLessThan(60);
    expect(state.horde.scheduledRaids).toEqual([]);
  });

  it('a produção, a fome e o frio seguem os mesmos', () => {
    const at = 28 * DAY;
    const close = (state: GameState) => {
      state.gates = {
        lastOrderAtMs: 0,
        noSiege: false,
        closure: { closedAtMs: at, openedAtMs: null, turnedAway: 0, siege: false },
      };
    };
    const open = advanceTo(start(false), at).state;
    open.settlement.resources.food = 0;
    open.horde.scheduledRaids = [];
    open.map.threat = 0;
    const shut = cloneState(open);
    close(shut);
    const [a, b] = [advanceTo(open, at + 6 * HOUR), advanceTo(shut, at + 6 * HOUR)];
    expect(b.state.settlement).toEqual(a.state.settlement);
    expect(b.events).toEqual(a.events);
  });

  it('qualquer ordem aceita abre antes de fazer efeito, e a recusada não', () => {
    const shut = advanceTo(start(), REAL_DAY + 5 * DAY).state;
    refuse(shut, command('renameSettlement', { name: '' }));
    expect(shut.gates!.closure).not.toBeNull();
    const { state, events } = rename(shut, 'Vau Fundo');
    expect(events.map(({ type }) => type).slice(0, 2)).toEqual([
      'gatesOpened',
      'settlementRenamed',
    ]);
    expect(state.gates).toEqual({
      lastOrderAtMs: shut.lastProcessedAt,
      noSiege: false,
      closure: null,
    });
    expect(see(state)).toBeUndefined();
    // E o prazo recomeça dali.
    expect(nextGatesCloseAt(state)).toBe(shut.lastProcessedAt + REAL_DAY + 1);
  });
});

describe('o Cerco', () => {
  /** A véspera da primeira onda, com os portões por fechar a um instante da batalha. */
  const eve = (closed: boolean) => {
    const state = readySiege('lord', 3);
    const now = state.lastProcessedAt;
    state.gates = {
      lastOrderAtMs: now,
      noSiege: false,
      closure: closed ? { closedAtMs: now, openedAtMs: null, turnedAway: 2, siege: false } : null,
    };
    return state;
  };

  it('com os portões fechados não acontece: sem Queda, Vitória, batalha nem pontos', () => {
    const before = eve(true);
    const { state, events } = advanceTo(before, before.siege!.atMs);
    expect(typed(events, 'siegeTurnedAway')).toHaveLength(1);
    expect(state.siege).toBeNull();
    expect(state.map.tiles.hordeFortress).toBeUndefined();
    expect(state.stats['siegeResult:1']).toBeUndefined();
    expect(state.army.units).toEqual(before.army.units);
    expect(currentShape(state, '')).toBeNull();
    // Reaberto no mesmo inverno, o Cerco não volta, nem a Fortaleza.
    const open = rename(state).state;
    expect(open.gates).toMatchObject({ noSiege: true, closure: null });
    expect(see(open)).toMatchObject({ closed: false, noSiegeText: gateTexts.report.noSiege });
    const rest = advanceTo(open, YEAR - 1);
    expect(typed(rest.events, 'siegeScheduled', 'fortressAppeared', 'siegeWaveFought')).toEqual([]);
    expect(rest.state.siege).toBeNull();
    expect(calculateYearScore(rest.state, calendarAt(YEAR - 1)).result).toBeUndefined();
    expect(refuse(open, command('setBattlePlan', { wave: 1, formationId: null })).code).toBe(
      'SIEGE_NOT_SCHEDULED',
    );
  });

  it('responder à primeira noite não abre os portões nem traz o Cerco; outra ordem traz, e a visão avisa', () => {
    const before = eve(true);
    before.firstNight = createInitialState('noite', { ...settings, firstNight: true }).firstNight;
    expect(see(before)!.siegeWarning).toBe(gateTexts.siegeWarning);
    const { state, events } = accept(
      before,
      command('answerFirstNight', { scene: 'stake', optionId: 'well' }),
    );
    expect(typed(events, 'gatesOpened')).toEqual([]);
    expect(state.gates).toEqual(before.gates);
    const kept = advanceTo(state, before.siege!.atMs);
    expect(typed(kept.events, 'siegeTurnedAway')).toHaveLength(1);
    expect(see(kept.state)!.siegeWarning).toBeNull();
    const open = rename(before).state;
    expect(typed(advanceTo(open, before.siege!.atMs).events, 'siegeTurnedAway')).toEqual([]);
  });

  it('fechados outra vez no mesmo inverno, a visão ainda diz que não houve Cerco', () => {
    const before = eve(true);
    const { state } = advanceTo(before, before.siege!.atMs);
    state.gates!.closure = {
      closedAtMs: state.lastProcessedAt,
      openedAtMs: null,
      turnedAway: 0,
      siege: false,
    };
    expect(see(state)).toMatchObject({ closed: true, noSiegeText: gateTexts.report.noSiege });
  });

  it('já começado, vai até o fim, e os portões esperam por ele', () => {
    const before = eve(false);
    const first = advanceTo(before, before.siege!.atMs).state;
    expect(first.siege).toMatchObject({ current: 1, result: null });
    first.gates!.lastOrderAtMs = first.lastProcessedAt - REAL_DAY + 1;
    expect(nextGatesCloseAt(first)).toBeNull();
    const { state, events } = advanceTo(first, YEAR - 1);
    expect(state.siege!.result).not.toBeNull();
    const [closed] = typed(events, 'gatesClosed');
    expect(closed!.atMs).toBe(state.siege!.endedAtMs);
  });
});

describe('o Ano 2 depois de um ano sem Cerco', () => {
  const absent = advanceTo(start(), YEAR + 2 * DAY);

  it('não houve Queda, a virada abre os portões e o Relatório ainda sabe contar', () => {
    const { state, events } = absent;
    expect(typed(events, 'siegeFell', 'siegeWon', 'siegeGlorious')).toEqual([]);
    expect(typed(events, 'siegeTurnedAway')).toHaveLength(1);
    expect(typed(events, 'reconstructionStarted')).toEqual([]);
    expect(typed(events, 'yearEnded')).toMatchObject([{ data: { siegeResult: 'none' } }]);
    expect(typed(events, 'gatesOpened')).toMatchObject([{ atMs: YEAR }]);
    expect(state.gates).toMatchObject({
      noSiege: false,
      closure: { openedAtMs: YEAR, siege: true },
    });
    const view = see(state)!;
    expect(view).toMatchObject({ closed: false, text: null, returnText: null, explanation: null });
    expect(view.report.at(-1)).toBe(gateTexts.report.noSiege);
    // A primeira ordem do Ano 2 encerra a regra.
    expect(rename(state).state.gates).toBeNull();
    expect(see(rename(state).state)).toBeUndefined();
  });

  it('o Cerco do Ano 2 vem inteiro, e ninguém mais dá meia-volta', () => {
    const { state, events } = advanceTo(rename(absent.state).state, 2 * YEAR + DAY);
    expect(typed(events, 'gatesClosed', 'raidTurnedAway', 'siegeTurnedAway')).toEqual([]);
    expect(typed(events, 'siegeScheduled')).toHaveLength(1);
    expect(typed(events, 'siegeFell')).toHaveLength(1);
    expect(currentShape(state, '')).toBeNull();
  });

  it('quem não volta nunca fica com o fechamento guardado, sem portões no Ano 2', () => {
    const { state, events } = advanceTo(absent.state, 2 * YEAR + DAY);
    expect(state.gates!.closure!.openedAtMs).toBe(YEAR);
    expect(typed(events, 'raidTurnedAway')).toEqual([]);
    expect(currentShape(state, '')).toBeNull();
  });
});

describe('a visão', () => {
  it('diz desde quando, quantos deram meia-volta e o que ler em Hoje e no Relatório', () => {
    expect(see(start())).toBeUndefined();
    const { state } = advanceTo(start(), REAL_DAY + 1);
    expect(see(state)).toEqual({
      closed: true,
      closedSince: {
        year: 1,
        season: 'summer',
        dayOfSeason: 13,
        text: '13º dia do Verão',
        secondsAgo: 0,
      },
      turnedAway: 0,
      text: gateTexts.closed,
      returnText: gateTexts.onReturn,
      explanation: gateTexts.explanation,
      siegeWarning: null,
      noSiegeText: null,
      report: ['Os portões se fecharam no 13º dia do Verão. Ninguém veio atacar.'],
    });
    const report = (turnedAway: number, siege = false) => {
      const copy = cloneState(state);
      Object.assign(copy.gates!.closure!, { turnedAway, siege });
      return see(copy)!.report;
    };
    const turned = 'Os portões se fecharam no 13º dia do Verão. Quem veio atacar deu meia-volta.';
    expect(report(1)).toEqual([turned, 'Deu meia-volta: 1 ataque.']);
    expect(report(8, true)).toEqual([
      turned,
      'Deram meia-volta: 8 ataques.',
      gateTexts.report.noSiege,
    ]);
    expect(report(0, true)).toEqual([turned, gateTexts.report.noSiege]);
  });
});
