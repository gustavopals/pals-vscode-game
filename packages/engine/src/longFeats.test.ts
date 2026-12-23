import { chronicleTemplates, featRules, lessons, longFeats, SEASON_IDS } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { DAY_MS, YEAR_MS } from './clock';
import { countPromise, settleSiegeFeats, settleStoryFeat, turnLongFeats } from './longFeats';
import { readySiege } from './siege.test-helpers';
import { cloneState } from './state';
import { addHero, gameAt, newGame, YEAR } from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';
import { avengedRival } from './warlord';

const see = (state: GameState) => deriveViewState(state, state.lastProcessedAt);
const earned = (events: readonly GameEvent[]) =>
  events.filter((event) => event.type === 'featEarned').map((event) => event.data.id);
const feat = (state: GameState, id: string) =>
  see(state).feats!.catalog.find((entry) => entry.id === id);
/** Uma partida no meio do ano, com o resultado de cada Cerco: 0 é a Queda. */
const history = (results: (0 | 1 | 2)[], year = results.length) =>
  gameAt((year - 1) * YEAR + 80 * DAY_MS, (state) => {
    results.forEach((result, index) => {
      state.stats[`siegeResult:${index + 1}`] = result;
    });
  });
const siegeEnd = (state: GameState, rival: string | null = null) => {
  const events: GameEvent[] = [];
  settleSiegeFeats(state, rival, state.lastProcessedAt, events);
  return events;
};

describe('Feitos longos', () => {
  it('são oito, sem ponto, e cada um sai uma vez por partida', () => {
    expect(longFeats).toHaveLength(8);
    const state = history([1, 2, 1]);
    const events = siegeEnd(state);
    expect(earned(events)).toEqual(['threeWinters']);
    expect(events[0]!.text).toContain('Três vezes a neve chegou vermelha ao portão.');
    expect(siegeEnd(state)).toEqual([]);
    expect(feat(state, 'threeWinters')).toMatchObject({
      scoring: false,
      scope: 'house',
      earned: true,
      phrase: longFeats[0].phrase,
      progress: { current: 3, total: 3 },
    });
  });

  it('Três Invernos quer anos seguidos: Queda ou ano sem Cerco recomeça a conta', () => {
    expect(earned(siegeEnd(history([1, 1, 0, 1])))).toEqual([]);
    const gap = history([1, 1, 1, 1]);
    delete gap.stats['siegeResult:2'];
    expect(earned(siegeEnd(gap))).toEqual([]);
    expect(feat(gap, 'threeWinters')!.progress).toEqual({ current: 2, total: 3 });
    // O Cerco deste ano ainda não veio: a sequência segue de pé.
    expect(feat(history([1, 1], 3), 'threeWinters')!.progress!.current).toBe(2);
    expect(feat(history([1, 0], 3), 'threeWinters')!.progress!.current).toBe(0);
  });

  it('Três Vezes de Pé: três Quedas e uma vitória depois delas; é rumor até a segunda', () => {
    expect(earned(siegeEnd(history([0, 0, 0])))).toEqual([]);
    expect(earned(siegeEnd(history([0, 1, 0, 1])))).toEqual([]);
    expect(earned(siegeEnd(history([0, 1, 0, 0, 1])))).toEqual(['standingAgain']);
    expect(feat(history([0, 1]), 'standingAgain')).toBeUndefined();
    expect(feat(history([0, 0]), 'standingAgain')).toBeDefined();
  });

  it('Contas Acertadas: o rival da Queda do ano anterior cai neste Cerco', () => {
    const fought = (last: GameState['horde']['warlord']['last'], slain: number) => {
      const state = readySiege('lord', 1, 4);
      state.horde.warlord.last = last;
      if (slain > 0) state.stats['chronicle:warlordsSlain'] = slain;
      return state;
    };
    const rival = avengedRival(fought({ year: 3, result: 'fall' }, 1));
    expect(rival).not.toBeNull();
    expect(avengedRival(fought({ year: 3, result: 'fall' }, 0))).toBeNull();
    expect(avengedRival(fought({ year: 2, result: 'fall' }, 1))).toBeNull();
    expect(avengedRival(fought({ year: 3, result: 'victory' }, 1))).toBeNull();
    expect(avengedRival(fought(null, 1))).toBeNull();
    const events = siegeEnd(history([0, 1]), rival);
    expect(earned(events)).toEqual(['settledAccounts']);
    expect(events[0]!.text).toContain(`${rival} voltou para terminar o serviço.`);
  });

  it('Cadeira Cativa: cinco anos completos de casa, conferidos na virada', () => {
    const turn = (days: number) => {
      const state = gameAt(6 * YEAR);
      addHero(state, { name: 'Edda', joinedAtMs: YEAR + days * DAY_MS });
      const events: GameEvent[] = [];
      turnLongFeats(state, 6 * YEAR, events);
      return events;
    };
    expect(earned(turn(0))).toEqual(['reservedSeat']);
    expect(turn(0)[0]!.text).toContain('Edda já não pergunta onde é o seu lugar.');
    expect(earned(turn(1))).toEqual([]);
  });

  it('Quem Ouve Lembra conta Ecos e cartas de vizinho, só depois de respondidos', () => {
    const state = gameAt(8 * YEAR);
    state.council.stories.told = Array.from({ length: 9 }, (_, i) => `eco-${i}`);
    state.neighbors.letters = Array.from({ length: 4 }, (_, i) => ({
      id: `carta-${i}`,
      instanceId: `story-${i + 1}`,
      atMs: 0,
      optionId: i < 2 ? 'a' : null,
    }));
    const events: GameEvent[] = [];
    settleStoryFeat(state, 8 * YEAR, events);
    expect(events).toEqual([]);
    state.neighbors.letters[2]!.optionId = 'a';
    settleStoryFeat(state, 8 * YEAR, events);
    expect(earned(events)).toEqual(['whoListens']);
  });

  it('Palavra de Senhor: a quinta Promessa, e a partida antiga sabe desde quando conta', () => {
    const state = gameAt(5 * YEAR);
    const events: GameEvent[] = [];
    for (let i = 0; i < featRules.promisesKept; i += 1) countPromise(state, 5 * YEAR, events);
    expect(earned(events)).toEqual(['lordsWord']);
    expect(feat(gameAt(YEAR), 'lordsWord')!.description).not.toContain('Contando');
    const old = gameAt(5 * YEAR);
    old.rules.academy = 6;
    expect(feat(old, 'lordsWord')!.description).toMatch(/Contando desde o Ano 5\.$/);
  });

  it('Costume da Casa: quatro viradas; As Quatro Janelas: só quando houver lição para todas', () => {
    const state = gameAt(5 * YEAR);
    state.settlement.buildings.academy = 1;
    state.academy.learned = [{ id: 'cellars', year: 2, sinceMs: YEAR + 1, untilMs: null }];
    const events: GameEvent[] = [];
    turnLongFeats(state, 5 * YEAR, events);
    expect(earned(events)).toEqual(['houseCustom']);
    const young = gameAt(4 * YEAR);
    young.academy.learned = state.academy.learned;
    turnLongFeats(young, 4 * YEAR, events);
    expect(earned(events)).toHaveLength(1);
    // Hoje só há outono e inverno: um Feito que ninguém pode ganhar não se mostra.
    const taught = new Set(lessons.map((lesson) => lesson.season));
    expect(feat(state, 'fourWindows') !== undefined).toBe(taught.size === SEASON_IDS.length);
  });

  it('partida antiga: o que já estava feito sai junto na virada da regra, em uma linha só', () => {
    const old = gameAt(8 * YEAR - DAY_MS, (state) => {
      state.rules.academy = 9;
      [0, 0, 0, 1, 1, 1, 0, 1].forEach((result, index) => {
        state.stats[`siegeResult:${index + 1}`] = result;
      });
      addHero(state, { joinedAtMs: YEAR });
    });
    expect(see(old).feats!.catalog.some((entry) => entry.id === 'threeWinters')).toBe(false);
    expect(siegeEnd(cloneState(old))).toEqual([]);
    const { state, events } = advanceTo(old, 8 * YEAR + DAY_MS);
    const lines = events.filter((event) => event.type === 'featsRemembered');
    expect(lines).toHaveLength(1);
    expect(lines[0]!.data).toEqual({ year: 9, ids: 'threeWinters,standingAgain,reservedSeat' });
    expect(lines[0]!.text).toContain('Três Invernos, Três Vezes de Pé e Cadeira Cativa');
    const long = new Set<unknown>(longFeats.map(({ id }) => id));
    expect(earned(events).filter((id) => long.has(id))).toEqual([]);
    expect(feat(state, 'reservedSeat')!.earned).toBe(true);
    const next = advanceTo(state, 9 * YEAR + DAY_MS);
    expect(next.events.filter((event) => event.type === 'featsRemembered')).toEqual([]);
  });

  it('nada deles aparece no Ano 1, e nenhum muda a pontuação', () => {
    const catalog = see(newGame()).feats!.catalog.map((entry) => entry.id);
    expect(longFeats.filter(({ id }) => catalog.includes(id))).toEqual([]);
    const plain = history([1, 1, 1]);
    const rich = cloneState(plain);
    for (const { id } of longFeats) rich.stats[`house:${id}`] = 1;
    const score = (state: GameState) =>
      advanceTo(state, 3 * YEAR_MS).events.find((event) => event.type === 'yearEnded')!.data;
    expect(score(rich)).toEqual(score(plain));
    expect(chronicleTemplates.featEarned).toContain('{feito}');
  });
});
