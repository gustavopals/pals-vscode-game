import { describe, expect, it } from 'vitest';

import { applyCommand } from './commands';
import { AUTUMN, barracksYard, command, SUMMER, WINTER } from './test-helpers';
import type { GameState } from './types';
import { deriveViewState } from './view';

/** 59 soldados e 5 aldeões, todos na Fazenda: o feudo da semente 009 (docs/balance-v0.7.md). */
function crowded(atMs: number, edit: (draft: GameState) => void = () => {}): GameState {
  return barracksYard(atMs, (draft) => {
    draft.army.units.swordsman = 59;
    draft.settlement.population = { ...draft.settlement.population, villagers: 5 };
    draft.settlement.workers = { farm: 5, lumberMill: 0, quarry: 0, goldMine: 0 };
    edit(draft);
  });
}
const hunger = (state: GameState) => deriveViewState(state, state.lastProcessedAt).army.hungerText;

describe('a tropa que come mais do que o campo dá', () => {
  it('avisa com os dois números, e a saída que ela sugere existe', () => {
    const state = crowded(SUMMER);
    expect(hunger(state)).toMatch(
      /^A tropa come [\d.,]+ por hora, e o campo dá [\d.,]+\. Soldado dispensado volta a ser aldeão\.$/,
    );
    const result = applyCommand(
      state,
      command('disbandSoldiers', { unit: 'swordsman', amount: 40 }),
      state.lastProcessedAt,
    );
    expect(result.ok && result.state.settlement.population.villagers).toBe(45);
  });

  it('cala no inverno, com braço livre e com tropa que o campo sustenta', () => {
    expect(hunger(crowded(AUTUMN))).toBeDefined();
    expect(hunger(crowded(WINTER))).toBeUndefined();
    expect(
      hunger(crowded(SUMMER, (draft) => void (draft.settlement.workers.farm = 4))),
    ).toBeUndefined();
    expect(
      hunger(crowded(SUMMER, (draft) => void (draft.army.units.swordsman = 3))),
    ).toBeUndefined();
  });
});
