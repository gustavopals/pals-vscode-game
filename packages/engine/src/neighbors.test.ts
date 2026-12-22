import {
  choiceMarks,
  houseRules,
  houses,
  meetings,
  namedYears,
  stories,
  storyRules,
} from '@lotg/content';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { MEMORY } from './choiceMarks';
import { DAY_MS, YEAR_MS, calendarAt, yearOf } from './clock';
import { applyCommand } from './commands';
import { currentShape } from './migrations';
import { firstLetterYear, letterOf, nextLetter } from './neighbors';
import { cloneState } from './state';
import { turnStories } from './stories';
import { command, gameAt, newGame, roomy } from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';

const yearStart = (year: number) => (year - 1) * YEAR_MS;
const see = (state: GameState) => deriveViewState(state, state.lastProcessedAt);
const arrivals = (events: GameEvent[]) => events.filter((event) => event.type === 'storyArrived');
const letterEvents = (events: GameEvent[]) =>
  arrivals(events).filter((event) => letterOf(String(event.data.storyId)) !== null);

type Pick = (options: { id: string; cost: unknown[]; effectsText: string }[]) => string;
const free: Pick = (options) => options.find((option) => option.cost.length === 0)!.id;
const pleasing: Pick = (options) =>
  (options.find((option) => /agrada/.test(option.effectsText)) ?? options[0]!).id;
const offending: Pick = (options) =>
  (options.find((option) => /ofende/.test(option.effectsText)) ?? options[0]!).id;

/** Joga dia a dia, com despensa cheia, e responde cartas e histórias. */
function playing(start: GameState, untilMs: number, pick: Pick) {
  const events: GameEvent[] = [];
  let now = cloneState(start);
  const run = (type: 'answerCard' | 'answerStory', instanceId: string, optionId: string) => {
    const result = applyCommand(now, command(type, { instanceId, optionId }), now.lastProcessedAt);
    if (!result.ok) throw new Error(`${type}: ${result.code}`);
    events.push(...result.events);
    now = result.state;
  };
  while (now.lastProcessedAt < untilMs) {
    const step = advanceTo(now, Math.min(untilMs, now.lastProcessedAt + DAY_MS));
    events.push(...step.events);
    now = step.state;
    for (const id of ['food', 'wood', 'stone', 'gold'] as const) {
      now.settlement.resources[id] = Math.max(now.settlement.resources[id], 100_000);
    }
    const { pending, stories: open } = see(now).council;
    for (const card of pending) run('answerCard', card.instanceId, card.defaultOptionId);
    for (const story of open ?? []) run('answerStory', story.instanceId, pick(story.options));
  }
  return { state: now, events };
}

describe('a correspondência de uma partida inteira', () => {
  const runs = [free, pleasing, offending].map((pick, index) =>
    playing(newGame(`casas-${index}`), yearStart(15), pick),
  );

  it('dezesseis cartas, no máximo duas por ano, do Ano 4 em diante, e nenhuma repetida', () => {
    for (const { state, events } of runs) {
      const sent = letterEvents(events);
      expect(sent).toHaveLength(12 + houseRules.maxMeetings);
      expect(new Set(sent.map((event) => event.data.storyId)).size).toBe(sent.length);
      expect(yearOf(sent[0]!.atMs)).toBe(4);
      for (let year = 4; year <= 14; year += 1) {
        const mine = sent.filter((event) => yearOf(event.atMs) === year);
        expect(mine.length, `ano ${year}`).toBeLessThanOrEqual(2);
        mine.forEach((event, index) =>
          expect(calendarAt(event.atMs).dayOfYear).toBeGreaterThanOrEqual(
            houseRules.letterDays[index]!,
          ),
        );
      }
      expect(state.neighbors.letters.map((entry) => entry.id)).toEqual(
        sent.map((event) => event.data.storyId),
      );
      expect(currentShape(JSON.parse(JSON.stringify(state)), '')).toBeNull();
    }
  });

  it('cada casa se apresenta, aperta e só três anos depois passa ao herdeiro', () => {
    for (const { events } of runs) {
      for (const house of houses) {
        const own = letterEvents(events).filter((event) => {
          const from = letterOf(String(event.data.storyId))!.houses;
          return from.length === 1 && from[0] === house.id;
        });
        const [first, second, third] = own.map((event) => yearOf(event.atMs)) as [
          number,
          number,
          number,
        ];
        expect(own[0]!.data.storyId).toBe(house.intro.id);
        expect(second - first).toBeGreaterThanOrEqual(houseRules.yearsToNeed);
        expect(third - second).toBeGreaterThanOrEqual(houseRules.yearsToSuccession);
        const heir = own[2]!.atMs;
        // Encontro é entre quem se apresentou: nenhum depois da herança.
        const met = letterEvents(events).filter((event) => {
          const from = letterOf(String(event.data.storyId))!.houses;
          return from.length === 2 && from.includes(house.id);
        });
        for (const event of met) {
          expect(event.atMs).toBeGreaterThan(own[0]!.atMs);
          expect(event.atMs).toBeLessThan(heir);
        }
      }
    }
  });

  it('a estima decide a leitura: quem agrada vê a amiga, e quem ofende, a magoada', () => {
    const readings = (index: number) =>
      letterEvents(runs[index]!.events).map((event) => String(event.data.storyId));
    for (const { need, succession } of houses) {
      expect(readings(1)).toEqual(expect.arrayContaining([need.warm.id, succession.warm.id]));
      expect(readings(2)).toContain(need.cold.id);
    }
    for (const { state } of runs) {
      for (const value of Object.values(state.neighbors.regard)) {
        expect(Math.abs(value)).toBeLessThanOrEqual(houseRules.maxRegard);
      }
    }
  });

  it('a ordem das casas é da semente, e as quatro podem ser a primeira', () => {
    const first = (seed: string) => {
      const state = newGame(seed);
      return nextLetter(state, yearStart(4) + 2 * DAY_MS)!.id;
    };
    const seeds = Array.from({ length: 40 }, (_, index) => `semente-${index}`);
    expect(first('a')).toBe(first('a'));
    expect(new Set(seeds.map(first))).toEqual(new Set(houses.map((house) => house.intro.id)));
  });
});

describe('antes da primeira carta nada muda', () => {
  it('com e sem a regra, tudo igual até o fim do Ano 3, na partida pessoal e na Temporada', () => {
    for (const seed of ['um', 'dois', `t2-${'cd'.repeat(24)}`]) {
      const plain = newGame(seed);
      plain.rules.neighbors = 99;
      const [a, b] = [newGame(seed), plain].map((state) => playing(state, yearStart(4) - 1, free));
      expect(a!.events).toEqual(b!.events);
      expect({ ...a!.state, rules: null }).toEqual({ ...b!.state, rules: null });
      expect(see(a!.state)).toEqual(see(b!.state));
      expect(see(a!.state)).not.toHaveProperty('neighbors');
    }
  });

  it('a partida migrada começa no ano seguinte ao dela, nunca antes do quarto', () => {
    const state = newGame();
    for (const [rule, first] of [
      [1, 4],
      [4, 4],
      [9, 9],
    ] as const) {
      state.rules.neighbors = rule;
      expect(firstLetterYear(state)).toBe(first);
      expect(nextLetter(state, yearStart(first) - DAY_MS)).toBeNull();
      expect(nextLetter(state, yearStart(first) + 2 * DAY_MS)).not.toBeNull();
    }
  });
});

/** No dia `day` do ano `year`, com cartas já respondidas: `[id, ano]`, uma por estação. */
function yearDay(
  year: number,
  day: number,
  sent: [string, number][] = [],
  regard: GameState['neighbors']['regard'] = {},
): GameState {
  return gameAt(yearStart(year) + (day - 1) * DAY_MS, (draft) => {
    roomy(draft);
    draft.ids.story = sent.length;
    draft.neighbors = {
      letters: sent.map(([id, at], index) => ({
        id,
        instanceId: `story-${index + 1}`,
        atMs: yearStart(at) + (index + 2) * DAY_MS,
        optionId: 'x',
      })),
      regard,
    };
  });
}
const intros = (year: number): [string, number][] =>
  houses.map((house) => [house.intro.id, year] as [string, number]);
const at = (state: GameState) => nextLetter(state, state.lastProcessedAt);

describe('qual carta vem', () => {
  it('o encontro é o das duas casas com estima mais distante; no empate, a ordem do conteúdo', () => {
    expect(at(yearDay(6, 3, intros(4)))!.id).toBe(meetings[0]!.letter.id);
    const apart = yearDay(6, 3, intros(4), { silence: 2, halfWall: -1, ford: 1 });
    expect(at(apart)!.id).toBe('meetSilenceHalfWall');
  });

  it('depois de um encontro vem a carta de uma casa, e depois do quarto só elas', () => {
    const met = yearDay(6, 43, [...intros(4), ['meetFordSteps', 5]]);
    const next = letterOf(at(met)!.id)!;
    expect(next.houses).toHaveLength(1);
    const four = meetings.slice(0, 4).map(({ letter }) => [letter.id, 5] as [string, number]);
    const done = yearDay(6, 3, [...intros(4), ...four, ['fordInspector', 5]]);
    expect(letterOf(at(done)!.id)!.houses).toHaveLength(1);
  });

  it('a casa que espera resposta não escreve de novo', () => {
    const state = yearDay(6, 3, intros(4));
    for (const entry of state.neighbors.letters) entry.optionId = null;
    expect(at(state)).toBeNull();
  });

  it('a carta que saiu do conteúdo não aparece, não segura lugar e não quebra a visão', () => {
    const state = yearDay(6, 3, [['fordToll', 4]]);
    state.neighbors.letters.push({
      id: 'gone',
      instanceId: 'story-9',
      atMs: yearStart(5),
      optionId: null,
    });
    expect(see(state).council.stories).toBeUndefined();
    expect(see(state).neighbors!.houses).toHaveLength(1);
  });
});

describe('a resposta', () => {
  const open = (id: string, regard: GameState['neighbors']['regard'] = {}) => {
    const state = yearDay(5, 10, [[id, 5]], regard);
    state.neighbors.letters[0]!.optionId = null;
    return state;
  };
  const answer = (state: GameState, optionId: string) =>
    applyCommand(
      state,
      command('answerStory', { instanceId: 'story-1', optionId }),
      state.lastProcessedAt,
    );

  it('cobra o que está à vista, muda a estima dita e não volta atrás', () => {
    const state = open('meetFordSteps', { ford: 2, steps: 0 });
    const [story] = see(state).council.stories!;
    expect(story).toMatchObject({
      origin: 'Carta de duas casas: Casa do Vau e Casa dos Cem Degraus.',
      houses: ['ford', 'steps'],
    });
    expect(story!.options[0]!.effectsText).toContain(
      'a Casa do Vau se agrada; a Casa dos Cem Degraus se ofende',
    );
    const done = answer(state, 'her');
    if (!done.ok) throw new Error(done.code);
    // A estima para em dois, e a resposta fica guardada.
    expect(done.state.neighbors.regard).toEqual({ ford: 2, steps: -1 });
    expect(done.state.neighbors.letters[0]!.optionId).toBe('her');
    expect(done.events).toMatchObject([
      { type: 'storyAnswered', data: { storyId: 'meetFordSteps', year: 5, optionId: 'her' } },
    ]);
    expect(done.events[0]!.text).toContain('deu razão a Dona Perpétua');
    expect(answer(done.state, 'him')).toMatchObject({ ok: false, code: 'STORY_NOT_OPEN' });
  });

  it('cada opção diz à parte o que cada casa acha, com a mesma frase do efeito', () => {
    const [story] = see(open('meetFordSteps')).council.stories!;
    expect(story!.scene).toBe('meetFordSteps');
    expect(story!.options[0]!.regard).toEqual([
      { house: 'ford', pleased: true, text: 'a Casa do Vau se agrada' },
      { house: 'steps', pleased: false, text: 'a Casa dos Cem Degraus se ofende' },
    ]);
    const { options } = see(open('fordInspector')).council.stories![0]!;
    expect(options.map((option) => option.regard?.length)).toEqual([1, undefined, 1]);
    for (const { effectsText, regard = [] } of [...story!.options, ...options]) {
      expect(regard.filter(({ text }) => !effectsText.endsWith(text)).length).toBeLessThan(2);
      expect(effectsText.split('; ')).toEqual(
        expect.arrayContaining(regard.map(({ text }) => text)),
      );
    }
  });

  it('recusa sem mudar nada', () => {
    const state = open('fordToll');
    state.settlement.resources.gold = 0;
    const before = JSON.stringify(state);
    expect(answer(state, 'nada')).toMatchObject({ code: 'INVALID_OPTION' });
    expect(answer(state, 'pay')).toMatchObject({ code: 'INSUFFICIENT_RESOURCES' });
    expect(JSON.stringify(state)).toBe(before);
  });

  it('a estima, amiga ou magoada, não entra em conta nenhuma do feudo', () => {
    const run = (level: number) => {
      const regard = Object.fromEntries(houses.map(({ id }) => [id, level]));
      const start = yearDay(6, 60, intros(4), regard);
      start.neighbors.letters.at(-1)!.atMs = yearStart(6) + DAY_MS;
      start.neighbors.letters.at(-2)!.atMs = yearStart(6);
      const result = advanceTo(start, yearStart(7));
      return { events: result.events, state: { ...result.state, neighbors: null } };
    };
    expect(run(-2)).toEqual(run(2));
  });
});

describe('quem fica fora', () => {
  it('em três anos de ausência chegam duas histórias, e a estima não se move', () => {
    const start = yearDay(4, 2);
    const plain = cloneState(start);
    plain.rules.neighbors = 99;
    const away = advanceTo(start, yearStart(7));
    const without = advanceTo(plain, yearStart(7));
    expect(letterEvents(away.events)).toHaveLength(storyRules.maxOpen);
    expect(away.state.neighbors.regard).toEqual({});
    expect(see(away.state).council.stories).toHaveLength(storyRules.maxOpen);
    // Fora as duas cartas, o feudo é o mesmo que seria sem vizinhos.
    const rest = (events: GameEvent[]) => events.filter((event) => event.type !== 'storyArrived');
    expect(rest(away.events)).toEqual(rest(without.events));
    expect(away.state.settlement).toEqual(without.state.settlement);
    expect(away.state.rng).toEqual(without.state.rng);
  });
});

describe('o avanço e o repouso', () => {
  it('dividido em qualquer ponto é igual ao inteiro, e parado nada se repete', () => {
    const from = yearDay(4, 2);
    const end = yearStart(4) + 50 * DAY_MS;
    const whole = advanceTo(from, end);
    const marks = letterEvents(whole.events).map((event) => event.atMs);
    expect(marks).toHaveLength(2);
    const point = fc.oneof(
      fc.integer({ min: from.lastProcessedAt, max: end }),
      fc.constantFrom(...marks.flatMap((mark) => [mark - 1, mark, mark + 1])),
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
    const rest = advanceTo(from, marks[0]!).state;
    expect(advanceTo(rest, marks[0]!)).toMatchObject({ events: [], state: rest });
  });
});

describe('a névoa', () => {
  it('a visão só mostra quem já escreveu, sem número de estima, herdeiro nem carta por vir', () => {
    const state = yearDay(5, 10, [['fordToll', 4]], { ford: -1 });
    const { neighbors } = see(state);
    expect(neighbors!.houses).toEqual([
      expect.objectContaining({
        id: 'ford',
        person: 'Dona Perpétua',
        regard: 'Dona Perpétua cumprimenta de longe.',
        last: { title: 'A ponte de Dona Perpétua', year: 4 },
      }),
    ]);
    const seen = JSON.stringify(see(state));
    const secret = houses.flatMap(({ id, name, elder, heir, intro, need, succession }) => [
      heir.name,
      ...[need.warm, need.cold, succession.warm, succession.cold].flatMap((l) => [l.title, l.text]),
      ...(id === 'ford' ? [] : [name, elder.name, intro.title]),
    ]);
    expect(secret.filter((phrase) => seen.includes(phrase))).toEqual([]);
  });

  it('dois estados que só diferem na carta que virá têm a mesma visão', () => {
    const state = yearDay(6, 60, intros(4));
    const other = cloneState(state);
    // Muda só a ordem interna das estimas iguais e a regra de quando a próxima chega.
    other.rules.neighbors = 99;
    expect(at(state)?.id).not.toBe(at(other)?.id);
    expect(see(other)).toEqual(see(state));
  });

  it('a idade sai do calendário, e o herdeiro só aparece quando a carta dele chega', () => {
    const [ford] = houses;
    const about = (state: GameState) => see(state).neighbors!.houses[0]!.about;
    expect(about(yearDay(6, 80, [['fordToll', 4]]))).toBe(ford!.elder.about);
    expect(about(yearDay(7, 1, [['fordToll', 4]]))).toBe(ford!.elder.aged);
    const sent: [string, number][] = [
      ['fordToll', 4],
      ['fordChair', 5],
      ['fordChapter', 8],
    ];
    const face = (state: GameState) => see(state).neighbors!.houses[0]!.face;
    expect(face(yearDay(6, 80, [['fordToll', 4]]))).toBe('ford');
    expect(face(yearDay(7, 1, [['fordToll', 4]]))).toBe('ford-aged');
    expect(see(yearDay(7, 1, [['fordToll', 4]])).neighbors!.houses[0]!.before).toBeUndefined();
    expect(see(yearDay(8, 30, sent)).neighbors!.houses[0]).toMatchObject({
      person: 'Constança',
      about: ford!.heir.about,
      face: 'ford-heir',
      before: { person: 'Dona Perpétua', face: 'ford-aged' },
    });
  });
});

/** As marcas de outono de cada ano com nome, com a leitura que cada uma pede. */
const late = namedYears.flatMap((year) => {
  const card = year.cards[2].card;
  return card.options.map((option) => {
    const mark = choiceMarks.find((one) => one.cardId === card.id && one.optionId === option.id)!;
    const story = stories.find((one) => one.readings.some((entry) => entry.mark === mark.id))!;
    return { card, option, mark: mark.id, story };
  });
});

describe('os Ecos tardios (C-T2)', () => {
  it('a resposta de outono volta cinco anos depois, na leitura dela, uma vez por partida', () => {
    expect(late).toHaveLength(16);
    for (const { card, option, mark, story } of late) {
      const start = yearDay(4, 60);
      start.rules.neighbors = 99;
      start.council.pending = [
        {
          instanceId: `${card.id}-90`,
          cardId: card.id,
          drawnAtMs: start.lastProcessedAt,
          expiresAtMs: start.lastProcessedAt + 12 * DAY_MS,
          origin: null,
        },
      ];
      const answered = applyCommand(
        start,
        command('answerCard', { instanceId: `${card.id}-90`, optionId: option.id }),
        start.lastProcessedAt,
      );
      if (!answered.ok) throw new Error(answered.code);
      expect(answered.state.council.marks).toContainEqual({ id: mark, year: 4, names: [] });
      const turn = (year: number, day: number, from: GameState) => {
        const draft = cloneState(from);
        const events: GameEvent[] = [];
        turnStories(draft, yearStart(year) + (day - 1) * DAY_MS, events);
        return { draft, events };
      };
      expect(turn(8, 84, answered.state).events, mark).toEqual([]);
      const { draft, events } = turn(9, 3, answered.state);
      expect(events).toMatchObject([
        { type: 'storyArrived', data: { storyId: story.id, year: 4 } },
      ]);
      expect(draft.council.stories.open).toMatchObject([{ storyId: story.id, markId: mark }]);
      draft.council.stories.open = [];
      // Refeita a escolha contrária, a história não volta.
      for (const other of late.filter((one) => one.story === story && one.mark !== mark)) {
        draft.council.marks.push({ id: other.mark, year: 4, names: [] });
      }
      expect(turn(12, 3, draft).events, mark).toEqual([]);
    }
  });

  it('Ecos e cartas dividem a fila: uma por estação, alternadas, e nenhum se perde', () => {
    // Todos os Ecos tardios prontos no Ano 9, junto com as casas.
    const waiting = late.filter((_, index) => index % 2 === 0);
    const start = yearDay(9, 2);
    start.council.marks = waiting.map(({ mark }) => ({ id: mark, year: 4, names: [] }));
    const events: GameEvent[] = [];
    const draft = cloneState(start);
    for (let day = 0; day < 6 * 84; day += 1) {
      turnStories(draft, start.lastProcessedAt + day * DAY_MS, events, MEMORY);
      draft.council.stories.open = [];
      for (const entry of draft.neighbors.letters) entry.optionId ??= 'x';
    }
    const kinds = events.map((event) =>
      letterOf(String(event.data.storyId)) === null ? 'eco' : 'carta',
    );
    events.slice(1).forEach((event, index) => {
      expect(event.atMs - events[index]!.atMs).toBeGreaterThanOrEqual(
        storyRules.intervalDays * DAY_MS,
      );
    });
    const busy = kinds.lastIndexOf('eco');
    expect(kinds.filter((kind) => kind === 'eco')).toHaveLength(waiting.length);
    // Enquanto há dos dois, nunca vêm duas cartas seguidas nem dois Ecos com carta devida.
    expect(kinds.slice(0, busy).join(' ')).not.toContain('carta carta');
    expect(kinds.slice(0, 4)).toEqual(['carta', 'eco', 'carta', 'eco']);
    expect(new Set(events.map((event) => event.data.storyId)).size).toBe(events.length);
  });
});
