import { balance, DIFFICULTY_IDS, WING_IDS, type DifficultyId } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import {
  alertHordeFortress,
  applyWaveSabotage,
  observeFormation,
  revealOmen,
  settleHordeTiles,
} from './hordePlan';
import { currentShape } from './migrations';
import { AUTUMN, DAY, gameAt, YEAR } from './test-helpers';
import type { GameState } from './types';
import { previewBattle, type EnemyGuessPosts } from './warCouncil';
import { previewInputFor } from './warCouncilOrders';
import { siegeYard } from './siege.test-helpers';

/** ADR 0026: a fera ocupa mais de um lugar na onda, e em Rei de Ferro a Horda cresce por vitória. */
const NEVER = 99;
const PLACES: Record<string, number> = { ogre: 2, troll: 3 };

function horde(seed: number, difficulty: DifficultyId, year: number, rule: number, wins = 0) {
  const at = (year - 1) * YEAR + AUTUMN;
  const state = gameAt(at, (draft) => {
    draft.settings.difficulty = difficulty;
    draft.rules.siege = rule;
    for (let past = 1; past < year; past += 1)
      draft.stats[`siegeResult:${past}`] = past <= wins ? 1 : 0;
  });
  state.seed = `feras-${seed}`;
  settleHordeTiles(state, at, []);
  return state;
}
const waves = (state: GameState) => state.horde.wavePlan!.waves;
const size = (state: GameState) =>
  waves(state).map((wave) => wave.composition.reduce((sum, post) => sum + post.count, 0));
/** A 1ª e a 3ª onda não têm feras: nelas o tamanho é a conta dos lugares. */
const outer = (state: GameState) => [size(state)[0], size(state)[2]];
const sabotageAll = (state: GameState) => {
  for (const wave of [1, 2, 3] as const)
    applyWaveSabotage(state, wave, state.lastProcessedAt, [], 'e');
  alertHordeFortress(state, state.lastProcessedAt, [], 'e');
};
const ruleless = (state: GameState) => ({ ...state, rules: { ...state.rules, siege: 0 } });

describe('o Ano 1 e a partida antes do ano de regra não mudam', () => {
  it.each(DIFFICULTY_IDS)(
    '%s: ondas, sabotagem e sorteios do Ano 1 são os mesmos',
    (difficulty) => {
      for (let seed = 0; seed < 40; seed += 1) {
        const [now, old] = [horde(seed, difficulty, 1, 1), horde(seed, difficulty, 1, NEVER)];
        expect(ruleless(now)).toEqual(ruleless(old));
        for (const state of [now, old]) {
          sabotageAll(state);
          observeFormation(state, [{ unit: 'archer', count: 12 }], state.lastProcessedAt);
        }
        expect(ruleless(now)).toEqual(ruleless(old));
        // O Cerco vencido neste inverno não engorda a onda que ainda se reduz.
        now.stats['siegeResult:1'] = 2;
        applyWaveSabotage(now, 1, now.lastProcessedAt, [], 'e');
        applyWaveSabotage(old, 1, old.lastProcessedAt, [], 'e');
        expect(waves(now)).toEqual(waves(old));
      }
    },
  );

  it('a Temporada inteira (Senhor, 3×) sai idêntica, do outono à virada do ano', () => {
    const play = (rule: number) => {
      const start = siegeYard('lord', 3);
      start.rules.siege = rule;
      return advanceTo(start, YEAR);
    };
    const [now, old] = [play(1), play(NEVER)];
    expect(now.state.stats['siegeResult:1']).toBeDefined();
    expect(now.events).toEqual(old.events);
    expect(ruleless(now.state)).toEqual(ruleless(old.state));
  });

  it('quem migrou no Ano 4 tem as ondas de antes, e a regra nova na virada', () => {
    const old = horde(3, 'ironKing', 4, NEVER);
    expect(ruleless(horde(3, 'ironKing', 4, 5))).toEqual(ruleless(old));
    expect(waves(horde(3, 'ironKing', 4, 4))).not.toEqual(waves(old));
  });
});

describe('do Ano 2 em diante, o Ogro ocupa 2 lugares e o Troll, 3', () => {
  it.each(['peasant', 'lord'] as const)(
    '%s: mesmos postos e sorteios, só a conta das feras',
    (d) => {
      const seen = new Set<string>();
      for (const year of [2, 3, 6]) {
        for (let seed = 0; seed < 40; seed += 1) {
          const [now, old] = [horde(seed, d, year, 1), horde(seed, d, year, NEVER)];
          expect(now.rng).toEqual(old.rng);
          const expected = waves(old).map((wave) => ({
            ...wave,
            composition: wave.composition.map((post) => {
              seen.add(post.unit);
              return {
                ...post,
                count: Math.max(1, Math.floor(post.count / (PLACES[post.unit] ?? 1))),
              };
            }),
          }));
          expect(waves(now)).toEqual(expected);
          expect(currentShape(now, '')).toBeNull();

          // Sabotar não devolve as feras: a redução parte da conta nova.
          const before = size(now);
          sabotageAll(now);
          expect(size(now)[1]).toBe(
            Math.max(waves(now)[1]!.composition.length, Math.floor((before[1]! * 85) / 100)),
          );
          expect(currentShape(now, '')).toBeNull();
        }
      }
      expect([...seen]).toEqual(expect.arrayContaining(['ogre', 'troll', 'wolf', 'raider']));
    },
  );

  it('o presságio e a prévia dizem a contagem nova', () => {
    const state = siegeYard('lord', 1, 2);
    const seed = Array.from({ length: 40 }, (_, index) => index).find((index) =>
      waves(horde(index, 'lord', 2, 1))[1]!.composition.some((post) => post.unit === 'troll'),
    )!;
    state.horde = horde(seed, 'lord', 2, 1).horde;
    const wave = waves(state)[1]!;
    revealOmen(state, wave, state.lastProcessedAt, []);
    expect(state.horde.omens.at(-1)!.reveals).toEqual(wave.composition);
    const { enemy } = previewInputFor(state, state.army.formations[0]!, 2);
    for (const post of wave.composition)
      expect(enemy[post.wing][post.line]).toMatchObject({ unit: post.unit, count: post.count });
  });

  it('na prévia, um posto desconhecido da onda conta lugares; numa incursão, soldados', () => {
    const state = siegeYard('lord', 1, 2);
    const input = previewInputFor(state, state.army.formations[0]!, 2);
    expect(input.wavePlaces).toBe(true);
    const enemy = Object.fromEntries(
      WING_IDS.map((wing) => [wing, { front: { kind: 'unknown', count: 12 }, back: null }]),
    ) as EnemyGuessPosts;
    const guess = (unit: 'ogre' | 'troll' | 'wolf', from = input) =>
      previewBattle({ ...from, enemy, mix: { [unit]: 1 }, runs: 2 }).enemy.map(
        (post) => post.count,
      );
    expect(guess('ogre')).toEqual([6, 6, 6]);
    expect(guess('troll')).toEqual([4, 4, 4]);
    expect(guess('wolf')).toEqual([12, 12, 12]);
    state.rules.siege = 3;
    const old = previewInputFor(state, state.army.formations[0]!, 2);
    expect(old.wavePlaces).toBeUndefined();
    expect(guess('troll', old)).toEqual([12, 12, 12]);
  });
});

describe('em Rei de Ferro, os 10% contam Cercos vencidos', () => {
  it('conta só as vitórias dos anos anteriores; nas outras, os anos', () => {
    // Ano 6: ⌊⌊40·g⌋·13/10⌋ na 1ª; na 3ª, ⌊⌊80·g⌋·13/10⌋ e o chefe além.
    expect([0, 2, 5].map((wins) => outer(horde(1, 'ironKing', 6, 1, wins)))).toEqual([
      [52, 105],
      [62, 125],
      [78, 157],
    ]);
    // Vencer sempre dá a Horda de antes: nunca fica maior do que já era.
    expect(outer(horde(1, 'ironKing', 6, 1, 5))).toEqual(outer(horde(1, 'ironKing', 6, NEVER)));
    for (const difficulty of ['peasant', 'lord'] as const)
      expect(outer(horde(1, difficulty, 6, 1, 0))).toEqual(outer(horde(1, difficulty, 6, 1, 5)));
    expect(balance.difficulties.ironKing.description).toContain(
      'A Horda volta maior contra quem a venceu.',
    );
  });

  it('o avanço dividido dá o mesmo estado, com a regra nova em Rei de Ferro', () => {
    const start = siegeYard('ironKing', 3, 3);
    const end = 3 * YEAR + DAY;
    const whole = advanceTo(start, end);
    const half = advanceTo(start, 2 * YEAR + AUTUMN + 30 * DAY);
    const rest = advanceTo(half.state, end);
    expect(rest.state).toEqual(whole.state);
    expect([...half.events, ...rest.events]).toEqual(whole.events);
  });
});
