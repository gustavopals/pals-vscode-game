import { bondMoments, bondRules } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { bondId, bondOf, bondPower, bondXp, recordJourney, settleBonds } from './bonds';
import { applyCommand } from './commands';
import { teamPower } from './heroes';
import { currentShape } from './migrations';
import { cloneState } from './state';
import { addHero, command, DAY, gameAt, HOUR, roomy } from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';

const guild = (edit: (draft: GameState) => void = () => {}) =>
  gameAt(5 * DAY + HOUR, (draft) => {
    roomy(draft);
    draft.settlement.resources.food = 500_000;
    draft.settlement.resources.gold = 5_000_000;
    addHero(draft);
    addHero(draft);
    addHero(draft);
    ['Ana', 'Bento', 'Clara'].forEach((name, index) => (draft.guild.heroes[index]!.name = name));
    edit(draft);
  });

/** `times` jornadas da dupla de índices `pair`, e o acerto do fim do instante. */
function travel(state: GameState, pair: number[], times: number, sour = false) {
  const draft = cloneState(state);
  const events: GameEvent[] = [];
  for (let index = 0; index < times; index += 1) {
    recordJourney(
      draft,
      pair.map((at) => draft.guild.heroes[at]!),
      sour,
    );
  }
  settleBonds(draft, draft.lastProcessedAt, events);
  return { state: draft, events };
}
const answer = (
  state: GameState,
  optionId: string,
  id = bondId(state.guild.bonds.find((bond) => bond.status === 'open') ?? { heroIds: ['x', 'y'] }),
) => applyCommand(state, command('answerBond', { bondId: id, optionId }), state.lastProcessedAt);
const decided = (state: GameState, optionId: string) => {
  const result = answer(state, optionId);
  if (!result.ok) throw new Error(result.message);
  return result.state;
};
const shaped = (state: GameState) => currentShape(JSON.parse(JSON.stringify(state)), '');

describe('a convivência', () => {
  it('conta por dupla que voltou, e a história nasce na terceira, conforme a última', () => {
    const start = guild();
    expect(travel(start, [0, 1, 2], 1).state.guild.bonds).toHaveLength(3);
    const two = travel(start, [0, 1], bondRules.journeys - 1);
    expect(two.events).toEqual([]);
    // Nada disso aparece antes da hora.
    expect(deriveViewState(two.state, two.state.lastProcessedAt)).toEqual(
      deriveViewState(start, start.lastProcessedAt),
    );
    const three = travel(two.state, [1, 0], 1, true);
    expect(three.events.map((event) => event.type)).toEqual(['bondStirred']);
    expect(three.state.guild.bonds).toMatchObject([
      { heroIds: ['hero-1', 'hero-2'], status: 'open', mood: 'sour' },
    ]);
    expect(shaped(three.state)).toBeNull();
  });

  it('uma história por vez, e um laço por herói', () => {
    const { state } = travel(guild(), [0, 1, 2], 3);
    expect(state.guild.bonds.map((bond) => bond.status)).toEqual(['open', 'new', 'new']);
    const bound = decided(state, 'toast');
    // Ana e Bento têm laço: as outras duas duplas incluem um deles e esperam.
    expect(bound.guild.bonds.map((bond) => bond.status)).toEqual(['companions', 'new', 'new']);
    const apart = decided(state, 'part');
    expect(apart.guild.bonds.map((bond) => bond.status)).toEqual(['apart', 'open', 'new']);
    expect(shaped(bound)).toBeNull();
    expect(shaped(apart)).toBeNull();
  });

  it('antes do ano da regra a jornada conta, mas nenhuma história nasce', () => {
    const { state, events } = travel(
      guild((draft) => (draft.rules.bonds = 2)),
      [0, 1],
      5,
    );
    expect(events).toEqual([]);
    expect(state.guild.bonds).toMatchObject([{ status: 'new', journeys: bondRules.journeys }]);
  });
});

describe('a decisão', () => {
  it('recusa a que não está aberta, a opção que não existe e a que não se paga', () => {
    const { state } = travel(guild(), [0, 1], 3, true);
    const code = (result: ReturnType<typeof answer>) => (result.ok ? null : result.code);
    expect(code(answer(state, 'part', 'hero-1+hero-3'))).toBe('BOND_NOT_OPEN');
    expect(code(answer(state, 'toast'))).toBe('INVALID_OPTION');
    state.settlement.resources.food = 0;
    expect(code(answer(state, 'reconcile'))).toBe('INSUFFICIENT_RESOURCES');
    expect(code(answer(state, 'compete'))).toBeNull();
  });

  it.each(['warm', 'sour'] as const)('a visão de %s diz o que cada escolha faz', (mood) => {
    const { state } = travel(guild(), [0, 1], 3, mood === 'sour');
    const view = deriveViewState(state, state.lastProcessedAt).guild.bondMoment!;
    expect(view.title).toBe(bondMoments[mood].title);
    expect(view.text).toContain('Ana e Bento');
    expect([view.title, view.text, view.note].join()).not.toContain('{');
    expect(view.options.every((option) => option.effectsText.length > 0)).toBe(true);
    expect(bondMoments[mood].options.some((option) => option.cost === undefined)).toBe(true);
  });
});

describe('o efeito', () => {
  const bond = (optionId: string, sour: boolean) =>
    decided(travel(guild(), [0, 1], 3, sour).state, optionId);
  const power = (state: GameState, picked: number[]) => {
    const team = picked.map((at) => state.guild.heroes[at]!);
    return teamPower(team, undefined, 'balanced', (hero) => bondPower(state, team, hero.id));
  };

  it('companheiros somam 5% só quando vão juntos', () => {
    const state = bond('toast', false);
    const plain = guild();
    expect(power(state, [0, 1])).toBe(Math.floor((power(plain, [0, 1]) * 21) / 20));
    expect(power(state, [0, 2])).toBe(power(plain, [0, 2]));
    const { heroes } = deriveViewState(state, state.lastProcessedAt).guild;
    expect(heroes[0]?.bond).toMatchObject({
      kind: 'companions',
      withId: 'hero-2',
      label: 'Laço com Bento',
    });
    expect(heroes[2]?.bond).toBeUndefined();
  });

  it('rivais aprendem mais, só quando vão juntos', () => {
    const state = bond('compete', true);
    const { heroes } = state.guild;
    expect(bondXp(state, heroes, 'hero-1', 40)).toBe(50);
    expect(bondXp(state, [heroes[0]!, heroes[2]!], 'hero-1', 40)).toBe(40);
    expect(bondXp(state, heroes, 'hero-3', 40)).toBe(40);
    expect(power(state, [0, 1])).toBe(power(guild(), [0, 1]));
  });
});

describe('o fim', () => {
  it('quem parte leva o laço, com uma linha na Crônica, e o outro pode ter outro', () => {
    const state = decided(travel(guild(), [0, 1], 3).state, 'toast');
    const left = applyCommand(
      state,
      command('dismissHero', { heroId: 'hero-2' }),
      state.lastProcessedAt,
    );
    if (!left.ok) throw new Error(left.message);
    const [ended] = left.events.filter((event) => event.type === 'bondEnded');
    expect(ended?.text).toContain('Ana recolheu o que Bento deixou');
    expect(left.state.guild.bonds).toEqual([]);
    expect(bondOf(left.state, 'hero-1')).toBeNull();
    expect(shaped(left.state)).toBeNull();
  });

  it('a forma recusa laço antes da regra e história aberta de quem já tem laço', () => {
    const state = decided(travel(guild(), [0, 1], 3).state, 'toast');
    expect(shaped({ ...state, rules: { ...state.rules, bonds: 2 } })).not.toBeNull();
    const open = cloneState(state);
    open.guild.bonds.push({
      heroIds: ['hero-1', 'hero-3'],
      journeys: 3,
      mood: 'warm',
      status: 'open',
      names: null,
    });
    expect(shaped(open)).not.toBeNull();
  });

  it('uma ausência longa não desfaz nem decide nada', () => {
    const { state } = travel(guild(), [0, 1], 3);
    const later = advanceTo(state, state.lastProcessedAt + 40 * DAY).state;
    expect(later.guild.bonds).toEqual(state.guild.bonds);
  });
});
