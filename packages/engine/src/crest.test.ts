import { crestFields, crestFigures, crestMetals, crestPartitions } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { crestAt, crestView, CREST_COUNT } from './crest';
import { newGame } from './test-helpers';
import { deriveViewState } from './view';

// Fundações em segundos seguidos, o caso mais parecido entre si.
const origins = Array.from({ length: 30_000 }, (_, index) => 1_797_860_000_000 + index * 1_000);
const keyOf = (foundedAtMs: number) => JSON.stringify(crestView(foundedAtMs));

describe('brasão do feudo', () => {
  it('é sempre o mesmo para a mesma fundação, e o conjunto inteiro é distinto', () => {
    expect(crestView(1_797_860_000_000)).toEqual(crestView(1_797_860_000_000));
    const all = Array.from({ length: CREST_COUNT }, (_, index) => JSON.stringify(crestAt(index)));
    expect(new Set(all).size).toBe(CREST_COUNT);
  });

  it('a figura é sempre de metal e a segunda cor nunca repete a do campo nem a da figura', () => {
    for (let index = 0; index < CREST_COUNT; index += 1) {
      const { colors, partition, figure, description } = crestAt(index);
      expect(Object.keys(crestFields)).toContain(colors.field);
      expect(Object.keys(crestMetals)).toContain(colors.figure);
      expect(Object.keys(crestPartitions)).toContain(partition);
      expect(Object.keys(crestFigures)).toContain(figure);
      expect(new Set([colors.field, colors.second, colors.figure]).size).toBe(3);
      expect(description).not.toMatch(/[{}]/);
    }
  });

  it('feudos fundados em instantes diferentes têm brasões diferentes, com todas as peças em uso', () => {
    const counts = new Map<string, number>();
    for (const origin of origins) {
      counts.set(keyOf(origin), (counts.get(keyOf(origin)) ?? 0) + 1);
    }
    expect(counts.size).toBe(CREST_COUNT);
    // Nenhum brasão domina: a média é 20 por brasão nesta amostra.
    expect(Math.max(...counts.values())).toBeLessThan(60);
  });

  it('renomear o feudo não troca o brasão, e a visão não muda o estado', () => {
    const state = newGame('brasao-e-nome');
    const before = JSON.stringify(state);
    const crest = deriveViewState(state, 0).settlement.crest;
    expect(JSON.stringify(state)).toBe(before);
    const renamed = { ...state, settlement: { ...state.settlement, name: 'Vale Fundo' } };
    expect(deriveViewState(renamed, 0).settlement.crest).toEqual(crest);
    expect(crest).toEqual(crestView(state.settings.realOriginMs));
  });

  it('não depende da semente, que na Temporada é secreta até o fecho (D-27)', () => {
    const crestOf = (seed: string) => deriveViewState(newGame(seed), 0).settlement.crest;
    expect(crestOf('semente-secreta')).toEqual(crestOf('outra-semente'));
  });
});
