import type { ViewState } from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

import { siegeWaveView } from '../test-helpers';
import { siegeCaption, siegeMoment, siegeSceneProps, wingRows } from './siegeScene';

const wall = (hp: [number, number, number], level = 3): ViewState => {
  const labels = ['Ala esquerda', 'Portão', 'Ala direita'];
  const text = (i: number) => `${labels[i]}: ${hp[i]} de 200 de vida.`;
  const { defense } = siegeWaveView.threat;
  return {
    ...siegeWaveView,
    threat: {
      ...siegeWaveView.threat,
      defense: {
        ...defense,
        palisadeLevel: level,
        wall: {
          ...defense.wall,
          hpText: { left: text(0), center: text(1), right: text(2) },
          wings: (['left', 'center', 'right'] as const).map((wing, i) => ({
            wing,
            hp: hp[i]!,
            maxHp: 200,
          })),
        },
      },
    },
  };
};
const at = (view: ViewState, siege: Partial<NonNullable<ViewState['siege']>>): ViewState => ({
  ...view,
  siege: { ...view.siege!, ...siege },
  pendingDecisions: [],
});

describe('o Cerco como cena', () => {
  it('escolhe o momento pelo que já aconteceu', () => {
    const view = wall([200, 200, 200]);
    expect(siegeMoment({ ...view, siege: null }, 0)).toBeNull();
    const first = at(view, { current: 0, scheduledInSeconds: 7200 });
    expect(siegeMoment(first, 0)).toBe('before');
    expect(siegeMoment(first, 3601)).toBe('sighted');
    expect(siegeMoment(view, 0)).toBe('beasts');
    expect(siegeMoment(at(view, { current: 2 }), 0)).toBe('longNight');
    expect(siegeMoment(at(view, { current: 3, result: 'fall' }), 0)).toBe('fall');
    const won = at(view, { current: 3, result: 'victory' });
    expect(siegeMoment({ ...won, warlord: undefined }, 0)).toBe('victory');
    const warlord = { name: 'Vargan', slain: true } as NonNullable<ViewState['warlord']>;
    expect(siegeMoment({ ...won, warlord }, 0)).toBe('slain');
    // A Queda vale mais que o rival morto.
    expect(siegeMoment({ ...at(view, { result: 'fall' }), warlord }, 0)).toBe('fall');
  });

  it('lê as alas em número e, sem ele, na frase', () => {
    const view = wall([128, 200, 0]);
    const rows = wingRows(view);
    expect(rows.map(({ state }) => state)).toEqual(['cracked', 'whole', 'breached']);
    expect(rows[0]).toMatchObject({ label: 'Ala esquerda', text: '128 de 200 de vida', hp: 128 });
    const old = { ...view.threat.defense.wall };
    delete old.wings;
    const before = structuredClone(view);
    before.threat.defense.wall = old;
    expect(wingRows(before)).toEqual(rows);
    expect(wingRows(wall([0, 0, 0], 0))).toEqual([]);
  });

  it('a legenda diz onde a muralha cedeu, e serve sem muralha e fora do inverno', () => {
    const caption = (view: ViewState, moment: Parameters<typeof siegeCaption>[1]) =>
      siegeCaption(view, moment, 'day');
    expect(caption(wall([128, 200, 0]), 'beasts')).toContain('Há uma brecha na ala direita.');
    expect(caption(wall([0, 0, 200]), 'beasts')).toContain('Há brechas na ala esquerda e no portão.'); // prettier-ignore
    expect(caption(wall([128, 200, 100]), 'beasts')).toContain('rachada na ala esquerda e na ala direita.'); // prettier-ignore
    expect(caption(wall([200, 200, 200]), 'beasts')).toContain('A muralha continua de pé.');
    expect(caption(wall([200, 0, 200]), 'fall')).toMatch(/^O portão cedeu\./);
    expect(caption(wall([0, 200, 200]), 'fall')).toMatch(/^A defesa cedeu\./);
    const open = wall([0, 0, 0], 0);
    for (const moment of ['before', 'sighted', 'beasts', 'longNight', 'fall'] as const) {
      expect(caption(open, moment)).not.toMatch(/portão|da muralha|brecha/i);
    }
    const spring = { ...open, calendar: { ...open.calendar, season: 'spring' as const } };
    expect(caption(spring, 'before')).not.toContain('neve');
  });

  it('nem a cena nem a legenda mudam com presságios, com a Torre ou com a milícia', () => {
    const view = wall([200, 200, 200]);
    const told = structuredClone(view);
    told.siege!.waves.forEach((wave) => wave.omens.push('Ogros à direita.'));
    told.threat.watchtower.level = 6;
    told.siege!.militiaOffer.maxCount = 0;
    for (const moment of ['before', 'sighted', 'beasts', 'longNight'] as const) {
      expect(siegeSceneProps(told, moment, 'day', 'wide')).toEqual(
        siegeSceneProps(view, moment, 'day', 'wide'),
      );
      expect(siegeCaption(told, moment, 'day')).toBe(siegeCaption(view, moment, 'day'));
    }
  });
});
