import { describe, expect, it } from 'vitest';

import { hashText } from './hash';
import { generateHexMap } from './hexmap';
import { currentShape } from './migrations';
import { seedStream } from './random';
import { isSecretSeed, seededNumber, sha256Words } from './secretSeed';
import { createInitialState } from './state';
import { settings } from './test-helpers';

const SEED = `t2-${'0123456789abcdef'.repeat(3)}`;
const hex = (words: number[]) => words.map((word) => word.toString(16).padStart(8, '0')).join('');

describe('semente secreta da Temporada (S-1)', () => {
  it('o SHA-256 bate com o padrão, nas bordas de bloco e com acento', () => {
    // Calculados fora do motor (hashlib do Python); os dois primeiros são os do FIPS 180-4.
    const known: [string, string][] = [
      ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
      ['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
      ['a'.repeat(55), '9f4390f8d30c2dd92ec9f095b65e2b9ae9b0a925a5258e241c9f1e910f734318'],
      ['a'.repeat(56), 'b35439a4ac6f0948b6d6f9e3c6af0f5f590ce20f1bde7090ef7970686ec6738a'],
      ['a'.repeat(63), '7d3e74a05d7db15bce4ad9ec0658ea98e3f06eeecf16b4c6fff2da457ddc2f34'],
      ['a'.repeat(64), 'ffe054fe7ae0cb6dc65c3af9b61d5209f439851db43d0ba5997337df154668eb'],
      ['a'.repeat(119), '31eba51c313a5c08226adf18d4a359cfdfd8d2e816b13f4af952f7ea6584dcfb'],
      ['a'.repeat(200), 'c2a908d98f5df987ade41b5fce213067efbcc21ef2240212a41e54b5e7c28ae5'],
      ['Pão, névoa e 🐺', '7b5b1f69f132ac13f60f8c4863f4e3e3d62e7ce41b818dbf59598772c2d93293'],
    ];
    for (const [text, digest] of known) {
      expect(hex(sha256Words(text)), text).toBe(digest);
    }
  });

  it('só a forma exata é secreta; as sementes antigas e as dos jogadores seguem iguais', () => {
    expect(isSecretSeed(SEED)).toBe(true);
    for (const seed of [
      'pedra-alta',
      'a1b2c3d4e5f6a1b2c3d4e5f6',
      't2-',
      `${SEED}0`,
      SEED.toUpperCase(),
    ]) {
      expect(isSecretSeed(seed)).toBe(false);
      expect(seededNumber(seed, 'map:1,0')).toBe(hashText(`${seed}:map:1,0`));
    }
  });

  it('cada assunto tem o seu segredo: o número do mapa não dá o estado de nenhum fluxo', () => {
    expect(seedStream(SEED, 'council')).toEqual([975591623, 58683815, 3998348778, 301284019]);
    // Com o FNV, dois textos de mesmo hash de semente dariam os mesmos fluxos. Aqui não há 32 bits
    // no meio: o fluxo não é função de `hashText(semente)`.
    expect(seedStream(SEED, 'council')).not.toEqual(seedStream(SEED, 'horde'));
  });

  it('a mesma semente repete a mesma terra, e o estado passa pela guarda de forma', () => {
    expect(generateHexMap(SEED, [])).toEqual(generateHexMap(SEED, []));
    expect(generateHexMap(SEED, [])).not.toEqual(generateHexMap(SEED.replace(/f$/, 'e'), []));
    const state = createInitialState(SEED, settings);
    expect(currentShape(JSON.parse(JSON.stringify(state)), '')).toBeNull();
  });

  it('os terrenos seguem os pesos do cenário', () => {
    const count = new Map<string, number>();
    let total = 0;
    for (let index = 0; index < 60; index += 1) {
      const seed = `t2-${index.toString(16).padStart(48, '0')}`;
      for (const { terrain, site } of Object.values(generateHexMap(seed, []).hexes)) {
        if (site === undefined) {
          count.set(terrain, (count.get(terrain) ?? 0) + 1);
          total += 1;
        }
      }
    }
    // Nenhum terreno some nem domina: a redução a 100 não estraga a conta larga.
    for (const [terrain, times] of count) {
      expect(times / total, terrain).toBeGreaterThan(0.01);
      expect(times / total, terrain).toBeLessThan(0.6);
    }
  });
});
