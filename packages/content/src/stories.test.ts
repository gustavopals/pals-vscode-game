import { describe, expect, it } from 'vitest';

import {
  choiceMarks,
  councilCards,
  MARK_SOURCES,
  stories,
  type Story,
  type StoryOption,
} from './index';
import { StoryCatalogSchema, StorySchema } from './schemas';

const readings = stories.flatMap((story) =>
  story.readings.map((reading) => ({ name: `${story.id}/${reading.mark}`, ...reading })),
);
const issues = (catalog: unknown): string[] =>
  (StoryCatalogSchema.safeParse(catalog).error?.issues ?? []).map((issue) => issue.message);

/** Uma cópia do catálogo, para estragar um campo de cada vez. */
type Draft<T> = { -readonly [K in keyof T]: Draft<T[K]> };
const spoil = (
  change: (draft: {
    choiceMarks: Draft<typeof choiceMarks>[number][];
    stories: Draft<Story>[];
  }) => void,
) => {
  const draft = JSON.parse(JSON.stringify({ choiceMarks, stories }));
  change(draft);
  return issues(draft);
};

describe('os Ecos: o catálogo', () => {
  it('passa no schema, com pelo menos vinte e quatro histórias', () => {
    expect(issues({ choiceMarks, stories })).toEqual([]);
    expect(stories.length).toBeGreaterThanOrEqual(24);
  });

  it('lembra de 16 a 30 opções de carta', () => {
    const fromCards = choiceMarks.filter((mark) =>
      councilCards.some((card) => card.id === mark.cardId),
    );
    expect(fromCards.length).toBeGreaterThanOrEqual(16);
    expect(fromCards.length).toBeLessThanOrEqual(30);
  });

  it('distribui a espera, com a maioria em um e dois anos, e encadeia ao menos sete', () => {
    const waits = ([1, 2, 3, 5] as const).map(
      (years) => stories.filter((story) => story.afterYears === years).length,
    );
    expect(Math.min(...waits)).toBeGreaterThan(0);
    expect(waits[0]! + waits[1]!).toBeGreaterThan(stories.length / 2);
    const chained = new Set(
      choiceMarks.flatMap((mark) =>
        stories.some((s) => s.id === mark.cardId) ? [mark.cardId] : [],
      ),
    );
    expect(chained.size).toBeGreaterThanOrEqual(7);
  });

  it('a leitura de um laço, de um Cerco ou de um posto diz de quem fala', () => {
    for (const { name, mark, text } of readings) {
      const source = choiceMarks.find((entry) => entry.id === mark)!.cardId;
      const names = Object.hasOwn(MARK_SOURCES, source)
        ? MARK_SOURCES[source as keyof typeof MARK_SOURCES]
        : [];
      for (const word of names) {
        expect(text, name).toContain(`{${word}}`);
      }
    }
  });

  it('cada leitura tem texto, chegada e respostas próprias', () => {
    for (const pick of [
      (entry: (typeof readings)[number]) => entry.text,
      (entry: (typeof readings)[number]) => entry.arrival,
    ]) {
      expect(new Set(readings.map(pick)).size).toBe(readings.length);
    }
    const phrases = readings.flatMap((entry) => entry.options.map((option) => option.chronicle));
    expect(new Set(phrases).size).toBe(phrases.length);
    for (const story of stories) {
      const labels = story.readings.flatMap((entry) => entry.options.map((option) => option.label));
      expect(new Set(labels).size, story.id).toBe(labels.length);
    }
  });
});

/** O que a opção dá e tira, na mesma régua, para comparar duas. */
const worth = (storyId: string, option: StoryOption) => {
  const total: Record<string, number> = {
    food: 0,
    wood: 0,
    stone: 0,
    gold: 0,
    iron: 0,
    morale: 0,
    weapons: 0,
    reveal: 0,
    memory: choiceMarks.some((mark) => mark.cardId === storyId && mark.optionId === option.id)
      ? 1
      : 0,
  };
  for (const [resource, amount] of Object.entries(option.cost ?? {})) total[resource]! -= amount;
  for (const effect of option.effects) {
    if (effect.type === 'resources') {
      for (const [resource, amount] of Object.entries(effect.amounts)) total[resource]! += amount;
    } else if (effect.type === 'morale') {
      total.morale! += effect.amount * effect.durationDays;
    } else if (effect.type === 'addWeapons') {
      total.weapons! += effect.amount;
    } else {
      total.reveal! += 1;
    }
  }
  return total;
};

describe('os Ecos: as escolhas', () => {
  it('nenhuma opção é melhor que a vizinha em tudo', () => {
    for (const story of stories) {
      for (const reading of story.readings) {
        for (const a of reading.options) {
          for (const b of reading.options.filter((option) => option !== a)) {
            const [left, right] = [worth(story.id, a), worth(story.id, b)];
            expect(
              Object.keys(left).every((key) => left[key]! >= right[key]!),
              `${story.id}/${reading.mark}: ${a.id} domina ${b.id}`,
            ).toBe(false);
          }
        }
      }
    }
  });

  it('os ganhos ficam perto dos das cartas', () => {
    for (const { name, options } of readings) {
      for (const option of options) {
        const spent = Object.values(option.cost ?? {}).reduce((sum, amount) => sum + amount, 0);
        expect(spent, name).toBeLessThanOrEqual(80);
        for (const effect of option.effects) {
          if (effect.type === 'morale') {
            expect(effect.amount, name).toBeLessThanOrEqual(20);
            expect(effect.durationDays, name).toBeLessThanOrEqual(4);
          } else if (effect.type === 'addWeapons') {
            expect(effect.amount, name).toBeLessThanOrEqual(12);
          } else if (effect.type === 'resources') {
            const gained = Object.values(effect.amounts).reduce((sum, amount) => sum + amount, 0);
            expect(gained, name).toBeLessThanOrEqual(160);
          }
        }
      }
    }
  });
});

describe('os Ecos: o que o schema recusa', () => {
  it('marca sem opção, sem leitura, ambígua ou repetida', () => {
    expect(spoil((d) => (d.choiceMarks[0]!.optionId = 'nada'))).toContain(
      'marca de opção que não existe: eddaSheltered',
    );
    expect(spoil((d) => d.stories[0]!.readings.shift())).toContain(
      'marca que nenhuma leitura usa: eddaSheltered',
    );
    expect(spoil((d) => (d.stories[0]!.readings[0]!.mark = 'outra'))).toContain(
      'leitura de marca que não existe: outra',
    );
    expect(spoil((d) => (d.choiceMarks[1]!.id = 'eddaSheltered'))).toContain('marca repetida');
    expect(
      spoil((d) => {
        const lad = d.stories.find((story) => story.id === 'ladAtTheGate')!;
        lad.readings[1]!.options[0]!.id = 'yard';
      }),
    ).toContain('marca de opção em mais de uma leitura: yardGiven');
  });

  it('id ou título repetido, e cadeia em círculo', () => {
    expect(spoil((d) => (d.stories[1]!.id = d.stories[0]!.id))).toContain('id repetido');
    expect(spoil((d) => (d.stories[0]!.title = councilCards[0]!.title))).toContain(
      'título repetido',
    );
    expect(
      spoil((d) => {
        const mark = d.choiceMarks.find((entry) => entry.id === 'recruitTrained')!;
        mark.cardId = 'yardLesson';
        mark.optionId = 'open';
      }),
    ).toContain('cadeia em círculo: yardLesson');
  });

  it('perda, falta de opção sem custo, lacuna no texto e frase fora do padrão', () => {
    const bad = (change: (draft: Draft<Story>) => void) => {
      const draft = JSON.parse(JSON.stringify(stories[0])) as Draft<Story>;
      change(draft);
      return StorySchema.safeParse(draft).success;
    };
    expect(bad(() => undefined)).toBe(true);
    const reading = (draft: Draft<Story>) => draft.readings[0]!;
    const option = (draft: Draft<Story>) => reading(draft).options[0]!;
    expect(
      bad((d) => (option(d).effects = [{ type: 'morale', amount: -5, durationDays: 2 }])),
    ).toBe(false);
    expect(bad((d) => (option(d).effects = [{ type: 'revealDestination' }]))).toBe(false);
    expect(bad((d) => reading(d).options.forEach((o) => (o.cost = { food: 10 })))).toBe(false);
    expect(bad((d) => (option(d).label = 'Os presentes'))).toBe(false);
    expect(bad((d) => (reading(d).text = 'O povo de {feudo} veio. Trouxe pão.'))).toBe(false);
    expect(bad((d) => (reading(d).text = 'Uma frase só.'))).toBe(false);
    expect(bad((d) => (reading(d).arrival = 'Chegou alguém a {feudo}.'))).toBe(false);
    for (const name of ['posto', 'carta', 'heroiFerido']) {
      expect(
        bad((d) => (reading(d).arrival = `No {dia}º dia {daEstacao}, {${name}} chegou a {feudo}.`)),
        name,
      ).toBe(false);
    }
    expect(bad((d) => (reading(d).options[0]!.label = 'Ouvir {heroi}'))).toBe(false);
    expect(bad((d) => (reading(d).options[0]!.hint = 'Pergunte a {heroi}.'))).toBe(false);
    expect(bad((d) => (d.title = 'A volta de {heroi}'))).toBe(false);
  });

  it('marca de laço, Cerco ou posto com opção que não existe', () => {
    for (const source of Object.keys(MARK_SOURCES)) {
      const { id } = choiceMarks.find((mark) => mark.cardId === source)!;
      expect(
        spoil((d) => (d.choiceMarks.find((mark) => mark.id === id)!.optionId = 'nada')),
        source,
      ).toContain(`marca de opção que não existe: ${id}`);
    }
    expect(spoil((d) => (d.choiceMarks[0]!.cardId = 'bond:cold'))).not.toEqual([]);
  });

  it('nome que a fonte da marca não guarda', () => {
    const readingOf = (d: { stories: Draft<Story>[] }, mark: string) =>
      d.stories.flatMap((story) => story.readings).find((entry) => entry.mark === mark)!;
    const refused = (mark: string, name: string) => [
      spoil((d) => (readingOf(d, mark).text = `Falou-se de {${name}}. E depois não.`)),
      spoil(
        (d) =>
          (readingOf(d, mark).arrival = `No {dia}º dia {daEstacao}, {feudo} lembrou de {${name}}.`),
      ),
      spoil(
        (d) =>
          (readingOf(d, mark).options[0]!.chronicle =
            `No {dia}º dia {daEstacao}, {feudo} lembrou de {${name}}.`),
      ),
    ];
    for (const [mark, name] of [
      ['eddaSheltered', 'heroi'],
      ['bondToasted', 'rival'],
      ['siegeFell', 'heroi2'],
      ['outpostRaised', 'rival'],
      // A continuação de uma história com nome já não sabe o nome.
      ['quiteriaLodge', 'rival'],
    ] as const) {
      for (const messages of refused(mark, name)) {
        expect(messages, `${mark}/${name}`).toContain(
          `nome que a marca ${mark} não guarda: ${name}`,
        );
      }
    }
    // O posto, só no texto: na Crônica nem a marca dele o deixa entrar.
    const [text, arrival, chronicle] = refused('outpostRaised', 'posto');
    expect(text).toEqual([]);
    expect(arrival).not.toEqual([]);
    expect(chronicle).not.toEqual([]);
  });
});
