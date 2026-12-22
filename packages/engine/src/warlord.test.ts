import { warlords } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { siegeYard } from './siege.test-helpers';
import { gameWith, HOUR, YEAR } from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { recordWarlordSiege, turnWarlordYear, warlordName, warlordView } from './warlord';

const named = (edit: (draft: GameState) => void = () => {}) => gameWith(edit);
const founded = (at: number) => named((draft) => (draft.settings.realOriginMs = at));

describe('o rival', () => {
  it('é sempre o mesmo na mesma fundação e varia entre feudos, sem ler a semente', () => {
    expect(warlordName(founded(1))).toBe(warlordName(founded(1)));
    const names = new Set(Array.from({ length: 60 }, (_, at) => warlordName(founded(at * 997))));
    expect(names.size).toBeGreaterThan(30);
    const other = { ...founded(1), seed: 'outra' };
    expect(warlordName(other)).toBe(warlordName(founded(1)));
  });

  it('lembra do último Cerco; quem cai ganha sucessor na virada do ano', () => {
    const draft = named();
    const siege = (year: number, result: 'fall' | 'victory' | 'glorious') =>
      (draft.siege = { year, result } as unknown as NonNullable<GameState['siege']>);
    siege(1, 'fall');
    recordWarlordSiege(draft, 0);
    expect(draft.horde.warlord).toMatchObject({ encounters: 1, last: { year: 1, result: 'fall' } });
    expect(warlordView(draft)?.text).toContain('no Ano 1');
    const events: GameEvent[] = [];
    turnWarlordYear(draft, YEAR, events);
    expect(events).toEqual([]);

    const before = warlordName(draft);
    draft.stats['chronicle:warlordsSlain'] = 1;
    siege(2, 'victory');
    recordWarlordSiege(draft, 0);
    expect(warlordView(draft)).toMatchObject({ name: before, slain: true });
    draft.clock.year = 3;
    turnWarlordYear(draft, 2 * YEAR, events);
    expect(events.map((event) => event.type)).toEqual(['warlordRose']);
    expect(draft.horde.warlord).toEqual({
      generation: 2,
      sinceYear: 3,
      encounters: 0,
      last: null,
      slainYear: null,
    });
    expect(warlordView(draft)?.slain).toBe(false);
  });

  it('antes do ano da regra não aparece, não fala e não guarda nada', () => {
    const state = siegeYard('lord', 3, 1);
    state.rules.memory = 2;
    const run = advanceTo(state, state.lastProcessedAt + 60 * HOUR);
    expect(run.events.filter((event) => event.type === 'warlordSpoke')).toEqual([]);
    expect(run.state.horde.warlord).toMatchObject({ encounters: 0, last: null });
    expect(deriveViewState(run.state, run.state.lastProcessedAt).warlord).toBeUndefined();
  });

  it.each(['peasant', 'lord', 'ironKing'] as const)(
    'é só história em %s: o Cerco dá os mesmos números com e sem ele',
    (difficulty) => {
      const play = (memory: number) => {
        const state = siegeYard(difficulty, 3, 2);
        state.rules.memory = memory;
        return advanceTo(state, state.lastProcessedAt + 120 * HOUR);
      };
      const bare = (run: ReturnType<typeof play>) => {
        const { warlord, ...horde } = run.state.horde;
        void warlord;
        const { rules, council, ...rest } = run.state;
        void rules;
        // A lembrança do rival morto (`siegeSlain`, com o nome dele) só existe com a regra ligada.
        const { marks, ...kept } = council;
        void marks;
        return {
          state: { ...rest, council: kept, horde },
          events: run.events.filter(
            (event) => event.type !== 'warlordSpoke' && event.type !== 'warlordRose',
          ),
        };
      };
      const [off, on] = [play(9), play(1)];
      expect(on.events.some((event) => event.type === 'warlordSpoke')).toBe(true);
      expect(on.state.siege?.result).not.toBeNull();
      expect(bare(on)).toEqual(bare(off));
    },
  );

  it('nenhuma frase traz número nem marcador solto', () => {
    for (const line of Object.values(warlords.speech).flat()) {
      expect(line).not.toMatch(/\d|\{/);
    }
  });
});
