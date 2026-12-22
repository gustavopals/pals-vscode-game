import { stories, storyRules, storyTexts, type Story } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import type { Memory } from './choiceMarks';
import { markWords, recordMark } from './choiceMarks';
import { currentShape } from './migrations';
import { cloneState } from './state';
import { answerStory, turnStories } from './stories';
import { storiesView } from './storiesView';
import { DAY, gameAt, roomy, YEAR } from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';

const story = (id: string, afterYears: 1 | 2 | 3, marks: string[]): Story => ({
  id,
  title: `História ${id}`,
  theme: 'road',
  afterYears,
  readings: marks.map((mark) => ({
    mark,
    text: `Lembra de ${mark}. E voltou.`,
    arrival: `Chegou por ${mark}.`,
    options: [
      {
        id: 'take',
        label: 'Aceitar o presente',
        effects: [{ type: 'resources', amounts: { wood: 40 } }],
        hint: 'Sem pressa.',
        chronicle: 'Aceitou.',
      },
      {
        id: 'give',
        label: 'Retribuir',
        cost: { food: 50 },
        effects: [{ type: 'morale', amount: 10, durationDays: 2 }],
        hint: 'O povo vê.',
        chronicle: 'Retribuiu.',
      },
    ],
  })),
});

const WAIT = storyRules.intervalDays;

const memory: Memory = {
  marks: [
    { id: 'abrigou', cardId: 'plea', optionId: 'yes' },
    { id: 'negou', cardId: 'plea', optionId: 'no' },
    { id: 'retribuiu', cardId: 'a', optionId: 'give' },
  ],
  stories: [
    story('a', 1, ['abrigou', 'negou']),
    story('b', 1, ['abrigou']),
    story('c', 1, ['abrigou']),
    story('d', 1, ['retribuiu']),
  ],
};

/** No dia `day` (a contar de 1) do ano `year`, com as marcas pedidas já gravadas. */
function yearDay(year: number, day: number, marks: [string, number][]): GameState {
  return gameAt((year - 1) * YEAR + (day - 1) * DAY, (draft) => {
    roomy(draft);
    draft.settlement.resources.food = 500_000;
    draft.council.marks = marks.map(([id, at]) => ({ id, year: at, names: [] }));
    // Só os Ecos: a fila dividida com as casas vizinhas está em `neighbors.test.ts`.
    draft.rules.neighbors = 99;
  });
}

const turn = (state: GameState, atMs = state.lastProcessedAt) => {
  const draft = cloneState(state);
  const events: GameEvent[] = [];
  turnStories(draft, atMs, events, memory);
  return { state: draft, events };
};

describe('a memória das escolhas', () => {
  it('grava a escolha com o ano, uma vez só, e ignora a que não é lembrada', () => {
    const draft = yearDay(1, 5, []);
    recordMark(draft, 'plea', 'yes', 5 * DAY, memory);
    recordMark(draft, 'plea', 'yes', YEAR + DAY, memory);
    recordMark(draft, 'plea', 'talvez', YEAR + DAY, memory);
    expect(draft.council.marks).toEqual([{ id: 'abrigou', year: 1, names: [] }]);
  });
});

describe('a chegada', () => {
  it('só no ano devido, a partir do terceiro dia, na leitura da escolha feita', () => {
    const marks: [string, number][] = [['negou', 1]];
    expect(turn(yearDay(1, 10, marks)).events).toEqual([]);
    expect(turn(yearDay(2, 2, marks)).events).toEqual([]);
    const { state, events } = turn(yearDay(2, 3, marks));
    expect(events).toMatchObject([
      { type: 'storyArrived', text: 'Chegou por negou.', data: { storyId: 'a', year: 1 } },
    ]);
    expect(state.council.stories.open).toMatchObject([{ storyId: 'a', markId: 'negou' }]);
    expect(currentShape(JSON.parse(JSON.stringify(state)), '')).toBeNull();
  });

  it('espera o intervalo e o lugar; nenhuma se perde nem se repete', () => {
    let { state } = turn(yearDay(2, 3, [['abrigou', 1]]));
    const start = state.lastProcessedAt;
    expect(turn(state, start + (WAIT - 1) * DAY).events).toEqual([]);
    state = turn(state, start + WAIT * DAY).state;
    expect(state.council.stories.open.map((entry) => entry.storyId)).toEqual(['a', 'b']);
    expect(turn(state, start + 3 * WAIT * DAY).events).toEqual([]);
    answerStory(state, 'story-1', 'take', start, [], memory);
    state = turn(state, start + 3 * WAIT * DAY).state;
    expect(state.council.stories.open.map((entry) => entry.storyId)).toEqual(['b', 'c']);
    expect(state.council.stories.told).toEqual(['a', 'b', 'c']);
    expect(turn(yearDay(5, 3, [])).events).toEqual([]);
  });

  it('não chega antes do ano da regra, não sorteia e não ocupa as vagas do Conselho', () => {
    const state = yearDay(2, 3, [['abrigou', 1]]);
    expect(turn({ ...state, rules: { ...state.rules, memory: 3 } }).events).toEqual([]);
    const after = turn(state).state;
    expect(after.rng).toEqual(state.rng);
    expect(after.council.pending).toEqual(state.council.pending);
    expect(after.council.nextDrawAtMs).toBe(state.council.nextDrawAtMs);
  });

  it('a história que saiu do conteúdo deixa a fila sem erro', () => {
    const { state } = turn(yearDay(2, 3, [['abrigou', 1]]));
    const draft = cloneState(state);
    turnStories(draft, state.lastProcessedAt + DAY, [], { marks: memory.marks, stories: [] });
    expect(draft.council.stories.open).toEqual([]);
  });
});

describe('a resposta', () => {
  const open = () => turn(yearDay(2, 3, [['abrigou', 1]])).state;

  it('paga o preço, recebe o que estava à vista e pode ser lembrada', () => {
    const state = open();
    const events: GameEvent[] = [];
    const now = state.lastProcessedAt;
    expect(answerStory(state, 'story-1', 'give', now, events, memory)).toBeNull();
    expect(state.settlement.resources.food).toBe(450_000);
    expect(state.settlement.moraleEffects).toMatchObject([{ amount: 10 }]);
    expect(state.council.marks).toEqual([
      { id: 'abrigou', year: 1, names: [] },
      { id: 'retribuiu', year: 2, names: [] },
    ]);
    expect(events).toMatchObject([{ type: 'storyAnswered', data: { spent_food: 50, year: 1 } }]);
  });

  it('recusa sem mudar nada', () => {
    const state = open();
    state.settlement.resources.food = 0;
    const before = JSON.stringify(state);
    const answer = (id: unknown, option: unknown) =>
      answerStory(state, id, option, state.lastProcessedAt, [], memory)?.code;
    expect(answer('story-9', 'take')).toBe('STORY_NOT_OPEN');
    expect(answer('story-1', 'nada')).toBe('INVALID_OPTION');
    expect(answer('story-1', 'give')).toBe('INSUFFICIENT_RESOURCES');
    expect(JSON.stringify(state)).toBe(before);
    expect(answer('story-1', 'take')).toBeUndefined();
    expect(answer('story-1', 'take')).toBe('STORY_NOT_OPEN');
  });
});

describe('a visão', () => {
  it('mostra a lembrança, o preço e o que a escolha marca, sem entregar marca nem futuro', () => {
    const { state } = turn(yearDay(2, 3, [['abrigou', 1]]));
    const [view] = storiesView(state, 1, memory);
    expect(view).toMatchObject({
      origin: 'Uma lembrança do Ano 1.',
      text: 'Lembra de abrigou. E voltou.',
    });
    expect(view!.options.map((option) => option.remembered)).toEqual([
      undefined,
      storyTexts.remembered,
    ]);
    expect(JSON.stringify(view)).not.toMatch(/"(mark|markId|storyId)"/);
  });

  it('o aviso de que será lembrada não diz se já foi', () => {
    const { state } = turn(yearDay(2, 3, [['abrigou', 1]]));
    const again = cloneState(state);
    again.council.marks.push({ id: 'retribuiu', year: 1, names: [] });
    expect(storiesView(again, 1, memory)).toEqual(storiesView(state, 1, memory));
  });

  it('marcas diferentes, a mesma visão', () => {
    const plain = yearDay(1, 5, []);
    const marked = yearDay(1, 5, [['segredo', 1]]);
    expect(deriveViewState(marked, marked.lastProcessedAt)).toEqual(
      deriveViewState(plain, plain.lastProcessedAt),
    );
  });
});

it('nas histórias de verdade, todo ganho está escrito na opção', () => {
  for (const { id, readings } of stories) {
    for (const reading of readings) {
      const draft = yearDay(5, 3, [[reading.mark, 1]]);
      draft.council.stories.open = [
        { instanceId: 'story-1', storyId: id, markId: reading.mark, markYear: 1, arrivedAtMs: 0 },
      ];
      const [view] = storiesView(draft, 1);
      reading.options.forEach(({ effects }, index) => {
        const { effectsText } = view!.options[index]!;
        for (const effect of effects) {
          if (effect.type === 'addWeapons') {
            expect(effectsText).toContain(`+${effect.amount} arma`);
          }
          if (effect.type === 'morale') {
            expect(effectsText).toContain(`+${effect.amount} de moral`);
          }
          if (effect.type === 'resources') {
            for (const amount of Object.values(effect.amounts)) {
              expect(effectsText).toContain(`+${amount} `);
            }
          }
        }
      });
    }
  }
});

it('a lembrança cita quem viveu a história, e o posto só na visão do dono', () => {
  const told: Memory = {
    marks: [
      { id: 'dupla', cardId: 'bond:warm', optionId: 'toast' },
      { id: 'posto', cardId: 'outpost', optionId: 'claimed' },
    ],
    stories: [
      {
        ...story('x', 1, []),
        readings: [
          {
            ...story('x', 1, ['dupla']).readings[0]!,
            text: '{heroi} e {heroi2}.',
            arrival: 'Vieram {heroi} e {heroi2}.',
          },
        ],
      },
    ],
  };
  const draft = yearDay(2, 3, []);
  draft.council.marks = [
    { id: 'dupla', year: 1, names: ['Ana', 'Bento'] },
    { id: 'posto', year: 1, names: ['outpost-1'] },
  ];
  draft.map.outposts = [
    { id: 'outpost-1', hex: '1,0', status: 'active', readyAtMs: null, name: 'Vigia' },
  ];
  const events: GameEvent[] = [];
  turnStories(draft, draft.lastProcessedAt, events, told);
  expect(events[0]?.text).toBe('Vieram Ana e Bento.');
  expect(storiesView(draft, 1, told)[0]?.text).toBe('Ana e Bento.');
  expect(markWords(draft, 'posto', true, told)).toEqual({ posto: 'Vigia' });
  expect(markWords(draft, 'posto', false, told)).toEqual({});
});

it('dividir o avanço não muda a memória', () => {
  const start = yearDay(1, 20, [['abrigou', 1]]);
  const end = start.lastProcessedAt + 12 * DAY + 77;
  let state = start;
  const events: GameEvent[] = [];
  for (let at = start.lastProcessedAt + 5_000_001; at < end; at += 5_000_001) {
    const step = advanceTo(state, at);
    state = step.state;
    events.push(...step.events);
  }
  const last = advanceTo(state, end);
  const whole = advanceTo(start, end);
  expect(last.state).toEqual(whole.state);
  expect([...events, ...last.events]).toEqual(whole.events);
});
