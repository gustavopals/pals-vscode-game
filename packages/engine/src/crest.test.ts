import { crestFields, crestFigures, crestMetals, crestPartitions } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { crestAt, crestView, CREST_COUNT } from './crest';
import { hashText } from './hash';
import { newGame } from './test-helpers';
import { deriveViewState } from './view';

const seeds = Array.from({ length: 30_000 }, (_, index) => `semente-${index}`);
const keyOf = (seed: string) => JSON.stringify(crestView(seed));

describe('brasão do feudo', () => {
  it('é sempre o mesmo para a mesma semente, e o conjunto inteiro é distinto', () => {
    expect(crestView('pedra-alta')).toEqual(crestView('pedra-alta'));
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

  it('feudos de sementes diferentes têm brasões diferentes, com todas as peças em uso', () => {
    const counts = new Map<string, number>();
    for (const seed of seeds) {
      counts.set(keyOf(seed), (counts.get(keyOf(seed)) ?? 0) + 1);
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
    expect(crest).toEqual(crestView('brasao-e-nome'));
  });

  describe('não entrega a semente da Temporada (D-27)', () => {
    it('diz no máximo 11 bits, e a semente sorteada tem 96', () => {
      expect(Math.log2(CREST_COUNT)).toBeLessThan(11);
    });

    it('não sobra semente nem pedaço dela nas peças', () => {
      const seed = 'a1b2c3d4e5f60718293a4b5c';
      expect(keyOf(seed)).not.toContain(seed);
      expect(keyOf(seed)).not.toMatch(/\d/);
    });

    it('não diz nada sobre os bits baixos do hash de onde saem os sorteios', () => {
      // O estado comum aos fluxos é `hashText(seed)`. Se o brasão o filtrasse, conhecer o brasão
      // tornaria um resto mais provável que os outros: a proporção tem de ficar perto da metade.
      const parity = new Map<string, { odd: number; total: number }>();
      for (const seed of seeds) {
        const crest = crestView(seed);
        for (const piece of [crest.figure, crest.partition, crest.colors.field]) {
          const seen = parity.get(piece) ?? { odd: 0, total: 0 };
          parity.set(piece, {
            odd: seen.odd + (hashText(seed) & 1),
            total: seen.total + 1,
          });
        }
      }
      for (const [piece, { odd, total }] of parity) {
        expect(Math.abs(odd / total - 0.5), piece).toBeLessThan(0.04);
      }
    });
  });
});
