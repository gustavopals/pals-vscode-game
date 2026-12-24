import {
  academyRules,
  balance,
  vowRules,
  BUILDING_IDS,
  buildings,
  DIFFICULTY_IDS,
  objectives,
  SCENARIO_IDS,
  startingTiles,
  UNIT_IDS,
} from '@lotg/content';

import { generateHexMap } from './hexmap';
import { scriptedRaidsAfter } from './raids';
import type { BuildingId, GameCreationSettings, GameState, UnitId } from './types';
import { amountsToMilli, assertTimeScale, realToGameMs } from './units';
import { wallFullHp } from './wall';

/** Cópia profunda: o estado é JSON puro, sem datas, mapas ou funções. */
export function cloneState(state: GameState): GameState {
  return JSON.parse(JSON.stringify(state)) as GameState;
}

/** Estado inicial reproduzível de um feudo: mesma semente e mesmas escolhas, mesmo estado. */
export function createInitialState(seed: string, settings: GameCreationSettings): GameState {
  assertTimeScale(settings.timeScale);
  if (!DIFFICULTY_IDS.includes(settings.difficulty)) {
    throw new Error(`Dificuldade desconhecida: ${String(settings.difficulty)}.`);
  }
  const scenario = settings.scenario ?? 'standard';
  if (!SCENARIO_IDS.includes(scenario)) {
    throw new Error(`Cenário desconhecido: ${String(scenario)}.`);
  }
  // O Celeiro, o Armazém, a Torre de Vigia, a Paliçada, a Taverna e a Guilda nascem no nível 0: ainda não
  // foram construídos.
  const levels = Object.fromEntries(
    BUILDING_IDS.map((id) => [id, buildings[id].initialLevel]),
  ) as Record<BuildingId, number>;

  return {
    schemaVersion: 55,
    rules: {
      renown: 1,
      memory: 1,
      bonds: 1,
      bell: 1,
      siege: 1,
      years: 1,
      neighbors: 1,
      academy: academyRules.firstYear,
    },
    academy: { active: null, learned: [], evenings: null, families: 0, company: null },
    years: { lived: [], next: null },
    neighbors: { letters: [], regard: {} },
    bell: {
      envelope: settings.bellEnvelope ?? null,
      sheets: [],
      order: null,
      endedYear: null,
      scenes: 0,
    },
    promise: null,
    // A primeira cena nasce com a partida; a linha dela na Crônica sai quando o tempo anda.
    firstNight: settings.firstNight
      ? { scenes: [{ id: 'stake', arrivedAtMs: 0, optionId: null, answeredAtMs: null }] }
      : null,
    // A criação conta como a primeira ordem.
    gates: settings.gates ? { lastOrderAtMs: 0, noSiege: false, closure: null } : null,
    offering: null,
    vows: {
      year: 1,
      taken: [],
      nextTaken: null,
      closesAtMs: realToGameMs(vowRules.choiceWindowRealMs, settings.timeScale),
    },
    seed,
    settings: {
      settlementName: settings.settlementName,
      timezone: settings.timezone,
      vigilHourLocal: settings.vigilHourLocal,
      difficulty: settings.difficulty,
      timeScale: settings.timeScale,
      realOriginMs: settings.realOriginMs ?? 0,
      vigil: {
        hourLocal: settings.vigilHourLocal,
        utcOffsetMinutes: settings.vigil?.utcOffsetMinutes ?? 0,
        timezoneResolved: settings.vigil?.timezoneResolved ?? false,
      },
    },
    migratedAtMs: null,
    clock: { gameTimeMs: 0, yearStartMs: 0, year: 1 },
    lastProcessedAt: 0,
    rng: {},
    ids: { outpost: 0 },
    settlement: {
      name: settings.settlementName,
      resources: amountsToMilli(balance.initial.resources),
      accumulators: { food: 0, wood: 0, stone: 0, gold: 0, iron: 0 },
      population: { villagers: balance.initial.villagers },
      workers: { farm: 0, lumberMill: 0, quarry: 0, goldMine: 0 },
      buildings: levels,
      relics: [],
      constructionQueues: Array.from({ length: balance.construction.queues }, () => null),
      wall: { hp: wallFullHp(levels.palisade) },
      wallRepair: null,
      militia: null,
      reconstructionUntilMs: null,
      planned: [],
      recruitmentQueue: [],
      famine: null,
      lastFamine: null,
      cold: null,
      wasted: { food: 0, wood: 0, stone: 0, gold: 0, iron: 0 },
      craftExperience: { farm: 0, lumberMill: 0, quarry: 0, goldMine: 0 },
      craftMasteredYear: { farm: 0, lumberMill: 0, quarry: 0, goldMine: 0 },
      adaptation: [],
      // A moral nasce na base e é recalculada na primeira virada de dia (GDD §5.7).
      morale: balance.morale.base,
      moraleEffects: [],
      injured: [],
      masters: [],
      mastersWaiting: [],
      weapons: 0,
      forge: null,
    },
    council: {
      bonuses: { smithySpeed: null, smithyBatch: null, repairDiscount: null, revealedRaidId: null },
      pending: [],
      flags: {},
      marks: [],
      stories: { open: [], told: [], nextAtMs: 0 },
      seenThisYear: [],
      seenLastYear: [],
      // A primeira audiência do Conselho é um intervalo depois da fundação (GDD §7.1).
      nextDrawAtMs: balance.council.drawIntervalDays * balance.calendar.dayMs,
      scheduled: [],
      delayed: [],
      expired: [],
    },
    // O Covil de Lobos está ativo desde o primeiro dia, e a Ameaça começa em zero (GDD §8.2).
    map: {
      outposts: [],
      ...generateHexMap(seed, [], scenario),
      tiles: Object.fromEntries(
        startingTiles.map((tile) => [
          tile.id,
          { type: tile.type, threatActive: tile.threatActive },
        ]),
      ),
      threat: 0,
      // Nenhum destino revelado: os que aparecem por descoberta esperam uma expedição.
      discovered: [],
      expeditionUnlocks: {},
    },
    // A incursão do roteiro do ano 1 nasce marcada; as outras são sorteadas pela Ameaça.
    siege: null,
    horde: {
      scheduledRaids: scriptedRaidsAfter(0),
      lastFormationSeen: null,
      previousYearFormation: null,
      wavePlan: null,
      omens: [],
      sabotages: { attempts: 0, successes: 0, alerted: false },
      warlord: { generation: 1, sinceYear: 1, encounters: 0, last: null, slainYear: null },
    },
    // Nenhum herói no começo: o primeiro chega por uma carta do Conselho (GDD §9.1).
    // A Taverna ainda não existe: nenhum candidato, nenhuma rotação marcada, nenhum festival.
    guild: {
      heroes: [],
      bonds: [],
      arriving: [],
      // Nenhum item achado ainda: o arsenal nasce vazio.
      inventory: [],
      wageArrears: null,
      lastWageArrears: null,
      tavernOffers: [],
      tavern: { extraOffer: false, nextRotationAtMs: null, festival: null, lastFestivalAtMs: null },
      // A Guilda dos Aventureiros ainda não existe: nenhuma expedição, nenhum relatório.
      expeditions: [],
      reports: [],
    },
    // O Mercado ainda não existe: os preços nascem na base e só andam depois de ele ser erguido.
    market: {
      effects: [],
      prices: { ...balance.market.basePrice },
      previousPrices: { ...balance.market.basePrice },
      quoteDay: 0,
      tradedToday: { food: 0, wood: 0, stone: 0, iron: 0 },
      caravans: [],
    },
    // Nenhum soldado, nenhum lote no Quartel (que nasce no nível 0).
    army: {
      campaign: null,
      units: Object.fromEntries(UNIT_IDS.map((id) => [id, 0])) as Record<UnitId, number>,
      training: null,
      formations: [],
      activeFormationId: null,
      reports: [],
      preview: null,
    },
    objectives: {
      active: objectives.slice(0, balance.objectives.maxActive).map((objective) => objective.id),
      completed: [],
    },
    stats: {},
  };
}
