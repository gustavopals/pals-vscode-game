import { DIFFICULTY_IDS } from '@lotg/content';
import { describe, it, expect } from 'vitest';
import approved from './__measured__/baseline.json';
import { countArrivals, emptyPeriod, noveltyOf } from './arrivals';
import { simulate } from './simulate';
import { summarize } from './report';
import { differences } from './measure-diff';
import { inputs, sealOf } from './measurements';

describe('controle das medições', () => {
  it('confere os perfis e a ordem das sementes da medição', () => {
    expect(inputs.profiles).toEqual(approved.inputs.profiles);
    expect(inputs.seeds).toEqual(approved.inputs.seeds);
  });
  it.each(DIFFICULTY_IDS)('as faixas de %s são as que a medição gravou', (difficulty) => {
    expect(sealOf(approved.bands[difficulty])).toBe(approved.seals[difficulty]);
  });
  it('confere o primeiro resultado do CSV contra a partida observada', async () => {
    const result = await simulate({
      seed: 'pedra-alta-001',
      strategy: 'preguicoso',
      sessionsPerDay: 1,
      timeScale: 3,
      days: 3,
      hours: 56,
    });
    expect(summarize(result).objectives.done).toBe(
      approved.report.firstObjectives['year/3/preguicoso'],
    );
  });
  it('informa somente o valor alterado e acusa uma célula ausente', () => {
    const cell = approved.bands.lord['week/3/regular'];
    const altered = { ...cell, famineHours: cell.famineHours + 1 };
    expect(differences(cell, altered)).toEqual([
      { path: ['famineHours'], before: cell.famineHours, after: cell.famineHours + 1 },
    ]);
    expect(differences({ cell }, {})).toEqual([{ path: ['cell'], before: cell, after: undefined }]);
  });
  it('conta uma carta uma vez por partida e mantém a memória entre faixas', () => {
    const day = 86_400_000 * 3;
    const card = { type: 'cardDrawn', data: { cardId: 'a' } } as const;
    const game = [
      { ...card, atMs: day },
      { ...card, atMs: 2 * day },
      { type: 'cardAnswered', atMs: 2 * day, data: { cardId: 'a' } },
      { ...card, atMs: 10 * day - 1 },
      { ...card, atMs: 10 * day },
      { type: 'storyArrived', atMs: 11 * day, data: {} },
      { type: 'storyAnswered', atMs: 12 * day, data: {} },
      { type: 'bondStirred', atMs: 13 * day, data: {} },
      { ...card, data: { cardId: 'b' }, atMs: 20 * day },
    ] as const;
    const rows = [emptyPeriod(), emptyPeriod()];
    countArrivals(game, 3, 20, rows);
    const first = { cards: 3, fresh: 1, distinct: 1, stories: 0, bonds: 0, decisions: 1 };
    const second = { cards: 2, fresh: 1, distinct: 2, stories: 1, bonds: 1, decisions: 1 };
    expect(rows).toEqual([first, second]);
    expect(rows.map(noveltyOf)).toEqual([
      { novel: 1, all: 3 },
      { novel: 3, all: 4 },
    ]);
    // Outra partida começa sem memória.
    countArrivals([{ ...card, atMs: 0 }], 3, 20, rows);
    expect(rows[0]).toMatchObject({ cards: 4, fresh: 2 });
  });
});
