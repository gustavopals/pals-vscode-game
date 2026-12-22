import { describe, expect, it } from 'vitest';

import {
  balance,
  choiceMarks,
  councilCards,
  type CouncilOption,
  namedYears,
  stories,
  yearRules,
} from './index';
import { NamedYearSchema } from './schemas';

const own = namedYears.flatMap((year) => year.cards.map((entry) => ({ year, ...entry })));
const twists = namedYears.flatMap((year) => year.twists.map((twist) => ({ year, ...twist })));
const cardOf = (id: string) => councilCards.find((card) => card.id === id)!;

const free = (option: CouncilOption) => option.cost === undefined && option.requires === undefined;
const worth = (option: CouncilOption) => {
  const total: Record<string, number> = { morale: 0, weapons: 0, reveal: 0, heal: 0 };
  const add = (key: string, amount: number) => (total[key] = (total[key] ?? 0) + amount);
  for (const [key, amount] of Object.entries(option.cost ?? {})) add(key, -amount);
  for (const effect of option.effects) {
    if (effect.type === 'resources') {
      for (const [key, amount] of Object.entries(effect.amounts)) add(key, amount);
    } else if (effect.type === 'morale') add('morale', effect.amount * effect.durationDays);
    else if (effect.type === 'addWeapons') add('weapons', effect.amount);
    else if (effect.type === 'revealDestination') add('reveal', 1);
    else if (effect.type === 'healHero') add('heal', effect.mode === 'full' ? 2 : 1);
  }
  return total;
};
const dominates = (a: CouncilOption, b: CouncilOption) => {
  const [left, right] = [worth(a), worth(b)];
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].every(
    (key) => (left[key] ?? 0) >= (right[key] ?? 0),
  );
};

describe('os anos com nome (v0.7, Fase B)', () => {
  it('oito nomes passam no schema, sem id, título ou frase repetidos', () => {
    for (const year of namedYears) {
      expect(NamedYearSchema.safeParse(year).error?.issues ?? [], year.id).toEqual([]);
    }
    expect(namedYears).toHaveLength(8);
    const unique = (list: string[]) => expect(new Set(list).size).toBe(list.length);
    unique(namedYears.map((year) => year.id));
    unique(namedYears.map((year) => year.title));
    unique([...councilCards.map((card) => card.id), ...own.map(({ card }) => card.id)]);
    unique([
      ...councilCards.map((card) => card.title),
      ...own.map(({ card }) => card.title),
      ...stories.map((story) => story.title),
    ]);
    unique([
      ...councilCards.flatMap((card) => card.options.map((option) => option.chronicle)),
      ...own.flatMap(({ card }) => card.options.map((option) => option.chronicle)),
      ...twists.map(({ option }) => option.chronicle),
    ]);
    // O id da opção do ano nunca se confunde com o de uma carta: é ele que a Crônica e as marcas leem.
    unique(twists.map(({ option }) => option.id));
  });

  it('a carta que o sorteio nunca tira não atende por sinal nem mexe na guerra', () => {
    expect(councilCards.some((card) => own.some((entry) => entry.card.id === card.id))).toBe(false);
    for (const { card, year } of own) {
      expect(card.options.some(free), `${year.id}/${card.id}`).toBe(true);
      // Quem não responde não perde nada, em nenhuma dificuldade.
      for (const id of Object.values(card.autoResolve)) {
        const option = card.options.find((entry) => entry.id === id)!;
        expect(free(option) && Object.values(worth(option)).every((value) => value >= 0)).toBe(
          true,
        );
      }
    }
  });

  it('nenhuma opção é melhor que a vizinha em tudo, nem na carta velha com a do ano', () => {
    for (const { card } of own) {
      for (const a of card.options) {
        for (const b of card.options.filter((option) => option !== a)) {
          expect(dominates(a, b), `${card.id}: ${a.id} domina ${b.id}`).toBe(false);
        }
      }
    }
    for (const { cardId, replaces, option, year } of twists) {
      const plain = cardOf(cardId).options.filter(
        (entry) =>
          entry.id !== replaces &&
          entry.hidden === undefined &&
          entry.effects.every((effect) =>
            ['resources', 'morale', 'addWeapons', 'healHero', 'setFlag', 'clearFlag'].includes(
              effect.type,
            ),
          ),
      );
      for (const other of plain) {
        // Uma de graça pode ser melhor que não fazer nada; não pode ser melhor que outro ganho.
        if (Object.values(worth(other)).some((value) => value > 0)) {
          expect(dominates(option, other), `${year.id}/${cardId}: domina ${other.id}`).toBe(false);
        }
        expect(dominates(other, option), `${year.id}/${cardId}: ${other.id} domina`).toBe(false);
      }
    }
  });

  it('ganhos e custos ficam perto dos das cartas', () => {
    for (const option of [
      ...own.flatMap(({ card }) => card.options),
      ...twists.map((t) => t.option),
    ]) {
      const spent = Object.values(option.cost ?? {}).reduce((sum, amount) => sum + amount, 0);
      expect(spent, option.id).toBeLessThanOrEqual(120);
      for (const effect of option.effects) {
        if (effect.type === 'morale') {
          expect(effect.amount, option.id).toBeLessThanOrEqual(20);
          expect(effect.durationDays, option.id).toBeLessThanOrEqual(4);
        } else if (effect.type === 'addWeapons') {
          expect(effect.amount, option.id).toBeLessThanOrEqual(12);
        } else if (effect.type === 'resources') {
          const gained = Object.values(effect.amounts).reduce((sum, amount) => sum + amount, 0);
          expect(gained, option.id).toBeLessThanOrEqual(160);
        }
      }
    }
  });

  it('a opção do ano numa carta de rotina deixa os mesmos sinais que a que ela substitui', () => {
    const flags = (option: CouncilOption) =>
      option.effects.filter((effect) => effect.type === 'setFlag' || effect.type === 'clearFlag');
    let routines = 0;
    for (const { cardId, replaces, option } of twists) {
      const old = cardOf(cardId).options.find((entry) => entry.id === replaces);
      const routine = flags(old ?? option).filter(
        (effect) => 'flag' in effect && effect.flag.startsWith('routine.'),
      );
      expect(flags(option), cardId).toEqual(routine);
      if (routine.length > 0) routines += 1;
    }
    expect(routines).toBe(5);
  });

  it('as duas respostas do outono voltam numa história, cinco anos depois', () => {
    for (const year of namedYears) {
      const autumn = year.cards[2].card;
      expect(autumn.options, autumn.id).toHaveLength(2);
      const marks = choiceMarks.filter((mark) => mark.cardId === autumn.id);
      expect(marks.map((mark) => mark.optionId).sort()).toEqual(
        autumn.options.map((option) => option.id).sort(),
      );
      const late = stories.filter((story) =>
        story.readings.some((reading) => marks.some((mark) => mark.id === reading.mark)),
      );
      expect(late.map((story) => [story.afterYears, story.readings.length])).toEqual([[5, 2]]);
    }
  });

  it('os dias caem na estação da carta e o sinal, no outono', () => {
    const days = balance.calendar.seasons.map((season) => season.days);
    let first = 1;
    for (const [index, day] of yearRules.cardDays.entries()) {
      expect(day).toBeGreaterThanOrEqual(first);
      first += days[index]!;
      expect(day).toBeLessThan(first);
    }
    expect(yearRules.signDay).toBeGreaterThan(yearRules.cardDays[2]);
    expect(yearRules.signDay).toBeLessThan(first);
  });
});
