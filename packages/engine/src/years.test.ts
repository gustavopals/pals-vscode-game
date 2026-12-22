import { councilCards, namedYears, yearRules, type CouncilCard } from '@lotg/content';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { DAY_MS, YEAR_MS, yearOf } from './clock';
import { applyCommand } from './commands';
import { CATALOG, DRAW_INTERVAL_MS, eligibleCards } from './council';
import { cloneState } from './state';
import { command, newGame } from './test-helpers';
import { nextEventAt } from './timeline';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { firstNamedYear, pickYear } from './years';

const SIGN = (yearRules.signDay - 1) * DAY_MS;
const yearStart = (year: number) => (year - 1) * YEAR_MS;

/**
 * Uma partida que não faz nada, até um instante do ano: comida e lenha à vontade, para ninguém
 * partir, e o Conselho vazio. O tempo que passa é o do motor.
 */
function idleAt(year: number, offsetMs: number, seed = 'anos'): GameState {
  const state = newGame(seed);
  state.settlement.buildings.palisade = 1;
  const at = advanceTo(state, yearStart(year) + offsetMs).state;
  return at;
}
const see = (state: GameState) => deriveViewState(state, state.lastProcessedAt);
const typed = (events: GameEvent[], type: string) => events.filter((event) => event.type === type);

/** Responde tudo o que há na mesa pela opção sem custo, para a mesa ter sempre lugar. */
function playing(state: GameState, untilMs: number): { state: GameState; events: GameEvent[] } {
  const events: GameEvent[] = [];
  let now = state;
  while (now.lastProcessedAt < untilMs) {
    const step = advanceTo(now, Math.min(untilMs, now.lastProcessedAt + DAY_MS));
    events.push(...step.events);
    now = step.state;
    for (const card of see(now).council.pending) {
      const result = applyCommand(
        now,
        command('answerCard', { instanceId: card.instanceId, optionId: card.defaultOptionId }),
        now.lastProcessedAt,
      );
      if (result.ok) {
        events.push(...result.events);
        now = result.state;
      }
    }
  }
  return { state: now, events };
}

describe('os anos com nome (ADR 0027)', () => {
  const start = newGame('anos');
  const run = playing(start, yearStart(12) + 5 * DAY_MS);

  it('os Anos 1 e 2 não têm nome; do 3 em diante, oito sem repetir e depois na mesma ordem', () => {
    const named = typed(run.events, 'yearNamed');
    expect(named.map((event) => event.data.year)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const ids = named.map((event) => event.data.yearId);
    expect(new Set(ids.slice(0, 8)).size).toBe(8);
    expect(ids.slice(8)).toEqual(ids.slice(0, 2));
    // O nome sai no mesmo instante da virada, logo depois dela.
    for (const event of named) {
      expect(event.atMs % YEAR_MS).toBe(0);
      const index = run.events.indexOf(event);
      expect(run.events[index - 1]?.type).toBe('yearStarted');
    }
    const signs = typed(run.events, 'yearSign');
    expect(signs.map((event) => event.atMs)).toEqual(
      [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((year) => yearStart(year) + SIGN),
    );
  });

  it('a ordem dos nomes sai da semente, e uma semente secreta tem a dela', () => {
    const first = (seed: string) => pickYear(newGame(seed));
    expect(first('anos')).toBe(first('anos'));
    const seeds = Array.from({ length: 60 }, (_, index) => `semente-${index}`);
    expect(new Set(seeds.map(first)).size).toBe(8);
    expect(namedYears.map((year) => year.id)).toContain(first(`t2-${'ab'.repeat(24)}`));
  });

  it('as três cartas do ano chegam na estação delas, uma vez, e a de outono não se repete', () => {
    const own = run.events.filter(
      (event) => event.type === 'cardDrawn' && event.data.source === 'year',
    );
    const named = typed(run.events, 'yearNamed');
    for (const { atMs, data } of named.slice(0, 8)) {
      const year = namedYears.find((entry) => entry.id === data.yearId)!;
      const mine = own.filter((event) => yearOf(event.atMs) === yearOf(atMs));
      expect(mine.map((event) => event.data.cardId)).toEqual(
        year.cards.map((entry) => entry.card.id),
      );
    }
    const second = own.filter((event) => yearOf(event.atMs) === 11).map((e) => e.data.cardId);
    const again = namedYears.find((entry) => entry.id === named[8]!.data.yearId)!;
    expect(second).toEqual([again.cards[0].card.id, again.cards[1].card.id]);
  });

  it('do Ano 3 em diante, nenhuma carta sai duas vezes no ano, e a do sorteio descansa um', () => {
    const drawn = run.events.filter(
      (event) => event.type === 'cardDrawn' && event.data.source === 'draw',
    );
    const by = (year: number) => drawn.filter((event) => yearOf(event.atMs) === year);
    let twists = 0;
    for (let year = 3; year <= 11; year += 1) {
      const ids = by(year).map((event) => event.data.cardId);
      expect(new Set(ids).size, `ano ${year}`).toBe(ids.length);
      const before = by(year - 1).map((event) => event.data.cardId);
      for (const event of by(year)) {
        if (event.data.yearId === undefined) expect(before).not.toContain(event.data.cardId);
        else twists += 1;
      }
    }
    expect(twists).toBeGreaterThan(5);
  });
});

describe('antes do primeiro ano com nome nada muda', () => {
  it('uma partida com a regra e outra sem ela têm os mesmos sorteios até o fim do Ano 2', () => {
    for (const seed of ['um', 'dois', `t2-${'cd'.repeat(24)}`]) {
      const plain = newGame(seed);
      plain.rules.years = 99;
      const until = yearStart(3) - 1;
      const [a, b] = [newGame(seed), plain].map((state) => playing(state, until));
      expect(a!.events.filter((event) => event.type !== 'yearSign')).toEqual(b!.events);
      expect(typed(b!.events, 'yearSign')).toEqual([]);
      expect(a!.state.rng).toEqual(b!.state.rng);
      expect({ ...a!.state, rules: null, years: null }).toEqual({
        ...b!.state,
        rules: null,
        years: null,
      });
      expect(a!.state.council.seenLastYear).toEqual([]);
    }
  });

  it('a partida migrada começa no ano seguinte ao dela, nunca antes do terceiro', () => {
    const state = newGame();
    for (const [rule, first] of [
      [1, 3],
      [2, 3],
      [3, 3],
      [7, 7],
    ] as const) {
      state.rules.years = rule;
      expect(firstNamedYear(state)).toBe(first);
    }
    // Migrada no inverno do Ano 5, depois do dia do sinal: o sinal vem na virada seguinte do dia.
    const late = idleAt(5, SIGN + 6 * DAY_MS);
    late.rules.years = 6;
    late.years = { lived: [], next: null };
    late.council.seenLastYear = [];
    const next = advanceTo(late, yearStart(6)).events;
    expect(typed(next, 'yearSign').map((e) => e.atMs)).toEqual([yearStart(5) + SIGN + 7 * DAY_MS]);
    expect(typed(next, 'yearNamed')).toHaveLength(1);
    // E, no último instante do ano, o nome vem mesmo sem sinal.
    const last = idleAt(5, YEAR_MS - 1);
    last.rules.years = 6;
    last.years = { lived: [], next: null };
    const turn = advanceTo(last, yearStart(6)).events;
    expect(typed(turn, 'yearSign')).toEqual([]);
    expect(typed(turn, 'yearNamed')).toHaveLength(1);
  });
});

describe('o avanço e o repouso', () => {
  it('dividido em qualquer ponto é igual ao inteiro, pelo sinal, pela virada e pelas cartas', () => {
    const from = idleAt(2, SIGN - 2 * DAY_MS);
    const end = yearStart(3) + 30 * DAY_MS;
    const whole = advanceTo(from, end);
    expect(typed(whole.events, 'yearSign')).toHaveLength(1);
    expect(typed(whole.events, 'yearNamed')).toHaveLength(1);
    const own = whole.events.filter((event) => event.data.source === 'year');
    expect(own.length).toBeGreaterThan(0);
    const marks = [yearStart(2) + SIGN, yearStart(3), ...own.map((event) => event.atMs)];
    const point = fc.oneof(
      fc.integer({ min: from.lastProcessedAt, max: end }),
      fc.constantFrom(...marks.flatMap((at) => [at - 1, at, at + 1])),
    );
    fc.assert(
      fc.property(point, (middle) => {
        const first = advanceTo(from, middle);
        const second = advanceTo(first.state, end);
        expect([...first.events, ...second.events]).toEqual(whole.events);
        expect(second.state).toEqual(whole.state);
      }),
      { numRuns: 25 },
    );
  });

  it('parado no mesmo instante, nada acontece de novo', () => {
    for (const at of [yearStart(2) + SIGN, yearStart(3), yearStart(4) + SIGN]) {
      const state = advanceTo(newGame('repouso'), at).state;
      const again = advanceTo(state, at);
      expect(again.events).toEqual([]);
      expect(again.state).toEqual(state);
    }
  });
});

describe('a névoa: o nome do ano que vem', () => {
  const at = (day: number) => idleAt(3, (day - 1) * DAY_MS + 5);

  it('antes do sinal não se vê nada; depois, só o sinal; e o evento não diz qual', () => {
    const early = see(at(yearRules.signDay - 1));
    expect(early.years?.sign).toBeNull();
    const state = at(yearRules.signDay);
    const next = namedYears.find((year) => year.id === state.years.next)!;
    const view = see(state);
    expect(view.years?.sign).toBe(next.sign.text);
    const seen = JSON.stringify(view);
    const secret = [next.title, next.text, next.chronicle, ...next.cards.map((c) => c.card.title)];
    expect(secret.filter((phrase) => seen.includes(phrase))).toEqual([]);
    const signs = advanceTo(at(yearRules.signDay - 1), state.lastProcessedAt).events.filter(
      (event) => event.type === 'yearSign',
    );
    expect(signs).toHaveLength(1);
    expect(signs[0]!.data).toEqual({});
    expect(signs[0]!.text).not.toContain(next.title);
  });

  it('dois estados que só diferem no nome escolhido só diferem no sinal, até na véspera', () => {
    for (const offset of [SIGN + DAY_MS, YEAR_MS - 1]) {
      const a = idleAt(3, offset);
      const other = namedYears.filter((year) => year.id !== a.years.next);
      for (const { id, sign } of other) {
        const b = cloneState(a);
        b.years.next = id;
        const [left, right] = [see(a), see(b)];
        expect(right.years?.sign).toBe(sign.text);
        expect({ ...right, years: { ...right.years, sign: null } }).toEqual({
          ...left,
          years: { ...left.years, sign: null },
        });
      }
    }
  });

  it('na virada, o ano ganha nome e o anterior vai para os que passaram', () => {
    const view = see(advanceTo(newGame('anos'), yearStart(4)).state);
    const [third, fourth] = advanceTo(newGame('anos'), yearStart(4)).state.years.lived;
    const title = (id: string) => namedYears.find((year) => year.id === id)!.title;
    expect(view.years?.current?.title).toBe(title(fourth!.id));
    expect(view.years?.past).toEqual([{ id: third!.id, year: 3, title: title(third!.id) }]);
    expect(see(newGame())).not.toHaveProperty('years');
  });
});

describe('a opção do ano', () => {
  /** Uma carta velha do ano `yearId` na mesa, sorteada de um catálogo só com ela. */
  const table = (yearId: string, cardId: string) => {
    const state = idleAt(3, 40 * DAY_MS);
    state.council.pending = [];
    state.years = { lived: [{ id: yearId, year: 3 }], next: null };
    state.council.pending.push({
      instanceId: `${cardId}-9`,
      cardId,
      year: yearId,
      drawnAtMs: state.lastProcessedAt,
      expiresAtMs: state.lastProcessedAt + 12 * DAY_MS,
      origin: null,
    });
    for (const id of ['food', 'wood', 'stone', 'gold', 'iron'] as const)
      state.settlement.resources[id] = 400_000;
    return state;
  };
  const options = (state: GameState) =>
    see(state).council.pending.find((card) => card.instanceId.endsWith('-9'))!.options;

  it('toma o lugar de outra, nunca é a quarta, e só ela leva o selo do ano', () => {
    for (const year of namedYears) {
      for (const { cardId, replaces, option } of year.twists) {
        const base = councilCards.find((card) => card.id === cardId)!;
        const shown = options(table(year.id, cardId));
        expect(shown.length, `${year.id}/${cardId}`).toBeLessThanOrEqual(3);
        expect(shown.map((entry) => entry.id)).toContain(option.id);
        expect(shown.map((entry) => entry.id)).not.toContain(replaces);
        expect(shown.length).toBe(base.options.length + (replaces === null ? 1 : 0));
        expect(shown.filter((entry) => entry.year !== undefined)).toEqual([
          expect.objectContaining({ id: option.id, year: `Só no ${year.title}.` }),
        ]);
      }
    }
  });

  it('atravessa a virada na mesa, e a opção trocada é recusada', () => {
    const state = table('wolf', 'collapsedWell');
    state.years = { lived: [{ id: 'fair', year: 3 }], next: null };
    const answer = (optionId: string) =>
      applyCommand(
        state,
        command('answerCard', { instanceId: 'collapsedWell-9', optionId }),
        state.lastProcessedAt,
      );
    expect(answer('repair')).toMatchObject({ ok: false, code: 'INVALID_OPTION' });
    const accepted = answer('digWhereTheWolfDug');
    expect(accepted.ok).toBe(true);
    if (accepted.ok) {
      expect(accepted.events[0]!.text).toContain('onde o lobo tinha cavado');
    }
  });

  it('no sorteio, pesa mais e não descansa; as outras descansam', () => {
    const state = idleAt(3, 40 * DAY_MS);
    state.years = { lived: [{ id: 'wolf', year: 3 }], next: null };
    state.council.pending = [];
    state.council.scheduled = [];
    state.council.seenThisYear = [];
    const cards: CouncilCard[] = ['collapsedWell', 'fair'].map((id) => ({
      ...councilCards.find((card) => card.id === 'collapsedWell')!,
      id,
      requires: undefined as never,
    }));
    state.council.seenLastYear = ['collapsedWell', 'fair'];
    const at = state.lastProcessedAt;
    const weight = cards[0]!.weight;
    expect(eligibleCards(state, at, cards).map((card) => [card.id, card.weight])).toEqual([
      ['collapsedWell', weight * yearRules.twistWeight],
    ]);
    state.council.seenThisYear = ['collapsedWell'];
    expect(eligibleCards(state, at, cards)).toEqual([]);
  });

  it('as cartas do ano têm peso zero no catálogo: o sorteio dos outros anos não as vê', () => {
    expect(CATALOG.slice(0, councilCards.length)).toEqual(councilCards);
    expect(CATALOG.slice(councilCards.length)).toHaveLength(24);
    expect(CATALOG.slice(councilCards.length).every((card) => card.weight === 0)).toBe(true);
    expect(DRAW_INTERVAL_MS).toBe(4 * DAY_MS);
  });

  it('o próximo evento nunca passa da virada do dia do sinal', () => {
    const state = idleAt(2, SIGN - 1);
    expect(nextEventAt(state)).toBeLessThanOrEqual(yearStart(2) + SIGN);
  });
});
