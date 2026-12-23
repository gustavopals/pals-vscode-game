import {
  balance,
  BUILDING_IDS,
  DIFFICULTY_IDS,
  ENEMY_IDS,
  EXPEDITION_OUTCOME_IDS,
  HERO_CLASS_IDS,
  HERO_GENDER_IDS,
  HERO_STATUS_IDS,
  HERO_TRAIT_IDS,
  ITEM_RARITY_IDS,
  itemRarities,
  items,
  namedHeroes,
  POSTURE_IDS,
  MARKET_RESOURCE_IDS,
  MASTER_IDS,
  PRODUCTION_BUILDING_IDS,
  WAR_RAID_SIZE_IDS,
  RESOURCE_IDS,
  TILE_TYPE_IDS,
  UNIT_IDS,
  LINE_IDS,
  units,
  WING_IDS,
  HORDE_UNIT_IDS,
} from '@lotg/content';

import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { applyCommand } from './commands';
import { CATALOG, eligibleCards } from './council';
import { nextId } from './ids';
import { deliverMaster } from './masterTurn';
import {
  CURRENT_SCHEMA_VERSION,
  currentShape,
  type MigrationChain,
  migrateState,
  migrateWith,
  migrationSteps,
  StateMigrationError,
} from './migrations';
import { natural, type Shape } from './migrations/shape';
import { v1ToV2 } from './migrations/v1';
import { stateV2, v2ToV3 } from './migrations/v2';
import { stateV3, v3ToV4 } from './migrations/v3';
import { stateV4, v4ToV5 } from './migrations/v4';
import { stateV5, v5ToV6 } from './migrations/v5';
import { stateV6, v6ToV7 } from './migrations/v6';
import { stateV7, v7ToV8 } from './migrations/v7';
import { stateV8, v8ToV9 } from './migrations/v8';
import { stateV9, v9ToV10 } from './migrations/v9';
import { stateV10, v10ToV11 } from './migrations/v10';
import { stateV11, v11ToV12 } from './migrations/v11';
import { stateV12 } from './migrations/v12';
import {
  idsShape,
  RNG_FIXED_STREAMS_V13,
  RNG_STREAM_FAMILIES_V13,
  rngShape,
} from './migrations/v13';
import {
  HERO_CLASS_IDS_V14,
  HERO_MAX_LEVEL_V14,
  HERO_ROSTER_CAP_V14,
  HERO_GENDER_FROM_V14,
  HERO_TRAIT_IDS_V14,
} from './migrations/v14';
import { HERO_ARRIVING_CAP_V15, HERO_GENDER_IDS_V15 } from './migrations/v15';
import { BUILDING_IDS_V16, RNG_FIXED_STREAMS_V16, TAVERN_OFFERS_CAP_V16 } from './migrations/v16';
import {
  BUILDING_IDS_V17,
  CROSSROADS_DECIDERS_V17,
  EXPEDITION_LOG_CAP_V17,
  EXPEDITION_LOG_OUTCOMES_V17,
  EXPEDITION_REPORTS_CAP_V17,
  EXPEDITION_SLOTS_CAP_V17,
  EXPEDITION_TEAM_CAP_V17,
  EXPEDITION_VARIANTS_V17,
  HERO_STATUS_IDS_V17,
  POSTURE_IDS_V17,
} from './migrations/v17';
import { EXPEDITION_LESSON_KINDS_V19 } from './migrations/v19';
import { EXPEDITION_LESSON_KINDS_V20, MARKET_BASE_PRICES_V21 } from './migrations/v20';
import { BUILDING_IDS_V21, MARKET_RESOURCE_IDS_V21, RNG_FIXED_STREAMS_V21 } from './migrations/v21';
import { CARAVAN_SLOTS_CAP_V22, HERO_STATUS_IDS_V22 } from './migrations/v22';
import { MASTER_IDS_V23, MASTERS_CAP_V23, PRODUCTION_BUILDING_IDS_V23 } from './migrations/v23';
import {
  CARAVAN_MAX_UNITS_V24,
  CARAVAN_SLOTS_BY_LEVEL_V24,
  CARAVAN_TRIP_MS_V24,
  DAILY_VOLUME_PER_LEVEL_V24,
  DAY_MS_V24,
} from './migrations/v24';
import {
  IRON_BASE_PRICE_V25,
  IRON_PRICE_CEILING_V25,
  IRON_PRICE_FLOOR_V25,
  MARKET_RESOURCE_IDS_V25,
  RESOURCE_IDS_V25,
} from './migrations/v25';
import { BUILDING_IDS_V26, FORGE_BATCH_MAX_V26 } from './migrations/v26';
import {
  BATTLE_ENDINGS_V30,
  BATTLE_FACTORS_V30,
  BATTLE_OUTCOMES_V30,
  BATTLE_REPORTS_CAP_V30,
  HERO_CLASS_IDS_V30,
  HORDE_UNIT_IDS_V30,
} from './migrations/v30';
import { PREVIEW_RUNS_V31, WALL_HP_BY_LEVEL_V32 } from './migrations/v31';
import { WAR_SCRIPTED_RAIDS_V33 } from './migrations/v32';
import { BATTLE_FACTOR_IDS, buildBattleReport } from './battleReport';
import { fightBattle } from './battleTurn';
import {
  FORMATION_NAME_MAX_V29,
  FORMATIONS_CAP_V29,
  LINE_IDS_V29,
  POST_MAX_V29,
  UNIT_LINE_V29,
  WING_IDS_V29,
} from './migrations/v29';
import {
  ARMY_CAP_PER_LEVEL_V28,
  BUILDING_IDS_V28,
  TRAINING_BATCH_MAX_V28,
  UNIT_IDS_V28,
} from './migrations/v28';
import {
  DURABILITY_V27,
  FORGE_BATCH_MAX_V27,
  INVENTORY_CAP_V27,
  ITEM_RARITY_V27,
} from './migrations/v27items';
import { entityStream, nextInt, RNG_STREAM_FAMILIES, RNG_STREAMS } from './random';
import { scriptedRaidsAfter } from './raids';
import { famineDesertionPace, famineDesertionsOwedAt } from './morale';
import {
  accept,
  addHero,
  barracksYard,
  palisadeScenario,
  wallSite,
  saveFormationOrder,
  caravanEscortScenario,
  caravanScenario,
  marketDayScenario,
  masterOrder,
  mastersScenario,
  masterWaitingScenario,
  command,
  eventsOfType,
  famineSince,
  gameAt,
  giveItem,
  heroInjuredScenario,
  smithyStall,
  HOUR,
  MINUTE,
  newGame,
  runWeekScenario,
} from './test-helpers';
import { nextEventAt } from './timeline';
import type { ExpeditionLessonKind, GameEvent, GameState } from './types';
import { fixtures, read, migrated } from './migration-test-helpers';
import { deriveViewState } from './view';

const DAY_REAL = 24 * HOUR;

/** Um estado gravado que o teste pode estragar à vontade. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Draft = Record<string, any>;

const named = (name: string) => {
  const found = fixtures.find((fixture) => fixture.name === name);
  if (found === undefined) {
    throw new Error(`Falta o retrato ${name}.`);
  }
  return found;
};

/** Os campos que o passo 17 → 18 põe em cada registro do percurso de uma expedição. */
const LOG_FIELDS_V18 = [
  'xp',
  'harm',
  'leveled',
  'found',
  'revealed',
  'cleared',
  'rescued',
  'lootLost',
] as const;

/**
 * Os contadores de um estado migrado sem a marca do ensaio do dia 6: o passo 34 → 35 (V4G-T1) a
 * grava quando a partida antiga já teve a tentativa, e os passos anteriores não mexem no resto.
 */
function statsBeforeVigil(state: { stats: Record<string, unknown> }): Record<string, unknown> {
  const rest = { ...state.stats };
  delete rest.vigilRehearsalMarked;
  return rest;
}

/** Forma da Taverna antes do recrutador (36 → 37), nas comparações históricas. */
function tavernBeforeExtraOffer(state: GameState): Record<string, unknown> {
  // Segunda junção: projeta só o campo posterior, sem mudar a guarda ou os retratos antigos
  // (docs/balance-v0.4.md, seção "Segunda junção").
  const tavern: Record<string, unknown> = { ...state.guild.tavern };
  delete tavern.extraOffer;
  return tavern;
}

/** Tira de um estado, no lugar, a composição de cada incursão marcada (passo 32 → 33, V4E-T2.2). */
function stripComposition(copy: Draft): void {
  // Fase B: a projeção histórica também retira a Capela.
  delete copy.settlement?.buildings?.chapel;
  delete copy.settlement?.buildings?.academy;
  delete copy.settlement?.relics;
  delete copy.horde?.previousYearFormation;
  delete copy.vows;
  delete copy.rules;
  delete copy.offering;
  delete copy.promise;
  delete copy.council?.marks;
  delete copy.council?.stories;
  delete copy.horde?.warlord;
  delete copy.bell;
  delete copy.years;
  delete copy.neighbors;
  delete copy.academy;
  delete copy.firstNight;
  delete copy.gates;
  delete copy.council?.seenLastYear;
  delete copy.guild?.bonds;
  delete copy.stats?.renownRecord;
  // Terceira junção: comparações com formas anteriores removem só os campos posteriores.
  delete copy.army?.campaign;
  delete copy.council?.bonuses;
  if (copy.settlement?.forge !== null && copy.settlement?.forge !== undefined)
    delete copy.settlement.forge.extra;
  for (const queue of copy.settlement?.constructionQueues ?? []) {
    if (queue !== null) delete queue.costPaid;
  }
  delete copy.siege;
  delete copy.settlement?.militia;
  delete copy.settlement?.reconstructionUntilMs;
  delete copy.market?.effects;
  delete copy.guild?.tavern?.extraOffer;
  delete copy.horde?.sabotages;
  delete copy.map?.expeditionUnlocks;
  if (copy.schemaVersion >= 46 && copy.map && Object.hasOwn(copy.map, 'outposts')) {
    expect(copy.map.outposts).toEqual([]);
    expect(copy.ids.outpost).toBe(0);
  }
  delete copy.map?.outposts;
  delete copy.ids?.outpost;
  delete copy.map?.hexes;
  delete copy.map?.radius;
  delete copy.map?.scenario;
  for (const occurrence of [...(copy.council?.pending ?? []), ...(copy.council?.delayed ?? [])]) {
    delete occurrence.heroes;
  }
  delete copy.settings.realOriginMs;
  delete copy.settings.vigil;
  // O passo 34 → 35 registra a tentativa do ensaio que a versão antiga já fez (V4G-T1).
  delete (copy as { stats?: Record<string, unknown> }).stats?.vigilRehearsalMarked;
  delete copy.horde?.lastFormationSeen;
  delete copy.horde?.wavePlan;
  delete copy.horde?.omens;
  delete copy.map?.tiles?.raiderCamp;
  delete copy.map?.tiles?.hordeFortress;
  const horde = (copy as { horde?: { scheduledRaids?: Array<Record<string, unknown>> } }).horde;
  if (horde?.scheduledRaids === undefined) {
    return;
  }
  // E as incursões-batalha do roteiro que o passo marca para quem está na antecedência (T2.4).
  horde.scheduledRaids = horde.scheduledRaids.filter(
    (raid) => !WAR_SCRIPTED_RAIDS_V33.some((war) => war.id === raid.id),
  );
  for (const raid of horde.scheduledRaids) {
    delete raid.composition;
  }
}

/** Tira de um estado, no lugar, o que o passo 27 → 28 acrescenta: o Quartel (nível 0) e o exército. */
function stripArmy(copy: Draft): void {
  delete copy.army;
  if (copy.settlement !== undefined) {
    delete copy.settlement.buildings?.barracks;
    // E a muralha, do passo 31 → 32 (V4E-T1.2).
    delete copy.settlement.wall;
    delete copy.settlement.wallRepair;
  }
  // E a composição de cada incursão marcada, do passo 32 → 33 (V4E-T2.2).
  stripComposition(copy);
}

/**
 * Tira de um estado, no lugar, o que o passo 26 → 27 acrescenta: a condição de cada item (em
 * qualquer lugar do estado) e o tipo do lote da forja.
 */
function stripRepair(copy: Draft): void {
  stripArmy(copy);
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      node.forEach(walk);
    } else if (typeof node === 'object' && node !== null) {
      const entry = node as Record<string, unknown>;
      if (typeof entry.defId === 'string') {
        delete entry.condition;
      }
      Object.values(entry).forEach(walk);
    }
  };
  walk(copy);
  if (copy.settlement?.forge) {
    delete copy.settlement.forge.kind;
  }
}

/**
 * Tira de um estado, no lugar, o que o passo 25 → 26 acrescenta: o Ferreiro (nível 0), as armas e
 * a forja.
 */
function stripSmithy(copy: Draft): void {
  stripRepair(copy);
  if (copy.settlement !== undefined) {
    delete copy.settlement.buildings?.smithy;
    delete copy.settlement.weapons;
    delete copy.settlement.forge;
  }
}

/**
 * Tira de um estado, no lugar, o que o passo 24 → 25 acrescenta: o ferro no estoque, no
 * acumulador, no desperdício, no Mercado e nas quantidades de cada expedição.
 */
function stripIron(copy: Draft): void {
  stripSmithy(copy);
  for (const field of ['resources', 'accumulators', 'wasted']) {
    if (copy.settlement?.[field] !== undefined) {
      delete copy.settlement[field].iron;
    }
  }
  for (const field of ['prices', 'previousPrices', 'tradedToday']) {
    if (copy.market?.[field] !== undefined) {
      delete copy.market[field].iron;
    }
  }
  for (const journey of [
    ...((copy.guild?.expeditions ?? []) as Draft[]),
    ...((copy.guild?.reports ?? []) as Draft[]),
  ]) {
    for (const entry of (journey.log ?? []) as Draft[]) {
      if (entry.gained !== undefined) {
        delete entry.gained.iron;
      }
    }
    if (journey.loot?.resources !== undefined) {
      delete journey.loot.resources.iron;
    }
    if (journey.wasted !== undefined) {
      delete journey.wasted.iron;
    }
  }
}

/**
 * Tira de um estado, no lugar, o que o passo 22 → 23 acrescenta: os Mestres do feudo, os da
 * porta e o Mestre de cada registro do percurso (e, com eles, o do 24 → 25).
 */
function stripMasters(copy: Draft): void {
  stripIron(copy);
  if (copy.settlement !== undefined) {
    delete copy.settlement.masters;
    delete copy.settlement.mastersWaiting;
  }
  for (const journey of [
    ...((copy.guild?.expeditions ?? []) as Draft[]),
    ...((copy.guild?.reports ?? []) as Draft[]),
  ]) {
    for (const entry of (journey.log ?? []) as Draft[]) {
      delete entry.master;
    }
  }
}

/** Um estado como a versão 22 o gravava, a partir de um da versão atual: sem os Mestres. */
function asVersion22(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 22;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripMasters(old);
  return old;
}

/**
 * Tira de um estado, no lugar, o que o passo 20 → 21 acrescenta: o Mercado, o edifício e o resto
 * (e, com ele, o do 22 → 23).
 */
function stripMarket(copy: Draft): void {
  stripMasters(copy);
  delete copy.market;
  if (copy.settlement?.buildings !== undefined) {
    delete copy.settlement.buildings.market;
  }
}

/** Um estado como a versão 20 o gravava, a partir de um da versão atual: sem o Mercado. */
function asVersion20(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 20;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripMarket(old);
  return old;
}

/** O que o passo 20 → 21 acrescenta a toda partida, tirado de um estado migrado. */
function withoutMarket<T extends Partial<GameState>>(state: T): T {
  const copy = JSON.parse(JSON.stringify(state)) as Draft;
  stripMarket(copy);
  return copy as T;
}

/**
 * Tira de um estado, no lugar, o que o passo 19 → 20 acrescenta: a volta do cativeiro de cada
 * herói (e, com ela, o do 20 → 21).
 */
function stripFreed(copy: Draft): void {
  stripMarket(copy);
  for (const hero of (copy.guild?.heroes ?? []) as Draft[]) {
    delete hero.freedAtMs;
  }
}

/** Um estado como a versão 19 o gravava, a partir de um da versão atual: os heróis sem a volta do cativeiro. */
function asVersion19(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 19;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripFreed(old);
  return old;
}

/** O que o passo 19 → 20 acrescenta a toda partida, tirado de um estado migrado. */
function withoutFreed<T extends Partial<GameState>>(state: T): T {
  const copy = JSON.parse(JSON.stringify(state)) as Draft;
  stripFreed(copy);
  return copy as T;
}

/**
 * Tira de um estado, no lugar, o que o passo 18 → 19 acrescenta: o destaque e a lição de cada
 * registro (e, com eles, o do 19 → 20).
 */
function stripReport(copy: Draft): void {
  stripFreed(copy);
  if (copy.guild === undefined) {
    return;
  }
  for (const journey of [
    ...((copy.guild.expeditions ?? []) as Draft[]),
    ...((copy.guild.reports ?? []) as Draft[]),
  ]) {
    for (const entry of journey.log as Draft[]) {
      delete entry.standout;
      delete entry.lesson;
    }
  }
}

/**
 * Um estado como a versão 18 o gravava, a partir de um da versão atual: sem quem se destacou e
 * sem a lição em cada registro do percurso.
 */
function asVersion18(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 18;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripReport(old);
  return old;
}

/** O que o passo 18 → 19 acrescenta a toda partida, tirado de um estado migrado. */
function withoutReport<T extends Partial<GameState>>(state: T): T {
  const copy = JSON.parse(JSON.stringify(state)) as Draft;
  stripReport(copy);
  return copy as T;
}

/** Tira de um estado, no lugar, o que o passo 17 → 18 acrescenta (e, com ele, o do 18 → 19). */
function stripOutcomes(copy: Draft): void {
  stripReport(copy);
  if (copy.map !== undefined) {
    delete copy.map.discovered;
  }
  if (copy.guild === undefined) {
    return;
  }
  delete copy.guild.inventory;
  for (const hero of (copy.guild.heroes ?? []) as Draft[]) {
    delete hero.injury;
    delete hero.captivity;
    delete hero.equipment;
  }
  const journeys = [...((copy.guild.expeditions ?? []) as Draft[])];
  for (const report of (copy.guild.reports ?? []) as Draft[]) {
    delete report.sold;
    delete report.lost;
    journeys.push(report);
  }
  for (const journey of journeys) {
    delete journey.loot.items;
    for (const entry of journey.log as Draft[]) {
      for (const field of LOG_FIELDS_V18) {
        delete entry[field];
      }
    }
  }
}

/**
 * Um estado como a versão 17 o gravava, a partir de um da versão atual: os heróis sem ferimento,
 * cativeiro nem equipamento, sem o arsenal, sem os destinos revelados e sem o que o percurso de
 * uma expedição passou a registrar.
 */
function asVersion17(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 17;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripOutcomes(old);
  return old;
}

/**
 * O que o passo 17 → 18 acrescenta a toda partida, tirado de um estado migrado: é o que deixa
 * os blocos dos passos anteriores compararem o resto, campo por campo, com o estado antigo. O
 * que o passo escreve é conferido no bloco dele.
 */
function withoutOutcomes<T extends Partial<GameState>>(state: T): T {
  const copy = JSON.parse(JSON.stringify(state)) as Draft;
  stripOutcomes(copy);
  return copy as T;
}

/**
 * Um estado como a versão 16 o gravava, a partir de um da versão atual: sem a Guilda dos
 * Aventureiros entre os edifícios e sem as expedições e os relatórios na guilda.
 */
function asVersion16(state: GameState): Draft {
  const old = asVersion17(state);
  old.schemaVersion = 16;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.settlement.buildings.guild;
  delete old.guild.expeditions;
  delete old.guild.reports;
  return old;
}

/**
 * O que o passo 16 → 17 acrescenta a toda partida, tirado de um estado migrado: é o que deixa
 * os blocos dos passos anteriores compararem o resto, campo por campo, com o estado antigo. O
 * que o passo escreve é conferido no bloco dele.
 */
function withoutGuildHall<T extends Partial<GameState>>(state: T): T {
  // E, com ela, o que o passo seguinte (17 → 18) acrescenta.
  const copy = withoutOutcomes(state) as Draft;
  delete copy.settlement.buildings.guild;
  if (copy.guild !== undefined) {
    delete copy.guild.expeditions;
    delete copy.guild.reports;
  }
  return copy as T;
}

/**
 * Um estado como a versão 15 o gravava, a partir de um da versão atual: sem a Taverna entre os
 * edifícios e sem os candidatos, a rotação e o festival na guilda.
 */
function asVersion15(state: GameState): Draft {
  const old = asVersion16(state);
  old.schemaVersion = 15;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.settlement.buildings.tavern;
  delete old.guild.tavernOffers;
  delete old.guild.tavern;
  return old;
}

/**
 * O que o passo 15 → 16 acrescenta a toda partida, tirado de um estado migrado: é o que deixa
 * os blocos dos passos anteriores compararem o resto, campo por campo, com o estado antigo. O
 * que o passo escreve é conferido no bloco dele.
 */
function withoutTavern<T extends Partial<GameState>>(state: T): T {
  // E, com ela, o que o passo seguinte (16 → 17) acrescenta.
  const copy = withoutGuildHall(state) as Draft;
  delete copy.settlement.buildings.tavern;
  if (copy.guild !== undefined) {
    delete copy.guild.tavernOffers;
    delete copy.guild.tavern;
  }
  return copy as T;
}

/**
 * Um estado como a versão 14 o gravava, a partir de um da versão atual: o herói sem a forma de
 * tratamento e a guilda sem a lista dos prometidos.
 */
function asVersion14(state: GameState): Draft {
  const old = asVersion15(state);
  old.schemaVersion = 14;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.guild.arriving;
  for (const hero of old.guild.heroes as Draft[]) {
    delete hero.gender;
  }
  return old;
}

/**
 * Um estado como a versão 13 o gravava, a partir de um da versão atual: sem a guilda. É o ponto
 * de partida de quem monta, à mão, um estado de uma versão anterior.
 */
function asVersion13(state: GameState): Draft {
  const old = asVersion15(state);
  old.schemaVersion = 13;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.guild;
  return old;
}

/** Um estado como a versão 12 o gravava: sem os contadores de identidade. */
function asVersion12(state: GameState): Draft {
  const old = asVersion13(state);
  old.schemaVersion = 12;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.ids;
  return old;
}

/**
 * Um estado como a versão 11 o gravava: a fome só com a data em que começou, e sem o registro
 * da última fome.
 */
function asVersion11(state: GameState): Draft {
  const old = asVersion12(state);
  old.schemaVersion = 11;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  if (old.settlement.famine !== null) {
    old.settlement.famine = { sinceMs: old.settlement.famine.sinceMs };
  }
  delete old.settlement.lastFamine;
  return old;
}

/**
 * Os eventos de uma fronteira, menos os objetivos concluídos. A lista de objetivos cresceu sem
 * mexer na forma do estado (V2E-T4): a partida que chega de uma versão antiga recebe os novos
 * na fronteira, e o que ela já fez (o Celeiro erguido, a Torre, a carta respondida) conta ali.
 * Isso não é obra do passo de migração que cada bloco confere.
 */
const withoutObjectives = (events: GameEvent[]) =>
  events.filter((event) => event.type !== 'objectiveCompleted');

/**
 * Os contadores sem o prêmio em item de um objetivo: o objetivo 11 dá uma peça a quem já tem herói,
 * e a partida migrada o cumpre na fronteira. A peça usa o contador `item`, e isso também não é obra
 * do passo de migração.
 */
function besidesPrizes(
  ids: Record<string, number>,
  before: Record<string, number>,
): Record<string, number> {
  const rest = { ...ids };
  delete rest.item;
  // As batalhas das incursões (V4E-T2.3) também não são obra do passo.
  delete rest.battle;
  if (before.item !== undefined) {
    rest.item = before.item;
  }
  return rest;
}

/** FNV-1a de 32 bits do texto do arquivo: o bastante para notar um retrato antigo editado. */
function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * Retratos de versões anteriores, com a impressão digital do arquivo. Eles foram gravados pelo
 * motor da época e **nunca mais mudam**: se um destes testes falhar, o defeito está na migração,
 * não no retrato. Quando `schemaVersion` subir, acrescente aqui os retratos da versão que acabou
 * de ficar para trás (o teste abaixo diz quais faltam e qual é a impressão de cada um).
 */
// Junção: v34 preserva os bytes da base 0f7f098, anterior à Vigília, inclusive a Fortaleza
// sem Ameaça; oito hashes da trilha paralela divergiam (balance-v0.4.md, seção 16).
// Segunda junção: v35 conserva os bytes do main; v36/v37 foram regravados após integrar
// cartas, objetivos e Vigília (docs/balance-v0.4.md, seção "Segunda junção").
const FROZEN: Record<string, string> = {
  'state-v46-campaign-defeated.json': '25ada4ee',
  'state-v46-campaign-marching.json': '01aaa72f',
  'state-v46-campaign-returning.json': '46907742',
  'state-v46-caravan-escort.json': '607f39c2',
  'state-v46-caravan.json': 'c8d19deb',
  'state-v46-chapel.json': 'c6e5deee',
  'state-v46-cold.json': '0a715a58',
  'state-v46-construction.json': '538e725d',
  'state-v46-council-encounters.json': '7ae555d7',
  'state-v46-council-hidden.json': '7b095d51',
  'state-v46-council-risk.json': '626eaf94',
  'state-v46-council.json': '2406dba5',
  'state-v46-crafts.json': '499520b0',
  'state-v46-den-cleared.json': 'abcb5464',
  'state-v46-expedition-crossroads.json': 'fdcca486',
  'state-v46-expedition-returning.json': '18ef1e7c',
  'state-v46-expedition.json': 'f60537e5',
  'state-v46-famine-3x.json': '3b6eb03a',
  'state-v46-famine-ended.json': '87672027',
  'state-v46-famine-half.json': '9a9b2e81',
  'state-v46-famine-resumed.json': '5c91dcde',
  'state-v46-famine-smithy.json': 'f70c36ad',
  'state-v46-famine.json': '2d756887',
  'state-v46-fresh.json': '71a13ffd',
  'state-v46-guild.json': 'c6121618',
  'state-v46-hero-captured.json': 'ff02fa70',
  'state-v46-hero-injured.json': '99c5ed09',
  'state-v46-hero-promised.json': '58535b5a',
  'state-v46-horde-omens-exact.json': '7fd89029',
  'state-v46-horde-omens-partial.json': '717f33b9',
  'state-v46-horde-omens-vague.json': 'a4996147',
  'state-v46-horde-previous-year.json': '687ce456',
  'state-v46-housing-full.json': '7ec9d742',
  'state-v46-iron-king-half.json': 'e5617f23',
  'state-v46-iron-ridge.json': 'c26fab3f',
  'state-v46-market-council-effects.json': '3018c50b',
  'state-v46-market-opening.json': '42c8fcc1',
  'state-v46-market.json': '3377e654',
  'state-v46-master-waiting.json': '52634059',
  'state-v46-masters.json': '69fab543',
  'state-v46-migrated-3x.json': 'a24cb6f9',
  'state-v46-migrated-iron-king-caravan.json': '4831817d',
  'state-v46-migrated-iron-king-half.json': 'f2c7e96e',
  'state-v46-migrated-peasant-3x.json': 'e2847067',
  'state-v46-morale.json': 'a1d3538c',
  'state-v46-objectives.json': '8820b28f',
  'state-v46-outposts.json': '9d740cf1',
  'state-v46-palisade.json': '3a141e6a',
  'state-v46-peasant-3x.json': 'dd7f3f3a',
  'state-v46-queues.json': 'eccd3697',
  'state-v46-raid-announced.json': '5d3770fa',
  'state-v46-raid.json': 'c372530f',
  'state-v46-relics.json': 'd509d3c8',
  'state-v46-siege-between-waves.json': '111bfd74',
  'state-v46-siege-ended.json': 'd5dd2817',
  'state-v46-siege-scheduled.json': '1e1189f8',
  'state-v46-smithy-forging.json': '13375a55',
  'state-v46-storage.json': 'a6f1d730',
  'state-v46-tavern-busy.json': '08bd1acf',
  'state-v46-tavern.json': '2a9fe1a0',
  'state-v46-threat.json': 'b1313f38',
  'state-v46-trolls.json': 'f111d140',
  'state-v46-vigil-fixed-offset.json': '589ab418',
  'state-v46-vows-active.json': '682afaa7',
  'state-v46-vows-next-year.json': 'dc292aee',
  'state-v46-wage-arrears-ended.json': '917de535',
  'state-v46-wage-arrears-resumed.json': '48ef92f1',
  'state-v46-wage-arrears.json': '54da80f4',
  'state-v46-warehouse-full.json': '7b8afc59',
  'state-v46-week-scripted.json': 'bd8e918d',
  'state-v46-white-wolf-window.json': '25f9d11c',
  'state-v45-campaign-defeated.json': '80675120',
  'state-v45-campaign-marching.json': '8a0f34ad',
  'state-v45-campaign-returning.json': 'f291e274',
  'state-v45-caravan-escort.json': '5344aee4',
  'state-v45-caravan.json': 'd2c2d6db',
  'state-v45-chapel.json': 'ec692596',
  'state-v45-cold.json': 'b9e29542',
  'state-v45-construction.json': 'd036c009',
  'state-v45-council-encounters.json': '0c7007b5',
  'state-v45-council-hidden.json': '2869ec1f',
  'state-v45-council-risk.json': 'c5e808b6',
  'state-v45-council.json': 'd51a7f8b',
  'state-v45-crafts.json': 'c353542a',
  'state-v45-den-cleared.json': 'cc037268',
  'state-v45-expedition-crossroads.json': '6150b04a',
  'state-v45-expedition-returning.json': '27228d80',
  'state-v45-expedition.json': 'c4328e6b',
  'state-v45-famine-3x.json': 'e5dcbf2c',
  'state-v45-famine-ended.json': '06c6e98d',
  'state-v45-famine-half.json': 'a9d93dff',
  'state-v45-famine-resumed.json': '66f55aaa',
  'state-v45-famine-smithy.json': '3c708e2f',
  'state-v45-famine.json': 'a7845f09',
  'state-v45-fresh.json': '80d2fa65',
  'state-v45-guild.json': '30ad0190',
  'state-v45-hero-captured.json': '298cc4ac',
  'state-v45-hero-injured.json': 'c548737d',
  'state-v45-hero-promised.json': '4a337506',
  'state-v45-horde-omens-exact.json': '67198029',
  'state-v45-horde-omens-partial.json': '40021881',
  'state-v45-horde-omens-vague.json': '9913842b',
  'state-v45-horde-previous-year.json': '3d8cb458',
  'state-v45-housing-full.json': '7f269146',
  'state-v45-iron-king-half.json': '856d81a7',
  'state-v45-iron-ridge.json': '4370cf9d',
  'state-v45-market-council-effects.json': 'eeaab1ff',
  'state-v45-market-opening.json': 'cf7feb37',
  'state-v45-market.json': 'a80da808',
  'state-v45-master-waiting.json': 'aed0d25d',
  'state-v45-masters.json': '065dea25',
  'state-v45-migrated-3x.json': 'e599e3ad',
  'state-v45-migrated-iron-king-caravan.json': '0e0b354d',
  'state-v45-migrated-iron-king-half.json': 'b600fa72',
  'state-v45-migrated-peasant-3x.json': 'f80b3075',
  'state-v45-morale.json': 'be0019fe',
  'state-v45-objectives.json': '4ffcad61',
  'state-v45-palisade.json': '64b7ab9e',
  'state-v45-peasant-3x.json': 'd0f3e93a',
  'state-v45-queues.json': '7e4515c9',
  'state-v45-raid-announced.json': '4d0c9b22',
  'state-v45-raid.json': '1c26c9ed',
  'state-v45-relics.json': '76b9e0e2',
  'state-v45-siege-between-waves.json': '8af5dd04',
  'state-v45-siege-ended.json': '8b6436f1',
  'state-v45-siege-scheduled.json': '39bd0672',
  'state-v45-smithy-forging.json': '6622b3cf',
  'state-v45-storage.json': 'e0438e4c',
  'state-v45-tavern-busy.json': 'cbc161f3',
  'state-v45-tavern.json': '8343b066',
  'state-v45-threat.json': '0f5566dc',
  'state-v45-trolls.json': '542dbc9c',
  'state-v45-vigil-fixed-offset.json': '843559ea',
  'state-v45-vows-active.json': 'e38dbdf3',
  'state-v45-vows-next-year.json': '71a6d97a',
  'state-v45-wage-arrears-ended.json': '09a992c9',
  'state-v45-wage-arrears-resumed.json': '520d7f1b',
  'state-v45-wage-arrears.json': 'ccdbdbaa',
  'state-v45-warehouse-full.json': '3f3f9feb',
  'state-v45-week-scripted.json': 'b6fff12b',
  'state-v45-white-wolf-window.json': '866e9014',
  'state-v44-campaign-defeated.json': '9db3dfd4',
  'state-v44-campaign-marching.json': '6365dbad',
  'state-v44-campaign-returning.json': 'a9bff414',
  'state-v44-caravan-escort.json': 'c75e3735',
  'state-v44-caravan.json': '2263a2d6',
  'state-v44-chapel.json': '63d609af',
  'state-v44-cold.json': 'd3134fe5',
  'state-v44-construction.json': '4564f1c6',
  'state-v44-council-encounters.json': '2cba3715',
  'state-v44-council-hidden.json': '2a73e0d9',
  'state-v44-council-risk.json': 'ee78aa8b',
  'state-v44-council.json': 'b43a04df',
  'state-v44-crafts.json': 'c15f36f5',
  'state-v44-den-cleared.json': '4c6edadb',
  'state-v44-expedition-crossroads.json': '09eb5b6c',
  'state-v44-expedition-returning.json': '5d6af6eb',
  'state-v44-expedition.json': '6e1db6e1',
  'state-v44-famine-3x.json': 'e2beaf33',
  'state-v44-famine-ended.json': 'b6b80693',
  'state-v44-famine-half.json': '26da34e7',
  'state-v44-famine-resumed.json': '5bb6fa3d',
  'state-v44-famine-smithy.json': 'f9e976a3',
  'state-v44-famine.json': 'cb80f3e5',
  'state-v44-fresh.json': '43faff55',
  'state-v44-guild.json': '41aab8b1',
  'state-v44-hero-captured.json': 'b22590bf',
  'state-v44-hero-injured.json': 'a089aae8',
  'state-v44-hero-promised.json': '7e4e80e8',
  'state-v44-horde-omens-exact.json': '16f59855',
  'state-v44-horde-omens-partial.json': 'cee3cbc9',
  'state-v44-horde-omens-vague.json': 'db3cf0d8',
  'state-v44-horde-previous-year.json': '29455f7d',
  'state-v44-housing-full.json': 'e7a09023',
  'state-v44-iron-king-half.json': '8a952dfe',
  'state-v44-market-council-effects.json': 'dc6f8507',
  'state-v44-market-opening.json': 'f10da87c',
  'state-v44-market.json': 'b553fbb4',
  'state-v44-master-waiting.json': '91a690ac',
  'state-v44-masters.json': '1c9d4b50',
  'state-v44-migrated-3x.json': 'c390b2dc',
  'state-v44-migrated-iron-king-caravan.json': '140bb7a4',
  'state-v44-migrated-iron-king-half.json': 'af93d72b',
  'state-v44-migrated-peasant-3x.json': '46978f70',
  'state-v44-morale.json': 'af41158b',
  'state-v44-objectives.json': 'a8a54e2e',
  'state-v44-palisade.json': '96dde47d',
  'state-v44-peasant-3x.json': '1cd0ff93',
  'state-v44-queues.json': 'e4118dc2',
  'state-v44-raid-announced.json': 'e41faeb7',
  'state-v44-raid.json': '1c6ad429',
  'state-v44-relics.json': 'f86542e5',
  'state-v44-siege-between-waves.json': '2e8de5b6',
  'state-v44-siege-ended.json': '3879acdd',
  'state-v44-siege-scheduled.json': '87cea00e',
  'state-v44-smithy-forging.json': 'c56fe95b',
  'state-v44-storage.json': '253baa2b',
  'state-v44-tavern-busy.json': 'b6a23d01',
  'state-v44-tavern.json': 'b5b77235',
  'state-v44-threat.json': '8938a909',
  'state-v44-trolls.json': 'b1651241',
  'state-v44-vigil-fixed-offset.json': '681e86cd',
  'state-v44-vows-active.json': '1c20f24c',
  'state-v44-vows-next-year.json': 'cf83f4b8',
  'state-v44-wage-arrears-ended.json': 'a26ff09d',
  'state-v44-wage-arrears-resumed.json': 'fc96d51d',
  'state-v44-wage-arrears.json': 'b0a4da08',
  'state-v44-warehouse-full.json': 'e6748b81',
  'state-v44-week-scripted.json': 'a3a1f19e',
  'state-v44-white-wolf-window.json': 'df00d647',
  'state-v43-campaign-defeated.json': '024f1336',
  'state-v43-campaign-marching.json': '53be988b',
  'state-v43-campaign-returning.json': '95dbabfe',
  'state-v43-caravan-escort.json': 'b60fa70d',
  'state-v43-caravan.json': '350cfd5a',
  'state-v43-chapel.json': '3e66e8c3',
  'state-v43-cold.json': '23b9a103',
  'state-v43-construction.json': 'a2c8e132',
  'state-v43-council-encounters.json': '1d0362b1',
  'state-v43-council-hidden.json': '65e690fb',
  'state-v43-council-risk.json': '12bfdb35',
  'state-v43-council.json': 'f331d25f',
  'state-v43-crafts.json': 'bc20a4b1',
  'state-v43-den-cleared.json': 'f86111d6',
  'state-v43-expedition-crossroads.json': '6910147e',
  'state-v43-expedition-returning.json': '26e5d74a',
  'state-v43-expedition.json': '46c85609',
  'state-v43-famine-3x.json': '23ef34a5',
  'state-v43-famine-ended.json': 'c7892ff5',
  'state-v43-famine-half.json': 'a44ad15a',
  'state-v43-famine-resumed.json': '810747df',
  'state-v43-famine-smithy.json': '115c5f47',
  'state-v43-famine.json': '940b5099',
  'state-v43-fresh.json': '4f5fb0f1',
  'state-v43-guild.json': 'e1711eff',
  'state-v43-hero-captured.json': '771516a3',
  'state-v43-hero-injured.json': '97bff3a6',
  'state-v43-hero-promised.json': '63993634',
  'state-v43-horde-omens-exact.json': 'c06c842b',
  'state-v43-horde-omens-partial.json': 'a8baf6a7',
  'state-v43-horde-omens-vague.json': '122b934c',
  'state-v43-housing-full.json': 'd65b9f2f',
  'state-v43-iron-king-half.json': 'a578d309',
  'state-v43-market-council-effects.json': '6f02771b',
  'state-v43-market-opening.json': '52b1f9aa',
  'state-v43-market.json': '1634b396',
  'state-v43-master-waiting.json': 'be41fee0',
  'state-v43-masters.json': 'b2697e5c',
  'state-v43-migrated-3x.json': '55e46ced',
  'state-v43-migrated-iron-king-caravan.json': '83d513df',
  'state-v43-migrated-iron-king-half.json': 'd9319054',
  'state-v43-migrated-peasant-3x.json': 'e97df6b5',
  'state-v43-morale.json': '06f5deef',
  'state-v43-objectives.json': 'c733697c',
  'state-v43-palisade.json': 'bccbc5d9',
  'state-v43-peasant-3x.json': '5d08d99c',
  'state-v43-queues.json': '5542dd70',
  'state-v43-raid-announced.json': '5c56c67d',
  'state-v43-raid.json': '56b3a23d',
  'state-v43-relics.json': '014e9679',
  'state-v43-siege-between-waves.json': '7d612630',
  'state-v43-siege-ended.json': 'c0d2df23',
  'state-v43-siege-scheduled.json': '39bc974c',
  'state-v43-smithy-forging.json': '50a0c27f',
  'state-v43-storage.json': 'e4b9deaf',
  'state-v43-tavern-busy.json': '220d60dd',
  'state-v43-tavern.json': '2198b257',
  'state-v43-threat.json': '4f58435d',
  'state-v43-vigil-fixed-offset.json': '906321a1',
  'state-v43-wage-arrears-ended.json': '4c438f51',
  'state-v43-wage-arrears-resumed.json': 'a8ae66f9',
  'state-v43-wage-arrears.json': '1de5ff64',
  'state-v43-warehouse-full.json': '21b4ea6f',
  'state-v43-week-scripted.json': 'e1819717',
  'state-v43-white-wolf-window.json': 'd79751ed',
  // V5B-T1: retratos v42 congelados antes de acrescentar a Capela.
  'state-v42-campaign-defeated.json': 'bfa6ede4',
  'state-v42-campaign-marching.json': '274c9529',
  'state-v42-campaign-returning.json': '07baabec',
  'state-v42-caravan-escort.json': '6e443061',
  'state-v42-caravan.json': '1907334a',
  'state-v42-cold.json': 'f343d43f',
  'state-v42-construction.json': 'cddce034',
  'state-v42-council-encounters.json': 'ec10c4b5',
  'state-v42-council-hidden.json': 'b12748cb',
  'state-v42-council-risk.json': 'd46d5277',
  'state-v42-council.json': 'd23f6175',
  'state-v42-crafts.json': '908800d3',
  'state-v42-den-cleared.json': 'fd396b6e',
  'state-v42-expedition-crossroads.json': 'c34d5562',
  'state-v42-expedition-returning.json': '35e1f17a',
  'state-v42-expedition.json': '4f79fff1',
  'state-v42-famine-3x.json': '38e002bb',
  'state-v42-famine-ended.json': 'a8af17e9',
  'state-v42-famine-half.json': '8949695a',
  'state-v42-famine-resumed.json': 'a5de3e1b',
  'state-v42-famine-smithy.json': '185f7a7d',
  'state-v42-famine.json': '4f0e4319',
  'state-v42-fresh.json': '2e2c19bd',
  'state-v42-guild.json': 'ad9cfc5b',
  'state-v42-hero-captured.json': 'b9c73f27',
  'state-v42-hero-injured.json': '81e0497c',
  'state-v42-hero-promised.json': '373a8668',
  'state-v42-horde-omens-exact.json': 'dfac8cdb',
  'state-v42-horde-omens-partial.json': '253cd73b',
  'state-v42-horde-omens-vague.json': '1fe36bcc',
  'state-v42-housing-full.json': 'f45f3805',
  'state-v42-iron-king-half.json': '5cf40739',
  'state-v42-market-council-effects.json': 'a6860cab',
  'state-v42-market-opening.json': '6b25179c',
  'state-v42-market.json': 'c9478976',
  'state-v42-master-waiting.json': '3c3030f2',
  'state-v42-masters.json': 'a94f8408',
  'state-v42-migrated-3x.json': '238e762b',
  'state-v42-migrated-iron-king-caravan.json': '0e52e783',
  'state-v42-migrated-iron-king-half.json': 'e7efe82c',
  'state-v42-migrated-peasant-3x.json': '67566f03',
  'state-v42-morale.json': '67a487ed',
  'state-v42-objectives.json': 'ad8a6386',
  'state-v42-palisade.json': '045e6ec1',
  'state-v42-peasant-3x.json': 'a6523cd6',
  'state-v42-queues.json': '7657cd52',
  'state-v42-raid-announced.json': '0314bf07',
  'state-v42-raid.json': 'c8bcf7d7',
  'state-v42-siege-between-waves.json': 'a3130de0',
  'state-v42-siege-ended.json': '30f0bb6b',
  'state-v42-siege-scheduled.json': 'f6ec4212',
  'state-v42-smithy-forging.json': '9beea8f7',
  'state-v42-storage.json': 'a7289645',
  'state-v42-tavern-busy.json': '8ee4abc5',
  'state-v42-tavern.json': 'b56e08d3',
  'state-v42-threat.json': '87499af5',
  'state-v42-vigil-fixed-offset.json': 'd7bfe9b7',
  'state-v42-wage-arrears-ended.json': '43fa8601',
  'state-v42-wage-arrears-resumed.json': '317993bf',
  'state-v42-wage-arrears.json': 'ee8341b2',
  'state-v42-warehouse-full.json': 'a4da259b',
  'state-v42-week-scripted.json': '22f0429b',
  'state-v42-white-wolf-window.json': '2561e32b',
  // V4H-T1.4: bytes herdados da junção, sem regravar os retratos v41.
  'state-v41-campaign-defeated.json': 'c0175d21',
  'state-v41-campaign-marching.json': '03f31c38',
  'state-v41-campaign-returning.json': 'b89fce07',
  'state-v41-caravan-escort.json': 'a857c638',
  'state-v41-caravan.json': '96be69c7',
  'state-v41-cold.json': '57f6f250',
  'state-v41-construction.json': '7c197255',
  'state-v41-council-encounters.json': 'f329d0c6',
  'state-v41-council-hidden.json': 'b7e3daa2',
  'state-v41-council-risk.json': 'fd2dd1dc',
  'state-v41-council.json': '34db91f4',
  'state-v41-crafts.json': '978d284d',
  'state-v41-den-cleared.json': '9c585551',
  'state-v41-expedition-crossroads.json': '31f2b83b',
  'state-v41-expedition-returning.json': 'ee4fc931',
  'state-v41-expedition.json': '9ea19eec',
  'state-v41-famine-3x.json': 'a4bf437a',
  'state-v41-famine-ended.json': '8dcd64d2',
  'state-v41-famine-half.json': '7e5175b7',
  'state-v41-famine-resumed.json': '92f1ebd4',
  'state-v41-famine-smithy.json': '8cd9db50',
  'state-v41-famine.json': '0e0ae834',
  'state-v41-fresh.json': '59fc95fc',
  'state-v41-guild.json': '342f51f8',
  'state-v41-hero-captured.json': 'ebf1f752',
  'state-v41-hero-injured.json': 'caa235ff',
  'state-v41-hero-promised.json': '245fec4b',
  'state-v41-horde-omens-exact.json': '392a1e30',
  'state-v41-horde-omens-partial.json': 'f91e53d0',
  'state-v41-horde-omens-vague.json': 'ebbe48d5',
  'state-v41-housing-full.json': 'feb86cf0',
  'state-v41-iron-king-half.json': 'e619bfd6',
  'state-v41-market-council-effects.json': '360ef880',
  'state-v41-market-opening.json': 'f65d95ef',
  'state-v41-market.json': '7542072b',
  'state-v41-master-waiting.json': 'e997a098',
  'state-v41-masters.json': 'd0b6b6c0',
  'state-v41-migrated-3x.json': '48fb167a',
  'state-v41-migrated-iron-king-caravan.json': '92dfb226',
  'state-v41-migrated-iron-king-half.json': '813083ef',
  'state-v41-migrated-peasant-3x.json': '21d107be',
  'state-v41-morale.json': 'c615068b',
  'state-v41-objectives.json': '8913c469',
  'state-v41-palisade.json': 'c58ea1b2',
  'state-v41-peasant-3x.json': 'd56afbdf',
  'state-v41-queues.json': '65aaf1f3',
  'state-v41-raid-announced.json': '43a0c6eb',
  'state-v41-raid.json': 'f9377eca',
  'state-v41-siege-between-waves.json': '6fa44772',
  'state-v41-siege-ended.json': '3c253aae',
  'state-v41-siege-scheduled.json': 'a89a47e9',
  'state-v41-smithy-forging.json': '63350ec2',
  'state-v41-storage.json': '05ae8008',
  'state-v41-tavern-busy.json': 'c989c090',
  'state-v41-tavern.json': '70e9ba72',
  'state-v41-threat.json': 'bdf337da',
  'state-v41-vigil-fixed-offset.json': '740255d0',
  'state-v41-wage-arrears-ended.json': '91a43e06',
  'state-v41-wage-arrears-resumed.json': 'bf18c3ae',
  'state-v41-wage-arrears.json': 'ba62baeb',
  'state-v41-warehouse-full.json': 'e95b6e8c',
  'state-v41-week-scripted.json': '316e0ba0',
  // V4H-T2: retratos v40 congelados antes do lote 3.
  'state-v40-campaign-defeated.json': '5d5f1688',
  'state-v40-campaign-marching.json': '4b03be13',
  'state-v40-campaign-returning.json': '3a7e0aa0',
  'state-v40-caravan-escort.json': '424c57a0',
  'state-v40-caravan.json': '30786d61',
  'state-v40-cold.json': 'e98ec992',
  'state-v40-construction.json': 'd18dcc62',
  'state-v40-council-encounters.json': '2a39a456',
  'state-v40-council-hidden.json': '2aff22db',
  'state-v40-council-risk.json': 'ec14329b',
  'state-v40-council.json': '9601e230',
  'state-v40-crafts.json': '5076d573',
  'state-v40-den-cleared.json': '8cf49195',
  'state-v40-expedition-crossroads.json': 'c57f23ee',
  'state-v40-expedition-returning.json': 'c8c7c982',
  'state-v40-expedition.json': '24e97edc',
  'state-v40-famine-3x.json': '5bf6bd41',
  'state-v40-famine-ended.json': '7df69945',
  'state-v40-famine-half.json': '09175ef6',
  'state-v40-famine-resumed.json': 'e79a5883',
  'state-v40-famine-smithy.json': '0891ce47',
  'state-v40-famine.json': 'bf25df8c',
  'state-v40-fresh.json': '20c429d0',
  'state-v40-guild.json': 'f4b5c4d7',
  'state-v40-hero-captured.json': '5c31ac1e',
  'state-v40-hero-injured.json': '9ba3ed3b',
  'state-v40-hero-promised.json': 'e740b93b',
  'state-v40-horde-omens-exact.json': '3e99c131',
  'state-v40-horde-omens-partial.json': 'c6f62725',
  'state-v40-horde-omens-vague.json': 'ca1acf3a',
  'state-v40-housing-full.json': 'e24e6345',
  'state-v40-iron-king-half.json': '02e228f3',
  'state-v40-market-council-effects.json': 'e4400c68',
  'state-v40-market-opening.json': '0b4da497',
  'state-v40-market.json': '6699124f',
  'state-v40-master-waiting.json': '39259d5c',
  'state-v40-masters.json': '99ef5272',
  'state-v40-migrated-3x.json': 'eb757b98',
  'state-v40-migrated-iron-king-caravan.json': 'd5f0da90',
  'state-v40-migrated-iron-king-half.json': 'f2060d13',
  'state-v40-migrated-peasant-3x.json': '4736a0f1',
  'state-v40-morale.json': '3f1b8c3b',
  'state-v40-objectives.json': 'f585e23b',
  'state-v40-palisade.json': '997fbded',
  'state-v40-peasant-3x.json': 'f9d80239',
  'state-v40-queues.json': '7606ce78',
  'state-v40-raid-announced.json': '4f289e57',
  'state-v40-raid.json': '7741c7f8',
  'state-v40-siege-between-waves.json': 'b88b1da6',
  'state-v40-siege-ended.json': '1d9d55c0',
  'state-v40-siege-scheduled.json': '779cf3ac',
  'state-v40-smithy-forging.json': 'e926939a',
  'state-v40-storage.json': '55771a3c',
  'state-v40-tavern-busy.json': 'f9f065b8',
  'state-v40-tavern.json': '83209710',
  'state-v40-threat.json': 'f0b55fb1',
  'state-v40-vigil-fixed-offset.json': '5848a1d2',
  'state-v40-wage-arrears-ended.json': '43c7c0f9',
  'state-v40-wage-arrears-resumed.json': '1078858f',
  'state-v40-wage-arrears.json': '90fc4ebe',
  'state-v40-warehouse-full.json': '02347227',
  'state-v40-week-scripted.json': 'b91f7c64',
  // V4G-T2.1: os 59 retratos v39 foram conferidos antes da mudança de estado.
  'state-v39-campaign-defeated.json': '766502bd',
  'state-v39-campaign-marching.json': '6fe9892e',
  'state-v39-campaign-returning.json': 'f7b7f30b',
  'state-v39-caravan-escort.json': '1cb9a75f',
  'state-v39-caravan.json': '404e6d58',
  'state-v39-cold.json': '6672cabd',
  'state-v39-construction.json': '191e3310',
  'state-v39-council-encounters.json': '301ecebd',
  'state-v39-council-hidden.json': 'c1a62f28',
  'state-v39-council-risk.json': 'c1387890',
  'state-v39-council.json': 'b1336fab',
  'state-v39-crafts.json': '764465fe',
  'state-v39-den-cleared.json': '986f0580',
  'state-v39-expedition-crossroads.json': '41024521',
  'state-v39-expedition-returning.json': '87b41f47',
  'state-v39-expedition.json': '246a65a7',
  'state-v39-famine-3x.json': '4cbc0f74',
  'state-v39-famine-ended.json': '22e1a728',
  'state-v39-famine-half.json': '611f5021',
  'state-v39-famine-resumed.json': 'a584afee',
  'state-v39-famine-smithy.json': '25f30672',
  'state-v39-famine.json': '41764137',
  'state-v39-fresh.json': '89431663',
  'state-v39-guild.json': '7ab54eca',
  'state-v39-hero-captured.json': '31370575',
  'state-v39-hero-injured.json': '6fee841a',
  'state-v39-hero-promised.json': '0020d9d6',
  'state-v39-horde-omens-exact.json': '03823752',
  'state-v39-horde-omens-partial.json': 'a759730a',
  'state-v39-horde-omens-vague.json': '360bf9da',
  'state-v39-housing-full.json': 'b113a55c',
  'state-v39-iron-king-half.json': 'e5fe3677',
  'state-v39-market-council-effects.json': 'd36285a1',
  'state-v39-market-opening.json': 'a232fbf2',
  'state-v39-market.json': 'c8303d1c',
  'state-v39-master-waiting.json': '82ac9f2d',
  'state-v39-masters.json': 'e760faf7',
  'state-v39-migrated-3x.json': '6940d0ea',
  'state-v39-migrated-iron-king-caravan.json': 'd3505c8d',
  'state-v39-migrated-iron-king-half.json': 'e2c4d9a8',
  'state-v39-migrated-peasant-3x.json': 'd80844c9',
  'state-v39-morale.json': 'cc58c2ac',
  'state-v39-objectives.json': '754ade82',
  'state-v39-palisade.json': '8b8925a0',
  'state-v39-peasant-3x.json': 'ee985ac8',
  'state-v39-queues.json': 'bfdee32e',
  'state-v39-raid-announced.json': 'b76fdfb7',
  'state-v39-raid.json': '592c6951',
  'state-v39-smithy-forging.json': '0d13cf77',
  'state-v39-storage.json': '75d7b18b',
  'state-v39-tavern-busy.json': '645a3351',
  'state-v39-tavern.json': '1b57d5ed',
  'state-v39-threat.json': '124aba91',
  'state-v39-vigil-fixed-offset.json': 'ae4542ed',
  'state-v39-wage-arrears-ended.json': 'e03a5fb8',
  'state-v39-wage-arrears-resumed.json': 'aeb83886',
  'state-v39-wage-arrears.json': 'b044457f',
  'state-v39-warehouse-full.json': '7e13b0c8',
  'state-v39-week-scripted.json': '58330170',
  // Terceira junção: v37 e v38 preservam os bytes de a38a74a, com os hashes correspondentes.
  'state-v37-caravan-escort.json': 'c7b7f603',
  'state-v37-caravan.json': 'a165d1b2',
  'state-v37-cold.json': 'af2b7e2c',
  'state-v37-construction.json': '70a021d5',
  'state-v37-council-encounters.json': 'c7e4630f',
  'state-v37-council-hidden.json': 'e3e1bd66',
  'state-v37-council-risk.json': '77356208',
  'state-v37-council.json': 'b442b88b',
  'state-v37-crafts.json': 'ae738654',
  'state-v37-den-cleared.json': 'cc66f6cc',
  'state-v37-expedition-crossroads.json': '25f71699',
  'state-v37-expedition-returning.json': '58a00247',
  'state-v37-expedition.json': '17f2a59b',
  'state-v37-famine-3x.json': '89bb960b',
  'state-v37-famine-ended.json': 'f9f74bad',
  'state-v37-famine-half.json': '24349ad4',
  'state-v37-famine-resumed.json': 'fb9677ab',
  'state-v37-famine-smithy.json': 'd989a4d5',
  'state-v37-famine.json': '65888d56',
  'state-v37-fresh.json': '0387e3be',
  'state-v37-guild.json': '25da05db',
  'state-v37-hero-captured.json': 'c1f7239d',
  'state-v37-hero-injured.json': '58e0d4c0',
  'state-v37-hero-promised.json': 'd71d93df',
  'state-v37-horde-omens-exact.json': '0dbaab01',
  'state-v37-horde-omens-partial.json': 'eb032ae3',
  'state-v37-horde-omens-vague.json': '46229ec1',
  'state-v37-housing-full.json': 'e18c9aaf',
  'state-v37-iron-king-half.json': '6526433c',
  'state-v37-market-council-effects.json': 'd8e11dec',
  'state-v37-market-opening.json': 'f859cfae',
  'state-v37-market.json': 'f16d1e0c',
  'state-v37-master-waiting.json': '71f19da7',
  'state-v37-masters.json': 'be4ba565',
  'state-v37-migrated-3x.json': '89ed0533',
  'state-v37-migrated-iron-king-caravan.json': '6573f2d2',
  'state-v37-migrated-iron-king-half.json': 'd212549d',
  'state-v37-migrated-peasant-3x.json': 'a41031fe',
  'state-v37-morale.json': '33332316',
  'state-v37-objectives.json': 'd23a7ab5',
  'state-v37-palisade.json': '012d7409',
  'state-v37-peasant-3x.json': '27adccf0',
  'state-v37-queues.json': 'b0780e3d',
  'state-v37-raid-announced.json': 'c40643d4',
  'state-v37-raid.json': '6dd6b9ca',
  'state-v37-smithy-forging.json': '77037553',
  'state-v37-storage.json': '5bee69fa',
  'state-v37-tavern-busy.json': 'a3562ce7',
  'state-v37-tavern.json': '0ecebef3',
  'state-v37-threat.json': '474152b6',
  'state-v37-vigil-fixed-offset.json': 'b6d30b1c',
  'state-v37-wage-arrears-ended.json': '3708af95',
  'state-v37-wage-arrears-resumed.json': 'fa725773',
  'state-v37-wage-arrears.json': '185955ee',
  'state-v37-warehouse-full.json': '7373d427',
  'state-v37-week-scripted.json': 'b30f4d8f',
  'state-v38-caravan-escort.json': '8550f0cc',
  'state-v38-caravan.json': '64c60f41',
  'state-v38-cold.json': 'a09a01bd',
  'state-v38-construction.json': 'f2709df0',
  'state-v38-council-encounters.json': 'd4aff032',
  'state-v38-council-hidden.json': '1e17f04b',
  'state-v38-council-risk.json': '9d075595',
  'state-v38-council.json': '3e22b646',
  'state-v38-crafts.json': '0829a999',
  'state-v38-den-cleared.json': '93463c9d',
  'state-v38-expedition-crossroads.json': 'd7c3371a',
  'state-v38-expedition-returning.json': '69c67172',
  'state-v38-expedition.json': '78852d18',
  'state-v38-famine-3x.json': '92a42f22',
  'state-v38-famine-ended.json': '85549628',
  'state-v38-famine-half.json': '8fa95cff',
  'state-v38-famine-resumed.json': 'f6299aa2',
  'state-v38-famine-smithy.json': '6a1e3702',
  'state-v38-famine.json': '98b75743',
  'state-v38-fresh.json': '613409c7',
  'state-v38-guild.json': '06ab9070',
  'state-v38-hero-captured.json': '70def4ce',
  'state-v38-hero-injured.json': '0da4e19d',
  'state-v38-hero-promised.json': '363e36e8',
  'state-v38-horde-omens-exact.json': 'e0dde9fc',
  'state-v38-horde-omens-partial.json': '36840b5c',
  'state-v38-horde-omens-vague.json': '856d3484',
  'state-v38-housing-full.json': '0e89c8b6',
  'state-v38-iron-king-half.json': '479d2eaf',
  'state-v38-market-council-effects.json': '62ec91b9',
  'state-v38-market-opening.json': 'c264be65',
  'state-v38-market.json': '5ed74fdb',
  'state-v38-master-waiting.json': '2d31cf88',
  'state-v38-masters.json': '76801eae',
  'state-v38-migrated-3x.json': '4efb593c',
  'state-v38-migrated-iron-king-caravan.json': '6a0ba213',
  'state-v38-migrated-iron-king-half.json': 'ada9adc2',
  'state-v38-migrated-peasant-3x.json': 'de92ee11',
  'state-v38-morale.json': '928191ad',
  'state-v38-objectives.json': 'b7c130e2',
  'state-v38-palisade.json': '68fd16a2',
  'state-v38-peasant-3x.json': '7243c76b',
  'state-v38-queues.json': 'b8ee346a',
  'state-v38-raid-announced.json': '61ead86d',
  'state-v38-raid.json': '7d402baf',
  'state-v38-smithy-forging.json': 'b8caaa4e',
  'state-v38-storage.json': 'a9624def',
  'state-v38-tavern-busy.json': '0840b920',
  'state-v38-tavern.json': 'c6d136dc',
  'state-v38-threat.json': 'e5cb854f',
  'state-v38-vigil-fixed-offset.json': '65475e7b',
  'state-v38-wage-arrears-ended.json': 'aecaa9a2',
  'state-v38-wage-arrears-resumed.json': '84df40ca',
  'state-v38-wage-arrears.json': 'ba012d07',
  'state-v38-warehouse-full.json': '77815d70',
  'state-v38-week-scripted.json': '0df0a4d4',
  'state-v36-caravan-escort.json': 'f0437027',
  'state-v36-caravan.json': 'e4108c94',
  'state-v36-cold.json': '3ad110d4',
  'state-v36-construction.json': '230094ed',
  'state-v36-council-hidden.json': '2b6efc2a',
  'state-v36-council-risk.json': '031a1236',
  'state-v36-council.json': '5e444c29',
  'state-v36-crafts.json': '0b5add5c',
  'state-v36-den-cleared.json': '348c74b2',
  'state-v36-expedition-crossroads.json': '8c9b2d01',
  'state-v36-expedition-returning.json': '8eda2f4f',
  'state-v36-expedition.json': '61c344c3',
  'state-v36-famine-3x.json': '3cbfcd21',
  'state-v36-famine-ended.json': '41ba033d',
  'state-v36-famine-half.json': '2daa1182',
  'state-v36-famine-resumed.json': '23d2e6db',
  'state-v36-famine-smithy.json': '202b69b9',
  'state-v36-famine.json': '077438be',
  'state-v36-fresh.json': '4af09dd6',
  'state-v36-guild.json': '43da7bf9',
  'state-v36-hero-captured.json': 'b77cc5f1',
  'state-v36-hero-injured.json': '1d85c1b8',
  'state-v36-hero-promised.json': 'ab956a35',
  'state-v36-horde-omens-exact.json': '6bfd6051',
  'state-v36-horde-omens-partial.json': '3b9b86b3',
  'state-v36-horde-omens-vague.json': '585f52e5',
  'state-v36-housing-full.json': '0db444a9',
  'state-v36-iron-king-half.json': '06ecb888',
  'state-v36-market-council-effects.json': 'ad612c22',
  'state-v36-market-opening.json': '32ca6366',
  'state-v36-market.json': '8364b84e',
  'state-v36-master-waiting.json': 'feff61f7',
  'state-v36-masters.json': '3c3a5ccf',
  'state-v36-migrated-3x.json': '60ca7f8f',
  'state-v36-migrated-iron-king-caravan.json': '77b9afb8',
  'state-v36-migrated-iron-king-half.json': 'ca705245',
  'state-v36-migrated-peasant-3x.json': 'ae9208ac',
  'state-v36-morale.json': '24b5aadc',
  'state-v36-objectives.json': '13ac1f9d',
  'state-v36-palisade.json': '7009063f',
  'state-v36-peasant-3x.json': 'c1394270',
  'state-v36-queues.json': 'aaa18a71',
  'state-v36-raid-announced.json': '93980c88',
  'state-v36-raid.json': '632371ec',
  'state-v36-smithy-forging.json': '399d4cff',
  'state-v36-storage.json': '3241044a',
  'state-v36-tavern-busy.json': 'd5e684cb',
  'state-v36-tavern.json': '518b4d7f',
  'state-v36-threat.json': 'fca1ac40',
  'state-v36-vigil-fixed-offset.json': 'c874cf7e',
  'state-v36-wage-arrears-ended.json': '7ef422c7',
  'state-v36-wage-arrears-resumed.json': '077a011b',
  'state-v36-wage-arrears.json': '91e4978e',
  'state-v36-warehouse-full.json': '141df7c3',
  'state-v36-week-scripted.json': '5cf1a3b9',
  'state-v35-caravan-escort.json': '3fbe5846',
  'state-v35-caravan.json': '05fca657',
  'state-v35-cold.json': '3f45c2c7',
  'state-v35-construction.json': '83932c34',
  'state-v35-council-hidden.json': '09ef8cf2',
  'state-v35-council.json': '1bdf88dc',
  'state-v35-crafts.json': 'ccaed781',
  'state-v35-den-cleared.json': 'ef3ae5e7',
  'state-v35-expedition-crossroads.json': '03e3a476',
  'state-v35-expedition-returning.json': '738708f8',
  'state-v35-expedition.json': 'e63da7ba',
  'state-v35-famine-3x.json': '564f10c4',
  'state-v35-famine-ended.json': '486e5cac',
  'state-v35-famine-half.json': '47185d41',
  'state-v35-famine-resumed.json': '8c9daefe',
  'state-v35-famine-smithy.json': 'a19b65d2',
  'state-v35-famine.json': 'd19aeccf',
  'state-v35-fresh.json': 'd73f2a5b',
  'state-v35-guild.json': '3d443c92',
  'state-v35-hero-captured.json': 'f0a49ba6',
  'state-v35-hero-injured.json': '287fa507',
  'state-v35-hero-promised.json': 'f2007598',
  'state-v35-horde-omens-exact.json': '52438f70',
  'state-v35-horde-omens-partial.json': 'e9bbc618',
  'state-v35-horde-omens-vague.json': '8b238bdc',
  'state-v35-housing-full.json': 'b51dbbf4',
  'state-v35-iron-king-half.json': 'e30938ff',
  'state-v35-market-opening.json': 'c2071079',
  'state-v35-market.json': 'd7cdd0a1',
  'state-v35-master-waiting.json': '9dbe2110',
  'state-v35-masters.json': '27034456',
  'state-v35-migrated-3x.json': '1ba1c926',
  'state-v35-migrated-iron-king-caravan.json': 'c768d48b',
  'state-v35-migrated-iron-king-half.json': '79755838',
  'state-v35-migrated-peasant-3x.json': 'baa699f9',
  'state-v35-morale.json': '1fef6ebb',
  'state-v35-objectives.json': 'ae900b6e',
  'state-v35-palisade.json': 'c52ce202',
  'state-v35-peasant-3x.json': '281496ab',
  'state-v35-queues.json': '345824da',
  'state-v35-raid-announced.json': '5dca4824',
  'state-v35-raid.json': '1403a20d',
  'state-v35-smithy-forging.json': 'edeead8e',
  'state-v35-storage.json': '2065de61',
  'state-v35-tavern-busy.json': 'a479db04',
  'state-v35-tavern.json': '098a4352',
  'state-v35-threat.json': '806716f5',
  'state-v35-vigil-fixed-offset.json': 'cdcfb901',
  'state-v35-wage-arrears-ended.json': '3a008847',
  'state-v35-wage-arrears-resumed.json': 'bc1d5d5d',
  'state-v35-wage-arrears.json': '85e0eb82',
  'state-v35-warehouse-full.json': '5f187870',
  'state-v35-week-scripted.json': '96d7288e',
  'state-v34-caravan-escort.json': '610b158e',
  'state-v34-caravan.json': 'f601ac47',
  'state-v34-cold.json': 'e6482cec',
  'state-v34-construction.json': 'a3e3c303',
  'state-v34-council-hidden.json': '22d8e61a',
  'state-v34-council.json': 'fdc47090',
  'state-v34-crafts.json': 'ce7e0ce1',
  'state-v34-den-cleared.json': '8bfcdd57',
  'state-v34-expedition-crossroads.json': 'ec945e96',
  'state-v34-expedition-returning.json': '27ccee5a',
  'state-v34-expedition.json': 'b3fdbf40',
  'state-v34-famine-3x.json': 'cd226ae9',
  'state-v34-famine-ended.json': '1ead11f3',
  'state-v34-famine-half.json': '3e5f3720',
  'state-v34-famine-resumed.json': 'eec07421',
  'state-v34-famine-smithy.json': 'e153d307',
  'state-v34-famine.json': '2c502612',
  'state-v34-fresh.json': 'c3c59e5a',
  'state-v34-guild.json': '9060ac81',
  'state-v34-hero-captured.json': 'a85103fa',
  'state-v34-hero-injured.json': '9f812975',
  'state-v34-hero-promised.json': '15232d6b',
  'state-v34-horde-omens-exact.json': 'f9de0d9e',
  'state-v34-horde-omens-partial.json': '35eccca2',
  'state-v34-horde-omens-vague.json': '465a040a',
  'state-v34-housing-full.json': '9c22495d',
  'state-v34-iron-king-half.json': '38d0b020',
  'state-v34-market-opening.json': 'cb8024e3',
  'state-v34-market.json': '9a0dc239',
  'state-v34-master-waiting.json': '284e8dd8',
  'state-v34-masters.json': '561bda6c',
  'state-v34-migrated-3x.json': '2d8264b2',
  'state-v34-migrated-iron-king-caravan.json': '2cc2fed0',
  'state-v34-migrated-iron-king-half.json': '2e8c45d3',
  'state-v34-migrated-peasant-3x.json': '8385d9c9',
  'state-v34-morale.json': '10450e19',
  'state-v34-objectives.json': 'c8d4064f',
  'state-v34-palisade.json': '0a099cfd',
  'state-v34-peasant-3x.json': '97b3e3a4',
  'state-v34-queues.json': '582eeadf',
  'state-v34-raid-announced.json': '12ec0493',
  'state-v34-raid.json': '282350b8',
  'state-v34-smithy-forging.json': 'a411df7c',
  'state-v34-storage.json': '0f2acaac',
  'state-v34-tavern-busy.json': '2bed6580',
  'state-v34-tavern.json': '11d7f9b6',
  'state-v34-threat.json': '5adcdc1a',
  'state-v34-wage-arrears-ended.json': 'cabc322a',
  'state-v34-wage-arrears-resumed.json': '07e5f2a2',
  'state-v34-wage-arrears.json': 'a7082f4d',
  'state-v34-warehouse-full.json': '5ba0cdc1',
  'state-v34-week-scripted.json': '60132c0b',
  'state-v33-caravan-escort.json': '4309aecd',
  'state-v33-caravan.json': '9cadfb33',
  'state-v33-cold.json': 'ebcc05c3',
  'state-v33-construction.json': '3963e0e2',
  'state-v33-council-hidden.json': '3b41493f',
  'state-v33-council.json': 'b21214ec',
  'state-v33-crafts.json': '3a4d50e0',
  'state-v33-den-cleared.json': 'ceccbf52',
  'state-v33-expedition-crossroads.json': '02aca4b5',
  'state-v33-expedition-returning.json': '3d21b3be',
  'state-v33-expedition.json': 'b544d52b',
  'state-v33-famine-3x.json': '75d043a6',
  'state-v33-famine-ended.json': '6ae1d69a',
  'state-v33-famine-half.json': 'cceb2507',
  'state-v33-famine-resumed.json': 'd705aa08',
  'state-v33-famine-smithy.json': '6ee67c68',
  'state-v33-famine.json': '6365dc3d',
  'state-v33-fresh.json': '03efc8c1',
  'state-v33-guild.json': '9de8af54',
  'state-v33-hero-captured.json': '3d601c86',
  'state-v33-hero-injured.json': '089c7fd9',
  'state-v33-hero-promised.json': 'b59deb36',
  'state-v33-housing-full.json': 'd5aab812',
  'state-v33-iron-king-half.json': 'eb5c6115',
  'state-v33-market-opening.json': '2bafff80',
  'state-v33-market.json': '1e58bdf6',
  'state-v33-master-waiting.json': 'df3e885b',
  'state-v33-masters.json': 'a041f518',
  'state-v33-migrated-3x.json': '3079a631',
  'state-v33-migrated-iron-king-caravan.json': 'a6aae751',
  'state-v33-migrated-iron-king-half.json': 'cb425d9e',
  'state-v33-migrated-peasant-3x.json': '18535424',
  'state-v33-morale.json': 'b44ec8ea',
  'state-v33-objectives.json': '141a6738',
  'state-v33-palisade.json': '006bc134',
  'state-v33-peasant-3x.json': '9ae988bd',
  'state-v33-queues.json': 'de482b88',
  'state-v33-raid-announced.json': '843f1cbb',
  'state-v33-raid.json': 'ba54ebdf',
  'state-v33-smithy-forging.json': '512c2fa5',
  'state-v33-storage.json': '4f641e40',
  'state-v33-tavern-busy.json': 'ba0fc8a8',
  'state-v33-tavern.json': '3a74e3bb',
  'state-v33-threat.json': 'eff52a2f',
  'state-v33-wage-arrears-ended.json': 'ab81ec11',
  'state-v33-wage-arrears-resumed.json': 'b2dc63e7',
  'state-v33-wage-arrears.json': '242b80ec',
  'state-v33-warehouse-full.json': '742325a2',
  'state-v33-week-scripted.json': '25ee4834',
  'state-v1-construction.json': '78563339',
  'state-v1-famine.json': '564cd9b6',
  'state-v1-fresh.json': 'abde2cf3',
  'state-v1-objectives.json': 'f0ee3653',
  'state-v1-week-bot-3x.json': '03aad6d4',
  'state-v1-week-scripted.json': 'bd507c88',
  'state-v2-construction.json': 'a7e60886',
  'state-v2-famine.json': '580fb023',
  'state-v2-fresh.json': '635c91de',
  'state-v2-iron-king-half.json': '84be606d',
  'state-v2-migrated-3x.json': 'c9380b87',
  'state-v2-objectives.json': '9518b31a',
  'state-v2-peasant-3x.json': 'a50a387f',
  'state-v2-week-scripted.json': '213bb8f1',
  'state-v3-cold.json': 'c2397ba1',
  'state-v3-construction.json': '375a9be6',
  'state-v3-famine.json': '005f938d',
  'state-v3-fresh.json': '95f85d30',
  'state-v3-iron-king-half.json': '47fd3521',
  'state-v3-migrated-3x.json': 'c9b2677f',
  'state-v3-objectives.json': '74abbb8f',
  'state-v3-peasant-3x.json': '448f9116',
  'state-v3-week-scripted.json': 'd1b11263',
  'state-v4-cold.json': 'd2f0aeaa',
  'state-v4-construction.json': '30a24d04',
  'state-v4-famine.json': 'b5c4e8f5',
  'state-v4-fresh.json': '40ca4e90',
  'state-v4-iron-king-half.json': '89f84fdf',
  'state-v4-migrated-3x.json': '6b80c224',
  'state-v4-objectives.json': '35daec40',
  'state-v4-peasant-3x.json': 'a2f70389',
  'state-v4-storage.json': '797741c0',
  'state-v4-week-scripted.json': '7911107c',
  'state-v5-cold.json': 'f5bf0408',
  'state-v5-construction.json': '2fa2de12',
  'state-v5-famine.json': '61f37e61',
  'state-v5-fresh.json': '6c84d674',
  'state-v5-iron-king-half.json': 'd906632d',
  'state-v5-migrated-3x.json': '3948acce',
  'state-v5-objectives.json': 'e0a56ad8',
  'state-v5-peasant-3x.json': '35d952f7',
  'state-v5-queues.json': '3d4361bc',
  'state-v5-storage.json': '745791ce',
  'state-v5-week-scripted.json': '57b9a3e9',
  'state-v6-cold.json': '8e9a4432',
  'state-v6-construction.json': '0eec000d',
  'state-v6-crafts.json': 'd8a4f6e3',
  'state-v6-famine.json': '89581f3f',
  'state-v6-fresh.json': 'f0d72bce',
  'state-v6-iron-king-half.json': '9bc5fe78',
  'state-v6-migrated-3x.json': '0e9ac73c',
  'state-v6-objectives.json': '0f2384ec',
  'state-v6-peasant-3x.json': 'ea7f6e08',
  'state-v6-queues.json': '64954a3f',
  'state-v6-storage.json': '7bd72034',
  'state-v6-week-scripted.json': 'eae7e998',
  'state-v7-cold.json': 'efcc9093',
  'state-v7-construction.json': '48882d8b',
  'state-v7-crafts.json': '9af45677',
  'state-v7-famine.json': 'b012f471',
  'state-v7-fresh.json': 'aeaa9bee',
  'state-v7-iron-king-half.json': '5c6a7804',
  'state-v7-migrated-3x.json': 'a13b9048',
  'state-v7-morale.json': '1d89febd',
  'state-v7-objectives.json': 'ee0efd88',
  'state-v7-peasant-3x.json': 'e5b676c6',
  'state-v7-queues.json': '3ad142cf',
  'state-v7-storage.json': 'bc10045e',
  'state-v7-week-scripted.json': '677e26d8',
  'state-v8-cold.json': '82fc9306',
  'state-v8-construction.json': '99f12e83',
  'state-v8-council-hidden.json': '1a535819',
  'state-v8-council.json': '93a652f8',
  'state-v8-crafts.json': '9ae18ac2',
  'state-v8-famine.json': '233af930',
  'state-v8-fresh.json': '2f43314a',
  'state-v8-iron-king-half.json': 'a55298d0',
  'state-v8-migrated-3x.json': '979a0cb4',
  'state-v8-morale.json': 'ae198ba9',
  'state-v8-objectives.json': 'e8227458',
  'state-v8-peasant-3x.json': '07e4480d',
  'state-v8-queues.json': '4ed2538f',
  'state-v8-storage.json': 'b4be1be4',
  'state-v8-week-scripted.json': '94561e71',
  'state-v9-cold.json': '51c03693',
  'state-v9-construction.json': 'd693485f',
  'state-v9-council-hidden.json': '833321b6',
  'state-v9-council.json': '41c3639d',
  'state-v9-crafts.json': '4f9d8e88',
  'state-v9-famine.json': 'ff185005',
  'state-v9-fresh.json': '9e126a6e',
  'state-v9-iron-king-half.json': '9b34faf8',
  'state-v9-migrated-3x.json': 'e506f643',
  'state-v9-morale.json': 'd735f216',
  'state-v9-objectives.json': 'a2f765b8',
  'state-v9-peasant-3x.json': '46b43916',
  'state-v9-queues.json': '714eb453',
  'state-v9-storage.json': '3e9b31bb',
  'state-v9-threat.json': 'feb4b550',
  'state-v9-week-scripted.json': 'c957297f',
  'state-v10-cold.json': 'ccc9d2ae',
  'state-v10-construction.json': '7adda350',
  'state-v10-council-hidden.json': '4f36c939',
  'state-v10-council.json': '321471a8',
  'state-v10-crafts.json': '4c7b14bf',
  'state-v10-famine.json': '35753e48',
  'state-v10-fresh.json': 'a6240861',
  'state-v10-iron-king-half.json': 'b3b99675',
  'state-v10-migrated-3x.json': '7ef0fa1a',
  'state-v10-morale.json': 'ed3ecaa7',
  'state-v10-objectives.json': 'fecab483',
  'state-v10-palisade.json': '16a060e5',
  'state-v10-peasant-3x.json': '17dc9e0d',
  'state-v10-queues.json': '965b4086',
  'state-v10-storage.json': 'c839fb4a',
  'state-v10-threat.json': '89f4f1d5',
  'state-v10-week-scripted.json': '31dbc9ff',
  'state-v11-cold.json': '51c3ae5b',
  'state-v11-construction.json': 'a86f8ea7',
  'state-v11-council-hidden.json': '12c3d26e',
  'state-v11-council.json': '602be268',
  'state-v11-crafts.json': '3c40daa1',
  'state-v11-famine-3x.json': 'd482003a',
  'state-v11-famine-half.json': '6f84165e',
  'state-v11-famine.json': '99eac237',
  'state-v11-fresh.json': '193d77e2',
  'state-v11-iron-king-half.json': '3f9af7c2',
  'state-v11-migrated-3x.json': 'cb253082',
  'state-v11-morale.json': 'bb88e20d',
  'state-v11-objectives.json': '5828ca91',
  'state-v11-palisade.json': '6ed05c79',
  'state-v11-peasant-3x.json': '66f7e272',
  'state-v11-queues.json': '70a7aa15',
  'state-v11-raid-announced.json': 'daa6fd1e',
  'state-v11-raid.json': 'a8cefeaf',
  'state-v11-storage.json': '38ec7bfa',
  'state-v11-threat.json': '31a068fc',
  'state-v11-week-scripted.json': 'ea01677f',
  'state-v12-cold.json': 'db902d4f',
  'state-v12-construction.json': '3ac692c5',
  'state-v12-council-hidden.json': 'c71b448e',
  'state-v12-council.json': 'de94a45b',
  'state-v12-crafts.json': 'f7960a29',
  'state-v12-famine-3x.json': '06efb957',
  'state-v12-famine-ended.json': '2191b27f',
  'state-v12-famine-half.json': '736e2dba',
  'state-v12-famine-resumed.json': '415520d7',
  'state-v12-famine.json': 'c1c32f99',
  'state-v12-fresh.json': 'd4914a28',
  'state-v12-iron-king-half.json': 'aa999800',
  'state-v12-migrated-3x.json': '29861af0',
  'state-v12-migrated-iron-king-half.json': '4925dc2f',
  'state-v12-migrated-peasant-3x.json': '6e33bd0c',
  'state-v12-morale.json': '11983191',
  'state-v12-objectives.json': '322c5925',
  'state-v12-palisade.json': '5d9c23d3',
  'state-v12-peasant-3x.json': '4724c9e8',
  'state-v12-queues.json': '99ee3343',
  'state-v12-raid-announced.json': '5eb4fa0a',
  'state-v12-raid.json': '8a8c4c97',
  'state-v12-storage.json': 'b12227a9',
  'state-v12-threat.json': 'ddd4a1f6',
  'state-v12-week-scripted.json': '5d2450d1',
  'state-v13-cold.json': 'a4af57d6',
  'state-v13-construction.json': '7a109e98',
  'state-v13-council-hidden.json': 'a25d8fd5',
  'state-v13-council.json': 'd38a55bc',
  'state-v13-crafts.json': '53df4270',
  'state-v13-famine-3x.json': 'f5cbeeca',
  'state-v13-famine-ended.json': '1ee57e1e',
  'state-v13-famine-half.json': 'a39a80f9',
  'state-v13-famine-resumed.json': 'f6379ac2',
  'state-v13-famine.json': '18aa4a12',
  'state-v13-fresh.json': '5d6865d3',
  'state-v13-iron-king-half.json': '7f3f2bdd',
  'state-v13-migrated-3x.json': '255980e1',
  'state-v13-migrated-iron-king-half.json': 'b165e632',
  'state-v13-migrated-peasant-3x.json': '3e04f1f7',
  'state-v13-morale.json': '7638c6fa',
  'state-v13-objectives.json': '68748506',
  'state-v13-palisade.json': 'b1893a90',
  'state-v13-peasant-3x.json': '9a4917a3',
  'state-v13-queues.json': 'b38a0fe8',
  'state-v13-raid-announced.json': '790ce199',
  'state-v13-raid.json': 'c68877a2',
  'state-v13-storage.json': 'fa472732',
  'state-v13-threat.json': 'ddad56f3',
  'state-v13-week-scripted.json': 'fb868f04',
  'state-v14-cold.json': 'cd418414',
  'state-v14-construction.json': 'c1b5df70',
  'state-v14-council-hidden.json': '60de05bb',
  'state-v14-council.json': '2545abc2',
  'state-v14-crafts.json': 'd930da84',
  'state-v14-famine-3x.json': 'e589fb16',
  'state-v14-famine-ended.json': '2c40ba2a',
  'state-v14-famine-half.json': 'a6282ac3',
  'state-v14-famine-resumed.json': '667e63de',
  'state-v14-famine.json': '59f1a64a',
  'state-v14-fresh.json': '76912091',
  'state-v14-guild.json': '9d351ec3',
  'state-v14-iron-king-half.json': 'a5bcf17f',
  'state-v14-migrated-3x.json': '7e19dcfd',
  'state-v14-migrated-iron-king-half.json': 'd854f43c',
  'state-v14-migrated-peasant-3x.json': '8689eca1',
  'state-v14-morale.json': '273719a8',
  'state-v14-objectives.json': '96a2ddc6',
  'state-v14-palisade.json': '0a0c5a70',
  'state-v14-peasant-3x.json': '0fe165b9',
  'state-v14-queues.json': '9c88646c',
  'state-v14-raid-announced.json': '13cffd8d',
  'state-v14-raid.json': '82d3ebb8',
  'state-v14-storage.json': 'c7cf5342',
  'state-v14-threat.json': '0fac3cad',
  'state-v14-wage-arrears-ended.json': '6e825c16',
  'state-v14-wage-arrears-resumed.json': '332b3dfb',
  'state-v14-wage-arrears.json': '61daf755',
  'state-v14-week-scripted.json': '95987c26',
  'state-v15-cold.json': '6180ec82',
  'state-v15-construction.json': 'ad9face1',
  'state-v15-council-hidden.json': '3f30b688',
  'state-v15-council.json': 'f8ac5860',
  'state-v15-crafts.json': '13599c29',
  'state-v15-famine-3x.json': '934c0cab',
  'state-v15-famine-ended.json': 'bf3f22b3',
  'state-v15-famine-half.json': 'b2403b7c',
  'state-v15-famine-resumed.json': 'bd98b6b7',
  'state-v15-famine.json': '70f843b5',
  'state-v15-fresh.json': '0423481e',
  'state-v15-guild.json': '5100b83a',
  'state-v15-hero-promised.json': '0519cd01',
  'state-v15-iron-king-half.json': '901b8076',
  'state-v15-migrated-3x.json': '6daa08c3',
  'state-v15-migrated-iron-king-half.json': '88494819',
  'state-v15-migrated-peasant-3x.json': '21f205da',
  'state-v15-morale.json': '9f26686f',
  'state-v15-objectives.json': 'bc741e05',
  'state-v15-palisade.json': 'ab54e2ab',
  'state-v15-peasant-3x.json': 'b971148f',
  'state-v15-queues.json': 'acf43adf',
  'state-v15-raid-announced.json': 'b14e13fc',
  'state-v15-raid.json': '4362872d',
  'state-v15-storage.json': '86f9f93f',
  'state-v15-threat.json': 'ea00f5c0',
  'state-v15-wage-arrears-ended.json': 'db76a61c',
  'state-v15-wage-arrears-resumed.json': 'ccd0f7f3',
  'state-v15-wage-arrears.json': '13364041',
  'state-v15-week-scripted.json': '71a56805',
  'state-v16-cold.json': '0e039536',
  'state-v16-construction.json': '7e62d853',
  'state-v16-council-hidden.json': '52813bc4',
  'state-v16-council.json': '6f8ebc6c',
  'state-v16-crafts.json': '61fab3b3',
  'state-v16-famine-3x.json': '84667a25',
  'state-v16-famine-ended.json': 'c6c5ae49',
  'state-v16-famine-half.json': '7aed28f8',
  'state-v16-famine-resumed.json': 'a996eba1',
  'state-v16-famine.json': 'fd9aec6f',
  'state-v16-fresh.json': '0e9f449e',
  'state-v16-guild.json': 'bf5b9c56',
  'state-v16-hero-promised.json': '01a3c9cd',
  'state-v16-iron-king-half.json': '4f6521ae',
  'state-v16-migrated-3x.json': '05dfb1bf',
  'state-v16-migrated-iron-king-half.json': 'dceca9e9',
  'state-v16-migrated-peasant-3x.json': '9ded15e6',
  'state-v16-morale.json': '318d9543',
  'state-v16-objectives.json': '9ec839e3',
  'state-v16-palisade.json': 'cdd828fd',
  'state-v16-peasant-3x.json': 'a112e05d',
  'state-v16-queues.json': 'f0c5b68d',
  'state-v16-raid-announced.json': 'df8561d4',
  'state-v16-raid.json': '8e23e1ed',
  'state-v16-storage.json': '26a8695b',
  'state-v16-tavern-busy.json': '32b482d3',
  'state-v16-tavern.json': '0b496c98',
  'state-v16-threat.json': '439fe87c',
  'state-v16-wage-arrears-ended.json': '791a2fd2',
  'state-v16-wage-arrears-resumed.json': 'd3c8c13c',
  'state-v16-wage-arrears.json': '6ce2ffb1',
  'state-v16-week-scripted.json': '6e145557',
  'state-v17-cold.json': '3da6e029',
  'state-v17-construction.json': 'a907a5ba',
  'state-v17-council-hidden.json': '68834c95',
  'state-v17-council.json': '1717915b',
  'state-v17-crafts.json': '77e3bb70',
  'state-v17-expedition-crossroads.json': 'b9c93b7a',
  'state-v17-expedition-returning.json': '2e3077a8',
  'state-v17-expedition.json': '7175cda9',
  'state-v17-famine-3x.json': 'c7a6221e',
  'state-v17-famine-ended.json': '3e735268',
  'state-v17-famine-half.json': 'cb810c8b',
  'state-v17-famine-resumed.json': 'b96c1892',
  'state-v17-famine.json': '9d6d76b8',
  'state-v17-fresh.json': 'd87ccb87',
  'state-v17-guild.json': '6836e8d9',
  'state-v17-hero-promised.json': 'd50a2516',
  'state-v17-iron-king-half.json': '81b2dabb',
  'state-v17-migrated-3x.json': '8e750a9e',
  'state-v17-migrated-iron-king-half.json': 'd645e5f0',
  'state-v17-migrated-peasant-3x.json': 'ddcec6b7',
  'state-v17-morale.json': '1b184218',
  'state-v17-objectives.json': 'c9dd5af4',
  'state-v17-palisade.json': '6e32e662',
  'state-v17-peasant-3x.json': 'f13d1260',
  'state-v17-queues.json': 'b0b297e0',
  'state-v17-raid-announced.json': '5feebb49',
  'state-v17-raid.json': '8f082f60',
  'state-v17-storage.json': '75fe9872',
  'state-v17-tavern-busy.json': '920f9568',
  'state-v17-tavern.json': '1074cd39',
  'state-v17-threat.json': '7b67fe07',
  'state-v17-wage-arrears-ended.json': 'f5157ad9',
  'state-v17-wage-arrears-resumed.json': '8cb9d17d',
  'state-v17-wage-arrears.json': 'cc3b8d30',
  'state-v17-week-scripted.json': '36025a0e',
  'state-v18-cold.json': 'cfa20556',
  'state-v18-construction.json': '5e2bef3b',
  'state-v18-council-hidden.json': '66b61d1a',
  'state-v18-council.json': 'cc71b8f2',
  'state-v18-crafts.json': '8286854f',
  'state-v18-den-cleared.json': 'cb885c5c',
  'state-v18-expedition-crossroads.json': 'ff1684af',
  'state-v18-expedition-returning.json': '5d002fa6',
  'state-v18-expedition.json': '1a589ff6',
  'state-v18-famine-3x.json': '73b980d7',
  'state-v18-famine-ended.json': 'fbb8bb6d',
  'state-v18-famine-half.json': '0ce2d748',
  'state-v18-famine-resumed.json': 'd34c1c73',
  'state-v18-famine.json': '22a2b5d3',
  'state-v18-fresh.json': '582a6d22',
  'state-v18-guild.json': 'fc004220',
  'state-v18-hero-captured.json': '6313dfd7',
  'state-v18-hero-injured.json': '96668071',
  'state-v18-hero-promised.json': '140a86c3',
  'state-v18-iron-king-half.json': 'b57a32b0',
  'state-v18-migrated-3x.json': 'ac520711',
  'state-v18-migrated-iron-king-half.json': '149bc93b',
  'state-v18-migrated-peasant-3x.json': 'c91135f0',
  'state-v18-morale.json': 'd77fe827',
  'state-v18-objectives.json': '4d435947',
  'state-v18-palisade.json': '0cb75a8b',
  'state-v18-peasant-3x.json': 'ebe6f01b',
  'state-v18-queues.json': '5ac6e823',
  'state-v18-raid-announced.json': '2d1f5d66',
  'state-v18-raid.json': '180f1343',
  'state-v18-storage.json': '55bd699d',
  'state-v18-tavern-busy.json': 'fa6df009',
  'state-v18-tavern.json': 'b4391c8c',
  'state-v18-threat.json': 'c20fb376',
  'state-v18-wage-arrears-ended.json': '2b6d4bb4',
  'state-v18-wage-arrears-resumed.json': 'e6e339f4',
  'state-v18-wage-arrears.json': '7e149885',
  'state-v18-week-scripted.json': '6c05a807',
  'state-v19-cold.json': '1dfdc887',
  'state-v19-construction.json': '8deadfa4',
  'state-v19-council-hidden.json': 'ce84078b',
  'state-v19-council.json': '81c3e37f',
  'state-v19-crafts.json': 'e852e5ec',
  'state-v19-den-cleared.json': '91c99fae',
  'state-v19-expedition-crossroads.json': '5a082b2c',
  'state-v19-expedition-returning.json': 'f9818189',
  'state-v19-expedition.json': 'a4e40c07',
  'state-v19-famine-3x.json': '6322a898',
  'state-v19-famine-ended.json': '324d158e',
  'state-v19-famine-half.json': '8f6d794d',
  'state-v19-famine-resumed.json': '0595702c',
  'state-v19-famine.json': '3f30e66c',
  'state-v19-fresh.json': 'f1bb19e3',
  'state-v19-guild.json': '3a065c81',
  'state-v19-hero-captured.json': '5579ba85',
  'state-v19-hero-injured.json': '4561d173',
  'state-v19-hero-promised.json': '741560ac',
  'state-v19-iron-king-half.json': 'f1362ef3',
  'state-v19-migrated-3x.json': '81e9d6ca',
  'state-v19-migrated-iron-king-half.json': '5b5d6da4',
  'state-v19-migrated-peasant-3x.json': 'f02f4c45',
  'state-v19-morale.json': '1a367180',
  'state-v19-objectives.json': '0929144e',
  'state-v19-palisade.json': 'ca99018a',
  'state-v19-peasant-3x.json': '7d5430e8',
  'state-v19-queues.json': '2bcc52a6',
  'state-v19-raid-announced.json': '270f8bb3',
  'state-v19-raid.json': '00f3b784',
  'state-v19-storage.json': 'a8efe6ce',
  'state-v19-tavern-busy.json': '702db4b4',
  'state-v19-tavern.json': '69b91e03',
  'state-v19-threat.json': '2ab1c329',
  'state-v19-wage-arrears-ended.json': '74158009',
  'state-v19-wage-arrears-resumed.json': '65b5dcab',
  'state-v19-wage-arrears.json': 'fae2f7be',
  'state-v19-week-scripted.json': 'bb4cbfda',
  'state-v20-cold.json': '7d7c6e9f',
  'state-v20-construction.json': '65074d64',
  'state-v20-council-hidden.json': '2931024b',
  'state-v20-council.json': 'aea16b3f',
  'state-v20-crafts.json': '4340222c',
  'state-v20-den-cleared.json': '266d2d4e',
  'state-v20-expedition-crossroads.json': '5bc9435b',
  'state-v20-expedition-returning.json': '3a1c806f',
  'state-v20-expedition.json': 'e558c273',
  'state-v20-famine-3x.json': '84022958',
  'state-v20-famine-ended.json': '25e86a4e',
  'state-v20-famine-half.json': '45950d0d',
  'state-v20-famine-resumed.json': '399f0e6c',
  'state-v20-famine.json': '7a8f9bac',
  'state-v20-fresh.json': '2083dea3',
  'state-v20-guild.json': '123386a1',
  'state-v20-hero-captured.json': 'bf419583',
  'state-v20-hero-injured.json': 'feaa0e31',
  'state-v20-hero-promised.json': 'b968c86c',
  'state-v20-iron-king-half.json': '9e595533',
  'state-v20-migrated-3x.json': '2dccad0a',
  'state-v20-migrated-iron-king-half.json': '10a73464',
  'state-v20-migrated-peasant-3x.json': 'aff0e585',
  'state-v20-morale.json': '438db640',
  'state-v20-objectives.json': '2e073a0e',
  'state-v20-palisade.json': '845421ca',
  'state-v20-peasant-3x.json': '8d8eaf80',
  'state-v20-queues.json': '887f5b66',
  'state-v20-raid-announced.json': 'a2a8dd95',
  'state-v20-raid.json': 'a8533ac4',
  'state-v20-storage.json': '96302174',
  'state-v20-tavern-busy.json': '6d2e2fe4',
  'state-v20-tavern.json': 'd6226727',
  'state-v20-threat.json': '9a474769',
  'state-v20-wage-arrears-ended.json': 'a03cb145',
  'state-v20-wage-arrears-resumed.json': 'bab1e9a7',
  'state-v20-wage-arrears.json': '7e223b12',
  'state-v20-week-scripted.json': 'bdf68300',
  'state-v21-cold.json': '082346e4',
  'state-v21-construction.json': '355c4205',
  'state-v21-council-hidden.json': '265c53e0',
  'state-v21-council.json': 'b3517d2e',
  'state-v21-crafts.json': 'c13b0b3b',
  'state-v21-den-cleared.json': '62c2113f',
  'state-v21-expedition-crossroads.json': '816bf1f8',
  'state-v21-expedition-returning.json': 'e54bec4a',
  'state-v21-expedition.json': '63cdbae2',
  'state-v21-famine-3x.json': '8258d84d',
  'state-v21-famine-ended.json': '87146113',
  'state-v21-famine-half.json': '1f99fca6',
  'state-v21-famine-resumed.json': '191e2795',
  'state-v21-famine.json': 'c6a39e47',
  'state-v21-fresh.json': 'c9209736',
  'state-v21-guild.json': '605b3436',
  'state-v21-hero-captured.json': '6227a4e6',
  'state-v21-hero-injured.json': '5f4a8f54',
  'state-v21-hero-promised.json': 'f10e9abd',
  'state-v21-iron-king-half.json': 'eed8f754',
  'state-v21-market-opening.json': '9c0c8367',
  'state-v21-market.json': 'ad4c304b',
  'state-v21-migrated-3x.json': 'baacfc11',
  'state-v21-migrated-iron-king-half.json': 'a294819f',
  'state-v21-migrated-peasant-3x.json': 'f7653776',
  'state-v21-morale.json': '8b1b6467',
  'state-v21-objectives.json': '6a3b7d89',
  'state-v21-palisade.json': 'dc977a67',
  'state-v21-peasant-3x.json': 'd2fc4a83',
  'state-v21-queues.json': '22bcff0d',
  'state-v21-raid-announced.json': '362c62b8',
  'state-v21-raid.json': '27417f67',
  'state-v21-storage.json': '94a106b7',
  'state-v21-tavern-busy.json': '0c078f5d',
  'state-v21-tavern.json': 'db1c10c8',
  'state-v21-threat.json': '851609d0',
  'state-v21-wage-arrears-ended.json': 'd365d1cc',
  'state-v21-wage-arrears-resumed.json': 'c4b11c60',
  'state-v21-wage-arrears.json': '9b237011',
  'state-v21-week-scripted.json': '91e53259',
  'state-v22-caravan-escort.json': '3755d0a6',
  'state-v22-caravan.json': '80c334bb',
  'state-v22-cold.json': '91be95ee',
  'state-v22-construction.json': '56035433',
  'state-v22-council-hidden.json': '7a06bd7c',
  'state-v22-council.json': 'f36b4d78',
  'state-v22-crafts.json': 'fbaec917',
  'state-v22-den-cleared.json': '3e478d37',
  'state-v22-expedition-crossroads.json': '7a9a9240',
  'state-v22-expedition-returning.json': 'fe9591f6',
  'state-v22-expedition.json': 'c045df5a',
  'state-v22-famine-3x.json': 'f3cda747',
  'state-v22-famine-ended.json': 'b3004c11',
  'state-v22-famine-half.json': 'd1d97e22',
  'state-v22-famine-resumed.json': '175a396b',
  'state-v22-famine.json': '9fb5786f',
  'state-v22-fresh.json': 'be2dc7b4',
  'state-v22-guild.json': 'b50669d8',
  'state-v22-hero-captured.json': 'abd9a222',
  'state-v22-hero-injured.json': '43058494',
  'state-v22-hero-promised.json': '481336bd',
  'state-v22-iron-king-half.json': 'ff0652fe',
  'state-v22-market-opening.json': '73adf5c9',
  'state-v22-market.json': '4a308a8b',
  'state-v22-migrated-3x.json': '32fb3577',
  'state-v22-migrated-iron-king-half.json': '25fee1f1',
  'state-v22-migrated-peasant-3x.json': '4464d60e',
  'state-v22-morale.json': 'ad41dcb1',
  'state-v22-objectives.json': '5f726d63',
  'state-v22-palisade.json': '1a3cec7b',
  'state-v22-peasant-3x.json': 'b8610929',
  'state-v22-queues.json': '4a3141f7',
  'state-v22-raid-announced.json': '3849b448',
  'state-v22-raid.json': '4d0dcc21',
  'state-v22-storage.json': 'a17d46a7',
  'state-v22-tavern-busy.json': '91f605b5',
  'state-v22-tavern.json': 'e47ec7a4',
  'state-v22-threat.json': 'b701e17c',
  'state-v22-wage-arrears-ended.json': '8de74ca0',
  'state-v22-wage-arrears-resumed.json': '8ad7d422',
  'state-v22-wage-arrears.json': 'd743fe6f',
  'state-v22-week-scripted.json': '676704a3',
  'state-v23-caravan-escort.json': 'f746b8c8',
  'state-v23-caravan.json': '1a382616',
  'state-v23-cold.json': '2f1aff64',
  'state-v23-construction.json': '868c6fef',
  'state-v23-council-hidden.json': '72cdbbbc',
  'state-v23-council.json': '71100fcc',
  'state-v23-crafts.json': 'c3149e61',
  'state-v23-den-cleared.json': 'a7f23caa',
  'state-v23-expedition-crossroads.json': '4233f620',
  'state-v23-expedition-returning.json': 'e22c3f61',
  'state-v23-expedition.json': '18b51cb4',
  'state-v23-famine-3x.json': '62ba9edf',
  'state-v23-famine-ended.json': '402275c7',
  'state-v23-famine-half.json': '01766cd8',
  'state-v23-famine-resumed.json': 'b783fc01',
  'state-v23-famine.json': '4fb05603',
  'state-v23-fresh.json': 'fe422fb6',
  'state-v23-guild.json': '524825c1',
  'state-v23-hero-captured.json': '0a8dc331',
  'state-v23-hero-injured.json': '6a889213',
  'state-v23-hero-promised.json': '4c4d5887',
  'state-v23-iron-king-half.json': 'fcad5370',
  'state-v23-market-opening.json': '6c1ea9c1',
  'state-v23-market.json': 'af4ee913',
  'state-v23-master-waiting.json': 'b39b63b7',
  'state-v23-masters.json': 'cbcadaa4',
  'state-v23-migrated-3x.json': 'cb18102f',
  'state-v23-migrated-iron-king-half.json': '20b2690d',
  'state-v23-migrated-peasant-3x.json': '779fdf0c',
  'state-v23-morale.json': '10097637',
  'state-v23-objectives.json': 'fe004177',
  'state-v23-palisade.json': '4b775881',
  'state-v23-peasant-3x.json': '1dc47c85',
  'state-v23-queues.json': '6c789e03',
  'state-v23-raid-announced.json': 'b11ec61e',
  'state-v23-raid.json': 'cf77e4fb',
  'state-v23-storage.json': 'c58b9ab9',
  'state-v23-tavern-busy.json': '0eae7505',
  'state-v23-tavern.json': '1014be4c',
  'state-v23-threat.json': '51c1c174',
  'state-v23-wage-arrears-ended.json': 'c7c326a7',
  'state-v23-wage-arrears-resumed.json': 'f62d4fe5',
  'state-v23-wage-arrears.json': '78ebf6c2',
  'state-v23-week-scripted.json': 'f2375cfb',
  'state-v24-caravan-escort.json': '9ea2a95f',
  'state-v24-caravan.json': '2ad7f363',
  'state-v24-cold.json': '371ac061',
  'state-v24-construction.json': 'f22d7a3e',
  'state-v24-council-hidden.json': '8f29128f',
  'state-v24-council.json': '4fa66599',
  'state-v24-crafts.json': '7ad58222',
  'state-v24-den-cleared.json': 'afe2751e',
  'state-v24-expedition-crossroads.json': 'cb46fd1b',
  'state-v24-expedition-returning.json': '76684ec6',
  'state-v24-expedition.json': '422490a5',
  'state-v24-famine-3x.json': 'f80a2872',
  'state-v24-famine-ended.json': '1bf7ffce',
  'state-v24-famine-half.json': '0a072503',
  'state-v24-famine-resumed.json': '8b2955b8',
  'state-v24-famine.json': 'd2f9207a',
  'state-v24-fresh.json': 'dcb49361',
  'state-v24-guild.json': 'b5ad44e8',
  'state-v24-hero-captured.json': '4e7e4aeb',
  'state-v24-hero-injured.json': '560dcfb4',
  'state-v24-hero-promised.json': 'edfd6eb6',
  'state-v24-iron-king-half.json': '86b4eea9',
  'state-v24-market-opening.json': '6d539c1e',
  'state-v24-market.json': '4469206c',
  'state-v24-master-waiting.json': '36e80eb9',
  'state-v24-masters.json': 'b83747b0',
  'state-v24-migrated-3x.json': '9c45ed1a',
  'state-v24-migrated-iron-king-caravan.json': '12d6bbf1',
  'state-v24-migrated-iron-king-half.json': '0ce7a188',
  'state-v24-migrated-peasant-3x.json': '6bf94673',
  'state-v24-morale.json': '72512104',
  'state-v24-objectives.json': '9005a1d8',
  'state-v24-palisade.json': '369aadfa',
  'state-v24-peasant-3x.json': 'a3785566',
  'state-v24-queues.json': 'a262f578',
  'state-v24-raid-announced.json': 'ab456df3',
  'state-v24-raid.json': '0fa2b116',
  'state-v24-storage.json': 'ab7503ae',
  'state-v24-tavern-busy.json': 'f03d1d90',
  'state-v24-tavern.json': 'e48084f3',
  'state-v24-threat.json': '9262979d',
  'state-v24-wage-arrears-ended.json': 'd5598bac',
  'state-v24-wage-arrears-resumed.json': 'a6c05eb4',
  'state-v24-wage-arrears.json': 'd3dcc347',
  'state-v24-warehouse-full.json': '03cce210',
  'state-v24-week-scripted.json': '32a4aa97',
  'state-v25-caravan-escort.json': '56a1f24c',
  'state-v25-caravan.json': '04965e80',
  'state-v25-cold.json': '86475620',
  'state-v25-construction.json': '65a97993',
  'state-v25-council-hidden.json': '3a309daa',
  'state-v25-council.json': '00894734',
  'state-v25-crafts.json': '270814d9',
  'state-v25-den-cleared.json': '524dfde3',
  'state-v25-expedition-crossroads.json': 'c712d428',
  'state-v25-expedition-returning.json': '3633807f',
  'state-v25-expedition.json': '66f3b384',
  'state-v25-famine-3x.json': 'c18246df',
  'state-v25-famine-ended.json': 'ab50ab57',
  'state-v25-famine-half.json': '5354ee98',
  'state-v25-famine-resumed.json': '41cf8155',
  'state-v25-famine.json': '9ca19eb3',
  'state-v25-fresh.json': '3511a3ca',
  'state-v25-guild.json': '7ba3c321',
  'state-v25-hero-captured.json': 'e23e7720',
  'state-v25-hero-injured.json': '2930881f',
  'state-v25-hero-promised.json': '0709e787',
  'state-v25-iron-king-half.json': '53e49c70',
  'state-v25-market-opening.json': '2e655119',
  'state-v25-market.json': 'fd269e25',
  'state-v25-master-waiting.json': '3a57b718',
  'state-v25-masters.json': 'b83133bf',
  'state-v25-migrated-3x.json': '09294647',
  'state-v25-migrated-iron-king-caravan.json': 'dd71b9c4',
  'state-v25-migrated-iron-king-half.json': '2ec1d349',
  'state-v25-migrated-peasant-3x.json': 'de098db8',
  'state-v25-morale.json': '6346c78b',
  'state-v25-objectives.json': '131a1277',
  'state-v25-palisade.json': '392f458d',
  'state-v25-peasant-3x.json': '0b3aa6dd',
  'state-v25-queues.json': 'abc3130f',
  'state-v25-raid-announced.json': '6e4d9a4e',
  'state-v25-raid.json': '996165fb',
  'state-v25-storage.json': '5a2aac21',
  'state-v25-tavern-busy.json': '7b6fc92d',
  'state-v25-tavern.json': '9b0a077e',
  'state-v25-threat.json': '6482bee0',
  'state-v25-wage-arrears-ended.json': '9136847f',
  'state-v25-wage-arrears-resumed.json': '132888b9',
  'state-v25-wage-arrears.json': 'b9d1f21e',
  'state-v25-warehouse-full.json': '1bc16ac7',
  'state-v25-week-scripted.json': 'cbf977c0',
  'state-v26-caravan-escort.json': 'f80f35bc',
  'state-v26-caravan.json': '603a7abe',
  'state-v26-cold.json': '5c77abe8',
  'state-v26-construction.json': '1d6dd671',
  'state-v26-council-hidden.json': '28fb30a0',
  'state-v26-council.json': '495db8fe',
  'state-v26-crafts.json': 'dc8781fd',
  'state-v26-den-cleared.json': 'd29e8bc3',
  'state-v26-expedition-crossroads.json': '1770b58e',
  'state-v26-expedition-returning.json': '27dbb075',
  'state-v26-expedition.json': '7882ccb8',
  'state-v26-famine-3x.json': '30998025',
  'state-v26-famine-ended.json': '95a98a9f',
  'state-v26-famine-half.json': '39712e80',
  'state-v26-famine-resumed.json': '99a9d7fd',
  'state-v26-famine.json': '784f6f11',
  'state-v26-fresh.json': 'e8761912',
  'state-v26-guild.json': '962ab645',
  'state-v26-hero-captured.json': 'dbf580ce',
  'state-v26-hero-injured.json': '9b7525db',
  'state-v26-hero-promised.json': '1476b7fb',
  'state-v26-iron-king-half.json': '13ea81cc',
  'state-v26-market-opening.json': 'ea5f3fd3',
  'state-v26-market.json': '69166607',
  'state-v26-master-waiting.json': '89ead5f0',
  'state-v26-masters.json': '9f0c2183',
  'state-v26-migrated-3x.json': 'd3b2fa81',
  'state-v26-migrated-iron-king-caravan.json': '428551fc',
  'state-v26-migrated-iron-king-half.json': '9a350dcf',
  'state-v26-migrated-peasant-3x.json': '6c82d384',
  'state-v26-morale.json': 'b7746333',
  'state-v26-objectives.json': '17904571',
  'state-v26-palisade.json': '0732abc9',
  'state-v26-peasant-3x.json': '326b3843',
  'state-v26-queues.json': 'f06fa209',
  'state-v26-raid-announced.json': '16d3d52e',
  'state-v26-raid.json': 'bb3ae53f',
  'state-v26-smithy-forging.json': 'a98515a7',
  'state-v26-storage.json': '0a63cd85',
  'state-v26-tavern-busy.json': 'ee2ec8b3',
  'state-v26-tavern.json': '783e8210',
  'state-v26-threat.json': 'c90f7392',
  'state-v26-wage-arrears-ended.json': '33390077',
  'state-v26-wage-arrears-resumed.json': '34f9286f',
  'state-v26-wage-arrears.json': '5aefc2fc',
  'state-v26-warehouse-full.json': 'c690b315',
  'state-v26-week-scripted.json': '1b92b570',
  'state-v27-caravan-escort.json': 'dd56179f',
  'state-v27-caravan.json': 'b91dcc15',
  'state-v27-cold.json': 'c789b5bd',
  'state-v27-construction.json': 'b88d1774',
  'state-v27-council-hidden.json': '50b34f31',
  'state-v27-council.json': '89201daf',
  'state-v27-crafts.json': '504573d6',
  'state-v27-den-cleared.json': '321a0cb6',
  'state-v27-expedition-crossroads.json': 'd5ac0f95',
  'state-v27-expedition-returning.json': 'e5442ad8',
  'state-v27-expedition.json': '3cdd3987',
  'state-v27-famine-3x.json': 'bc13e2e8',
  'state-v27-famine-ended.json': 'fc71c402',
  'state-v27-famine-half.json': 'd68d1213',
  'state-v27-famine-resumed.json': 'dd7b47ec',
  'state-v27-famine-smithy.json': 'dae65e99',
  'state-v27-famine.json': 'ebbf0458',
  'state-v27-fresh.json': 'eacdc015',
  'state-v27-guild.json': 'f608daa0',
  'state-v27-hero-captured.json': '696c9f48',
  'state-v27-hero-injured.json': 'f028ac21',
  'state-v27-hero-promised.json': '1f680a5a',
  'state-v27-housing-full.json': 'e7933918',
  'state-v27-iron-king-half.json': '77325c31',
  'state-v27-market-opening.json': '49180e20',
  'state-v27-market.json': 'e9ec86a4',
  'state-v27-master-waiting.json': 'e99a5635',
  'state-v27-masters.json': '42537188',
  'state-v27-migrated-3x.json': '48b36480',
  'state-v27-migrated-iron-king-caravan.json': 'a3264f95',
  'state-v27-migrated-iron-king-half.json': '60a04532',
  'state-v27-migrated-peasant-3x.json': '8e9b795b',
  'state-v27-morale.json': '0751a5b4',
  'state-v27-objectives.json': 'b619b616',
  'state-v27-palisade.json': '7d36437a',
  'state-v27-peasant-3x.json': '95db96f4',
  'state-v27-queues.json': '5f0509c2',
  'state-v27-raid-announced.json': '15168123',
  'state-v27-raid.json': 'ace6f826',
  'state-v27-smithy-forging.json': '51286d55',
  'state-v27-storage.json': 'e6497d66',
  'state-v27-tavern-busy.json': 'fdda1c2e',
  'state-v27-tavern.json': 'd60225fd',
  'state-v27-threat.json': 'ec8d7ff3',
  'state-v27-wage-arrears-ended.json': 'ee80ce20',
  'state-v27-wage-arrears-resumed.json': '03d6fff2',
  'state-v27-wage-arrears.json': 'dd922c2d',
  'state-v27-warehouse-full.json': '3dd04b22',
  'state-v27-week-scripted.json': '4d8ade86',
  'state-v28-caravan-escort.json': 'a23c0983',
  'state-v28-caravan.json': '1439c6b9',
  'state-v28-cold.json': '2bdf0017',
  'state-v28-construction.json': '0cf60e6a',
  'state-v28-council-hidden.json': 'b0926427',
  'state-v28-council.json': '6cabec85',
  'state-v28-crafts.json': 'e76a018c',
  'state-v28-den-cleared.json': 'b8c2dcd6',
  'state-v28-expedition-crossroads.json': '98528399',
  'state-v28-expedition-returning.json': '718ea50c',
  'state-v28-expedition.json': 'e9ec1d03',
  'state-v28-famine-3x.json': '65225c22',
  'state-v28-famine-ended.json': '08a45abe',
  'state-v28-famine-half.json': '41429e57',
  'state-v28-famine-resumed.json': 'd3b8b5b0',
  'state-v28-famine-smithy.json': '9db798c1',
  'state-v28-famine.json': '34daceb4',
  'state-v28-fresh.json': '4ee1746d',
  'state-v28-guild.json': 'bacbcd68',
  'state-v28-hero-captured.json': '2d7cc07e',
  'state-v28-hero-injured.json': '0995c02f',
  'state-v28-hero-promised.json': 'fa448bc2',
  'state-v28-housing-full.json': 'fc0641fa',
  'state-v28-iron-king-half.json': '9ccda171',
  'state-v28-market-opening.json': '60369e8a',
  'state-v28-market.json': '66490236',
  'state-v28-master-waiting.json': 'dab8248b',
  'state-v28-masters.json': '7306dbc4',
  'state-v28-migrated-3x.json': '3b70c4aa',
  'state-v28-migrated-iron-king-caravan.json': '0dde8a65',
  'state-v28-migrated-iron-king-half.json': '9b5e1b52',
  'state-v28-migrated-peasant-3x.json': 'bece0899',
  'state-v28-morale.json': 'f64211ba',
  'state-v28-objectives.json': '59841820',
  'state-v28-palisade.json': '5bb8bf1e',
  'state-v28-peasant-3x.json': '35835a6e',
  'state-v28-queues.json': 'b5f81404',
  'state-v28-raid-announced.json': '0f836deb',
  'state-v28-raid.json': '43c66b84',
  'state-v28-smithy-forging.json': 'd8429d41',
  'state-v28-storage.json': 'd04dc21c',
  'state-v28-tavern-busy.json': '93659f7e',
  'state-v28-tavern.json': 'c15630b1',
  'state-v28-threat.json': 'a718fd63',
  'state-v28-wage-arrears-ended.json': '8c060fa6',
  'state-v28-wage-arrears-resumed.json': '4d3e1ea6',
  'state-v28-wage-arrears.json': 'ff6f57ad',
  'state-v28-warehouse-full.json': 'e361c98a',
  'state-v28-week-scripted.json': 'd89564dc',
  'state-v29-caravan-escort.json': '7302502b',
  'state-v29-caravan.json': 'bbd7d85f',
  'state-v29-cold.json': '2e3414e1',
  'state-v29-construction.json': '59bb50ae',
  'state-v29-council-hidden.json': '2b212c59',
  'state-v29-council.json': '401ccd2f',
  'state-v29-crafts.json': '913c042c',
  'state-v29-den-cleared.json': '3b379f88',
  'state-v29-expedition-crossroads.json': '66e1594f',
  'state-v29-expedition-returning.json': '92af4dc6',
  'state-v29-expedition.json': 'c037a175',
  'state-v29-famine-3x.json': 'a9e461d6',
  'state-v29-famine-ended.json': '3f83f54e',
  'state-v29-famine-half.json': '580e76ad',
  'state-v29-famine-resumed.json': '9f258004',
  'state-v29-famine-smithy.json': '716b4659',
  'state-v29-famine.json': 'c65efc70',
  'state-v29-fresh.json': '526ae6d3',
  'state-v29-guild.json': '31df6aa8',
  'state-v29-hero-captured.json': '66e2145e',
  'state-v29-hero-injured.json': '53eacb17',
  'state-v29-hero-promised.json': '8d703e2c',
  'state-v29-housing-full.json': 'c877a126',
  'state-v29-iron-king-half.json': 'ba6bd5cf',
  'state-v29-market-opening.json': 'a8464a58',
  'state-v29-market.json': 'd1a42d36',
  'state-v29-master-waiting.json': 'edd55c37',
  'state-v29-masters.json': 'eda18b7e',
  'state-v29-migrated-3x.json': 'ce776b6c',
  'state-v29-migrated-iron-king-caravan.json': '665340e1',
  'state-v29-migrated-iron-king-half.json': '8b35323c',
  'state-v29-migrated-peasant-3x.json': '4e7062af',
  'state-v29-morale.json': 'ed00f3a4',
  'state-v29-objectives.json': '1f950d34',
  'state-v29-palisade.json': '1a3955ca',
  'state-v29-peasant-3x.json': '2dd344de',
  'state-v29-queues.json': 'ebacb214',
  'state-v29-raid-announced.json': '3192e32d',
  'state-v29-raid.json': '3bf56696',
  'state-v29-smithy-forging.json': '3fee6041',
  'state-v29-storage.json': 'b1d077a6',
  'state-v29-tavern-busy.json': '347f3972',
  'state-v29-tavern.json': '5f1e13c3',
  'state-v29-threat.json': 'cb2dd59d',
  'state-v29-wage-arrears-ended.json': '18650284',
  'state-v29-wage-arrears-resumed.json': '59ef6d6a',
  'state-v29-wage-arrears.json': 'ca296f05',
  'state-v29-warehouse-full.json': 'd78562da',
  'state-v29-week-scripted.json': '3069b116',
  'state-v30-caravan-escort.json': '3d7bad74',
  'state-v30-caravan.json': '28c23c2a',
  'state-v30-cold.json': '1dcb1b9e',
  'state-v30-construction.json': 'fc740aab',
  'state-v30-council-hidden.json': 'caa637ca',
  'state-v30-council.json': 'e870c57c',
  'state-v30-crafts.json': 'cf0f06cf',
  'state-v30-den-cleared.json': '1b53706b',
  'state-v30-expedition-crossroads.json': 'c40cf1ea',
  'state-v30-expedition-returning.json': '941a300d',
  'state-v30-expedition.json': 'f67c7b14',
  'state-v30-famine-3x.json': '94b0b647',
  'state-v30-famine-ended.json': '5f26597b',
  'state-v30-famine-half.json': '425b4c58',
  'state-v30-famine-resumed.json': '87f7d2d1',
  'state-v30-famine-smithy.json': 'a04917a4',
  'state-v30-famine.json': '853157a9',
  'state-v30-fresh.json': 'c29b35de',
  'state-v30-guild.json': 'afc078b5',
  'state-v30-hero-captured.json': '7396582f',
  'state-v30-hero-injured.json': 'd095eb32',
  'state-v30-hero-promised.json': 'b3880f1f',
  'state-v30-housing-full.json': '09e38d09',
  'state-v30-iron-king-half.json': '36071584',
  'state-v30-market-opening.json': '16d97015',
  'state-v30-market.json': '000173c9',
  'state-v30-master-waiting.json': '70912bb2',
  'state-v30-masters.json': 'fcfff34b',
  'state-v30-migrated-3x.json': '2cfc8a8b',
  'state-v30-migrated-iron-king-caravan.json': 'a710db40',
  'state-v30-migrated-iron-king-half.json': 'e461d347',
  'state-v30-migrated-peasant-3x.json': 'a729e0ee',
  'state-v30-morale.json': '7670bb25',
  'state-v30-objectives.json': '699245cf',
  'state-v30-palisade.json': 'cb979615',
  'state-v30-peasant-3x.json': 'a8b812b5',
  'state-v30-queues.json': '4af2e71b',
  'state-v30-raid-announced.json': 'e16778ee',
  'state-v30-raid.json': '80f16cad',
  'state-v30-smithy-forging.json': 'f5e02df8',
  'state-v30-storage.json': 'f46760ab',
  'state-v30-tavern-busy.json': 'e2d9b137',
  'state-v30-tavern.json': '84d9c7e4',
  'state-v30-threat.json': '4d2fc93a',
  'state-v30-wage-arrears-ended.json': '65993435',
  'state-v30-wage-arrears-resumed.json': '9e2008e3',
  'state-v30-wage-arrears.json': 'f389285c',
  'state-v30-warehouse-full.json': 'fb401f81',
  'state-v30-week-scripted.json': '54d069f3',
  'state-v31-caravan-escort.json': 'd55862ea',
  'state-v31-caravan.json': '8372958e',
  'state-v31-cold.json': '4546a086',
  'state-v31-construction.json': 'f55c0539',
  'state-v31-council-hidden.json': '0fd8df46',
  'state-v31-council.json': '7c2c4b90',
  'state-v31-crafts.json': '3ce45d91',
  'state-v31-den-cleared.json': 'ad1cca3b',
  'state-v31-expedition-crossroads.json': '0382660a',
  'state-v31-expedition-returning.json': 'a607f839',
  'state-v31-expedition.json': 'e612955c',
  'state-v31-famine-3x.json': '26f27f69',
  'state-v31-famine-ended.json': '980427dd',
  'state-v31-famine-half.json': 'fe4feabc',
  'state-v31-famine-resumed.json': '6cc5bedb',
  'state-v31-famine-smithy.json': '73e2ff82',
  'state-v31-famine.json': 'dfa82937',
  'state-v31-fresh.json': '731fad32',
  'state-v31-guild.json': '06eeafaf',
  'state-v31-hero-captured.json': 'e317416d',
  'state-v31-hero-injured.json': '164f41ec',
  'state-v31-hero-promised.json': '772cef73',
  'state-v31-housing-full.json': '36da49a3',
  'state-v31-iron-king-half.json': '21a2d2a0',
  'state-v31-market-opening.json': 'cf6cb2c9',
  'state-v31-market.json': '8783aa83',
  'state-v31-master-waiting.json': 'b66bda14',
  'state-v31-masters.json': 'cde5383f',
  'state-v31-migrated-3x.json': '3a5c744f',
  'state-v31-migrated-iron-king-caravan.json': 'e304bcea',
  'state-v31-migrated-iron-king-half.json': '0355ce6b',
  'state-v31-migrated-peasant-3x.json': '2b8f6e26',
  'state-v31-morale.json': 'f16949d5',
  'state-v31-objectives.json': '9547ed25',
  'state-v31-palisade.json': '9350d247',
  'state-v31-peasant-3x.json': 'dd99f077',
  'state-v31-queues.json': '88eb050d',
  'state-v31-raid-announced.json': 'f0ccbe66',
  'state-v31-raid.json': '9b7ac249',
  'state-v31-smithy-forging.json': '3db308ea',
  'state-v31-storage.json': 'ee24d4fb',
  'state-v31-tavern-busy.json': '5404d5f5',
  'state-v31-tavern.json': '63f579d4',
  'state-v31-threat.json': '967097ae',
  'state-v31-wage-arrears-ended.json': '75682201',
  'state-v31-wage-arrears-resumed.json': '5bcc718d',
  'state-v31-wage-arrears.json': 'b60c36be',
  'state-v31-warehouse-full.json': '65e832ff',
  'state-v31-week-scripted.json': '23e171ff',
  'state-v32-caravan-escort.json': '2b267201',
  'state-v32-caravan.json': '8a1ffe05',
  'state-v32-cold.json': '43556b3c',
  'state-v32-construction.json': 'ad8beb8c',
  'state-v32-council-hidden.json': '2ffe720f',
  'state-v32-council.json': '48d59281',
  'state-v32-crafts.json': 'c0cdc7b6',
  'state-v32-den-cleared.json': '97cd4326',
  'state-v32-expedition-crossroads.json': '5b02ef45',
  'state-v32-expedition-returning.json': '6be75528',
  'state-v32-expedition.json': '5dc44e7f',
  'state-v32-famine-3x.json': '1f981090',
  'state-v32-famine-ended.json': '8a262d0c',
  'state-v32-famine-half.json': 'e737644f',
  'state-v32-famine-resumed.json': 'ff9291ce',
  'state-v32-famine-smithy.json': '41dbbe5e',
  'state-v32-famine.json': '391b895a',
  'state-v32-fresh.json': 'a6d1bec1',
  'state-v32-guild.json': '6b71ab6e',
  'state-v32-hero-captured.json': '9411df04',
  'state-v32-hero-injured.json': '832727a5',
  'state-v32-hero-promised.json': 'dbda8ef2',
  'state-v32-housing-full.json': 'c61613cc',
  'state-v32-iron-king-half.json': '6610e205',
  'state-v32-market-opening.json': 'a48b3a46',
  'state-v32-market.json': 'd2b848a0',
  'state-v32-master-waiting.json': '03c54865',
  'state-v32-masters.json': '24436fd0',
  'state-v32-migrated-3x.json': '7fa8489a',
  'state-v32-migrated-iron-king-caravan.json': 'f4bebb97',
  'state-v32-migrated-iron-king-half.json': '440cb1de',
  'state-v32-migrated-peasant-3x.json': 'ce791ff5',
  'state-v32-morale.json': '1b10a336',
  'state-v32-objectives.json': '779594f2',
  'state-v32-palisade.json': '80a7b5b4',
  'state-v32-peasant-3x.json': 'c2557b98',
  'state-v32-queues.json': 'f201045e',
  'state-v32-raid-announced.json': '0b8f0a66',
  'state-v32-raid.json': '926e3b9c',
  'state-v32-smithy-forging.json': '4662f24b',
  'state-v32-storage.json': '8bc24271',
  'state-v32-tavern-busy.json': 'ea3583d0',
  'state-v32-tavern.json': '460f8dc9',
  'state-v32-threat.json': 'c1c758fb',
  'state-v32-wage-arrears-ended.json': 'eec14256',
  'state-v32-wage-arrears-resumed.json': 'e5cd8bd8',
  'state-v32-wage-arrears.json': 'db39b4f7',
  'state-v32-warehouse-full.json': 'ee8555c4',
  'state-v32-week-scripted.json': 'dcb57b8d',
  'state-v47-campaign-defeated.json': '2cdfcfcb',
  'state-v47-campaign-marching.json': 'ac2774de',
  'state-v47-campaign-returning.json': '62bfacf1',
  'state-v47-caravan-escort.json': '08763df1',
  'state-v47-caravan.json': '3d91ea18',
  'state-v47-chapel.json': '40c431df',
  'state-v47-cold.json': 'd1babd9b',
  'state-v47-construction.json': '5156f2ec',
  'state-v47-council-encounters.json': '402d634b',
  'state-v47-council-hidden.json': '2f451d04',
  'state-v47-council-risk.json': '4f2772e5',
  'state-v47-council.json': '727b0a82',
  'state-v47-crafts.json': '9c5d221b',
  'state-v47-den-cleared.json': '8e48b601',
  'state-v47-expedition-crossroads.json': '7fdba9c9',
  'state-v47-expedition-returning.json': 'd8de0c93',
  'state-v47-expedition.json': '96eeebfc',
  'state-v47-famine-3x.json': '7b4baa5d',
  'state-v47-famine-ended.json': 'c4c3c5e4',
  'state-v47-famine-half.json': 'a8e8873c',
  'state-v47-famine-resumed.json': '82cefadf',
  'state-v47-famine-smithy.json': 'a7cce448',
  'state-v47-famine.json': '28d62ba6',
  'state-v47-fresh.json': '503d1d82',
  'state-v47-guild.json': '88c8baad',
  'state-v47-hero-captured.json': 'b2b7509d',
  'state-v47-hero-injured.json': '378d0a8e',
  'state-v47-hero-promised.json': '4481f183',
  'state-v47-horde-omens-exact.json': 'e12ff990',
  'state-v47-horde-omens-partial.json': 'f8b00e22',
  'state-v47-horde-omens-vague.json': '5c398c92',
  'state-v47-horde-previous-year.json': '084a424b',
  'state-v47-housing-full.json': '3ea55c85',
  'state-v47-iron-king-half.json': '23753e5c',
  'state-v47-iron-ridge.json': 'ab1f2194',
  'state-v47-market-council-effects.json': '9ec0f24c',
  'state-v47-market-opening.json': '0d77f084',
  'state-v47-market.json': '7218b4e1',
  'state-v47-master-waiting.json': 'c33c3b0a',
  'state-v47-masters.json': '3a0b0800',
  'state-v47-migrated-3x.json': 'caa54918',
  'state-v47-migrated-iron-king-caravan.json': 'e6192e33',
  'state-v47-migrated-iron-king-half.json': 'e6f7b974',
  'state-v47-migrated-peasant-3x.json': '51b8e641',
  'state-v47-morale.json': '0c3d3464',
  'state-v47-objectives.json': 'd8baa26c',
  'state-v47-outposts.json': '246472ea',
  'state-v47-palisade.json': '25d01ec4',
  'state-v47-peasant-3x.json': '5b25da08',
  'state-v47-queues.json': 'ceb2377a',
  'state-v47-raid-announced.json': '7f1e7851',
  'state-v47-raid.json': 'cfeaf10a',
  'state-v47-relics.json': '72169b0b',
  'state-v47-siege-between-waves.json': 'a1c2ff71',
  'state-v47-siege-ended.json': 'bafb8bbc',
  'state-v47-siege-scheduled.json': '83604919',
  'state-v47-smithy-forging.json': 'f2f07a22',
  'state-v47-storage.json': 'e27cd5cb',
  'state-v47-tavern-busy.json': 'f1f43bc8',
  'state-v47-tavern.json': '6f891bcd',
  'state-v47-threat.json': 'c5fbd149',
  'state-v47-trolls.json': 'aa3b43a7',
  'state-v47-vigil-fixed-offset.json': '1b5ff689',
  'state-v47-vows-active.json': '4a6ac724',
  'state-v47-vows-next-year.json': '68c1a547',
  'state-v47-wage-arrears-ended.json': 'e8a5f522',
  'state-v47-wage-arrears-resumed.json': '94935e54',
  'state-v47-wage-arrears.json': '683d16f9',
  'state-v47-warehouse-full.json': 'c7f5397c',
  'state-v47-week-scripted.json': '886c2437',
  'state-v47-white-wolf-window.json': 'a45476cd',
  'state-v48-campaign-defeated.json': '2e9a832e',
  'state-v48-campaign-marching.json': '16e47eef',
  'state-v48-campaign-returning.json': '1032753e',
  'state-v48-caravan-escort.json': 'cc562370',
  'state-v48-caravan.json': '89a1d337',
  'state-v48-chapel.json': 'e55bf5fe',
  'state-v48-cold.json': '409cea30',
  'state-v48-construction.json': '3211cc75',
  'state-v48-council-encounters.json': 'aa5e855b',
  'state-v48-council-hidden.json': '0007c44f',
  'state-v48-council-risk.json': 'f9f9ec34',
  'state-v48-council.json': '75deaae0',
  'state-v48-crafts.json': 'daeb61dc',
  'state-v48-den-cleared.json': '507b5e48',
  'state-v48-expedition-crossroads.json': 'bafcb9ae',
  'state-v48-expedition-returning.json': 'e3565d9c',
  'state-v48-expedition.json': '09ed5e69',
  'state-v48-famine-3x.json': '2e3cf010',
  'state-v48-famine-ended.json': 'be7220f7',
  'state-v48-famine-half.json': 'f40239a3',
  'state-v48-famine-resumed.json': '650f6f2e',
  'state-v48-famine-smithy.json': 'eae29d77',
  'state-v48-famine.json': 'a3de7263',
  'state-v48-fresh.json': 'b5a6d3c3',
  'state-v48-guild.json': '0126cb14',
  'state-v48-hero-captured.json': '07b98182',
  'state-v48-hero-injured.json': '920d14d1',
  'state-v48-hero-promised.json': '53e228b3',
  'state-v48-horde-omens-exact.json': 'e330bf4b',
  'state-v48-horde-omens-partial.json': 'd36ba385',
  'state-v48-horde-omens-vague.json': '4ddbf4bd',
  'state-v48-horde-previous-year.json': 'c89ac29e',
  'state-v48-housing-full.json': 'f732acd6',
  'state-v48-iron-king-half.json': '55959b2b',
  'state-v48-iron-ridge.json': '8236eeed',
  'state-v48-market-council-effects.json': 'a2f8b655',
  'state-v48-market-opening.json': 'bacfc497',
  'state-v48-market.json': '156f4654',
  'state-v48-master-waiting.json': '436fb7b5',
  'state-v48-masters.json': 'f4bfaa97',
  'state-v48-migrated-3x.json': 'a05c018d',
  'state-v48-migrated-iron-king-caravan.json': 'b080aef2',
  'state-v48-migrated-iron-king-half.json': '707ae9b1',
  'state-v48-migrated-peasant-3x.json': '37a8cf18',
  'state-v48-morale.json': 'a79ae55b',
  'state-v48-objectives.json': 'eba8b529',
  'state-v48-outposts.json': 'de090979',
  'state-v48-palisade.json': '86ad798e',
  'state-v48-peasant-3x.json': 'd9f3f2b8',
  'state-v48-queues.json': '385dcdbf',
  'state-v48-raid-announced.json': '72ee303a',
  'state-v48-raid.json': '15b1f035',
  'state-v48-relics.json': 'be5a8f34',
  'state-v48-siege-between-waves.json': '77288d24',
  'state-v48-siege-ended.json': '59c5d14e',
  'state-v48-siege-scheduled.json': '254bea6e',
  'state-v48-smithy-forging.json': '577a8ab5',
  'state-v48-storage.json': '8f38329f',
  'state-v48-tavern-busy.json': 'cd6ffe23',
  'state-v48-tavern.json': 'bcce9f18',
  'state-v48-threat.json': '11074774',
  'state-v48-trolls.json': '04213d3a',
  'state-v48-vigil-fixed-offset.json': 'ad013c24',
  'state-v48-vows-active.json': '3c8d41cb',
  'state-v48-vows-next-year.json': '7492238e',
  'state-v48-wage-arrears-ended.json': '7f48549f',
  'state-v48-wage-arrears-resumed.json': 'f66ec347',
  'state-v48-wage-arrears.json': '0867bd62',
  'state-v48-warehouse-full.json': 'b6997935',
  'state-v48-week-scripted.json': '3c977d3b',
  'state-v48-white-wolf-window.json': 'c6eb3ae4',
  'state-v49-campaign-defeated.json': '84fa50ee',
  'state-v49-campaign-marching.json': 'f3d9466f',
  'state-v49-campaign-returning.json': '3126ecfe',
  'state-v49-caravan-escort.json': 'ec861eda',
  'state-v49-caravan.json': '33823839',
  'state-v49-chapel.json': 'a9f71658',
  'state-v49-cold.json': 'f830d574',
  'state-v49-construction.json': '76d2a523',
  'state-v49-council-encounters.json': 'ef228825',
  'state-v49-council-hidden.json': '74a4b913',
  'state-v49-council-risk.json': '3a44a78c',
  'state-v49-council.json': '76d36962',
  'state-v49-crafts.json': '93450b9a',
  'state-v49-den-cleared.json': '0cd47afc',
  'state-v49-expedition-crossroads.json': '05d58d7a',
  'state-v49-expedition-returning.json': 'acfc9a00',
  'state-v49-expedition.json': '74f7d183',
  'state-v49-famine-3x.json': 'd63678fe',
  'state-v49-famine-ended.json': 'a6672805',
  'state-v49-famine-half.json': '65cf0607',
  'state-v49-famine-resumed.json': 'cfaeee06',
  'state-v49-famine-smithy.json': '1ba9aaf9',
  'state-v49-famine.json': '85ec96af',
  'state-v49-fresh.json': 'd57ac607',
  'state-v49-guild.json': 'd9700234',
  'state-v49-hero-captured.json': '26c6d968',
  'state-v49-hero-injured.json': '0cdb26f7',
  'state-v49-hero-promised.json': 'f6b581a1',
  'state-v49-horde-omens-exact.json': '2082fe43',
  'state-v49-horde-omens-partial.json': '775829cb',
  'state-v49-horde-omens-vague.json': '27c3f8d5',
  'state-v49-horde-previous-year.json': '3f2c1de4',
  'state-v49-housing-full.json': '6987a47c',
  'state-v49-iron-king-half.json': '11885479',
  'state-v49-iron-ridge.json': '9ee58985',
  'state-v49-market-council-effects.json': 'c83de8f5',
  'state-v49-market-opening.json': '7b54e1db',
  'state-v49-market.json': '8b776b02',
  'state-v49-master-waiting.json': 'c227bbeb',
  'state-v49-masters.json': '42d744c5',
  'state-v49-migrated-3x.json': '238264c5',
  'state-v49-migrated-iron-king-caravan.json': 'af8f7769',
  'state-v49-migrated-iron-king-half.json': '198a5938',
  'state-v49-migrated-peasant-3x.json': '69fd08e5',
  'state-v49-morale.json': '11304c7d',
  'state-v49-objectives.json': '7c4616a1',
  'state-v49-outposts.json': '7153f93e',
  'state-v49-palisade.json': 'e8cfeb80',
  'state-v49-peasant-3x.json': '4e3dd910',
  'state-v49-queues.json': '554b8c5d',
  'state-v49-raid-announced.json': '1f2d4e02',
  'state-v49-raid.json': 'a09f2ae1',
  'state-v49-relics.json': '1c3609b2',
  'state-v49-siege-between-waves.json': 'acca29d6',
  'state-v49-siege-ended.json': '1335d357',
  'state-v49-siege-scheduled.json': 'a48940aa',
  'state-v49-smithy-forging.json': '2d7724cf',
  'state-v49-storage.json': 'd9b9c999',
  'state-v49-tavern-busy.json': '5203d015',
  'state-v49-tavern.json': '8e03fbde',
  'state-v49-threat.json': '0b1c823a',
  'state-v49-trolls.json': '1d9bc016',
  'state-v49-vigil-fixed-offset.json': 'ce9366b2',
  'state-v49-vows-active.json': '712984b9',
  'state-v49-vows-next-year.json': '3df010b7',
  'state-v49-wage-arrears-ended.json': 'b402ce89',
  'state-v49-wage-arrears-resumed.json': '323d0d27',
  'state-v49-wage-arrears.json': '627a0162',
  'state-v49-warehouse-full.json': '8308eac7',
  'state-v49-week-scripted.json': '06163eb0',
  'state-v49-white-wolf-window.json': '20eb0f32',
  'state-v50-campaign-defeated.json': '4824cf4a',
  'state-v50-campaign-marching.json': '87e5e0eb',
  'state-v50-campaign-returning.json': '30847cba',
  'state-v50-caravan-escort.json': 'e43a0d16',
  'state-v50-caravan.json': 'f3df3f7d',
  'state-v50-chapel.json': 'bba15634',
  'state-v50-cold.json': 'bd95d7c0',
  'state-v50-construction.json': '14b3e5cf',
  'state-v50-council-encounters.json': 'ea4c4779',
  'state-v50-council-hidden.json': '85723a17',
  'state-v50-council-risk.json': 'e883b2b8',
  'state-v50-council.json': '99feed9e',
  'state-v50-crafts.json': '47346b56',
  'state-v50-den-cleared.json': 'ba493558',
  'state-v50-expedition-crossroads.json': 'e177127e',
  'state-v50-expedition-returning.json': '3526be74',
  'state-v50-expedition.json': '7f572cb7',
  'state-v50-famine-3x.json': '11ea2d22',
  'state-v50-famine-ended.json': '8e14bf61',
  'state-v50-famine-half.json': 'de382db3',
  'state-v50-famine-resumed.json': 'af6d2612',
  'state-v50-famine-smithy.json': 'f87d74f5',
  'state-v50-famine.json': '8fa1c553',
  'state-v50-fresh.json': '76b166b3',
  'state-v50-guild.json': '36578a58',
  'state-v50-hero-captured.json': 'aa8520b4',
  'state-v50-hero-injured.json': '61aa94bb',
  'state-v50-hero-promised.json': 'ed74102d',
  'state-v50-horde-omens-exact.json': 'e20df3a7',
  'state-v50-horde-omens-partial.json': '3def768f',
  'state-v50-horde-omens-vague.json': '05ed6659',
  'state-v50-horde-previous-year.json': 'b4015a30',
  'state-v50-housing-full.json': '08554818',
  'state-v50-iron-king-half.json': 'e339c2ed',
  'state-v50-iron-ridge.json': 'b069be81',
  'state-v50-market-council-effects.json': 'f00c6821',
  'state-v50-market-opening.json': 'f2ffbc0f',
  'state-v50-market.json': '494f0516',
  'state-v50-master-waiting.json': '707ba81f',
  'state-v50-masters.json': 'ac452011',
  'state-v50-migrated-3x.json': '2c6cc603',
  'state-v50-migrated-iron-king-caravan.json': '66ca5fc3',
  'state-v50-migrated-iron-king-half.json': 'b0a3cf06',
  'state-v50-migrated-peasant-3x.json': '900b341b',
  'state-v50-morale.json': 'a65b32d1',
  'state-v50-objectives.json': 'aa15e855',
  'state-v50-outposts.json': '04e68692',
  'state-v50-palisade.json': '253c535c',
  'state-v50-peasant-3x.json': 'd85c082b',
  'state-v50-queues.json': 'eabb1521',
  'state-v50-raid-announced.json': 'c6c6f556',
  'state-v50-raid.json': '22e0c61d',
  'state-v50-relics.json': '33fbc44e',
  'state-v50-siege-between-waves.json': '9e2e7942',
  'state-v50-siege-ended.json': '3c1b080b',
  'state-v50-siege-scheduled.json': '4d454556',
  'state-v50-smithy-forging.json': 'e0fd818b',
  'state-v50-storage.json': '0721e805',
  'state-v50-tavern-busy.json': '74f7a3f1',
  'state-v50-tavern.json': 'cbed983a',
  'state-v50-threat.json': '007138de',
  'state-v50-trolls.json': '6bf46e0f',
  'state-v50-vigil-fixed-offset.json': 'd23a6bfe',
  'state-v50-vows-active.json': 'd1ff132d',
  'state-v50-vows-next-year.json': 'd8ae0c0b',
  'state-v50-wage-arrears-ended.json': 'f0f82ecd',
  'state-v50-wage-arrears-resumed.json': 'd1cc1923',
  'state-v50-wage-arrears.json': '3f416a96',
  'state-v50-warehouse-full.json': '7047e543',
  'state-v50-week-scripted.json': '3d07bb64',
  'state-v50-white-wolf-window.json': 'c8850446',
  'state-v51-campaign-defeated.json': '0a24751c',
  'state-v51-campaign-marching.json': 'a67954e9',
  'state-v51-campaign-returning.json': '4953eae0',
  'state-v51-caravan-escort.json': '874d1ecc',
  'state-v51-caravan.json': '88f92ad7',
  'state-v51-chapel.json': '0ac15cf6',
  'state-v51-cold.json': '624f0282',
  'state-v51-construction.json': '2b369a59',
  'state-v51-council-encounters.json': '89df62af',
  'state-v51-council-hidden.json': '67795901',
  'state-v51-council-risk.json': '7e810a9e',
  'state-v51-council.json': 'e166e3ec',
  'state-v51-crafts.json': '195224c4',
  'state-v51-den-cleared.json': 'f0a70c6a',
  'state-v51-expedition-crossroads.json': 'c18a628c',
  'state-v51-expedition-returning.json': 'ea0f37c6',
  'state-v51-expedition.json': '68ddb449',
  'state-v51-famine-3x.json': '982419b0',
  'state-v51-famine-ended.json': '5b397843',
  'state-v51-famine-half.json': 'd8f69dd5',
  'state-v51-famine-resumed.json': 'c96d6c64',
  'state-v51-famine-smithy.json': '5f00c377',
  'state-v51-famine.json': '5e2926f9',
  'state-v51-fresh.json': '5e2570a5',
  'state-v51-guild.json': 'a959ac4e',
  'state-v51-hero-captured.json': 'e381e212',
  'state-v51-hero-injured.json': '066e69c1',
  'state-v51-hero-promised.json': '54de7577',
  'state-v51-horde-omens-exact.json': '54256bbd',
  'state-v51-horde-omens-partial.json': 'ad563319',
  'state-v51-horde-omens-vague.json': '1de5750f',
  'state-v51-horde-previous-year.json': 'bd7f88de',
  'state-v51-housing-full.json': '209500d6',
  'state-v51-iron-king-half.json': '36aa6eab',
  'state-v51-iron-ridge.json': '987630c7',
  'state-v51-market-council-effects.json': '1f37e20b',
  'state-v51-market-opening.json': 'ff50eb01',
  'state-v51-market.json': '52e36948',
  'state-v51-master-waiting.json': 'f3c4e825',
  'state-v51-masters.json': 'eb63d627',
  'state-v51-migrated-3x.json': '01ea7bbd',
  'state-v51-migrated-iron-king-caravan.json': 'e7ca5030',
  'state-v51-migrated-iron-king-half.json': 'fe3784ff',
  'state-v51-migrated-peasant-3x.json': 'edbeebd8',
  'state-v51-morale.json': '7a18947f',
  'state-v51-objectives.json': '4cdba21f',
  'state-v51-outposts.json': 'ec2dc1c4',
  'state-v51-palisade.json': '560899a2',
  'state-v51-peasant-3x.json': 'b67165b2',
  'state-v51-queues.json': 'ea3df947',
  'state-v51-raid-announced.json': 'e4ebc048',
  'state-v51-raid.json': '83034c0b',
  'state-v51-relics.json': '994587ac',
  'state-v51-siege-between-waves.json': '00fa10d8',
  'state-v51-siege-ended.json': '8d5d7ab5',
  'state-v51-siege-scheduled.json': '5636daac',
  'state-v51-smithy-forging.json': 'd5ef1281',
  'state-v51-storage.json': '957c3c9f',
  'state-v51-tavern-busy.json': '0ab80cf7',
  'state-v51-tavern.json': '74b01e08',
  'state-v51-threat.json': '7c7005c8',
  'state-v51-trolls.json': '9ef9fc71',
  'state-v51-vigil-fixed-offset.json': 'b3bdc9b4',
  'state-v51-vows-active.json': 'f2a3afbb',
  'state-v51-vows-next-year.json': '02fdb789',
  'state-v51-wage-arrears-ended.json': '91fee34b',
  'state-v51-wage-arrears-resumed.json': '53e31c0d',
  'state-v51-wage-arrears.json': '77dcb8d0',
  'state-v51-warehouse-full.json': '25386689',
  'state-v51-week-scripted.json': '8679dee2',
  'state-v51-white-wolf-window.json': 'dbc5ab44',
  'state-v52-campaign-defeated.json': '75897ec4',
  'state-v52-campaign-marching.json': '57ad1681',
  'state-v52-campaign-returning.json': '9a512138',
  'state-v52-caravan-escort.json': '9050f094',
  'state-v52-caravan.json': '011d21ef',
  'state-v52-chapel.json': 'd9f37dae',
  'state-v52-cold.json': '10648fca',
  'state-v52-construction.json': '4b7ec4a1',
  'state-v52-council-encounters.json': '763505e7',
  'state-v52-council-hidden.json': '6f3670a9',
  'state-v52-council-risk.json': '7ab0a246',
  'state-v52-council.json': '394e2bd4',
  'state-v52-crafts.json': '3b415fcc',
  'state-v52-den-cleared.json': 'caa2ae32',
  'state-v52-expedition-crossroads.json': 'f12b7214',
  'state-v52-expedition-returning.json': '422150be',
  'state-v52-expedition.json': '0268a661',
  'state-v52-famine-3x.json': '4d5a0c98',
  'state-v52-famine-ended.json': 'a603c54b',
  'state-v52-famine-half.json': '1d25313d',
  'state-v52-famine-resumed.json': '3ff69b3c',
  'state-v52-famine-smithy.json': '247143ef',
  'state-v52-famine.json': 'a2655291',
  'state-v52-fresh.json': '3367197d',
  'state-v52-guild.json': 'fbc7a8a6',
  'state-v52-hero-captured.json': '417c428a',
  'state-v52-hero-injured.json': '579cb019',
  'state-v52-hero-promised.json': 'b980beaf',
  'state-v52-horde-omens-exact.json': '1eedae55',
  'state-v52-horde-omens-partial.json': 'e0e7b391',
  'state-v52-horde-omens-vague.json': 'f0501e67',
  'state-v52-horde-previous-year.json': '24068b56',
  'state-v52-housing-full.json': '5250924e',
  'state-v52-iron-king-half.json': '18d500b3',
  'state-v52-iron-ridge.json': '07b851cf',
  'state-v52-market-council-effects.json': '01974be3',
  'state-v52-market-opening.json': '3927e849',
  'state-v52-market.json': '7b226000',
  'state-v52-master-waiting.json': 'e27460dd',
  'state-v52-masters.json': 'a0e4bd0f',
  'state-v52-migrated-3x.json': '14b0ee9d',
  'state-v52-migrated-iron-king-caravan.json': '43e8ba59',
  'state-v52-migrated-iron-king-half.json': 'f669b208',
  'state-v52-migrated-peasant-3x.json': '6d0184d9',
  'state-v52-morale.json': '811a4737',
  'state-v52-neighbors.json': 'e46c11a2',
  'state-v52-objectives.json': '77d81d97',
  'state-v52-outposts.json': '33fac31c',
  'state-v52-palisade.json': 'a082f83a',
  'state-v52-peasant-3x.json': 'd4e26d9c',
  'state-v52-queues.json': 'f59564cf',
  'state-v52-raid-announced.json': '1cbf86a0',
  'state-v52-raid.json': '8408ef63',
  'state-v52-relics.json': '12e12904',
  'state-v52-siege-between-waves.json': '05a0c530',
  'state-v52-siege-ended.json': 'b9d69f0d',
  'state-v52-siege-scheduled.json': '0bb19174',
  'state-v52-smithy-forging.json': '5451faa9',
  'state-v52-storage.json': '6f600037',
  'state-v52-tavern-busy.json': 'f283ad1f',
  'state-v52-tavern.json': '9c5125a0',
  'state-v52-threat.json': '1062bb70',
  'state-v52-trolls.json': '13b77279',
  'state-v52-vigil-fixed-offset.json': 'be08ff6c',
  'state-v52-vows-active.json': '60e46bf3',
  'state-v52-vows-next-year.json': '03ebb721',
  'state-v52-wage-arrears-ended.json': '51ef2e93',
  'state-v52-wage-arrears-resumed.json': 'f85afcd5',
  'state-v52-wage-arrears.json': 'cfe25ac8',
  'state-v52-warehouse-full.json': '6daf3aa1',
  'state-v52-week-scripted.json': '90052a9a',
  'state-v52-white-wolf-window.json': '04fdd37c',
  'state-v53-academy.json': '37069efd',
  'state-v53-campaign-defeated.json': '82513e53',
  'state-v53-campaign-marching.json': 'fbb784e6',
  'state-v53-campaign-returning.json': '83c043e9',
  'state-v53-caravan-escort.json': 'b7c4f487',
  'state-v53-caravan.json': '43df6d04',
  'state-v53-chapel.json': 'b7e3038f',
  'state-v53-cold.json': 'f966085f',
  'state-v53-construction.json': 'c97c4af8',
  'state-v53-council-encounters.json': 'fb3e1f58',
  'state-v53-council-hidden.json': 'f686d55a',
  'state-v53-council-risk.json': 'ac6a6b5b',
  'state-v53-council.json': '1bd150db',
  'state-v53-crafts.json': '5c839347',
  'state-v53-den-cleared.json': '4482e20b',
  'state-v53-expedition-crossroads.json': 'aae06b07',
  'state-v53-expedition-returning.json': 'cce2b877',
  'state-v53-expedition.json': '61c67dc8',
  'state-v53-famine-3x.json': 'f83130fd',
  'state-v53-famine-ended.json': 'c8fbfc9e',
  'state-v53-famine-half.json': 'f0851f6a',
  'state-v53-famine-resumed.json': '5174b023',
  'state-v53-famine-smithy.json': 'e1422ae0',
  'state-v53-famine.json': 'af6a3e22',
  'state-v53-fresh.json': '8f640ef2',
  'state-v53-guild.json': '8e9792c1',
  'state-v53-hero-captured.json': '3b0696fd',
  'state-v53-hero-injured.json': 'f86dc5ee',
  'state-v53-hero-promised.json': '8c09df18',
  'state-v53-horde-omens-exact.json': '34701136',
  'state-v53-horde-omens-partial.json': '51a7ae8d',
  'state-v53-horde-omens-vague.json': 'd26d7e47',
  'state-v53-horde-previous-year.json': '63228619',
  'state-v53-housing-full.json': 'cc84f893',
  'state-v53-iron-king-half.json': '00d58b94',
  'state-v53-iron-ridge.json': 'befc7324',
  'state-v53-market-council-effects.json': 'cb67c56a',
  'state-v53-market-opening.json': 'e033bff2',
  'state-v53-market.json': '00b0d463',
  'state-v53-master-waiting.json': '648475cc',
  'state-v53-masters.json': 'aef628a4',
  'state-v53-migrated-3x.json': '71ff190b',
  'state-v53-migrated-iron-king-caravan.json': 'e9a6e604',
  'state-v53-migrated-iron-king-half.json': '7e887667',
  'state-v53-migrated-peasant-3x.json': 'db92ed3a',
  'state-v53-morale.json': '5851cf76',
  'state-v53-neighbors.json': 'b96d4e57',
  'state-v53-objectives.json': '4599ea64',
  'state-v53-outposts.json': 'd9ccd25b',
  'state-v53-palisade.json': '5c276bdf',
  'state-v53-peasant-3x.json': '3d1e3e6f',
  'state-v53-queues.json': '83f8f438',
  'state-v53-raid-announced.json': 'e703aea1',
  'state-v53-raid.json': '5554c1c8',
  'state-v53-relics.json': '75237d1f',
  'state-v53-siege-between-waves.json': 'f27be563',
  'state-v53-siege-ended.json': '6646ba0e',
  'state-v53-siege-scheduled.json': 'e6317a4f',
  'state-v53-smithy-forging.json': '5c50bacc',
  'state-v53-storage.json': '53aec8c2',
  'state-v53-tavern-busy.json': 'b4ad40ca',
  'state-v53-tavern.json': 'd45a1cab',
  'state-v53-threat.json': 'c11fd677',
  'state-v53-trolls.json': '6e94b878',
  'state-v53-vigil-fixed-offset.json': '5dd09aed',
  'state-v53-vows-active.json': 'baf7ed36',
  'state-v53-vows-next-year.json': '1a36cc7e',
  'state-v53-wage-arrears-ended.json': '079c4d94',
  'state-v53-wage-arrears-resumed.json': '092a6e38',
  'state-v53-wage-arrears.json': '1b88d8dd',
  'state-v53-warehouse-full.json': '302e489c',
  'state-v53-week-scripted.json': '67c2ecef',
  'state-v53-white-wolf-window.json': 'ab59fa31',
  'state-v54-academy.json': 'a0877cf0',
  'state-v54-campaign-defeated.json': '9ec0f420',
  'state-v54-campaign-marching.json': '4e6f6985',
  'state-v54-campaign-returning.json': '23d6867c',
  'state-v54-caravan-escort.json': '996b0c2e',
  'state-v54-caravan.json': '79c925b5',
  'state-v54-chapel.json': '0b5bafe0',
  'state-v54-cold.json': '941b0014',
  'state-v54-construction.json': '815887df',
  'state-v54-council-encounters.json': '077106fb',
  'state-v54-council-hidden.json': '45390d45',
  'state-v54-council-risk.json': '22b456c2',
  'state-v54-council.json': '43d5ad62',
  'state-v54-crafts.json': '86ae24de',
  'state-v54-customs.json': '1191a9ec',
  'state-v54-den-cleared.json': 'd70ed830',
  'state-v54-expedition-crossroads.json': '43f15ef2',
  'state-v54-expedition-returning.json': 'a860f4aa',
  'state-v54-expedition.json': 'd9c7e02b',
  'state-v54-famine-3x.json': '45fadea6',
  'state-v54-famine-ended.json': '93530037',
  'state-v54-famine-half.json': '92b83ac1',
  'state-v54-famine-resumed.json': 'ef20ebda',
  'state-v54-famine-smithy.json': '93dd502d',
  'state-v54-famine.json': 'eac0c7b3',
  'state-v54-fresh.json': 'c269563f',
  'state-v54-guild.json': 'f909a8c2',
  'state-v54-hero-captured.json': '3b4816f6',
  'state-v54-hero-injured.json': 'f2d7a703',
  'state-v54-hero-promised.json': '377287b3',
  'state-v54-horde-omens-exact.json': 'f09172db',
  'state-v54-horde-omens-partial.json': 'd8821542',
  'state-v54-horde-omens-vague.json': 'e77b52da',
  'state-v54-horde-previous-year.json': 'bbfa1fd2',
  'state-v54-housing-full.json': 'f4d89102',
  'state-v54-iron-king-half.json': '44dd4b5d',
  'state-v54-iron-ridge.json': 'b38ff191',
  'state-v54-market-council-effects.json': '448d89d7',
  'state-v54-market-opening.json': '404ba135',
  'state-v54-market.json': '4b1bdb2c',
  'state-v54-master-waiting.json': '2ff608b1',
  'state-v54-masters.json': 'b0a384f5',
  'state-v54-migrated-3x.json': '4d58e246',
  'state-v54-migrated-iron-king-caravan.json': '5fb14d41',
  'state-v54-migrated-iron-king-half.json': '8403d71c',
  'state-v54-migrated-peasant-3x.json': 'bfeeadd1',
  'state-v54-morale.json': 'a868a823',
  'state-v54-neighbors.json': '82f9800e',
  'state-v54-objectives.json': 'c20d5921',
  'state-v54-outposts.json': '266a51f0',
  'state-v54-palisade.json': 'caf504d8',
  'state-v54-peasant-3x.json': 'eb539f70',
  'state-v54-queues.json': 'db27efa3',
  'state-v54-raid-announced.json': '11f8e992',
  'state-v54-raid.json': '7cbb33e7',
  'state-v54-relics.json': '706f36ae',
  'state-v54-siege-between-waves.json': '2533a5b4',
  'state-v54-siege-ended.json': '57458523',
  'state-v54-siege-scheduled.json': '01c8fbb0',
  'state-v54-smithy-forging.json': '78b83ea5',
  'state-v54-storage.json': '1cc866c1',
  'state-v54-tavern-busy.json': '4e99984d',
  'state-v54-tavern.json': 'bbf479d4',
  'state-v54-threat.json': '076e1054',
  'state-v54-trolls.json': 'e74bc527',
  'state-v54-vigil-fixed-offset.json': '41736232',
  'state-v54-vows-active.json': '2ee5a867',
  'state-v54-vows-next-year.json': 'ea563c25',
  'state-v54-wage-arrears-ended.json': '6183a17d',
  'state-v54-wage-arrears-resumed.json': 'f3ee7c67',
  'state-v54-wage-arrears.json': '91b98466',
  'state-v54-warehouse-full.json': 'e3605393',
  'state-v54-week-scripted.json': '811d7078',
  'state-v54-white-wolf-window.json': '318740d8',
};

/** Um herói como o motor o grava: o ponto de partida dos estados estragados de propósito. */
const HERO = {
  id: 'hero-1',
  name: 'Edda',
  gender: 'f',
  classId: 'warrior',
  level: 1,
  xp: 0,
  traits: ['loyal'],
  status: 'idle',
  injury: null,
  captivity: null,
  equipment: { weapon: null, armor: null, accessory: null },
  joinedAtMs: 0,
  freedAtMs: null,
  discontent: false,
} as const;

/** Um candidato da Taverna como o motor o grava. */
const OFFER = {
  offerId: 'offer-1',
  templateId: 'braveWarrior',
  name: 'Aldara',
  gender: 'f',
  price: 110,
} as const;

/** Põe a Taverna com um candidato bom no estado e deixa o teste estragá-lo. */
function withOffer(state: Draft, damage: (offer: Draft) => unknown): void {
  const offer: Draft = { ...OFFER };
  state.settlement.buildings.tavern = 1;
  state.ids = { ...state.ids, offer: 1 };
  state.guild.tavernOffers = [offer];
  state.guild.tavern = {
    extraOffer: false,
    nextRotationAtMs: state.lastProcessedAt + 86_400_000,
    festival: null,
    lastFestivalAtMs: null,
  };
  damage(offer);
}

/** Põe um herói bom no estado e deixa o teste estragá-lo. */
function withHero(state: Draft, damage: (hero: Draft) => unknown): void {
  const hero: Draft = { ...HERO, traits: [...HERO.traits] };
  damage(hero);
  state.ids = { ...state.ids, hero: 1 };
  state.guild.heroes = [hero];
}

describe('a lista de passos', () => {
  it('tem um passo por versão, em ordem, até a versão atual', () => {
    expect(migrationSteps.map((step) => step.from)).toEqual(
      Array.from({ length: CURRENT_SCHEMA_VERSION - 1 }, (_, index) => index + 1),
    );
    for (const step of migrationSteps) {
      expect(step.summary.trim()).not.toBe('');
    }
  });

  it('uma partida nova nasce na versão atual e sem fronteira de atualização', () => {
    const state = newGame();
    expect(state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(state.migratedAtMs).toBeNull();
    expect(migrateState(state, { timeScale: 1 })).toBe(state);
  });

  it('há retratos de todas as versões que já existiram', () => {
    const versions = new Set(fixtures.map((fixture) => fixture.version));
    for (let version = 1; version <= CURRENT_SCHEMA_VERSION; version += 1) {
      expect(versions, `retratos da versão ${version}`).toContain(version);
    }
  });

  it('os retratos de versões anteriores estão congelados', () => {
    const old = Object.fromEntries(
      fixtures
        .filter((fixture) => fixture.version < CURRENT_SCHEMA_VERSION)
        .map((fixture) => [fixture.name, fingerprint(fixture.text)]),
    );
    expect(old).toEqual(FROZEN);
  });
});

describe('a forma da versão atual', () => {
  it('aceita uma partida nova, em qualquer ritmo e dificuldade', () => {
    expect(currentShape(newGame(), '')).toBeNull();
    const other = { ...newGame(), settings: { ...newGame().settings, timeScale: 0.5 } };
    expect(
      currentShape({ ...other, settings: { ...other.settings, difficulty: 'ironKing' } }, ''),
    ).toBeNull();
  });

  it('aceita todos os estados do cenário de 7 dias, depois de passarem pelo banco', () => {
    const { days } = runWeekScenario();
    expect(days.length).toBe(7);
    for (const { state } of days) {
      expect(currentShape(JSON.parse(JSON.stringify(state)), '')).toBeNull();
    }
  });

  const damages: Array<[string, (state: Draft) => unknown]> = [
    ['um campo que o motor não escreve', (state) => (state.settlement.mood = 50)],
    ['a moral ausente', (state) => delete state.settlement.morale],
    ['uma moral negativa', (state) => (state.settlement.morale = -1)],
    ['uma moral quebrada', (state) => (state.settlement.morale = 49.5)],
    ['os efeitos de moral ausentes', (state) => delete state.settlement.moraleEffects],
    [
      'um efeito de moral sem prazo',
      (state) => (state.settlement.moraleEffects = [{ id: 'a', label: 'b', amount: 5 }]),
    ],
    [
      'um efeito de moral com um campo a mais',
      (state) =>
        (state.settlement.moraleEffects = [
          { id: 'a', label: 'b', amount: 5, untilMs: 7_200_000, kind: 'morale' },
        ]),
    ],
    ['o Conselho ausente', (state) => delete state.council],
    ['o Conselho sem a próxima audiência', (state) => delete state.council.nextDrawAtMs],
    ['o Conselho com um campo a mais', (state) => (state.council.effects = [])],
    ['uma flag que não vale `true`', (state) => (state.council.flags = { 'toll.paid': 1 })],
    [
      'uma carta na mesa sem prazo',
      (state) => (state.council.pending = [{ instanceId: 'alms-1', cardId: 'alms', drawnAtMs: 0 }]),
    ],
    [
      'uma continuação sem a escolha que a agendou',
      (state) => (state.council.scheduled = [{ cardId: 'alms', atMs: 7_200_000 }]),
    ],
    [
      'um efeito escondido sem instante',
      (state) =>
        (state.council.delayed = [{ instanceId: 'alms-1', cardId: 'alms', optionId: 'bless' }]),
    ],
    ['uma carta expirada que não é texto', (state) => (state.council.expired = [7])],
    ['a Torre de Vigia ausente', (state) => delete state.settlement.buildings.watchtower],
    ['a Paliçada ausente', (state) => delete state.settlement.buildings.palisade],
    ['a Paliçada com nível quebrado', (state) => (state.settlement.buildings.palisade = 1.5)],
    [
      'uma obra de um edifício que o motor não conhece',
      (state) =>
        (state.settlement.constructionQueues[0] = {
          building: 'stoneWall',
          targetLevel: 3,
          startedAtMs: 0,
          finishesAtMs: 3_600_000,
        }),
    ],
    ['o mapa ausente', (state) => delete state.map],
    ['o mapa sem a Ameaça', (state) => delete state.map.threat],
    ['uma Ameaça negativa', (state) => (state.map.threat = -5)],
    ['uma Ameaça quebrada', (state) => (state.map.threat = 12.5)],
    ['o mapa com um campo a mais', (state) => (state.map.radius = 3)],
    [
      'um tile de um tipo que o motor não conhece',
      (state) => (state.map.tiles.camp = { type: 'ironVein', threatActive: true }),
    ],
    [
      'o Acampamento fora da chave do próprio tipo',
      (state) => (state.map.tiles.camp = { type: 'raiderCamp', threatActive: true }),
    ],
    [
      'duas Fortalezas da Horda',
      (state) => {
        state.map.tiles.hordeFortress = { type: 'hordeFortress', threatActive: true };
        state.map.tiles.fortress2 = { type: 'hordeFortress', threatActive: true };
      },
    ],
    [
      'o Covil de Lobos com o tipo da Fortaleza',
      (state) => (state.map.tiles.wolfDen = { type: 'hordeFortress', threatActive: true }),
    ],
    [
      'a chave do Acampamento com outro tipo',
      (state) => (state.map.tiles.raiderCamp = { type: 'wolfDen', threatActive: true }),
    ],
    [
      'um tile sem dizer se a ameaça está ativa',
      (state) => (state.map.tiles.wolfDen = { type: 'wolfDen' }),
    ],
    ['as incursões ausentes', (state) => delete state.horde],
    ['a Horda com um campo a mais', (state) => (state.horde.memory = [])],
    [
      'uma incursão sem tamanho',
      (state) =>
        (state.horde.scheduledRaids = [
          { id: 'threat-1', atMs: 7_200_000, kind: 'threat', enemy: 'wolves', announcedAtMs: null },
        ]),
    ],
    [
      'uma incursão de um inimigo que o motor não conhece',
      (state) =>
        (state.horde.scheduledRaids = [
          {
            id: 'threat-1',
            atMs: 7_200_000,
            kind: 'threat',
            enemy: 'raiders',
            size: 'light',
            announcedAtMs: null,
          },
        ]),
    ],
    ['os feridos ausentes', (state) => delete state.settlement.injured],
    ['um ferido sem prazo', (state) => (state.settlement.injured = [{ building: 'farm' }])],
    [
      'um ferido sem dizer de onde saiu',
      (state) => (state.settlement.injured = [{ untilMs: 7_200_000 }]),
    ],
    [
      'um ferido de um edifício que não tem ofício',
      (state) => (state.settlement.injured = [{ untilMs: 7_200_000, building: 'housing' }]),
    ],
    [
      'um ferido com um campo a mais',
      (state) =>
        (state.settlement.injured = [{ untilMs: 7_200_000, building: null, raidId: 'threat-1' }]),
    ],
    ['os contadores de identidade ausentes', (state) => delete state.ids],
    ['os contadores de identidade nulos', (state) => (state.ids = null)],
    ['um contador de identidade negativo', (state) => (state.ids = { hero: -1 })],
    ['um contador de identidade quebrado', (state) => (state.ids = { hero: 1.5 })],
    ['um contador de identidade em texto', (state) => (state.ids = { hero: '3' })],
    ['um contador de identidade sem tipo', (state) => (state.ids = { '': 3 })],
    ['um contador de um tipo fora da forma', (state) => (state.ids = { 'hero-1': 3 })],
    ['um fluxo de sorteio de nome desconhecido', (state) => (state.rng = { market: [1, 2, 3, 4] })],
    [
      'um fluxo de uma família desconhecida',
      (state) => (state.rng = { 'hero:hero-1': [1, 2, 3, 4] }),
    ],
    [
      'um fluxo de família sem identificador',
      (state) => (state.rng = { 'expedition:': [1, 2, 3, 4] }),
    ],
    [
      'um fluxo de família com identificador sem número',
      (state) => (state.rng = { 'expedition:expedition': [1, 2, 3, 4] }),
    ],
    [
      'um fluxo de família com o número zero',
      (state) => (state.rng = { 'caravan:caravan-0': [1, 2, 3, 4] }),
    ],
    [
      'um fluxo de uma família com o identificador de outro tipo',
      (state) => {
        state.ids = { hero: 1, expedition: 1 };
        state.rng = { 'expedition:hero-1': [1, 2, 3, 4] };
      },
    ],
    [
      'um fluxo de uma família com o identificador de outra família',
      (state) => {
        state.ids = { expedition: 1, caravan: 1 };
        state.rng = { 'caravan:expedition-1': [1, 2, 3, 4] };
      },
    ],
    [
      'um fluxo de entidade com um número que não é inteiro seguro',
      (state) => {
        state.ids = { expedition: Number.MAX_SAFE_INTEGER };
        state.rng = { 'expedition:expedition-99999999999999999999999': [1, 2, 3, 4] };
      },
    ],
    [
      'um fluxo de entidade sem contador nenhum',
      (state) => (state.rng = { 'expedition:expedition-5': [1, 2, 3, 4] }),
    ],
    [
      'um fluxo de entidade além do contador da família',
      (state) => {
        state.ids = { expedition: 4, caravan: 9 };
        state.rng = { 'expedition:expedition-5': [1, 2, 3, 4] };
      },
    ],
    [
      'um fluxo de entidade com o contador só de outro tipo',
      (state) => {
        state.ids = { hero: 9 };
        state.rng = { 'caravan:caravan-1': [1, 2, 3, 4] };
      },
    ],
    [
      'um fluxo fixo com sufixo de entidade',
      (state) => (state.rng = { 'council:council-1': [1, 2, 3, 4] }),
    ],
    ['um fluxo com três palavras', (state) => (state.rng = { council: [1, 2, 3] })],
    ['um fluxo com cinco palavras', (state) => (state.rng = { council: [1, 2, 3, 4, 5] })],
    ['um fluxo com uma palavra negativa', (state) => (state.rng = { morale: [1, -2, 3, 4] })],
    ['um fluxo com uma palavra quebrada', (state) => (state.rng = { morale: [1, 2.5, 3, 4] })],
    [
      'um fluxo com uma palavra acima de 32 bits',
      (state) => (state.rng = { horde: [1, 2, 3, 0x1_0000_0000] }),
    ],
    ['um fluxo todo zero', (state) => (state.rng = { horde: [0, 0, 0, 0] })],
    ['um fluxo que não é lista', (state) => (state.rng = { horde: { 0: 1 } })],
    ['a chave de limite da versão 1', (state) => (state.settings.capsEnabled = false)],
    ['uma dificuldade desconhecida', (state) => (state.settings.difficulty = 'normal')],
    ['um ritmo zero', (state) => (state.settings.timeScale = 0)],
    ['o ritmo ausente', (state) => delete state.settings.timeScale],
    ['a fronteira ausente', (state) => delete state.migratedAtMs],
    ['o frio ausente', (state) => delete state.settlement.cold],
    ['um frio sem data', (state) => (state.settlement.cold = {})],
    ['o Celeiro ausente', (state) => delete state.settlement.buildings.granary],
    ['um edifício que o motor não conhece', (state) => (state.settlement.buildings.tower = 1)],
    ['o desperdício ausente', (state) => delete state.settlement.wasted],
    ['um desperdício negativo', (state) => (state.settlement.wasted.food = -1)],
    ['o desperdício de um recurso a menos', (state) => delete state.settlement.wasted.gold],
    ['uma fila de obras só', (state) => state.settlement.constructionQueues.pop()],
    ['uma fila de obras a mais', (state) => state.settlement.constructionQueues.push(null)],
    [
      'uma planejada sem dizer se é automática',
      (state) => (state.settlement.planned = [{ building: 'farm', targetLevel: 2 }]),
    ],
    [
      'uma planejada com a marca que não é sim nem não',
      (state) => (state.settlement.planned = [{ building: 'farm', targetLevel: 2, autoStart: 1 }]),
    ],
    ['a guilda ausente', (state) => delete state.guild],
    ['a guilda nula', (state) => (state.guild = null)],
    ['a guilda sem a lista de heróis', (state) => delete state.guild.heroes],
    ['a guilda sem o atraso', (state) => delete state.guild.wageArrears],
    ['a guilda sem o registro do último atraso', (state) => delete state.guild.lastWageArrears],
    // Nada da Fase D antes da Fase D (regra 6 do CLAUDE.md).
    // As expedições (versão 17). O que só se vê olhando dois campos (a equipe, os prazos, o
    // fluxo de sorteio de quem já voltou) está em `expeditions.test.ts`.
    ['a guilda sem as expedições', (state) => delete state.guild.expeditions],
    ['a guilda sem os relatórios de expedição', (state) => delete state.guild.reports],
    ['a Guilda ausente dos edifícios', (state) => delete state.settlement.buildings.guild],
    ['a Guilda com nível quebrado', (state) => (state.settlement.buildings.guild = 1.5)],
    ['as expedições que não são lista', (state) => (state.guild.expeditions = {})],
    ['uma expedição que não é objeto', (state) => (state.guild.expeditions = ['expedition-1'])],
    ['um relatório que não é objeto', (state) => (state.guild.reports = [null])],
    // Os desfechos (versão 18).
    ['a guilda sem o arsenal', (state) => delete state.guild.inventory],
    ['o arsenal que não é lista', (state) => (state.guild.inventory = {})],
    ['um item sem o identificador', (state) => (state.guild.inventory = [{ defId: 'ashBow' }])],
    [
      'um item com desgaste',
      (state) => {
        state.ids = { item: 1 };
        state.guild.inventory = [{ id: 'item-1', defId: 'ashBow', durability: 10 }];
      },
    ],
    [
      'um item além do contador',
      (state) => (state.guild.inventory = [{ id: 'item-1', defId: 'ashBow' }]),
    ],
    ['o mapa sem os destinos revelados', (state) => delete state.map.discovered],
    ['um destino revelado que não é chave', (state) => (state.map.discovered = ['Ruínas!'])],
    // O Mercado (versão 21) e os Mestres (versão 23).
    ['o estado com o Mercado', (state) => (state.market = { prices: {} })],
    ['o feudo sem a lista dos Mestres', (state) => delete state.settlement.masters],
    ['o feudo sem a porta dos Mestres', (state) => delete state.settlement.mastersWaiting],
    ['um Mestre com posto', (state) => (state.settlement.masters = [{ post: 'quarry' }])],
    // A Taverna (versão 16).
    ['a Taverna ausente dos edifícios', (state) => delete state.settlement.buildings.tavern],
    ['a Taverna com nível quebrado', (state) => (state.settlement.buildings.tavern = 0.5)],
    ['a guilda sem as ofertas da Taverna', (state) => delete state.guild.tavernOffers],
    ['a guilda sem a Taverna', (state) => delete state.guild.tavern],
    ['a Taverna sem a próxima rotação', (state) => delete state.guild.tavern.nextRotationAtMs],
    ['a Taverna com um campo a mais', (state) => (state.guild.tavern.festivalSeason = 'spring')],
    [
      'um festival em curso sem prazo',
      (state) => {
        state.settlement.buildings.tavern = 1;
        state.guild.tavern = { nextRotationAtMs: 7_200_000, festival: {}, lastFestivalAtMs: 0 };
      },
    ],
    [
      'um candidato sem Taverna',
      (state) => withOffer(state, () => (state.settlement.buildings.tavern = 0)),
    ],
    [
      'uma rotação marcada sem Taverna',
      (state) => (state.guild.tavern.nextRotationAtMs = 7_200_000),
    ],
    ['um festival dado sem Taverna', (state) => (state.guild.tavern.lastFestivalAtMs = 0)],
    [
      'uma rotação vencida e não processada',
      (state) => {
        state.settlement.buildings.tavern = 1;
        state.guild.tavern.nextRotationAtMs = state.lastProcessedAt;
      },
    ],
    [
      'um festival em curso sem festival dado',
      (state) => {
        state.settlement.buildings.tavern = 1;
        state.guild.tavern.festival = { untilMs: 7_200_000 };
      },
    ],
    [
      'um festival dado depois de agora',
      (state) => {
        state.settlement.buildings.tavern = 1;
        state.guild.tavern.lastFestivalAtMs = state.lastProcessedAt + 1;
      },
    ],
    ['um candidato sem nome', (state) => withOffer(state, (offer) => delete offer.name)],
    ['um candidato de nome vazio', (state) => withOffer(state, (offer) => (offer.name = ' '))],
    ['um candidato sem modelo', (state) => withOffer(state, (offer) => delete offer.templateId)],
    [
      'um candidato de modelo fora da forma',
      (state) => withOffer(state, (offer) => (offer.templateId = 'Brave Warrior')),
    ],
    [
      'um candidato sem forma de tratamento',
      (state) => withOffer(state, (offer) => delete offer.gender),
    ],
    ['um candidato de preço zero', (state) => withOffer(state, (offer) => (offer.price = 0))],
    [
      'um candidato de preço quebrado',
      (state) => withOffer(state, (offer) => (offer.price = 87.5)),
    ],
    [
      'um candidato com um campo a mais',
      (state) => withOffer(state, (offer) => (offer.classId = 'mage')),
    ],
    [
      'um candidato com identificador fora da forma',
      (state) => withOffer(state, (offer) => (offer.offerId = 'offer-01')),
    ],
    [
      'um candidato além do contador de identidades',
      (state) => withOffer(state, (offer) => (offer.offerId = 'offer-2')),
    ],
    [
      'dois candidatos com o mesmo identificador',
      (state) =>
        withOffer(state, () => state.guild.tavernOffers.push({ ...state.guild.tavernOffers[0] })),
    ],
    [
      'mais candidatos do que a maior lista da Taverna',
      (state) =>
        withOffer(state, () => {
          // Segunda junção: o recrutador permite uma quarta oferta; cinco ultrapassam o teto
          // atual (docs/balance-v0.4.md, seção "Segunda junção"). O teto histórico segue três.
          state.ids.offer = 5;
          state.guild.tavernOffers = [1, 2, 3, 4, 5].map((n) => ({
            ...OFFER,
            offerId: `offer-${n}`,
          }));
        }),
    ],
    ['a lista de heróis que não é lista', (state) => (state.guild.heroes = {})],
    [
      'um herói que não é objeto',
      (state) => {
        state.ids = { ...state.ids, hero: 1 };
        state.guild.heroes = ['hero-1'];
      },
    ],
    ['um herói sem nome', (state) => withHero(state, (hero) => delete hero.name)],
    ['um herói de nome vazio', (state) => withHero(state, (hero) => (hero.name = '  '))],
    ['um herói sem identificador', (state) => withHero(state, (hero) => delete hero.id)],
    [
      'um herói com identificador de outro tipo',
      (state) => withHero(state, (hero) => (hero.id = 'caravan-1')),
    ],
    [
      'um herói com o identificador zero',
      (state) => withHero(state, (hero) => (hero.id = 'hero-0')),
    ],
    ['um herói com zeros à esquerda', (state) => withHero(state, (hero) => (hero.id = 'hero-01'))],
    ['um herói além do contador', (state) => withHero(state, (hero) => (hero.id = 'hero-2'))],
    [
      'um herói sem contador nenhum',
      (state) => {
        withHero(state, () => undefined);
        state.ids = {};
      },
    ],
    [
      'um herói de uma classe desconhecida',
      (state) => withHero(state, (hero) => (hero.classId = 'paladin')),
    ],
    ['um herói no nível zero', (state) => withHero(state, (hero) => (hero.level = 0))],
    ['um herói acima do nível máximo', (state) => withHero(state, (hero) => (hero.level = 11))],
    ['um herói de nível quebrado', (state) => withHero(state, (hero) => (hero.level = 1.5))],
    ['um herói de experiência negativa', (state) => withHero(state, (hero) => (hero.xp = -1))],
    [
      'um herói com um traço desconhecido',
      (state) => withHero(state, (hero) => (hero.traits = ['cursed'])),
    ],
    [
      'um herói com um traço repetido',
      (state) => withHero(state, (hero) => (hero.traits = ['loyal', 'loyal'])),
    ],
    [
      'um herói com os traços em texto',
      (state) => withHero(state, (hero) => (hero.traits = 'loyal')),
    ],
    // Os estados de quem está fora entram com as tarefas deles.
    ['um herói em expedição', (state) => withHero(state, (hero) => (hero.status = 'expedition'))],
    [
      'um herói em escolta sem caravana',
      (state) => withHero(state, (hero) => (hero.status = 'escort')),
    ],
    [
      'um herói em um estado que não existe',
      (state) => withHero(state, (hero) => (hero.status = 'siege')),
    ],
    [
      'um herói em recuperação sem ferimento',
      (state) => withHero(state, (hero) => (hero.status = 'injured')),
    ],
    ['um herói sem o ferimento', (state) => withHero(state, (hero) => delete hero.injury)],
    ['um herói sem o cativeiro', (state) => withHero(state, (hero) => delete hero.captivity)],
    ['um herói sem os espaços', (state) => withHero(state, (hero) => (hero.equipment = {}))],
    [
      'um herói com um quarto espaço',
      (state) => withHero(state, (hero) => (hero.equipment = { ...hero.equipment, ring: null })),
    ],
    [
      'um herói pronto com ferimento',
      (state) =>
        withHero(state, (hero) => (hero.injury = { severity: 'light', untilMs: 9_999_999 })),
    ],
    [
      'um herói com ferimento de gravidade desconhecida',
      (state) =>
        withHero(state, (hero) =>
          Object.assign(hero, {
            status: 'injured',
            injury: { severity: 'mortal', untilMs: 9_999_999 },
          }),
        ),
    ],
    ['um herói morto na lista', (state) => withHero(state, (hero) => (hero.status = 'dead'))],
    ['um herói com atributos gravados', (state) => withHero(state, (hero) => (hero.power = 42))],
    [
      'um herói sem a data de chegada',
      (state) => withHero(state, (hero) => delete hero.joinedAtMs),
    ],
    [
      'um herói que chegou depois de agora',
      (state) => withHero(state, (hero) => (hero.joinedAtMs = 1)),
    ],
    [
      'um herói sem dizer se está Descontente',
      (state) => withHero(state, (hero) => delete hero.discontent),
    ],
    ['um herói Descontente em número', (state) => withHero(state, (hero) => (hero.discontent = 1))],
    [
      'um herói Descontente sem soldo em atraso',
      (state) => withHero(state, (hero) => (hero.discontent = true)),
    ],
    [
      'dois heróis com o mesmo identificador',
      (state) => {
        withHero(state, () => undefined);
        state.guild.heroes.push({ ...state.guild.heroes[0] });
      },
    ],
    [
      'mais heróis do que o teto da lista',
      (state) => {
        state.ids = { hero: HERO_ROSTER_CAP_V14 + 1 };
        state.guild.heroes = Array.from({ length: HERO_ROSTER_CAP_V14 + 1 }, (_, index) => ({
          ...HERO,
          id: `hero-${index + 1}`,
        }));
      },
    ],
    [
      'um atraso sem o que já durou',
      (state) => (state.guild.wageArrears = { sinceMs: 0, departed: 0 }),
    ],
    [
      'um atraso com um campo a mais',
      (state) => (state.guild.wageArrears = { sinceMs: 0, carriedMs: 0, departed: 0, debt: 5 }),
    ],
    [
      'um atraso de duração quebrada',
      (state) => (state.guild.wageArrears = { sinceMs: 0, carriedMs: 0.5, departed: 0 }),
    ],
    [
      'um atraso que abriu depois de agora',
      (state) => (state.guild.wageArrears = { sinceMs: 1, carriedMs: 0, departed: 0 }),
    ],
    [
      'um registro de atraso sem os heróis cobrados',
      (state) => (state.guild.lastWageArrears = { endedAtMs: 0, lastedMs: 5 }),
    ],
    [
      'um registro de atraso que fechou depois de agora',
      (state) => (state.guild.lastWageArrears = { endedAtMs: 1, lastedMs: 5, departed: 0 }),
    ],
    [
      'um atraso aberto junto com o registro do que fechou',
      (state) => {
        state.guild.wageArrears = { sinceMs: 0, carriedMs: 0, departed: 0 };
        state.guild.lastWageArrears = { endedAtMs: 0, lastedMs: 5, departed: 0 };
      },
    ],
    ['o número da versão 3', (state) => (state.schemaVersion = 3)],
    ['o número da versão 2', (state) => (state.schemaVersion = 2)],
    ['o número da versão anterior', (state) => (state.schemaVersion = 1)],
    ['um resto de produção ausente', (state) => delete state.settlement.accumulators.wood],
    ['um estoque negativo', (state) => (state.settlement.resources.stone = -1)],
    // É no que um `NaN` vira depois de passar pelo banco: JSON não tem `NaN`.
    ['um estoque nulo', (state) => (state.settlement.resources.wood = null)],
  ];

  it.each(damages)('recusa %s', (_, damage) => {
    const state = JSON.parse(JSON.stringify(newGame())) as Draft;
    damage(state);
    expect(currentShape(state, '')).not.toBeNull();
  });

  // O estado que declara a versão atual é conferido como o de qualquer outra: o número da
  // versão não é salvo-conduto (GDD §15.4).
  it.each(damages)('`migrateState` recusa %s, sem tocar na entrada', (_, damage) => {
    const state = JSON.parse(JSON.stringify(newGame())) as Draft;
    damage(state);
    const copy = JSON.parse(JSON.stringify(state)) as unknown;
    let caught: unknown;
    try {
      migrateState(state, { timeScale: 1 });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(StateMigrationError);
    expect((caught as StateMigrationError).reason).toBe('invalid');
    expect(state).toEqual(copy);
  });

  it('o que o motor calcularia a partir de um estado sem um campo nunca chega a existir', () => {
    // Sem a recusa, este estado avançava, a madeira virava `NaN` e o banco gravava `null`.
    const stored = JSON.parse(JSON.stringify(newGame())) as Draft;
    stored.settlement.workers.lumberMill = 3;
    delete stored.settlement.accumulators.wood;
    expect(() => migrateState(stored, { timeScale: 1 })).toThrow(
      new RegExp(
        `versão ${CURRENT_SCHEMA_VERSION}, mas não tem a forma dela \\(settlement\\.accumulators\\.wood: campo ausente\\)`,
      ),
    );
  });

  it('a mensagem de um estado atual fora da forma não cita o que o jogador escreveu', () => {
    const stored = JSON.parse(JSON.stringify(newGame())) as Draft;
    stored.settlement.name = 'Nome Que Não Vai Para o Log';
    stored.settings.vigilHourLocal = 'vinte';
    expect(() => migrateState(stored, { timeScale: 1 })).toThrow(
      /settings\.vigilHourLocal: esperado inteiro a partir de zero, veio texto/,
    );
    expect(() => migrateState(stored, { timeScale: 1 })).not.toThrow(/Nome Que/);
  });

  it('conhece as classes, os traços, o nível máximo e o teto da lista que o conteúdo tem', () => {
    expect(HERO_CLASS_IDS_V14).toEqual([...HERO_CLASS_IDS]);
    expect(HERO_TRAIT_IDS_V14).toEqual([...HERO_TRAIT_IDS]);
    expect(HERO_MAX_LEVEL_V14).toBe(balance.heroes.maxLevel);
    expect(HERO_ROSTER_CAP_V14).toBe(balance.heroes.rosterCap);
    expect(HERO_GENDER_IDS_V15).toEqual([...HERO_GENDER_IDS]);
    expect(HERO_ARRIVING_CAP_V15).toBe(balance.heroes.arrivingCap);
    // Os estados de herói desta versão: no feudo e em expedição (versão 17), em recuperação e
    // em cativeiro (versão 18), e na escolta de uma caravana (versão 22).
    // A guarda v22 permanece congelada: campaign só existe a partir da v39 (V4F-T2).
    expect(HERO_STATUS_IDS).toEqual([
      'idle',
      'expedition',
      'injured',
      'captured',
      'escort',
      'campaign',
    ]);
    expect(HERO_STATUS_IDS_V22).toEqual(HERO_STATUS_IDS.filter((id) => id !== 'campaign'));
    expect(CARAVAN_SLOTS_CAP_V22).toBe(Math.max(...balance.market.caravan.slotsByLevel));
  });

  it('aceita a guilda cheia: o teto de heróis, de todas as classes, todos os traços e níveis, com o atraso aberto', () => {
    const draft = JSON.parse(JSON.stringify(newGame())) as GameState;
    for (let index = 0; index < balance.heroes.rosterCap; index += 1) {
      addHero(draft, {
        classId: HERO_CLASS_IDS[index % HERO_CLASS_IDS.length] ?? 'warrior',
        level: (index % balance.heroes.maxLevel) + 1,
        traits: index === 0 ? [...HERO_TRAIT_IDS] : [],
      });
    }
    expect(() => addHero(draft)).toThrow(/teto da lista/);
    expect(currentShape(JSON.parse(JSON.stringify(draft)), '')).toBeNull();
    draft.guild.wageArrears = { sinceMs: 0, carriedMs: 7, departed: 2 };
    (draft.guild.heroes[1] as GameState['guild']['heroes'][number]).discontent = true;
    expect(currentShape(JSON.parse(JSON.stringify(draft)), '')).toBeNull();
    draft.guild.wageArrears = null;
    expect(currentShape(JSON.parse(JSON.stringify(draft)), '')).toBe(
      'guild.heroes.1.discontent: herói Descontente sem soldo em atraso',
    );
    // Um herói que partiu leva o identificador: o contador fica à frente da lista.
    const gone = JSON.parse(JSON.stringify(newGame())) as GameState;
    addHero(gone);
    addHero(gone);
    gone.guild.heroes.shift();
    gone.guild.lastWageArrears = { endedAtMs: 0, lastedMs: 9, departed: 1 };
    expect(currentShape(JSON.parse(JSON.stringify(gone)), '')).toBeNull();
  });

  it('a mensagem da guilda fora da forma diz o caminho e nunca o nome do herói', () => {
    const broken = (damage: (state: Draft) => unknown) => {
      const state = JSON.parse(JSON.stringify(newGame())) as Draft;
      damage(state);
      return currentShape(state, '');
    };
    expect(broken((state) => withHero(state, (hero) => (hero.id = 'hero-2')))).toBe(
      'guild.heroes.0.id: herói além do contador de ids.hero',
    );
    expect(broken((state) => withHero(state, (hero) => (hero.level = 11)))).toBe(
      'guild.heroes.0.level: esperado um nível de 1 a 10',
    );
    expect(broken((state) => withHero(state, (hero) => (hero.status = 'siege')))).toBe(
      'guild.heroes.0.status: esperado um de idle, expedition, injured, captured, escort, veio texto',
    );
    // Desde a versão 22 a escolta é um estado, mas só de quem escolta uma caravana.
    expect(broken((state) => withHero(state, (hero) => (hero.status = 'escort')))).toBe(
      'guild.heroes.0.status: herói em escolta sem caravana',
    );
    expect(broken((state) => withHero(state, (hero) => (hero.status = 'captured')))).toBe(
      'guild.heroes.0.captivity: só o herói em cativeiro tem cativeiro',
    );
    expect(broken((state) => withHero(state, (hero) => (hero.equipment = {})))).toBe(
      'guild.heroes.0.equipment.weapon: campo ausente',
    );
    expect(broken((state) => withHero(state, (hero) => (hero.durability = 3)))).toBe(
      'guild.heroes.0.durability: campo desconhecido',
    );
    const named = broken((state) =>
      withHero(state, (hero) => {
        hero.name = 'Nome Que Não Vai Para o Log';
        hero.xp = 'muita';
      }),
    );
    expect(named).toBe('guild.heroes.0.xp: esperado inteiro a partir de zero, veio texto');
    // A forma de tratamento: uma das duas, e nunca ausente.
    expect(broken((state) => withHero(state, (hero) => (hero.gender = 'x')))).toBe(
      'guild.heroes.0.gender: esperado um de f, m, veio texto',
    );
    expect(broken((state) => withHero(state, (hero) => delete hero.gender))).toBe(
      'guild.heroes.0.gender: campo ausente',
    );
  });

  it('aceita os heróis prometidos, a caminho e à espera de lugar, e recusa a lista fora da forma', () => {
    const shaped = (arriving: unknown) => {
      const state = JSON.parse(JSON.stringify(advanceTo(newGame(), 30 * HOUR).state)) as Draft;
      state.guild.arriving = arriving;
      return currentShape(state, '');
    };
    expect(shaped([])).toBeNull();
    // Um a caminho e um com o prazo vencido, à espera de lugar: os dois cabem.
    expect(
      shaped([
        { namedHeroId: 'edda', atMs: 20 * HOUR },
        { namedHeroId: 'rolf', atMs: 32 * HOUR },
      ]),
    ).toBeNull();
    // O identificador é conferido pela forma: o herói com nome que o conteúdo ganhar depois não
    // pede versão nova do estado, e o que ele perder sai da lista sem chegar.
    expect(shaped([{ namedHeroId: 'outroHeroi', atMs: 0 }])).toBeNull();
    expect(shaped([{ namedHeroId: 'Nome Que Não Vai Para o Log', atMs: 0 }])).toBe(
      'guild.arriving.0.namedHeroId: esperado o identificador de um herói com nome',
    );
    expect(shaped([{ namedHeroId: 'rolf', atMs: -1 }])).toMatch(/^guild\.arriving\.0\.atMs: /);
    expect(shaped([{ namedHeroId: 'rolf', atMs: 1, name: 'Rolf' }])).toBe(
      'guild.arriving.0.name: campo desconhecido',
    );
    expect(
      shaped([
        { namedHeroId: 'rolf', atMs: 32 * HOUR },
        { namedHeroId: 'edda', atMs: 20 * HOUR },
      ]),
    ).toBe('guild.arriving.1.atMs: lista fora da ordem de chegada');
    const crowd = Array.from({ length: balance.heroes.arrivingCap + 1 }, () => ({
      namedHeroId: 'rolf',
      atMs: 0,
    }));
    expect(shaped(crowd)).toBe(
      `guild.arriving: esperada lista de até ${balance.heroes.arrivingCap} heróis a caminho, veio de ${crowd.length}`,
    );
    expect(shaped(crowd.slice(1))).toBeNull();
  });

  it('conhece os mesmos fluxos de sorteio que o gerador, fixos e de família', () => {
    expect(RNG_FIXED_STREAMS_V21).toEqual([...RNG_STREAMS]);
    // A versão 13 continua com os três de antes: a Taverna só entra na 16, e o Mercado, na 21.
    expect(RNG_FIXED_STREAMS_V13).toEqual(['council', 'morale', 'horde']);
    expect(RNG_FIXED_STREAMS_V16).toEqual(['council', 'morale', 'horde', 'tavern']);
    // A família `battle` (V4D-T1.4) não é gravada: o fluxo nasce e morre no instante da batalha.
    expect(RNG_STREAM_FAMILIES_V13).toEqual(
      RNG_STREAM_FAMILIES.filter((family) => family !== 'battle'),
    );
    // Tudo o que o gerador e o contador escrevem cabe na forma: os fluxos fixos, um fluxo de
    // cada família (com o identificador que `nextId` dá) e os contadores.
    const draft = JSON.parse(JSON.stringify(newGame())) as GameState;
    for (const stream of RNG_STREAMS) {
      nextInt(draft, stream, 6);
    }
    for (const family of RNG_STREAM_FAMILIES_V13 as typeof RNG_STREAM_FAMILIES) {
      nextInt(draft, entityStream(family, nextId(draft, family)), 6);
      nextInt(draft, entityStream(family, nextId(draft, family)), 6);
      nextId(draft, 'hero');
    }
    expect(Object.keys(draft.rng)).toEqual([
      'council',
      'morale',
      'horde',
      'tavern',
      'market',
      'expedition:expedition-1',
      'expedition:expedition-2',
      'caravan:caravan-1',
      'caravan:caravan-2',
    ]);
    expect(draft.ids).toEqual({ outpost: 0, expedition: 2, hero: 2, caravan: 2 });
    // Gravado, o fluxo de uma expedição só cabe com ela em curso (versão 17; os testes das
    // expedições conferem o caso de verdade): sem expedição nenhuma, a guarda o recusa, e o
    // resto cabe.
    const saved = JSON.parse(JSON.stringify(draft)) as GameState;
    expect(currentShape(saved, '')).toBe(
      'rng.expedition:expedition-1: fluxo de uma expedição que não está em curso',
    );
    delete saved.rng['expedition:expedition-1'];
    delete saved.rng['expedition:expedition-2'];
    // E o do Mercado só cabe depois do primeiro passeio do preço (versão 21; os testes do
    // Mercado conferem o caso de verdade): nesta partida os preços nunca andaram.
    expect(currentShape(saved, '')).toBe('rng.market: fluxo do Mercado sem cotação feita');
    delete saved.rng.market;
    // E o de uma caravana só cabe com ela na estrada (versão 22; no jogo ele nasce e é apagado
    // na chegada, e nunca chega a ser gravado).
    expect(currentShape(saved, '')).toBe(
      'rng.caravan:caravan-1: fluxo de uma caravana que não está na estrada',
    );
    delete saved.rng['caravan:caravan-1'];
    delete saved.rng['caravan:caravan-2'];
    expect(currentShape(saved, '')).toBeNull();
    // O maior valor de cada palavra e um contador em zero também cabem.
    const edge = JSON.parse(JSON.stringify(newGame())) as Draft;
    edge.rng = { council: [0xffff_ffff, 0, 0, 0] };
    edge.ids = { outpost: 0, caravan: 120, masterBuilder: 0 };
    expect(currentShape(edge, '')).toBeNull();
  });

  it('a mensagem de um fluxo ou de um contador fora da forma cita o caminho e a regra', () => {
    const broken = (edit: (state: Draft) => void) => {
      const state = JSON.parse(JSON.stringify(newGame())) as Draft;
      edit(state);
      return currentShape(state, '');
    };
    expect(broken((state) => (state.rng = { siege: [1, 2, 3, 4] }))).toBe(
      'rng.siege: chave fora do esperado (um de council, morale, horde, tavern, market, ou expedition:expedition-<n>, caravan:caravan-<n>)',
    );
    expect(broken((state) => (state.rng = { council: [1, 2, 3] }))).toBe(
      'rng.council: esperada lista de 4 itens, veio de 3',
    );
    expect(broken((state) => (state.rng = { council: [1, 2, -3, 4] }))).toBe(
      'rng.council.2: esperado inteiro sem sinal de 32 bits, veio inteiro',
    );
    expect(broken((state) => (state.rng = { council: [0, 0, 0, 0] }))).toBe(
      'rng.council: esperado um fluxo de sorteio com alguma palavra diferente de zero',
    );
    expect(broken((state) => (state.rng = { 'expedition:hero-1': [1, 2, 3, 4] }))).toMatch(
      /^rng\.expedition:hero-1: chave fora do esperado/,
    );
    // A conferência cruzada: o fluxo tem a forma certa, mas é de uma entidade que o contador
    // ainda não deu.
    expect(
      broken((state) => {
        state.ids = { expedition: 4 };
        state.rng = { 'expedition:expedition-5': [1, 2, 3, 4] };
      }),
    ).toBe('rng.expedition:expedition-5: fluxo de uma entidade além do contador de ids.expedition');
    expect(broken((state) => (state.rng = { 'caravan:caravan-1': [1, 2, 3, 4] }))).toBe(
      'rng.caravan:caravan-1: fluxo de uma entidade além do contador de ids.caravan',
    );
    // Dentro do contador, mas sem a expedição em curso: desde a versão 17 também não cabe. O
    // de uma caravana, desde a versão 22, só com ela na estrada.
    expect(
      broken((state) => {
        state.ids = { expedition: 5 };
        state.rng = { 'expedition:expedition-5': [1, 2, 3, 4] };
      }),
    ).toBe('rng.expedition:expedition-5: fluxo de uma expedição que não está em curso');
    expect(
      broken((state) => {
        state.ids = { caravan: 5 };
        state.rng = { 'caravan:caravan-5': [1, 2, 3, 4] };
      }),
    ).toBe('rng.caravan:caravan-5: fluxo de uma caravana que não está na estrada');
    expect(broken((state) => (state.ids = { 'hero-1': 3 }))).toBe(
      'ids.hero-1: chave fora do esperado (um tipo de entidade, só letras, começando por minúscula)',
    );
    expect(broken((state) => (state.ids = { hero: -1 }))).toBe(
      'ids.hero: esperado inteiro a partir de zero, veio inteiro',
    );
  });

  it('a versão seguinte estende a lista de fluxos sem mexer na desta', () => {
    // É o que a versão da Taverna e a do Mercado vão fazer: a forma delas parte das listas
    // desta, com um nome a mais, e a desta continua recusando o nome novo.
    const next = rngShape([...RNG_FIXED_STREAMS_V13, 'tavern'], RNG_STREAM_FAMILIES_V13);
    const rng = { tavern: [1, 2, 3, 4], 'expedition:expedition-2': [5, 6, 7, 8] };
    expect(next(rng, 'rng')).toBeNull();
    expect(rngShape(RNG_FIXED_STREAMS_V13, RNG_STREAM_FAMILIES_V13)(rng, 'rng')).toMatch(
      /^rng\.tavern: chave fora do esperado/,
    );
    expect(idsShape({ hero: 3 }, 'ids')).toBeNull();
  });

  it('conhece as mesmas dificuldades que o conteúdo', () => {
    for (const difficulty of DIFFICULTY_IDS) {
      const state = { ...newGame(), settings: { ...newGame().settings, difficulty } };
      expect(currentShape(state, '')).toBeNull();
    }
  });

  it('conhece os mesmos edifícios e recursos que o conteúdo', () => {
    const state = newGame();
    expect(Object.keys(state.settlement.buildings)).toEqual([...BUILDING_IDS]);
    expect(Object.keys(state.settlement.wasted)).toEqual([...RESOURCE_IDS]);
    // As filas do estado são as do conteúdo, abertas ou não.
    expect(state.settlement.constructionQueues).toHaveLength(balance.construction.queues);
    // Uma obra em cada fila e uma planejada de cada edifício do conteúdo cabem na forma.
    for (const building of BUILDING_IDS) {
      const busy = JSON.parse(JSON.stringify(state)) as Draft;
      const work = { building, targetLevel: 1, startedAtMs: 0, finishesAtMs: 1 };
      busy.settlement.constructionQueues = [work, work];
      busy.settlement.planned = [
        { building, targetLevel: 2, autoStart: true },
        { building, targetLevel: 3, autoStart: false },
      ];
      expect(currentShape(busy, ''), building).toBeNull();
    }
  });

  it('aceita o Conselho com cartas na mesa, flags, continuações, efeitos à espera e expiradas', () => {
    const state = JSON.parse(JSON.stringify(newGame())) as Draft;
    state.council = {
      ...state.council,
      pending: [
        {
          instanceId: 'alms-1',
          cardId: 'alms',
          drawnAtMs: 0,
          expiresAtMs: 86_400_000,
          origin: null,
        },
        {
          instanceId: 'toll-2',
          cardId: 'toll',
          drawnAtMs: 7,
          expiresAtMs: 86_400_007,
          origin: null,
        },
      ],
      flags: { 'toll.paid': true, 'commonGranary.open': true },
      seenThisYear: ['alms', 'toll'],
      nextDrawAtMs: 28_800_000,
      scheduled: [
        {
          cardId: 'tollReturn',
          atMs: 14_400_000,
          previousCardId: 'toll',
          previousOptionId: 'pay',
          previousInstanceId: 'toll-2',
        },
      ],
      delayed: [{ atMs: 14_400_000, instanceId: 'toll-2', cardId: 'toll', optionId: 'refuse' }],
      expired: ['alms-0'],
    };
    expect(currentShape(state, '')).toBeNull();
  });

  it('conhece os mesmos tiles, inimigos e tamanhos de incursão que o conteúdo', () => {
    for (const type of TILE_TYPE_IDS) {
      const state = JSON.parse(JSON.stringify(newGame())) as Draft;
      // O Acampamento e a Fortaleza são únicos, na chave do próprio tipo; o Covil pode repetir.
      state.map.tiles =
        type === 'wolfDen'
          ? { a: { type, threatActive: true }, b: { type, threatActive: false } }
          : { [type]: { type, threatActive: true } };
      state.map.threat = 100;
      expect(currentShape(state, ''), type).toBeNull();
    }
    for (const enemy of ENEMY_IDS) {
      for (const size of WAR_RAID_SIZE_IDS) {
        const state = JSON.parse(JSON.stringify(newGame())) as Draft;
        state.horde.scheduledRaids = [
          {
            id: 'scripted-1',
            atMs: 108_000_000,
            kind: 'scripted',
            enemy,
            size,
            announcedAtMs: null,
            composition: null,
          },
          {
            id: 'threat-2',
            atMs: 129_600_000,
            kind: 'threat',
            enemy,
            size,
            announcedAtMs: 126_000_000,
            composition: [{ wing: 'left', line: 'front', unit: 'wolf', count: 3 }],
          },
        ];
        expect(currentShape(state, ''), `${enemy}/${size}`).toBeNull();
      }
    }
    // Um mapa sem tile nenhum também é um mapa.
    const empty = JSON.parse(JSON.stringify(newGame())) as Draft;
    empty.map.tiles = {};
    expect(currentShape(empty, '')).toBeNull();
  });

  it('conhece os mesmos edifícios produtivos que o conteúdo, e recusa uma coorte vazia', () => {
    const state = newGame();
    expect(Object.keys(state.settlement.craftExperience)).toEqual([...PRODUCTION_BUILDING_IDS]);
    expect(Object.keys(state.settlement.craftMasteredYear)).toEqual([...PRODUCTION_BUILDING_IDS]);
    for (const building of PRODUCTION_BUILDING_IDS) {
      const adapting = JSON.parse(JSON.stringify(state)) as Draft;
      adapting.settlement.adaptation = [{ building, count: 2, untilMs: 7_200_000 }];
      expect(currentShape(adapting, ''), building).toBeNull();
    }
    const broken = (adaptation: unknown) => {
      const draft = JSON.parse(JSON.stringify(state)) as Draft;
      draft.settlement.adaptation = adaptation;
      return currentShape(draft, '');
    };
    expect(broken([{ building: 'farm', count: 0, untilMs: 1 }])).toMatch(
      /^settlement\.adaptation\.0\.count/,
    );
    expect(broken([{ building: 'housing', count: 1, untilMs: 1 }])).toMatch(
      /^settlement\.adaptation\.0\.building/,
    );
    expect(broken([{ building: 'farm', count: 1 }])).toMatch(/untilMs: campo ausente$/);
    expect(broken(null)).toMatch(/^settlement\.adaptation/);
  });

  it('aceita os feridos: de cada edifício produtivo do conteúdo, e os que não tinham ofício', () => {
    const state = JSON.parse(JSON.stringify(newGame())) as Draft;
    state.settlement.injured = [
      ...PRODUCTION_BUILDING_IDS.map((building) => ({ untilMs: 7_200_000, building })),
      { untilMs: 14_400_000, building: null },
    ];
    expect(currentShape(state, '')).toBeNull();
  });
});

describe('versão 1 → 2', () => {
  const construction = named('state-v1-construction.json');
  // Só o primeiro passo: o que a fundação mudou, sem o que as versões seguintes acrescentaram.
  const foundation: MigrationChain = { steps: [v1ToV2], shape: stateV2 };

  it.each(fixtures.filter((fixture) => fixture.version === 1))(
    '$name: muda só o que a fundação exige',
    (fixture) => {
      const before = read(fixture) as unknown as GameState & {
        settings: { capsEnabled: boolean };
      };
      const after = migrateWith(
        read(fixture),
        { timeScale: fixture.timeScale },
        foundation,
      ) as unknown as GameState;
      expect(after.schemaVersion).toBe(2);
      expect(after.settings).toStrictEqual({
        settlementName: before.settings.settlementName,
        timezone: before.settings.timezone,
        vigilHourLocal: before.settings.vigilHourLocal,
        difficulty: 'lord',
        timeScale: fixture.timeScale,
      });
      expect(after.migratedAtMs).toBe(before.lastProcessedAt);
      // O resto é o estado antigo, campo por campo.
      const untouched = (state: object) =>
        Object.fromEntries(
          Object.entries(state).filter(
            ([key]) => !['schemaVersion', 'settings', 'migratedAtMs'].includes(key),
          ),
        );
      expect(untouched(after)).toStrictEqual(untouched(before));
      expect(Object.keys(untouched(after)).length).toBe(Object.keys(before).length - 2);
    },
  );

  it('o ritmo vem da linha da partida e passa a valer na visão sem ninguém informar', () => {
    const slow = migrateState(read(construction), { timeScale: 1 });
    const fast = migrateState(read(construction), { timeScale: 3 });
    const half = migrateState(read(construction), { timeScale: 0.5 });
    expect(fast.settings.timeScale).toBe(3);
    expect(half.settings.timeScale).toBe(0.5);

    // A obra do retrato acaba aos 240.000 ms de jogo; o estado está em 127.321 ms.
    const remaining = (state: GameState) =>
      deriveViewState(state, state.lastProcessedAt).constructions.active?.secondsRemaining;
    expect(remaining(slow)).toBe(113);
    expect(remaining(fast)).toBe(38);
    expect(remaining(half)).toBe(226);
    // E quem pede outro ritmo explicitamente continua sendo atendido.
    expect(
      deriveViewState(fast, fast.lastProcessedAt, { timeScale: 1 }).constructions.active
        ?.secondsRemaining,
    ).toBe(113);
  });

  it('a fronteira é o instante até onde as regras antigas valeram, não o da leitura', () => {
    const state = migrateState(read(construction), { timeScale: 3 });
    expect(state.migratedAtMs).toBe(127_321);
    const later = advanceTo(state, 5 * HOUR).state;
    expect(later.migratedAtMs).toBe(127_321);
  });

  it.each([
    ['um ritmo zero', 0],
    ['um ritmo negativo', -1],
    ['um ritmo infinito', Number.POSITIVE_INFINITY],
    ['um ritmo que não é número', Number.NaN],
  ])('recusa %s', (_, timeScale) => {
    expect(() => migrateState(read(construction), { timeScale })).toThrow(/Ritmo inválido/);
  });
});

describe('versão 2 → 3', () => {
  const version2 = fixtures.filter((fixture) => fixture.version === 2);
  const WINTER_DAY_4 = (72 + 3) * 2 * HOUR;
  // Só até a versão 3: o que as estações mudaram, sem o que as versões seguintes acrescentaram.
  const seasons: MigrationChain = { steps: [v1ToV2, v2ToV3], shape: stateV3 };

  /**
   * Um estado como a versão 2 o gravava, parado no 4º dia do inverno, em cima de uma virada de
   * dia: todos na Fazenda, comida de sobra, objetivos cumpridos e `wood` de madeira.
   */
  function version2InWinter(wood: number): Draft {
    const old = asVersion11(gameAt(WINTER_DAY_4));
    old.schemaVersion = 2;
    delete old.settlement.cold;
    delete old.settlement.wasted;
    delete old.settlement.craftExperience;
    delete old.settlement.craftMasteredYear;
    delete old.settlement.adaptation;
    delete old.settlement.morale;
    delete old.settlement.moraleEffects;
    delete old.settlement.injured;
    delete old.council;
    delete old.map;
    delete old.horde;
    delete old.settlement.buildings.granary;
    delete old.settlement.buildings.warehouse;
    delete old.settlement.buildings.watchtower;
    delete old.settlement.buildings.palisade;
    old.settlement.workers.farm = 5;
    old.settlement.resources.food = 500_000;
    old.settlement.resources.wood = wood;
    return old;
  }

  it.each(version2)('$name: só acrescenta o frio, fechado', (fixture) => {
    const before = read(fixture) as unknown as GameState;
    const after = migrateWith(
      read(fixture),
      { timeScale: fixture.timeScale },
      seasons,
    ) as unknown as GameState;
    expect(after.schemaVersion).toBe(3);
    expect(after.settlement.cold).toBeNull();
    // O resto é o estado antigo, campo por campo: estoque, restos de produção, prazos de obra
    // e de recrutamento, fome. A fronteira passa a ser a deste passo.
    expect(after.settlement).toStrictEqual({ ...before.settlement, cold: null });
    expect({ ...after, schemaVersion: 2, settlement: before.settlement }).toStrictEqual({
      ...before,
      migratedAtMs: before.lastProcessedAt,
    });
  });

  it('nenhum prazo muda: a obra e o recruta em curso chegam na hora marcada', () => {
    // O retrato tem uma obra que acaba aos 240.000 ms e dois aldeões a caminho, ordenados na
    // primavera com o prazo de tabela (20 min), antes de a estação mexer em prazos.
    const fixture = named('state-v2-construction.json');
    const before = read(fixture) as unknown as GameState;
    const after = migrated(fixture);
    expect(after.settlement.constructionQueues[0]).toEqual(before.settlement.constructionQueues[0]);
    expect(after.settlement.recruitmentQueue).toEqual([
      { finishesAtMs: 1_200_000 },
      { finishesAtMs: 2_400_000 },
    ]);
    const { events } = advanceTo(after, HOUR);
    expect(
      events.filter((event) => event.type === 'recruitmentFinished').map((event) => event.atMs),
    ).toEqual([1_200_000, 2_400_000]);
    expect(
      events.filter((event) => event.type === 'constructionFinished').map((event) => event.atMs),
    ).toEqual([240_000]);
  });

  it('as taxas passam a levar a estação a partir da fronteira, sem recalcular o que passou', () => {
    const fixture = named('state-v2-construction.json');
    const before = read(fixture) as unknown as GameState;
    const after = migrated(fixture);
    // O estoque na fronteira é o que as regras antigas deixaram.
    // (O ferro entra na versão 25, em zero.)
    expect(after.settlement.resources).toEqual({ ...before.settlement.resources, iron: 0 });
    expect(after.settlement.accumulators).toEqual({ ...before.settlement.accumulators, iron: 0 });
    // Dali em diante, primavera: os 2 fazendeiros rendem 24 por hora, e não 20.
    const view = deriveViewState(after, after.lastProcessedAt);
    expect(view.workers.find((row) => row.building === 'farm')?.grossPerHour).toBe(24);
  });

  it('partida encontrada no inverno e sem madeira: o frio abre na fronteira, com a linha na Crônica', () => {
    // Uma partida da versão 2 parada no 4º dia do inverno, em cima de uma virada de dia, sem
    // madeira e sem lenhadores. Nas regras antigas ninguém passava frio.
    const old = version2InWinter(0);

    const state = migrateState(old, { timeScale: 3 });
    expect(state.settlement.cold).toBeNull();
    expect(state.migratedAtMs).toBe(WINTER_DAY_4);

    // O primeiro avanço acomoda o estado no instante da fronteira: o frio começa ali, e a
    // virada de dia daquele instante, que as regras antigas já tinham registrado, não se repete.
    const { state: after, events } = advanceTo(state, WINTER_DAY_4 + 1);
    expect(events.map((event) => [event.type, event.atMs])).toEqual([
      ['coldStarted', WINTER_DAY_4],
    ]);
    expect(after.settlement.cold).toEqual({ sinceMs: WINTER_DAY_4 });
    // E a divisão de intervalo continua exata a partir dali.
    const direct = advanceTo(state, WINTER_DAY_4 + 30 * HOUR);
    const first = advanceTo(state, WINTER_DAY_4 + 7 * HOUR + 13);
    const second = advanceTo(first.state, WINTER_DAY_4 + 30 * HOUR);
    expect(second.state).toStrictEqual(direct.state);
    expect([...first.events, ...second.events]).toStrictEqual(direct.events);
  });

  it('partida encontrada no inverno com madeira: nada acontece na fronteira', () => {
    const old = version2InWinter(100_000);
    const state = migrateState(old, { timeScale: 1 });
    expect(advanceTo(state, WINTER_DAY_4 + 1).events).toEqual([]);
  });
});

describe('versão 3 → 4', () => {
  const version3 = fixtures.filter((fixture) => fixture.version === 3);
  const milli = (state: GameState, resource: 'food' | 'wood' | 'stone') =>
    state.settlement.resources[resource];
  // Só até a versão 4: o que o armazenamento mudou, sem o que as versões seguintes acrescentaram.
  const storage: MigrationChain = { steps: [v1ToV2, v2ToV3, v3ToV4], shape: stateV4 };

  it.each(version3)(
    '$name: só acrescenta o Celeiro e o Armazém no nível 0 e o desperdício zerado',
    (fixture) => {
      const before = read(fixture) as unknown as GameState;
      const after = migrateWith(
        read(fixture),
        { timeScale: fixture.timeScale },
        storage,
      ) as unknown as GameState;
      expect(after.schemaVersion).toBe(4);
      expect(after.settlement.buildings).toStrictEqual({
        ...before.settlement.buildings,
        granary: 0,
        warehouse: 0,
      });
      expect(after.settlement.wasted).toStrictEqual({ food: 0, wood: 0, stone: 0, gold: 0 });
      // O resto é o estado antigo, campo por campo: estoque (mesmo acima do limite), restos de
      // produção, obras, planejadas, fome, frio, objetivos e contadores.
      expect(after.settlement).toStrictEqual({
        ...before.settlement,
        buildings: after.settlement.buildings,
        wasted: after.settlement.wasted,
      });
      expect({ ...after, schemaVersion: 3, settlement: before.settlement }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
      expect(Object.keys(after.stats).filter((key) => key.startsWith('wasted_'))).toEqual([]);
    },
  );

  it.each(version3)(
    '$name: nada acontece na fronteira, nem "encheu" de estoque herdado',
    (fixture) => {
      const state = migrated(fixture);
      const { events } = advanceTo(state, state.lastProcessedAt + 1);
      expect(events.filter((event) => event.type.startsWith('storage'))).toEqual([]);
    },
  );

  it('estoque acima do limite fica, não recebe produção e pode ser gasto (ADR 0013, decisão 4)', () => {
    // O feudo que veio da v0.1 pelo ritmo 3: dezenas de milhares de madeira e de pedra.
    const fixture = named('state-v3-migrated-3x.json');
    const before = read(fixture) as unknown as GameState;
    const state = migrated(fixture);
    expect(state.settlement.resources).toEqual({ ...before.settlement.resources, iron: 0 });
    expect(milli(state, 'wood')).toBeGreaterThan(10_000_000);
    expect(milli(state, 'stone')).toBeGreaterThan(5_000_000);

    const view = deriveViewState(state, state.lastProcessedAt);
    const wood = view.resources.find((row) => row.id === 'wood');
    expect(wood).toMatchObject({ cap: 500, full: true, fullInSeconds: null });
    expect(wood?.stock).toBe(Math.floor(milli(state, 'wood') / 1000));
    expect(wood?.fullNote).toMatch(/^Pátio cheio: .*Construa o Armazém ou gaste madeira\.$/);

    // Um dia de jogo depois: o estoque não cresceu, e o que a Serraria fez foi ao chão.
    const day = 2 * HOUR;
    const later = advanceTo(state, state.lastProcessedAt + day);
    expect(milli(later.state, 'wood')).toBeLessThanOrEqual(milli(state, 'wood'));
    expect(milli(later.state, 'stone')).toBeLessThanOrEqual(milli(state, 'stone'));
    expect(later.state.stats.wasted_wood).toBeGreaterThan(0);
    expect(later.events.filter((event) => event.type === 'storageFilled')).toEqual([]);
    expect(later.events.filter((event) => event.type === 'storageWasted').length).toBe(1);

    // E o que já estava lá paga o Armazém, que nenhum limite de 500 deixaria juntar depois.
    const free = advanceTo(state, state.settlement.constructionQueues[0]?.finishesAtMs ?? 0).state;
    const built = applyCommand(
      free,
      command('startConstruction', { building: 'warehouse' }),
      free.lastProcessedAt,
    );
    expect(built.ok).toBe(true);
    if (built.ok) {
      expect(milli(built.state, 'wood')).toBe(milli(free, 'wood') - 160_000);
    }
  });

  it('quem já concluiu o objetivo 4 não ganha nem perde nada, e pode construir', () => {
    const fixture = named('state-v3-objectives.json');
    const before = read(fixture) as unknown as GameState;
    const state = migrated(fixture);
    expect(state.objectives).toEqual(before.objectives);
    expect(state.objectives.completed).toContain('townHallLevel2');
    // O ouro é o que a v0.1 deixou, com os +50 da recompensa antiga. A frase da recompensa é a
    // do conteúdo de hoje, que voltou a dar o ouro (ADR 0016, item 7), mas nada é creditado a
    // quem já concluiu: nem aqui, nem na linha do tempo (abaixo).
    expect(state.settlement.resources.gold).toBe(before.settlement.resources.gold);
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(view.objectives.find((entry) => entry.id === 'townHallLevel2')).toMatchObject({
      status: 'completed',
      reward: '+50 ouro e desbloqueia o Celeiro, o Armazém e a Torre de Vigia',
    });
    // A Paliçada também nasce no nível 0, mas pede o Salão no nível 3: fica na lista, presa.
    const unbuilt = view.constructions.available.filter((entry) => entry.fromLevel === 0);
    expect(unbuilt.map((entry) => entry.building)).toEqual([
      'granary',
      'warehouse',
      'watchtower',
      'palisade',
      'tavern',
      'guild',
      'market',
      'smithy',
      'barracks',
      'chapel',
    ]);
    const storage = unbuilt.filter(
      (entry) =>
        entry.building !== 'palisade' &&
        entry.building !== 'tavern' &&
        entry.building !== 'guild' &&
        entry.building !== 'market' &&
        entry.building !== 'smithy' &&
        entry.building !== 'barracks' &&
        entry.building !== 'chapel',
    );
    for (const entry of storage) {
      expect(entry.blockedCode).not.toBe('GATE_LOCKED');
    }
    // Nenhuma linha de objetivo se repete depois da migração.
    const { events } = advanceTo(state, state.lastProcessedAt + 30 * DAY_REAL);
    expect(events.filter((event) => event.type === 'objectiveCompleted')).toEqual([]);
  });

  it('quem ainda não concluiu o objetivo 4 conclui pela regra de hoje: os 50 de ouro e o desbloqueio', () => {
    const state = migrated(named('state-v3-fresh.json'));
    expect(state.objectives.completed).toEqual([]);
    const ahead = { ...state, settlement: { ...state.settlement } };
    ahead.settlement.buildings = { ...state.settlement.buildings, townHall: 2 };
    const result = applyCommand(
      ahead,
      command('setWorkers', { building: 'farm', count: 2 }),
      ahead.lastProcessedAt,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.objectives.completed).toEqual(['allocateFarmers', 'townHallLevel2']);
      // Os +20 do primeiro objetivo e os +50 do quarto (ADR 0016, item 7).
      expect(result.state.settlement.resources.gold).toBe(state.settlement.resources.gold + 70_000);
    }
  });

  it('partida no frio ou na fome continua no frio ou na fome, com o estoque que tinha', () => {
    for (const name of ['state-v3-cold.json', 'state-v3-famine.json']) {
      const before = read(named(name)) as unknown as GameState;
      const after = migrated(named(name));
      expect(after.settlement.cold, name).toEqual(before.settlement.cold);
      expect(after.settlement.famine?.sinceMs, name).toBe(before.settlement.famine?.sinceMs);
      expect(after.settlement.recruitmentQueue, name).toEqual(before.settlement.recruitmentQueue);
    }
  });
});

describe('versão 4 → 5', () => {
  const version4 = fixtures.filter((fixture) => fixture.version === 4);
  const autoStarts = (events: Array<{ type: string }>) =>
    events.filter((event) => event.type === 'constructionAutoStarted');
  // Só até a versão 5: o que as filas mudaram, sem o que as versões seguintes acrescentaram.
  const queues: MigrationChain = { steps: [v1ToV2, v2ToV3, v3ToV4, v4ToV5], shape: stateV5 };

  it.each(version4)(
    '$name: só acrescenta a segunda fila, vazia, e marca as planejadas como manuais',
    (fixture) => {
      const before = read(fixture) as unknown as GameState;
      const after = migrateWith(
        read(fixture),
        { timeScale: fixture.timeScale },
        queues,
      ) as unknown as GameState;
      expect(after.schemaVersion).toBe(5);
      // A obra em curso continua onde estava, e a segunda fila nasce livre.
      expect(before.settlement.constructionQueues).toHaveLength(1);
      expect(after.settlement.constructionQueues).toStrictEqual([
        ...before.settlement.constructionQueues,
        null,
      ]);
      // As planejadas ficam na mesma ordem, com o mesmo nível, todas manuais (ADR 0013, decisão 4).
      expect(after.settlement.planned).toStrictEqual(
        before.settlement.planned.map((plan) => ({ ...plan, autoStart: false })),
      );
      // O resto é o estado antigo, campo por campo.
      expect(after.settlement).toStrictEqual({
        ...before.settlement,
        constructionQueues: after.settlement.constructionQueues,
        planned: after.settlement.planned,
      });
      expect({ ...after, schemaVersion: 4, settlement: before.settlement }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version4)(
    '$name: nenhuma obra começa sozinha por causa da migração, nem na fronteira nem depois',
    (fixture) => {
      const state = migrated(fixture);
      expect(autoStarts(advanceTo(state, state.lastProcessedAt + 1).events)).toEqual([]);
      const month = advanceTo(state, state.lastProcessedAt + 30 * DAY_REAL);
      expect(autoStarts(month.events)).toEqual([]);
      // As planejadas continuam na lista, esperando a ordem.
      expect(month.state.settlement.planned).toEqual(state.settlement.planned);
    },
  );

  it('quem já tinha o Salão no nível 4 ganha a segunda fila na fronteira, e a usa quando quiser', () => {
    // O feudo que veio da v0.1: Salão 4, a Serraria em obra, a Fazenda planejada e estoque de sobra.
    const state = migrated(named('state-v4-migrated-3x.json'));
    expect(state.settlement.buildings.townHall).toBe(4);
    expect(state.settlement.constructionQueues.map((slot) => slot?.building ?? null)).toEqual([
      'lumberMill',
      null,
    ]);
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(view.constructions.queuesUnlocked).toBe(2);
    expect(view.constructions.queues.map((entry) => entry?.building ?? null)).toEqual([
      'lumberMill',
      null,
    ]);
    expect(view.constructions.queuesNote).toBeNull();
    // A planejada antiga é manual e já pode começar: não espera nada, só a ordem.
    expect(view.constructions.planned).toMatchObject([
      { building: 'farm', targetLevel: 5, autoStart: false, waiting: null },
    ]);

    // A ordem do jogador põe a Fazenda na segunda fila, com a Serraria ainda em obra.
    const started = applyCommand(
      state,
      command('startConstruction', { building: 'farm' }),
      state.lastProcessedAt,
    );
    expect(started.ok).toBe(true);
    if (started.ok) {
      expect(
        started.state.settlement.constructionQueues.map((slot) => slot?.building ?? null),
      ).toEqual(['lumberMill', 'farm']);
      expect(started.events.map((event) => event.type)).toEqual(['constructionStarted']);
    }
  });

  it('marcar a planejada antiga como automática é uma ordem do jogador, e vale na hora', () => {
    const state = migrated(named('state-v4-migrated-3x.json'));
    const marked = applyCommand(
      state,
      command('setAutoStart', { building: 'farm', autoStart: true }),
      state.lastProcessedAt,
    );
    expect(marked.ok).toBe(true);
    if (marked.ok) {
      // Havia recurso e fila: a obra começa no instante da ordem, e sai da lista.
      expect(marked.events.map((event) => event.type)).toEqual(['constructionAutoStarted']);
      expect(marked.state.settlement.planned).toEqual([]);
      expect(marked.state.settlement.constructionQueues[1]?.building).toBe('farm');
    }
  });

  it('com o Salão abaixo do nível 4 a segunda fila existe no estado, fechada', () => {
    const state = migrated(named('state-v4-construction.json'));
    expect(state.settlement.constructionQueues).toHaveLength(2);
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(view.constructions.queuesUnlocked).toBe(1);
    expect(view.constructions.queues).toHaveLength(1);
    expect(view.constructions.queuesNote).toBe('A segunda fila abre com o Salão do Senhor Nv4.');
    const refused = applyCommand(
      state,
      command('startConstruction', { building: 'farm' }),
      state.lastProcessedAt,
    );
    expect(refused).toMatchObject({ ok: false, code: 'QUEUE_LOCKED' });
    // A obra em curso termina na hora marcada, como antes.
    const { events } = advanceTo(state, 4 * MINUTE);
    expect(
      events.filter((event) => event.type === 'constructionFinished').map((event) => event.atMs),
    ).toEqual([4 * MINUTE]);
  });
});

describe('versão 5 → 6', () => {
  const version5 = fixtures.filter((fixture) => fixture.version === 5);
  const NOBODY = { farm: 0, lumberMill: 0, quarry: 0, goldMine: 0 };
  // Só até a versão 6: o que o ofício mudou, sem o que as versões seguintes acrescentaram.
  const crafts: MigrationChain = {
    steps: [v1ToV2, v2ToV3, v3ToV4, v4ToV5, v5ToV6],
    shape: stateV6,
  };

  it.each(version5)(
    '$name: só acrescenta a experiência em zero e a lista de adaptação vazia',
    (fixture) => {
      const before = read(fixture) as unknown as GameState;
      const after = migrateWith(
        read(fixture),
        { timeScale: fixture.timeScale },
        crafts,
      ) as unknown as GameState;
      expect(after.schemaVersion).toBe(6);
      expect(after.settlement.craftExperience).toStrictEqual(NOBODY);
      expect(after.settlement.craftMasteredYear).toStrictEqual(NOBODY);
      // Todo mundo que já trabalha é adaptado (ADR 0013, decisão 4).
      expect(after.settlement.adaptation).toStrictEqual([]);
      // O resto é o estado antigo, campo por campo: ninguém sai do lugar.
      expect(after.settlement).toStrictEqual({
        ...before.settlement,
        craftExperience: NOBODY,
        craftMasteredYear: NOBODY,
        adaptation: [],
      });
      expect({ ...after, schemaVersion: 5, settlement: before.settlement }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version5)(
    '$name: ninguém passa a render metade, e nada acontece na fronteira',
    (fixture) => {
      const state = migrated(fixture);
      const view = deriveViewState(state, state.lastProcessedAt);
      for (const row of view.workers) {
        expect(row).toMatchObject({ adapting: 0, adaptationEndsInSeconds: null, experience: 0 });
        // A taxa na fronteira é a de antes: trabalhadores inteiros, sem mestria.
        expect(row.grossPerHour).toBeCloseTo(row.assigned * row.perWorkerPerHour, 9);
        expect(row.breakdown).not.toContain('adaptação');
        expect(row.breakdown).not.toContain('mestria');
      }
      const { events } = advanceTo(state, state.lastProcessedAt + 1);
      expect(events.filter((event) => event.type === 'craftMastered')).toEqual([]);
    },
  );

  it('a experiência começa a contar na primeira virada de dia depois da fronteira', () => {
    // O feudo que veio da v0.1, com gente em todos os ofícios e parado no meio de um dia.
    const state = migrated(named('state-v5-migrated-3x.json'));
    const dayMs = 2 * HOUR;
    const nextDay = (Math.floor(state.lastProcessedAt / dayMs) + 1) * dayMs;
    const before = advanceTo(state, nextDay - 1).state;
    expect(before.settlement.craftExperience).toStrictEqual(NOBODY);
    const after = advanceTo(state, nextDay).state;
    // Ganha 4 quem tem ao menos um trabalhador por nível; os outros ficam onde estão.
    for (const building of ['farm', 'lumberMill', 'quarry', 'goldMine'] as const) {
      const occupied = state.settlement.workers[building] >= state.settlement.buildings[building];
      expect(after.settlement.craftExperience[building], building).toBe(occupied ? 4 : 0);
    }
    expect(Object.values(after.settlement.craftExperience).some((value) => value > 0)).toBe(true);
  });

  it('as trocas feitas depois da fronteira custam como em qualquer partida', () => {
    const state = migrated(named('state-v5-migrated-3x.json'));
    const { villagers } = state.settlement.population;
    const free =
      villagers - Object.values(state.settlement.workers).reduce((sum, count) => sum + count, 0);
    expect(free).toBeGreaterThan(0);
    const moved = applyCommand(
      state,
      command('setWorkers', { building: 'quarry', count: state.settlement.workers.quarry + 1 }),
      state.lastProcessedAt,
    );
    expect(moved.ok).toBe(true);
    if (moved.ok) {
      expect(moved.state.settlement.adaptation).toEqual([
        { building: 'quarry', count: 1, untilMs: state.lastProcessedAt + 2 * HOUR },
      ]);
      // No ritmo 3, o dia de jogo da adaptação são 40 minutos reais.
      const view = deriveViewState(moved.state, state.lastProcessedAt);
      expect(view.workers.find((row) => row.building === 'quarry')).toMatchObject({
        adapting: 1,
        adaptationEndsInSeconds: 40 * 60,
      });
    }
  });
});

describe('versão 6 → 7', () => {
  const version6 = fixtures.filter((fixture) => fixture.version === 6);
  const DAY = 2 * HOUR;
  const nextDay = (state: GameState) => (Math.floor(state.lastProcessedAt / DAY) + 1) * DAY;
  const moraleTypes = ['moraleBandChanged', 'villagerArrived', 'villagerLeft', 'villagerDeserted'];
  // Só até a versão 7: o que a moral mudou, sem o que as versões seguintes acrescentaram.
  const morale: MigrationChain = {
    steps: [v1ToV2, v2ToV3, v3ToV4, v4ToV5, v5ToV6, v6ToV7],
    shape: stateV7,
  };

  it.each(version6)('$name: só acrescenta a moral em 50 e a lista de efeitos vazia', (fixture) => {
    const before = read(fixture) as unknown as GameState;
    const after = migrateWith(
      read(fixture),
      { timeScale: fixture.timeScale },
      morale,
    ) as unknown as GameState;
    expect(after.schemaVersion).toBe(7);
    expect(after.settlement.morale).toBe(50);
    expect(after.settlement.moraleEffects).toStrictEqual([]);
    // O resto é o estado antigo, campo por campo: nenhum aldeão, estoque ou prazo muda.
    expect(after.settlement).toStrictEqual({
      ...before.settlement,
      morale: 50,
      moraleEffects: [],
    });
    expect({ ...after, schemaVersion: 6, settlement: before.settlement }).toStrictEqual({
      ...before,
      migratedAtMs: before.lastProcessedAt,
    });
  });

  it.each(version6)(
    '$name: a produção de ninguém muda na fronteira, e nada acontece nela',
    (fixture) => {
      const state = migrated(fixture);
      const view = deriveViewState(state, state.lastProcessedAt);
      // Com 50 o fator da moral é × 1: a taxa é a que a versão anterior deixou.
      expect(view.morale).toMatchObject({ value: 50, band: 'content', multiplierPercent: 100 });
      for (const row of view.workers) {
        expect(row.breakdown).not.toContain('moral');
      }
      // Um instante depois da fronteira: nenhuma linha de moral, nenhum sorteio, ninguém a menos.
      const { state: after, events } = advanceTo(state, state.lastProcessedAt + 1);
      expect(events.filter((event) => moraleTypes.includes(event.type))).toEqual([]);
      expect(after.rng).toEqual(state.rng);
      expect(after.settlement.morale).toBe(50);
      expect(after.settlement.population).toEqual(state.settlement.population);
    },
  );

  it.each(version6)(
    '$name: a moral é recalculada na primeira virada de dia depois da fronteira',
    (fixture) => {
      const state = migrated(fixture);
      const turn = nextDay(state);
      expect(advanceTo(state, turn - 1).state.settlement.morale).toBe(50);
      // A visão diz antes para onde a moral vai, e a virada confirma.
      const promised = deriveViewState(state, turn - 1).morale.next.value;
      expect(advanceTo(state, turn).state.settlement.morale).toBe(promised);
    },
  );

  it('uma partida bem cuidada sobe para 60 na primeira virada: a comida guardada já estava lá', () => {
    // O feudo que veio da v0.1, no ritmo da produção, com estoque alto.
    const state = migrated(named('state-v6-migrated-3x.json'));
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(view.morale.terms.map((term) => term.id)).toContain('foodReserve');
    expect(view.morale.terms.map((term) => term.id)).not.toContain('famine');
    const after = advanceTo(state, nextDay(state));
    expect(after.state.settlement.morale).toBe(view.morale.next.value);
    expect(after.state.settlement.morale).toBeGreaterThanOrEqual(50);
  });

  it('fome antiga: o prazo da deserção conta de quando ela começou, e ninguém deserta antes da primeira virada', () => {
    // A partida foi encontrada com fome há mais de 12 h de jogo. Nas regras antigas ninguém
    // desertava; nas novas, o primeiro aldeão vai embora na primeira virada depois da fronteira.
    const state = migrated(named('state-v6-famine.json'));
    const { famine, population } = state.settlement;
    expect(famine).not.toBeNull();
    expect(state.lastProcessedAt - (famine?.sinceMs ?? 0)).toBeGreaterThan(12 * HOUR);
    const turn = nextDay(state);
    const before = advanceTo(state, turn - 1);
    expect(before.events.filter((event) => moraleTypes.includes(event.type))).toEqual([]);
    expect(before.state.settlement.population).toEqual(population);
    const { state: after, events } = advanceTo(state, turn);
    const deserted = events.filter((event) => event.type === 'villagerDeserted');
    expect(deserted.map((event) => event.atMs)).toEqual([turn]);
    expect(after.settlement.population.villagers).toBeLessThan(population.villagers);
    // E a divisão de intervalo continua exata a partir da fronteira, com sorteios no caminho.
    const end = turn + 40 * DAY;
    const direct = advanceTo(state, end);
    const first = advanceTo(state, turn + 7 * HOUR + 13);
    const second = advanceTo(first.state, end);
    expect(second.state).toStrictEqual(direct.state);
    expect([...first.events, ...second.events]).toStrictEqual(direct.events);
  });

  it('em Camponês a fome antiga não faz ninguém desertar', () => {
    const stored = read(named('state-v6-famine.json')) as Draft;
    stored.settings.difficulty = 'peasant';
    const state = migrateState(stored, { timeScale: 1 });
    const { events } = advanceTo(state, nextDay(state) + 10 * DAY);
    expect(events.filter((event) => event.type === 'villagerDeserted')).toEqual([]);
  });
});

describe('versão 7 → 8', () => {
  const version7 = fixtures.filter((fixture) => fixture.version === 7);
  const DAY = 2 * HOUR;
  const INTERVAL = 4 * DAY;
  const cardTypes = ['cardDrawn', 'cardAnswered', 'cardExpired', 'cardEffectApplied'];
  /** A primeira virada de dia a partir de `fronteira + intervalo`. */
  const firstAudience = (boundaryMs: number) => Math.ceil((boundaryMs + INTERVAL) / DAY) * DAY;

  // Só até a versão 8: o que o Conselho mudou, sem o que as versões seguintes acrescentaram.
  const council: MigrationChain = {
    steps: [v1ToV2, v2ToV3, v3ToV4, v4ToV5, v5ToV6, v6ToV7, v7ToV8],
    shape: stateV8,
  };

  it('a cadência escrita no passo é a do conteúdo de hoje', () => {
    expect(INTERVAL).toBe(balance.council.drawIntervalDays * balance.calendar.dayMs);
    expect(DAY).toBe(balance.calendar.dayMs);
    // Uma partida encontrada no instante zero recebe a mesma primeira audiência de uma nova.
    const fresh = migrated(named('state-v7-fresh.json'));
    expect(fresh.council).toEqual(newGame().council);
  });

  it.each(version7)('$name: só acrescenta o Conselho, vazio', (fixture) => {
    const before = read(fixture) as unknown as GameState;
    const after = migrateWith(
      read(fixture),
      { timeScale: fixture.timeScale },
      council,
    ) as unknown as GameState;
    expect(after.schemaVersion).toBe(8);
    expect(after.council).toStrictEqual({
      pending: [],
      flags: {},
      seenThisYear: [],
      nextDrawAtMs: firstAudience(before.lastProcessedAt),
      scheduled: [],
      delayed: [],
      expired: [],
    });
    // O resto é o estado antigo, campo por campo: nenhum estoque, prazo ou sorteio muda.
    const rest: Partial<GameState> = { ...after };
    delete rest.council;
    expect({ ...rest, schemaVersion: 7 }).toStrictEqual({
      ...before,
      migratedAtMs: before.lastProcessedAt,
    });
  });

  it.each(version7)(
    '$name: a primeira carta conta a partir da fronteira, e cai em uma virada de dia',
    (fixture) => {
      const state = migrated(fixture);
      const boundary = state.lastProcessedAt;
      const { nextDrawAtMs } = state.council;
      expect(nextDrawAtMs % DAY).toBe(0);
      // Nunca antes de um intervalo inteiro, nunca mais de um dia de jogo depois dele.
      expect(nextDrawAtMs).toBeGreaterThanOrEqual(boundary + INTERVAL);
      expect(nextDrawAtMs).toBeLessThan(boundary + INTERVAL + DAY);

      // Nada do Conselho acontece na fronteira nem antes da primeira audiência.
      const atBoundary = advanceTo(state, boundary + 1);
      expect(atBoundary.events.filter((event) => cardTypes.includes(event.type))).toEqual([]);
      expect(atBoundary.state.rng).toEqual(state.rng);
      const before = advanceTo(state, nextDrawAtMs - 1);
      expect(before.events.filter((event) => cardTypes.includes(event.type))).toEqual([]);
      expect(before.state.rng.council).toBeUndefined();

      // Na primeira audiência chega a primeira carta (há sempre uma avulsa sem requisito), e a
      // cadência segue de intervalo em intervalo.
      const { state: after, events } = advanceTo(state, nextDrawAtMs);
      const drawn = events.filter((event) => event.type === 'cardDrawn');
      expect(drawn.map((event) => event.atMs)).toEqual([nextDrawAtMs]);
      expect(after.council.pending).toHaveLength(1);
      expect(after.council.nextDrawAtMs).toBe(nextDrawAtMs + INTERVAL);
      // O prazo de resposta são 24 h reais no ritmo da partida.
      expect(after.council.pending[0]?.expiresAtMs).toBe(
        nextDrawAtMs + 24 * HOUR * state.settings.timeScale,
      );
    },
  );

  it('uma ausência longa antes da migração não gera carta nenhuma', () => {
    // O feudo do bot, encontrado no ano 4: a ausência inteira foi simulada sem o Conselho.
    const state = migrated(named('state-v7-migrated-3x.json'));
    expect(state.clock.year).toBeGreaterThan(1);
    expect(state.stats.cardsDrawn).toBeUndefined();
    expect(state.council.seenThisYear).toEqual([]);
  });

  it('partida sem fronteira e partida migrada há tempos: o prazo fica depois de onde ela está', () => {
    // Nascida na versão 7, no ano 3, sem fronteira; e migrada da v0.1, com a fronteira antiga
    // bem atrás. Nas duas a primeira audiência conta do instante desta migração.
    for (const name of ['state-v7-peasant-3x.json', 'state-v7-migrated-3x.json']) {
      const before = read(named(name)) as unknown as GameState;
      const after = migrated(named(name));
      expect(after.migratedAtMs).toBe(before.lastProcessedAt);
      expect(after.council.nextDrawAtMs).toBe(firstAudience(before.lastProcessedAt));
      expect(after.council.nextDrawAtMs).toBeGreaterThan(after.lastProcessedAt);
    }
    expect(
      (read(named('state-v7-peasant-3x.json')) as unknown as GameState).migratedAtMs,
    ).toBeNull();
    const old = read(named('state-v7-migrated-3x.json')) as unknown as GameState;
    expect(old.migratedAtMs ?? 0).toBeLessThan(old.lastProcessedAt - DAY);
  });

  it('a visão de uma partida recém-migrada diz quando vem a primeira carta', () => {
    const state = migrated(named('state-v7-migrated-3x.json'));
    const view = deriveViewState(state, state.lastProcessedAt);
    expect(view.council.pending).toEqual([]);
    expect(view.pendingDecisions).toEqual([]);
    // No ritmo 3, a cadência de 4 dias de jogo são 2 h 40 min reais; a primeira audiência vem
    // entre isso e mais um dia de jogo (40 min).
    expect(view.council.nextCardInSeconds).toBeGreaterThanOrEqual(9600);
    expect(view.council.nextCardInSeconds).toBeLessThan(9600 + 2400);
  });
});

describe('versão 8 → 9', () => {
  const version8 = fixtures.filter((fixture) => fixture.version === 8);
  const DAY = 2 * HOUR;
  const nextDay = (state: GameState) => (Math.floor(state.lastProcessedAt / DAY) + 1) * DAY;

  // Só até a versão 9: o que a Ameaça mudou, sem o que as versões seguintes acrescentaram.
  const threat: MigrationChain = {
    steps: [v1ToV2, v2ToV3, v3ToV4, v4ToV5, v5ToV6, v6ToV7, v7ToV8, v8ToV9],
    shape: stateV9,
  };

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v8-fresh.json'));
    expect(fresh.map).toEqual(newGame(fresh.seed).map);
    expect(fresh.horde).toEqual(asMigrated(newGame()).horde);
    expect(fresh.settlement.buildings).toEqual(newGame().settlement.buildings);
    expect(Object.keys(fresh.settlement.buildings)).toEqual([...BUILDING_IDS]);
  });

  it.each(version8)(
    '$name: só acrescenta a Torre no nível 0, o covil ativo, a Ameaça em zero e nenhuma incursão',
    (fixture) => {
      const before = read(fixture) as unknown as GameState;
      const after = migrateWith(
        read(fixture),
        { timeScale: fixture.timeScale },
        threat,
      ) as unknown as GameState;
      expect(after.schemaVersion).toBe(9);
      expect(after.map).toStrictEqual({
        tiles: { wolfDen: { type: 'wolfDen', threatActive: true } },
        threat: 0,
      });
      expect(after.horde).toStrictEqual({ scheduledRaids: [] });
      expect(after.settlement.buildings).toStrictEqual({
        ...before.settlement.buildings,
        watchtower: 0,
      });
      // O resto é o estado antigo, campo por campo: nenhum estoque, prazo ou sorteio muda.
      const rest: Partial<GameState> = { ...after };
      delete rest.map;
      delete rest.horde;
      expect({ ...rest, schemaVersion: 8, settlement: before.settlement }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
      expect({ ...after.settlement, buildings: before.settlement.buildings }).toStrictEqual(
        before.settlement,
      );
    },
  );

  it.each(version8)(
    '$name: a Ameaça conta a partir da fronteira e sobe na primeira virada de dia depois dela',
    (fixture) => {
      const whole = migrated(fixture);
      const turn = nextDay(whole);
      // Sem as incursões que chegam nos dois dias medidos: a do roteiro do dia 37 (estado 33,
      // V4E-T2.4) chega na primeira virada do retrato `v8-storage` e zera a Ameaça ao ser
      // sofrida. Aqui se mede só a subida.
      const state: GameState = {
        ...whole,
        horde: {
          ...whole.horde,
          scheduledRaids: whole.horde.scheduledRaids.filter((raid) => raid.atMs > turn + DAY),
        },
      };
      // Nada acontece na fronteira: nenhuma linha, nenhum sorteio, a Ameaça parada em zero.
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type === 'threatRose')).toEqual([]);
      expect(atBoundary.state.rng).toEqual(state.rng);
      expect(advanceTo(state, turn - 1).state.map.threat).toBe(0);
      // Na primeira virada sobe o que a visão de quem tivesse a Torre prometeria: o covil, e o
      // outono, se o dia que acaba é de outono.
      const first = advanceTo(state, turn).state.map.threat;
      expect([2, 5]).toContain(first);
      expect(advanceTo(state, turn + DAY).state.map.threat).toBeGreaterThan(first);
    },
  );

  it('uma ausência longa antes da migração não soma Ameaça nenhuma', () => {
    // O feudo do bot, encontrado no ano 4: a ausência inteira foi simulada sem a Ameaça.
    const state = migrated(named('state-v8-migrated-3x.json'));
    expect(state.clock.year).toBeGreaterThan(1);
    expect(state.map.threat).toBe(0);
    expect(state.horde.scheduledRaids).toEqual([]);
  });

  it('a visão de uma partida recém-migrada não mostra a Ameaça: ninguém tinha a Torre', () => {
    for (const fixture of version8) {
      const state = migrated(fixture);
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(view.threat.known, fixture.name).toBe(false);
      expect(view.threat.incoming).toBeNull();
      expect(view.threat.watchtower.level).toBe(0);
    }
  });

  it('quem já tinha o Salão no nível 2 pode erguer a Torre logo depois da migração', () => {
    const state = migrated(named('state-v8-week-scripted.json'));
    expect(state.settlement.buildings.townHall).toBeGreaterThanOrEqual(2);
    const tower = deriveViewState(state, state.lastProcessedAt).constructions.available.find(
      (entry) => entry.building === 'watchtower',
    );
    expect(tower).toMatchObject({ fromLevel: 0, targetLevel: 1 });
    expect(tower?.blockedCode).not.toBe('GATE_LOCKED');
  });

  it('quem ergue a Torre depois da migração vê a Ameaça que subiu desde a fronteira', () => {
    const migratedState = migrated(named('state-v8-fresh.json'));
    const rich = JSON.parse(JSON.stringify(migratedState)) as GameState;
    rich.settlement.buildings.townHall = 2;
    rich.settlement.resources = {
      food: 400_000,
      wood: 400_000,
      stone: 400_000,
      gold: 400_000,
      iron: 0,
    };
    const started = applyCommand(rich, command('startConstruction', { building: 'watchtower' }), 0);
    expect(started.ok).toBe(true);
    if (!started.ok) {
      return;
    }
    const view = deriveViewState(started.state, 3 * DAY + 5 * MINUTE);
    expect(view.threat).toMatchObject({ known: true, level: 6, nextLevel: 8 });
  });
});

describe('versão 9 → 10', () => {
  const version9 = fixtures.filter((fixture) => fixture.version === 9);
  // Só até a versão 10: o que a Paliçada mudou, sem o que as versões seguintes acrescentaram.
  const palisade: MigrationChain = {
    steps: [v1ToV2, v2ToV3, v3ToV4, v4ToV5, v5ToV6, v6ToV7, v7ToV8, v8ToV9, v9ToV10],
    shape: stateV10,
  };
  const palisadeOf = (state: GameState) =>
    deriveViewState(state, state.lastProcessedAt).constructions.available.find(
      (entry) => entry.building === 'palisade',
    );

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v9-fresh.json'));
    expect(fresh.settlement.buildings).toEqual(newGame().settlement.buildings);
    expect(Object.keys(fresh.settlement.buildings)).toEqual([...BUILDING_IDS]);
    expect(fresh.settlement.buildings.palisade).toBe(0);
  });

  it.each(version9)('$name: só acrescenta a Paliçada, no nível 0', (fixture) => {
    const before = read(fixture) as unknown as GameState;
    const after = migrateWith(
      read(fixture),
      { timeScale: fixture.timeScale },
      palisade,
    ) as unknown as GameState;
    expect(after.schemaVersion).toBe(10);
    expect(after.settlement.buildings).toStrictEqual({
      ...before.settlement.buildings,
      palisade: 0,
    });
    // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, carta ou sorteio muda.
    expect({ ...after, schemaVersion: 9, settlement: before.settlement }).toStrictEqual({
      ...before,
      migratedAtMs: before.lastProcessedAt,
    });
    expect({ ...after.settlement, buildings: before.settlement.buildings }).toStrictEqual(
      before.settlement,
    );
  });

  it.each(version9)(
    '$name: nada acontece na fronteira, e a visão diz que não há Paliçada',
    (fixture) => {
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(withoutObjectives(atBoundary.events)).toEqual([]);
      expect(atBoundary.state.rng).toEqual(state.rng);
      expect(atBoundary.state.council).toEqual(state.council);
      const { defense } = deriveViewState(state, state.lastProcessedAt).threat;
      expect(defense).toMatchObject({
        building: 'palisade',
        palisadeLevel: 0,
        text: 'Sem Paliçada, nada segura um ataque.',
        next: 'Paliçada Nv1: segura ataques leves, sem perda nem ferido; os médios passam, mas com metade do estrago.',
      });
    },
  );

  it('quem já tinha o Salão no nível 3 pode erguer a Paliçada logo depois da migração; quem não tinha vê o que falta', () => {
    const ready = migrated(named('state-v9-week-scripted.json'));
    expect(ready.settlement.buildings.townHall).toBeGreaterThanOrEqual(3);
    expect(palisadeOf(ready)).toMatchObject({ fromLevel: 0, targetLevel: 1 });
    expect(palisadeOf(ready)?.blockedCode).not.toBe('GATE_LOCKED');
    const rich = JSON.parse(JSON.stringify(ready)) as GameState;
    rich.settlement.resources.wood = 400_000;
    rich.settlement.resources.stone = 400_000;
    rich.settlement.constructionQueues = [null, null];
    const started = applyCommand(
      rich,
      command('startConstruction', { building: 'palisade' }),
      rich.lastProcessedAt,
    );
    expect(started.ok).toBe(true);

    const early = migrated(named('state-v9-objectives.json'));
    expect(early.settlement.buildings.townHall).toBe(2);
    expect(palisadeOf(early)).toMatchObject({
      blockedCode: 'GATE_LOCKED',
      blockedReason: 'Melhore antes o Salão do Senhor para o nível 3.',
    });
  });

  it('a Torre que a partida já tinha continua vendo, e a Paliçada entra no painel dela', () => {
    const state = migrated(named('state-v9-threat.json'));
    const { threat } = deriveViewState(state, state.lastProcessedAt);
    expect(threat).toMatchObject({ known: true, level: 45 });
    expect(threat.defense.palisadeLevel).toBe(0);
  });

  it('o pedido dos aldeões só chega na audiência que já estava marcada, e só a quem tem o Salão no nível 3', () => {
    for (const fixture of version9) {
      const before = read(fixture) as unknown as GameState;
      const state = migrated(fixture);
      // O passo 9 → 10 preserva o Conselho inteiro. A cadeia até v41 acrescenta
      // apenas os bônus do lote 3 (docs/balance-v0.4.md, seção 20).
      const step = v9ToV10.migrate(read(fixture), {
        timeScale: before.settings.timeScale,
        boundaryMs: before.lastProcessedAt,
      });
      expect(step.council, fixture.name).toStrictEqual(before.council);
      expect(state.council, fixture.name).toStrictEqual({
        ...before.council,
        bonuses: {
          smithySpeed: null,
          smithyBatch: null,
          repairDiscount: null,
          revealedRaidId: null,
        },
        marks: [],
        seenLastYear: [],
        stories: { open: [], told: [], nextAtMs: 0 },
      });
      expect(Object.keys(state.council.flags).join()).not.toContain('palisadePromise');
    }
    const ready = migrated(named('state-v9-migrated-3x.json'));
    const early = migrated(named('state-v9-fresh.json'));
    const eligible = (state: GameState) =>
      eligibleCards(state, state.council.nextDrawAtMs, CATALOG).map((entry) => entry.id);
    expect(ready.settlement.buildings.townHall).toBeGreaterThanOrEqual(3);
    expect(eligible(ready)).toContain('palisadePromisePlea');
    expect(eligible(early)).not.toContain('palisadePromisePlea');
  });
});

describe('versão 10 → 11', () => {
  const version10 = fixtures.filter((fixture) => fixture.version === 10);
  const DAY = 2 * HOUR;
  /** O instante da incursão do roteiro: o início do 16º dia de jogo do ano 1. */
  const WOLVES_AT = 15 * DAY;
  const HOWL_AT = 9 * DAY;
  const WOLVES = {
    id: 'wolvesYear1',
    atMs: WOLVES_AT,
    kind: 'scripted',
    enemy: 'wolves',
    size: 'light',
    announcedAtMs: null,
  };
  // Na versão atual a incursão tem a composição (passo 32 → 33, V4E-T2.2), nula na migrada.
  const WOLVES_NOW = { ...WOLVES, composition: null };
  const raidEvents = (events: GameEvent[]) =>
    events.filter((event) => /^(raid|wolves|villager(Injured|Recovered))/.test(event.type));
  // Só até a versão 11: o que as incursões mudaram, sem o que as versões seguintes acrescentaram.
  const raids: MigrationChain = {
    steps: [v1ToV2, v2ToV3, v3ToV4, v4ToV5, v5ToV6, v6ToV7, v7ToV8, v8ToV9, v9ToV10, v10ToV11],
    shape: stateV11,
  };

  /** Um estado como a versão 10 o gravava, a partir de um da versão atual. */
  function asVersion10(state: GameState): Draft {
    const old = asVersion11(state);
    old.schemaVersion = 10;
    delete old.settlement.wall;
    delete old.settlement.wallRepair;
    stripComposition(old);
    delete old.settlement.injured;
    old.horde.scheduledRaids = [];
    return old;
  }

  it('o que o passo escreve é o que uma partida nova tem, e a incursão dele é a do conteúdo', () => {
    const fresh = migrated(named('state-v10-fresh.json'));
    expect(fresh.horde).toEqual(asMigrated(newGame()).horde);
    expect(fresh.settlement.injured).toEqual(newGame().settlement.injured);
    expect(fresh.horde.scheduledRaids).toEqual([WOLVES_NOW]);
    // O número escrito no passo coincide com o do conteúdo de hoje.
    expect(scriptedRaidsAfter(0)).toEqual([WOLVES_NOW]);
    expect(balance.raids.scripted).toHaveLength(1);
  });

  it.each(version10)(
    '$name: só acrescenta os feridos, vazios, e os lobos do roteiro para quem ainda não passou deles',
    (fixture) => {
      const before = read(fixture) as unknown as GameState;
      const after = migrateWith(
        read(fixture),
        { timeScale: fixture.timeScale },
        raids,
      ) as unknown as GameState;
      expect(after.schemaVersion).toBe(11);
      expect(after.settlement.injured).toStrictEqual([]);
      expect(after.horde).toStrictEqual({
        scheduledRaids: before.lastProcessedAt < WOLVES_AT ? [WOLVES] : [],
      });
      // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, carta ou sorteio muda.
      expect({
        ...after,
        schemaVersion: 10,
        settlement: before.settlement,
        horde: before.horde,
      }).toStrictEqual({ ...before, migratedAtMs: before.lastProcessedAt });
      const settlement: Partial<GameState['settlement']> = { ...after.settlement };
      delete settlement.injured;
      expect(settlement).toStrictEqual(before.settlement);
    },
  );

  it('os retratos cobrem os dois lados: quem ainda vai receber os lobos e quem já passou deles', () => {
    const receives = version10
      .filter((fixture) =>
        migrated(fixture).horde.scheduledRaids.some((raid) => raid.id === WOLVES.id),
      )
      .map((fixture) => fixture.name);
    expect(receives).toEqual([
      'state-v10-construction.json',
      'state-v10-council-hidden.json',
      'state-v10-fresh.json',
      'state-v10-iron-king-half.json',
      'state-v10-objectives.json',
      'state-v10-palisade.json',
      'state-v10-queues.json',
      'state-v10-threat.json',
    ]);
    expect(receives.length).toBeLessThan(version10.length);
  });

  it.each(version10)(
    '$name: nada acontece na fronteira: nenhum evento, nenhum sorteio, ninguém ferido',
    (fixture) => {
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(withoutObjectives(atBoundary.events)).toEqual([]);
      expect(atBoundary.state.rng).toEqual(state.rng);
      expect(atBoundary.state.settlement.injured).toEqual([]);
      expect(atBoundary.state.horde).toEqual(state.horde);
      // A visão diz zero feridos, e a Ameaça continua fechada ou aberta como estava.
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(view.population).toMatchObject({ injured: 0, injuredNote: null });
    },
  );

  it('quem migra antes dos uivos ouve os uivos e recebe os lobos, nos instantes do roteiro', () => {
    const state = migrated(named('state-v10-fresh.json'));
    const { events } = advanceTo(state, WOLVES_AT);
    expect(raidEvents(events).map((event) => [event.type, event.atMs])).toEqual([
      ['wolvesHowl', HOWL_AT],
      ['raidSuffered', WOLVES_AT],
      // Ninguém tinha ofício: quem se fere é um aldeão sem ofício.
      ['villagerInjured', WOLVES_AT],
    ]);
  });

  it('quem migra entre os uivos e os lobos recebe os lobos, sem os uivos: o dia deles já passou', () => {
    // O retrato da Ameaça parou no 10º dia de jogo, 23 minutos depois dos uivos.
    const fixture = named('state-v10-threat.json');
    const state = migrated(fixture);
    expect(state.lastProcessedAt).toBeGreaterThan(HOWL_AT);
    expect(state.lastProcessedAt).toBeLessThan(WOLVES_AT);
    const { events } = advanceTo(state, WOLVES_AT);
    expect(raidEvents(events).map((event) => event.type)).toEqual([
      // A Torre do retrato (nível 1) avisa uma hora antes.
      'raidAnnounced',
      'raidSuffered',
      'villagerInjured',
    ]);
    expect(events.filter((event) => event.type === 'wolvesHowl')).toEqual([]);
  });

  it('quem migra no instante exato dos lobos, ou depois, não os recebe: o instante já passou', () => {
    const at = (boundary: number) =>
      migrateState(asVersion10(gameAt(boundary)), { timeScale: 1 }).horde.scheduledRaids;
    expect(at(WOLVES_AT - 1)).toEqual([WOLVES_NOW]);
    expect(at(WOLVES_AT)).toEqual([]);
    expect(at(WOLVES_AT + 1)).toEqual([]);
    expect(at(84 * DAY + 3 * DAY)).toEqual([]);
    // Uma ausência longa antes da migração não vira incursão nenhuma.
    for (const name of ['state-v10-migrated-3x.json', 'state-v10-peasant-3x.json']) {
      const state = migrated(named(name));
      expect(state.clock.year, name).toBeGreaterThan(1);
      expect(state.horde.scheduledRaids, name).toEqual([]);
      expect(raidEvents(advanceTo(state, state.lastProcessedAt + DAY - 1).events)).toEqual([]);
    }
  });

  it('as incursões por Ameaça contam da fronteira: a primeira só pode ser sorteada na virada seguinte e chega 6 h de jogo depois', () => {
    // O cenário de 7 dias, encontrado no ano 2 com a Ameaça em 100: a ausência anterior foi
    // simulada sem incursões, e nenhuma delas volta agora.
    const state = migrated(named('state-v10-week-scripted.json'));
    expect(state.map.threat).toBe(100);
    expect(state.rng.horde).toBeUndefined();
    const firstTurn = (Math.floor(state.lastProcessedAt / DAY) + 1) * DAY;
    const earliest = firstTurn + balance.threat.raidLeadMs;
    expect(raidEvents(advanceTo(state, earliest - 1).events).map((event) => event.type)).toEqual(
      // Com a Torre no nível 2 do retrato, o alarme pode soar antes de a incursão chegar.
      expect.not.arrayContaining(['raidSuffered', 'raidRepelled']),
    );
    const { state: later, events } = advanceTo(state, state.lastProcessedAt + 30 * DAY);
    const resolved = events.filter(
      (event) => event.type === 'raidSuffered' || event.type === 'raidRepelled',
    );
    expect(resolved.length).toBeGreaterThan(0);
    for (const event of resolved) {
      expect(event.atMs).toBeGreaterThanOrEqual(earliest);
    }
    expect(later.rng.horde).toHaveLength(4);
  });

  it('uma incursão que o estado antigo já trouxesse marcada fica onde está, e a lista continua em ordem', () => {
    const old = asVersion10(gameAt(3 * DAY));
    const late = { ...WOLVES, id: 'threat-9', kind: 'threat', atMs: 40 * DAY };
    const soon = { ...WOLVES, id: 'threat-8', kind: 'threat', atMs: 5 * DAY };
    old.horde.scheduledRaids = [soon, late];
    const state = migrateState(old, { timeScale: 1 });
    expect(state.horde.scheduledRaids.map((entry) => entry.id)).toEqual([
      'threat-8',
      'wolvesYear1',
      'threat-9',
    ]);
  });

  it('a fronteira dentro da antecedência da Torre: o alarme soa no primeiro avanço, na fronteira, uma vez', () => {
    // Uma partida da versão 10 com a Torre no nível 1, parada meia hora de jogo antes do
    // instante dos lobos: o passo os marca sem aviso, e quem avisa é o primeiro `advanceTo`.
    const boundary = WOLVES_AT - 30 * MINUTE;
    const old = asVersion10(
      gameAt(boundary, (draft) => {
        draft.settlement.buildings.townHall = 2;
        draft.settlement.buildings.watchtower = 1;
      }),
    );
    const state = migrateState(old, { timeScale: 1 });
    expect(state.horde.scheduledRaids).toEqual([WOLVES_NOW]);
    expect(state.migratedAtMs).toBe(boundary);
    // A visão já mostra os lobos a caminho, antes de qualquer avanço.
    expect(deriveViewState(state, boundary).threat.incoming).toMatchObject({ inSeconds: 1800 });
    const first = advanceTo(state, boundary + 1);
    expect(first.events.map((event) => [event.type, event.atMs])).toEqual([
      ['raidAnnounced', boundary],
    ]);
    const rest = advanceTo(first.state, WOLVES_AT);
    expect(rest.events.filter((event) => event.type === 'raidAnnounced')).toEqual([]);
    expect(raidEvents(rest.events).map((event) => event.type)).toEqual([
      'raidSuffered',
      'villagerInjured',
    ]);
    // E a divisão de intervalo continua exata a partir da fronteira.
    const direct = advanceTo(state, WOLVES_AT + 3 * DAY);
    const middle = advanceTo(state, WOLVES_AT - 7);
    const end = advanceTo(middle.state, WOLVES_AT + 3 * DAY);
    expect(end.state).toStrictEqual(direct.state);
    expect([...middle.events, ...end.events]).toStrictEqual(direct.events);
  });
});

describe('versão 11 → 12', () => {
  const version11 = fixtures.filter((fixture) => fixture.version === 11);
  // Só os passos até a fome em tempo real, sem o que as versões seguintes acrescentaram.
  const famine: MigrationChain = {
    steps: [
      v1ToV2,
      v2ToV3,
      v3ToV4,
      v4ToV5,
      v5ToV6,
      v6ToV7,
      v7ToV8,
      v8ToV9,
      v9ToV10,
      v10ToV11,
      v11ToV12,
    ],
    shape: stateV12,
  };
  const DAY = 2 * HOUR;
  const lastTurn = (ms: number) => Math.floor(ms / DAY) * DAY;
  const nextTurn = (ms: number) => lastTurn(ms) + DAY;
  const deserters = (events: GameEvent[]) =>
    eventsOfType(events, 'villagerDeserted').map((event) => event.atMs);

  /**
   * Um feudo da versão 11 em fome desde `sinceMs`, parado em `boundary`, sem lavradores nem
   * comida e com gente bastante para a deserção não bater no piso. A moral nasce em 50 e a fome
   * a derruba: quem parte pelo sorteio da moral baixa sai como `villagerLeft`, e não entra na
   * conta dos desertores.
   */
  function starvingV11(
    boundary: number,
    sinceMs: number,
    timeScale: number,
    difficulty: GameState['settings']['difficulty'] = 'lord',
  ): Draft {
    return asVersion11(
      gameAt(boundary, (draft) => {
        draft.settings.timeScale = timeScale;
        draft.settings.difficulty = difficulty;
        draft.settlement.population.villagers = 60;
        draft.settlement.workers = { farm: 0, lumberMill: 3, quarry: 0, goldMine: 0 };
        draft.settlement.resources.food = 0;
        draft.settlement.famine = famineSince(sinceMs);
      }),
    );
  }

  it('os números escritos no passo são os do conteúdo de hoje', () => {
    expect(balance.calendar.dayMs).toBe(DAY);
    expect(balance.morale.famineDesertionAfterRealMs).toBe(12 * HOUR);
    expect(balance.morale.famineDesertionEveryRealMs).toBe(2 * HOUR);
    expect(DIFFICULTY_IDS.filter((id) => balance.difficulties[id].famineDesertion)).toEqual([
      'lord',
      'ironKing',
    ]);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v11-fresh.json'));
    expect(fresh.settlement.famine).toBeNull();
    expect(fresh.settlement.lastFamine).toBeNull();
    expect(fresh.settlement).toStrictEqual(newGame('fixture-fresh').settlement);
  });

  it.each(version11)(
    '$name: só muda a fome aberta, que ganha o que já durou antes e os desertores cobrados, e acrescenta a última fome, vazia',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrateWith(
        read(fixture),
        { timeScale: fixture.timeScale },
        famine,
      ) as unknown as GameState;
      expect(after.schemaVersion).toBe(12);
      expect(after.settlement.lastFamine).toBeNull();
      if (before.settlement.famine === null) {
        expect(after.settlement.famine).toBeNull();
      } else {
        expect(after.settlement.famine).toMatchObject({
          sinceMs: before.settlement.famine.sinceMs,
          carriedMs: 0,
        });
      }
      // O resto é o estado antigo, campo por campo: nenhum aldeão, estoque, prazo ou sorteio muda.
      const settlement: Draft = { ...after.settlement };
      delete settlement.lastFamine;
      expect({ ...settlement, famine: before.settlement.famine }).toStrictEqual(before.settlement);
      expect({ ...after, schemaVersion: 11, settlement: before.settlement }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it('os retratos cobrem os dois lados: partidas sem fome e partidas em fome, nos três ritmos', () => {
    const starving = version11
      .filter((fixture) => migrated(fixture).settlement.famine !== null)
      .map((fixture) => [fixture.name, fixture.timeScale]);
    expect(starving).toEqual([
      ['state-v11-famine-3x.json', 3],
      ['state-v11-famine-half.json', 0.5],
      ['state-v11-famine.json', 1],
    ]);
  });

  it.each(version11)(
    '$name: nada acontece na fronteira: nenhum evento, nenhum sorteio, ninguém a menos',
    (fixture) => {
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(withoutObjectives(atBoundary.events)).toEqual([]);
      expect(atBoundary.state.rng).toEqual(state.rng);
      expect(atBoundary.state.settlement.population).toEqual(state.settlement.population);
      expect(atBoundary.state.settlement.famine).toEqual(state.settlement.famine);
      expect(atBoundary.state.settlement.lastFamine).toBeNull();
    },
  );

  it('a contagem com que a partida em fome entra é a que a regra nova já teria cobrado na última virada', () => {
    for (const fixture of version11) {
      const state = migrated(fixture);
      const { famine } = state.settlement;
      if (famine === null) {
        continue;
      }
      // A mesma conta do motor, feita no estado migrado, na última virada antes da fronteira.
      const owed = famineDesertionsOwedAt(state, lastTurn(state.lastProcessedAt));
      expect(famine.deserted, fixture.name).toBe(owed);
    }
    // À mão, retrato por retrato (a fome em horas de jogo na última virada antes da fronteira).
    // Normal: 14 h de fome, carência de 12 h e passo de 2 h: 2, os mesmos que a regra antiga
    // tirou do feudo (de 5 para 3 aldeões).
    expect(migrated(named('state-v11-famine.json')).settlement.famine?.deserted).toBe(2);
    // Rápido: 45 h 30 de fome, carência de 36 h e passo de 6 h: 2. A regra antiga já tinha
    // levado bem mais gente (um por virada desde as 12 h), e ninguém volta.
    expect(migrated(named('state-v11-famine-3x.json')).settlement.famine?.deserted).toBe(2);
    // Tranquilo: 6 h 20 de fome, carência de 6 h e passo de 1 h: 1. A regra antiga ainda não
    // tinha cobrado ninguém (a carência dela era de 12 h de jogo): esse fica perdoado.
    const half = read(named('state-v11-famine-half.json')) as Draft;
    expect(half.settlement.population.villagers).toBe(12);
    expect(migrated(named('state-v11-famine-half.json')).settlement.famine?.deserted).toBe(1);
  });

  it('no ritmo Normal nada muda: um desertor por virada, a começar pela primeira depois da fronteira', () => {
    // Fome há 15 h e 13 min, no meio de um dia. A regra antiga cobrou nas duas viradas com
    // 12 h ou mais; a nova conta os mesmos dois, e segue de um em um.
    const boundary = 40 * DAY + 73 * MINUTE;
    const since = boundary - (15 * HOUR + 13 * MINUTE);
    const state = migrateState(starvingV11(boundary, since, 1), { timeScale: 1 });
    expect(state.settlement.famine).toEqual({ sinceMs: since, carriedMs: 0, deserted: 2 });
    const { events } = advanceTo(state, boundary + 4 * DAY);
    expect(deserters(events)).toEqual([41 * DAY, 42 * DAY, 43 * DAY, 44 * DAY]);
  });

  it('no ritmo Normal, a fome que ainda não chegou às 12 h cobra o primeiro na mesma virada de antes', () => {
    const boundary = 40 * DAY + 73 * MINUTE;
    const since = boundary - 9 * HOUR;
    const state = migrateState(starvingV11(boundary, since, 1), { timeScale: 1 });
    expect(state.settlement.famine).toEqual({ sinceMs: since, carriedMs: 0, deserted: 0 });
    // 12 h de fome se completam 3 h depois da fronteira: a primeira virada a partir daí.
    const first = nextTurn(since + 12 * HOUR - 1);
    expect(deserters(advanceTo(state, first + 2 * DAY).events)).toEqual([
      first,
      first + DAY,
      first + 2 * DAY,
    ]);
  });

  it('no ritmo Rápido ninguém sai em bloco: quem já desertou a mais não volta, e o próximo só sai quando o prazo novo o deve', () => {
    // 20 h de jogo de fome: a regra antiga já cobrava desde as 12 h; a nova só cobra o primeiro
    // com 36 h de jogo (12 h reais), e depois um a cada 6 h de jogo (três viradas).
    const boundary = 40 * DAY + 73 * MINUTE;
    const since = boundary - 20 * HOUR;
    const state = migrateState(starvingV11(boundary, since, 3), { timeScale: 3 });
    expect(state.settlement.famine).toEqual({ sinceMs: since, carriedMs: 0, deserted: 0 });
    const first = nextTurn(since + 36 * HOUR - 1);
    const { events } = advanceTo(state, first + 6 * DAY);
    expect(deserters(events)).toEqual([first, first + 3 * DAY, first + 6 * DAY]);
    expect(first - boundary).toBeGreaterThan(15 * HOUR);
  });

  it('no ritmo Tranquilo ninguém sai em bloco: o que a regra antiga não cobrou fica perdoado, e dali em diante saem dois por virada', () => {
    // 11 h de jogo de fome: pela regra antiga ninguém tinha desertado (12 h de jogo); pela nova
    // (6 h de jogo de carência, um a cada hora) a fome já devia vários.
    const boundary = 40 * DAY + 73 * MINUTE;
    const since = boundary - 11 * HOUR;
    const stored = starvingV11(boundary, since, 0.5, 'ironKing');
    const state = migrateState(stored, { timeScale: 0.5 });
    // Na última virada antes da fronteira a fome tinha 9 h 47: (9 h 47 − 6 h) ÷ 1 h, mais um.
    expect(state.settlement.famine).toEqual({ sinceMs: since, carriedMs: 0, deserted: 4 });
    expect(state.settlement.population.villagers).toBe(60);
    const { events } = advanceTo(state, boundary + 3 * DAY);
    expect(deserters(events)).toEqual([41 * DAY, 41 * DAY, 42 * DAY, 42 * DAY, 43 * DAY, 43 * DAY]);
  });

  it('a fronteira em cima de uma virada de dia: essa virada já foi cobrada pelas regras antigas', () => {
    const boundary = 40 * DAY;
    const since = boundary - 14 * HOUR;
    const state = migrateState(starvingV11(boundary, since, 1), { timeScale: 1 });
    // 14 h de fome na própria fronteira: a virada das 12 h e a das 14 h.
    expect(state.settlement.famine?.deserted).toBe(2);
    expect(deserters(advanceTo(state, boundary + 2 * DAY).events)).toEqual([41 * DAY, 42 * DAY]);
  });

  it('a contagem sai da fronteira deste passo e do ritmo gravado no estado, não de uma fronteira antiga', () => {
    const boundary = 40 * DAY + 73 * MINUTE;
    const stored = starvingV11(boundary, boundary - 20 * HOUR, 1);
    // Uma migração anterior a encontrou muito antes: se a conta partisse dali, daria zero.
    stored.migratedAtMs = 3 * DAY;
    const state = migrateState(stored, { timeScale: 1 });
    expect(state.migratedAtMs).toBe(boundary);
    // 18 h 47 de fome na última virada: (18 h 47 − 12 h) ÷ 2 h, mais um.
    expect(state.settlement.famine?.deserted).toBe(4);
    const born = starvingV11(boundary, boundary - 20 * HOUR, 1);
    born.migratedAtMs = null;
    expect(migrateState(born, { timeScale: 1 }).settlement.famine?.deserted).toBe(4);
  });

  it('em Camponês a partida em fome entra sem ninguém cobrado, e ninguém deserta', () => {
    const boundary = 40 * DAY + 73 * MINUTE;
    const stored = starvingV11(boundary, boundary - 30 * HOUR, 3, 'peasant');
    const state = migrateState(stored, { timeScale: 3 });
    expect(state.settlement.famine?.deserted).toBe(0);
    expect(deserters(advanceTo(state, boundary + 30 * DAY).events)).toEqual([]);
  });

  it('os retratos em fome: ninguém deserta na fronteira, e os instantes seguintes são os do prazo novo', () => {
    // Rápido: a fome começou meia hora de jogo depois da fundação e a fronteira está nas
    // 46 h 17. Com dois já cobrados, o terceiro é devido às 48 h de fome: a virada das 50 h.
    const fast = migrated(named('state-v11-famine-3x.json'));
    expect(fast.settlement.famine).toEqual({ sinceMs: 30 * MINUTE, carriedMs: 0, deserted: 2 });
    const fastRun = advanceTo(fast, 62 * HOUR);
    expect(deserters(fastRun.events)).toEqual([50 * HOUR, 56 * HOUR, 62 * HOUR]);
    // Tranquilo: fome desde 1 h 40, fronteira nas 9 h 40. Com um já cobrado, a virada das 10 h
    // encontra 8 h 20 de fome (três devidos) e a das 12 h, 10 h 20 (cinco).
    const slow = migrated(named('state-v11-famine-half.json'));
    expect(slow.settlement.famine).toEqual({ sinceMs: 100 * MINUTE, carriedMs: 0, deserted: 1 });
    const slowRun = advanceTo(slow, 12 * HOUR);
    expect(deserters(slowRun.events)).toEqual([10 * HOUR, 10 * HOUR, 12 * HOUR, 12 * HOUR]);
    // Normal: o feudo do retrato já está no piso de 3 aldeões, e ninguém mais deserta.
    const normal = migrated(named('state-v11-famine.json'));
    expect(normal.settlement.population.villagers).toBe(3);
    const normalRun = advanceTo(normal, normal.lastProcessedAt + 10 * DAY);
    expect(deserters(normalRun.events)).toEqual([]);
  });

  it('a divisão de intervalo continua exata a partir da fronteira, com a deserção no caminho', () => {
    for (const name of ['state-v11-famine-3x.json', 'state-v11-famine-half.json']) {
      const state = migrated(named(name));
      const end = state.lastProcessedAt + 12 * DAY;
      const direct = advanceTo(state, end);
      expect(deserters(direct.events).length, name).toBeGreaterThan(1);
      for (const cut of [1, 7 * HOUR + 13, 5 * DAY, 5 * DAY + 1]) {
        const first = advanceTo(state, state.lastProcessedAt + cut);
        const second = advanceTo(first.state, end);
        expect(second.state, name).toStrictEqual(direct.state);
        expect([...first.events, ...second.events], name).toStrictEqual(direct.events);
      }
    }
  });

  it('a conversão dos prazos é a do motor, em todo ritmo oferecido', () => {
    for (const pace of balance.paces) {
      const state = migrateState(starvingV11(40 * DAY, 39 * DAY, pace.timeScale), {
        timeScale: pace.timeScale,
      });
      expect(famineDesertionPace(state)).toEqual({
        graceMs: 12 * HOUR * pace.timeScale,
        stepMs: 2 * HOUR * pace.timeScale,
      });
    }
  });
});

/**
 * A única diferença permitida entre a partida migrada e a nova (roadmap da v0.6, §5.3): a regra do
 * Renome e a da Memória valem já no Ano 1 da nova e só no ano seguinte da migrada.
 */
const asMigrated = (state: GameState): GameState => ({
  ...state,
  rules: {
    renown: state.clock.year + 1,
    memory: state.clock.year + 1,
    bonds: state.clock.year + 1,
    bell: state.clock.year + 1,
    siege: state.clock.year + 1,
    years: state.clock.year + 1,
    neighbors: state.clock.year + 1,
    academy: state.clock.year + 1,
  },
  horde: {
    ...state.horde,
    warlord: { ...state.horde.warlord, sinceYear: state.clock.year + 1 },
  },
});

describe('versão 12 → 13', () => {
  const version12 = fixtures.filter((fixture) => fixture.version === 12);

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v12-fresh.json'));
    expect(fresh.ids).toEqual({ outpost: 0 });
    expect(newGame().ids).toEqual({ outpost: 0 });
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version12)('$name: só acrescenta os contadores de identidade, vazios', (fixture) => {
    const before = read(fixture) as Draft;
    const after = migrated(fixture);
    expect(after.ids).toStrictEqual({ outpost: 0 });
    // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, carta ou incursão
    // muda, e o gerador fica palavra por palavra como estava.
    expect(after.rng).toStrictEqual(before.rng);
    // A Taverna é do passo 15 → 16, conferido no bloco dele.
    const rest: Partial<GameState> = { ...withoutTavern(after) };
    delete rest.ids;
    // A guilda é do passo seguinte (13 → 14), conferido no bloco dele.
    delete rest.guild;
    expect({ ...rest, schemaVersion: 12 }).toStrictEqual({
      ...before,
      migratedAtMs: before.lastProcessedAt,
    });
  });

  it.each(version12)(
    '$name: nada acontece na fronteira, e a partida segue como seguiria sem o passo',
    (fixture) => {
      const state = migrated(fixture);
      // Nenhum prazo novo: o próximo evento é o que a partida já tinha marcado.
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(withoutObjectives(atBoundary.events)).toEqual([]);
      // A única regra de hoje que cria entidade é a carta da estrangeira, que dá um herói: um
      // mês real depois o contador conhece esse herói e mais nada (fora a peça do objetivo 11, de
      // quem chegou até ele), e o gerador só tem os fluxos fixos.
      const month = Math.round(30 * DAY_REAL * state.settings.timeScale);
      const later = advanceTo(state, state.lastProcessedAt + month).state;
      // As histórias que voltam (`story`) só contam lembranças contadas, sem sorteio.
      expect({ ...besidesPrizes(later.ids, {}), story: undefined }).toEqual({
        outpost: 0,
        hero: 1,
        story: undefined,
      });
      for (const stream of Object.keys(later.rng)) {
        expect(RNG_STREAMS).toContain(stream);
      }
    },
  );

  it('os retratos cobrem os três fluxos em uso, as três dificuldades e os três ritmos, e partidas migradas fora de Senhor', () => {
    const states = version12.map((fixture) => read(fixture) as unknown as GameState);
    expect(new Set(states.flatMap((state) => Object.keys(state.rng)))).toEqual(
      new Set(RNG_FIXED_STREAMS_V13),
    );
    const migratedOnes = states.filter((state) => state.migratedAtMs !== null);
    expect(
      migratedOnes
        .map((state) => `${state.settings.difficulty}@${state.settings.timeScale}`)
        .sort(),
    ).toEqual(['ironKing@0.5', 'lord@3', 'peasant@3']);
  });

  it('um estado da versão 12 com um fluxo que o gerador não conhece é recusado, sem gravar por cima', () => {
    // A forma da versão 12 deixava passar qualquer nome e qualquer lista de inteiros em `rng`;
    // a da 13 confere. Nenhum motor escreveu isto, mas se existir, a migração para e avisa.
    for (const rng of [{ market: [1, 2, 3, 4] }, { council: [1, 2, 3] }, { horde: [0, 0, 0, 0] }]) {
      const old = asVersion12(newGame());
      old.rng = rng;
      const copy = JSON.parse(JSON.stringify(old)) as unknown;
      let caught: unknown;
      try {
        migrateState(old, { timeScale: 1 });
      } catch (error) {
        caught = error;
      }
      expect(caught).toBeInstanceOf(StateMigrationError);
      expect((caught as StateMigrationError).reason).toBe('invalid');
      // Quem recusa é a guarda da versão 13, na entrada do passo seguinte.
      expect((caught as StateMigrationError).message).toMatch(
        /diz ser da versão 13, mas não tem a forma dela \(rng\./,
      );
      expect(old).toEqual(copy);
    }
  });

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const old = asVersion12(advanceTo(newGame(), 400 * HOUR).state);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(400 * HOUR);
  });
});

describe('versão 13 → 14', () => {
  const version13 = fixtures.filter((fixture) => fixture.version === 13);
  // A lista dos prometidos é do passo seguinte (14 → 15), conferido no bloco dele.
  // E a Taverna, do 15 → 16: as comparações da guilda a deixam de fora (`withoutTavern`).
  const EMPTY_GUILD = { heroes: [], arriving: [], wageArrears: null, lastWageArrears: null };

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v13-fresh.json'));
    expect(withoutTavern(fresh).guild).toEqual(EMPTY_GUILD);
    expect(withoutTavern(newGame()).guild).toEqual(EMPTY_GUILD);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version13)('$name: só acrescenta a guilda, vazia', (fixture) => {
    const before = read(fixture) as Draft;
    const after = migrated(fixture);
    expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(withoutTavern(after).guild).toStrictEqual(EMPTY_GUILD);
    // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, carta ou incursão
    // muda, ninguém ganha identificador e o gerador fica palavra por palavra como estava.
    expect(after.rng).toStrictEqual(before.rng);
    expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
    const rest: Partial<GameState> = { ...withoutTavern(after) };
    delete rest.guild;
    expect({ ...rest, schemaVersion: 13 }).toStrictEqual({
      ...before,
      migratedAtMs: before.lastProcessedAt,
    });
  });

  it.each(version13)(
    '$name: nada acontece na fronteira, e até a carta da estrangeira a partida segue sem herói, sem soldo e sem atraso',
    (fixture) => {
      const state = migrated(fixture);
      // Nenhum prazo novo: o próximo evento é o que a partida já tinha marcado.
      expect(nextEventAt(state)).toBe(
        nextEventAt({
          ...state,
          guild: {
            ...state.guild,
            heroes: [],
            arriving: [],
            wageArrears: null,
            lastWageArrears: null,
          },
        }),
      );
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(withoutObjectives(atBoundary.events)).toEqual([]);
      // Só a carta da estrangeira dá um herói: até ela ser resolvida (a resposta ou o prazo) a
      // guilda continua vazia, nenhum evento do soldo sai e ninguém ganha identificador.
      const month = Math.round(30 * DAY_REAL * state.settings.timeScale);
      const later = advanceTo(state, state.lastProcessedAt + month);
      const resolved = later.events.find(
        (event) => event.type === 'cardExpired' && event.data.cardId === 'woundedStranger',
      );
      expect(resolved).toBeDefined();
      const before = advanceTo(state, (resolved as GameEvent).atMs - 1);
      expect(withoutTavern(before.state).guild).toEqual(EMPTY_GUILD);
      // As batalhas das incursões (V4E-T2.3) contam em `ids` à parte.
      expect(besidesPrizes(before.state.ids, {})).toEqual({ outpost: 0 });
      expect(
        before.events.filter((event) => /^(wageArrears|hero)/.test(event.type)).map((e) => e.type),
      ).toEqual([]);
    },
  );

  it('o ouro de uma partida migrada anda como andava: sem herói não há soldo', () => {
    const fixture = named('state-v13-week-scripted.json');
    const state = migrated(fixture);
    const view = deriveViewState(state, state.lastProcessedAt);
    const gold = view.resources.find((row) => row.id === 'gold');
    expect(gold?.breakdown).not.toMatch(/soldo/);
    expect(gold?.depletesInSeconds).toBeNull();
  });

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const old = asVersion13(advanceTo(newGame(), 400 * HOUR).state);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(400 * HOUR);
    expect(withoutTavern(slow).guild).toEqual(EMPTY_GUILD);
  });

  it('um estado da versão 13 que já traz a guilda é recusado: não é da versão que diz', () => {
    const old = asVersion13(newGame());
    old.guild = EMPTY_GUILD;
    expect(() => migrateState(old, { timeScale: 1 })).toThrow(StateMigrationError);
    expect(() => migrateState(old, { timeScale: 1 })).toThrow(/guild: campo desconhecido/);
  });
});

describe('versão 14 → 15', () => {
  const version14 = fixtures.filter((fixture) => fixture.version === 14);
  const withHeroes = version14.filter(
    (fixture) => (read(fixture) as Draft).guild.heroes.length > 0,
  );

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v14-fresh.json'));
    expect(withoutTavern(fresh).guild).toEqual({
      heroes: [],
      arriving: [],
      wageArrears: null,
      lastWageArrears: null,
    });
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it('há retratos da versão 14 com heróis, com o soldo em dia e em atraso', () => {
    expect(withHeroes.length).toBeGreaterThanOrEqual(2);
    const guilds = withHeroes.map((fixture) => (read(fixture) as Draft).guild);
    expect(guilds.some((guild) => guild.wageArrears !== null)).toBe(true);
    expect(guilds.some((guild) => guild.wageArrears === null)).toBe(true);
  });

  it.each(version14)(
    '$name: só acrescenta a forma de tratamento dos heróis e a lista dos prometidos, vazia',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.guild.arriving).toStrictEqual([]);
      // Quem já estava no feudo fica como estava, com o valor fixo do passo: a ficha continua
      // dizendo a classe e os traços como dizia.
      expect(HERO_GENDER_FROM_V14).toBe('m');
      expect(withoutOutcomes(after).guild.heroes).toStrictEqual(
        (before.guild.heroes as Draft[]).map((hero) => ({ ...hero, gender: 'm' })),
      );
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      // O resto é o estado antigo, campo por campo: o Conselho inclusive. O passo não põe a
      // carta da estrangeira na mesa, não a agenda e não mexe na cadência.
      const rest = withoutTavern(after) as Draft;
      delete rest.guild.arriving;
      for (const hero of rest.guild.heroes as Draft[]) {
        delete hero.gender;
      }
      expect({ ...rest, schemaVersion: 14 }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
      expect(after.stats['cardsDrawn:woundedStranger']).toBeUndefined();
    },
  );

  it.each(version14)('$name: nada acontece na fronteira, e o passo não cria prazo', (fixture) => {
    const state = migrated(fixture);
    const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
    expect(withoutObjectives(atBoundary.events)).toEqual([]);
    expect(atBoundary.state.guild.heroes).toEqual(state.guild.heroes);
    expect(atBoundary.state.ids).toEqual(state.ids);
  });

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    addHero(start, { name: 'Brann' });
    const old = asVersion14(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(20 * HOUR);
    expect(slow.guild.heroes.map((hero) => [hero.name, hero.gender])).toEqual([['Brann', 'm']]);
    expect(slow.guild.arriving).toEqual([]);
  });

  it('um estado da versão 14 que já traz os campos da 15 é recusado: não é da versão que diz', () => {
    const start = newGame();
    addHero(start);
    const gendered = asVersion14(start);
    (gendered.guild.heroes[0] as Draft).gender = 'f';
    expect(() => migrateState(gendered, { timeScale: 1 })).toThrow(
      /guild\.heroes\.0\.gender: campo desconhecido/,
    );
    const promised = asVersion14(newGame());
    promised.guild.arriving = [];
    expect(() => migrateState(promised, { timeScale: 1 })).toThrow(
      /guild\.arriving: campo desconhecido/,
    );
  });
});

describe('versão 15 → 16', () => {
  const version15 = fixtures.filter((fixture) => fixture.version === 15);
  const NO_TAVERN = { nextRotationAtMs: null, festival: null, lastFestivalAtMs: null };

  it('os identificadores e os tetos escritos na forma são os do conteúdo de hoje', () => {
    expect([
      ...BUILDING_IDS_V16,
      'guild',
      'market',
      'smithy',
      'barracks',
      'chapel',
      'academy',
    ]).toEqual([...BUILDING_IDS]);
    expect(TAVERN_OFFERS_CAP_V16).toBe(Math.max(...balance.tavern.offersByLevel));
    expect(RNG_FIXED_STREAMS_V16).toEqual([...RNG_FIXED_STREAMS_V13, 'tavern']);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v15-fresh.json'));
    expect(fresh.settlement.buildings.tavern).toBe(0);
    expect(fresh.guild.tavernOffers).toEqual([]);
    expect(tavernBeforeExtraOffer(fresh)).toEqual(NO_TAVERN);
    expect(tavernBeforeExtraOffer(newGame())).toEqual(NO_TAVERN);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version15)(
    '$name: só acrescenta a Taverna no nível 0, sem candidatos, sem rotação e sem festival',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.buildings.tavern).toBe(0);
      expect(after.guild.tavernOffers).toStrictEqual([]);
      expect(tavernBeforeExtraOffer(after)).toStrictEqual(NO_TAVERN);
      // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, herói, carta ou
      // incursão muda, ninguém ganha identificador e o gerador fica palavra por palavra como
      // estava (o fluxo `tavern` só nasce no primeiro sorteio, na inauguração).
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect({ ...withoutTavern(after), schemaVersion: 15 }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version15)(
    '$name: nada acontece na fronteira, o passo não cria prazo, e sem a obra a Taverna nunca sorteia',
    (fixture) => {
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(withoutObjectives(atBoundary.events)).toEqual([]);
      expect(tavernBeforeExtraOffer(atBoundary.state)).toEqual(NO_TAVERN);
      // A moral de ninguém muda: o termo da Taverna só existe com ela erguida.
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(view.morale.terms.map((term) => term.id)).not.toContain('tavern');
      expect(view.tavern.level).toBe(0);
      expect(view.tavern.offers).toEqual([]);
      expect(view.tavern.nextRotationInSeconds).toBeNull();
      // O limite de contratação continua em um herói.
      expect(view.guild.heroLimit).toBe(balance.heroes.limitBase);
      // Um mês real depois, sem ninguém mandar erguê-la: nenhum candidato, nenhuma oferta com
      // identificador e nenhum fluxo `tavern`.
      const month = Math.round(30 * DAY_REAL * state.settings.timeScale);
      const later = advanceTo(state, state.lastProcessedAt + month);
      expect(later.state.settlement.buildings.tavern).toBe(0);
      expect(later.state.guild.tavernOffers).toEqual([]);
      expect(tavernBeforeExtraOffer(later.state)).toEqual(NO_TAVERN);
      expect(later.state.ids.offer).toBeUndefined();
      expect(later.state.rng.tavern).toBeUndefined();
      expect(later.events.filter((event) => /^(heroHired|festival)/.test(event.type))).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    addHero(start, { name: 'Brann' });
    const old = asVersion15(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(20 * HOUR);
    expect(slow.guild.heroes.map((hero) => hero.name)).toEqual(['Brann']);
    expect(tavernBeforeExtraOffer(slow)).toEqual(NO_TAVERN);
  });

  it('um estado da versão 15 que já traz os campos da 16 é recusado: não é da versão que diz', () => {
    const built = asVersion15(newGame());
    built.settlement.buildings.tavern = 0;
    expect(() => migrateState(built, { timeScale: 1 })).toThrow(
      /settlement\.buildings\.tavern: campo desconhecido/,
    );
    const offered = asVersion15(newGame());
    offered.guild.tavernOffers = [];
    expect(() => migrateState(offered, { timeScale: 1 })).toThrow(
      /guild\.tavernOffers: campo desconhecido/,
    );
    const drawn = asVersion15(newGame());
    drawn.rng = { tavern: [1, 2, 3, 4] };
    expect(() => migrateState(drawn, { timeScale: 1 })).toThrow(
      /rng\.tavern: chave fora do esperado/,
    );
  });

  it('a partida migrada com o Salão no nível 3 ergue a Taverna, e os candidatos nascem quando ela fica pronta', () => {
    const ready = version15
      .map((fixture) => migrated(fixture))
      .filter(
        (state) =>
          state.settlement.buildings.townHall >= 3 &&
          state.settlement.constructionQueues[0] === null,
      );
    expect(ready.length).toBeGreaterThan(0);
    for (const state of ready) {
      const draft = JSON.parse(JSON.stringify(state)) as GameState;
      Object.assign(draft.settlement.resources, { wood: 400_000, stone: 400_000, gold: 400_000 });
      const ordered = applyCommand(
        draft,
        command('startConstruction', { building: 'tavern' }),
        draft.lastProcessedAt,
      );
      expect(ordered.ok).toBe(true);
      if (!ordered.ok) {
        continue;
      }
      const opensAt = ordered.state.settlement.constructionQueues[0]?.finishesAtMs ?? 0;
      expect(advanceTo(ordered.state, opensAt - 1).state.guild.tavernOffers).toEqual([]);
      const opened = advanceTo(ordered.state, opensAt).state;
      expect(opened.settlement.buildings.tavern).toBe(1);
      expect(opened.guild.tavernOffers).toHaveLength(balance.tavern.offersByLevel[0] ?? 0);
      // A rotação conta da inauguração, não da fronteira.
      expect(opened.guild.tavern.nextRotationAtMs).toBe(opensAt + balance.tavern.rotationMs);
      expect(currentShape(JSON.parse(JSON.stringify(opened)), '')).toBeNull();
    }
  });
});

describe('versão 16 → 17', () => {
  const version16 = fixtures.filter((fixture) => fixture.version === 16);

  it('os identificadores e os tetos escritos na forma são os do conteúdo de hoje', () => {
    const { expeditions } = balance;
    expect([...BUILDING_IDS_V17, 'market', 'smithy', 'barracks', 'chapel', 'academy']).toEqual([
      ...BUILDING_IDS,
    ]);
    expect(HERO_STATUS_IDS_V17).toEqual(['idle', 'expedition']);
    expect(POSTURE_IDS_V17).toEqual([...POSTURE_IDS]);
    expect(EXPEDITION_LOG_OUTCOMES_V17).toEqual([...EXPEDITION_OUTCOME_IDS, 'passed', 'chosen']);
    expect(CROSSROADS_DECIDERS_V17).toEqual(['player', 'posture', 'cautiousFallback']);
    expect(EXPEDITION_SLOTS_CAP_V17).toBe(Math.max(...expeditions.slotsByGuildLevel));
    expect(EXPEDITION_REPORTS_CAP_V17).toBe(expeditions.reportsKept);
    expect(EXPEDITION_LOG_CAP_V17).toBe(expeditions.graph.maxSteps);
    expect(EXPEDITION_TEAM_CAP_V17).toBe(expeditions.teamMax);
    expect(EXPEDITION_VARIANTS_V17).toBe(expeditions.variantsPerModel);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v16-fresh.json'));
    expect(fresh.settlement.buildings.guild).toBe(0);
    expect(fresh.guild.expeditions).toEqual([]);
    expect(fresh.guild.reports).toEqual([]);
    expect(newGame().guild.expeditions).toEqual([]);
    expect(newGame().guild.reports).toEqual([]);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version16)(
    '$name: só acrescenta a Guilda no nível 0, sem expedições e sem relatórios',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.buildings.guild).toBe(0);
      expect(after.guild.expeditions).toStrictEqual([]);
      expect(after.guild.reports).toStrictEqual([]);
      // Todos continuam no feudo, como estavam.
      expect(after.guild.heroes.every((hero) => hero.status === 'idle')).toBe(true);
      // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, herói, oferta, carta
      // ou incursão muda, ninguém ganha identificador e o gerador fica palavra por palavra como
      // estava (o fluxo de uma expedição só nasce no primeiro sorteio dela).
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect({ ...withoutGuildHall(after), schemaVersion: 16 }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version16)(
    '$name: nada acontece na fronteira, o passo não cria prazo, e sem a obra nenhuma expedição existe',
    (fixture) => {
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(withoutObjectives(atBoundary.events)).toEqual([]);
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(view.guild).toMatchObject({
        built: false,
        level: 0,
        slots: 0,
        available: [],
        expeditions: [],
        reports: [],
      });
      expect(view.pendingDecisions.every((entry) => entry.kind === 'card')).toBe(true);
      // O soldo de ninguém muda com o passo.
      expect(view.guild.wage.perHour).toBe(
        state.guild.heroes.reduce(
          (sum, hero) => sum + (balance.heroes.wagePerHourByLevel[hero.level - 1] ?? 0),
          0,
        ) * state.settings.timeScale,
      );
      // Um mês real depois, sem ninguém mandar erguê-la: nenhuma expedição, nenhum
      // identificador e nenhum fluxo de expedição.
      const month = Math.round(30 * DAY_REAL * state.settings.timeScale);
      const later = advanceTo(state, state.lastProcessedAt + month);
      expect(later.state.settlement.buildings.guild).toBe(0);
      expect(later.state.guild.expeditions).toEqual([]);
      expect(later.state.guild.reports).toEqual([]);
      expect(later.state.ids.expedition).toBeUndefined();
      expect(Object.keys(later.state.rng).filter((key) => key.includes(':'))).toEqual([]);
      expect(later.events.filter((event) => event.type.startsWith('expedition'))).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    addHero(start, { name: 'Brann' });
    const old = asVersion16(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(20 * HOUR);
    expect(slow.guild.heroes.map((hero) => [hero.name, hero.status])).toEqual([['Brann', 'idle']]);
    expect(slow.guild.expeditions).toEqual([]);
  });

  it('um estado da versão 16 que já traz os campos da 17 é recusado: não é da versão que diz', () => {
    const built = asVersion16(newGame());
    built.settlement.buildings.guild = 0;
    expect(() => migrateState(built, { timeScale: 1 })).toThrow(
      /settlement\.buildings\.guild: campo desconhecido/,
    );
    const sent = asVersion16(newGame());
    sent.guild.expeditions = [];
    expect(() => migrateState(sent, { timeScale: 1 })).toThrow(
      /guild\.expeditions: campo desconhecido/,
    );
    const staffed = newGame();
    addHero(staffed);
    const away = asVersion16(staffed);
    away.guild.heroes[0].status = 'expedition';
    expect(() => migrateState(away, { timeScale: 1 })).toThrow(/guild\.heroes\.0\.status/);
  });

  it('a partida migrada com o Salão no nível 3 ergue a Guilda e envia uma Patrulha, que volta', () => {
    const ready = version16
      .map((fixture) => migrated(fixture))
      .filter(
        (state) =>
          state.settlement.buildings.townHall >= 3 &&
          state.settlement.constructionQueues[0] === null,
      );
    expect(ready.length).toBeGreaterThan(0);
    for (const state of ready) {
      const draft = JSON.parse(JSON.stringify(state)) as GameState;
      Object.assign(draft.settlement.resources, { wood: 400_000, stone: 400_000, gold: 400_000 });
      if (draft.guild.heroes.length === 0) {
        addHero(draft);
      }
      const ordered = applyCommand(
        draft,
        command('startConstruction', { building: 'guild' }),
        draft.lastProcessedAt,
      );
      expect(ordered.ok).toBe(true);
      if (!ordered.ok) {
        continue;
      }
      const opensAt = ordered.state.settlement.constructionQueues[0]?.finishesAtMs ?? 0;
      const opened = advanceTo(ordered.state, opensAt).state;
      expect(opened.settlement.buildings.guild).toBe(1);
      const free = opened.guild.heroes.find((hero) => hero.status === 'idle');
      if (free === undefined) {
        continue;
      }
      const sent = applyCommand(
        opened,
        command('sendExpedition', { modelId: 'patrol', heroIds: [free.id], posture: 'balanced' }),
        opensAt,
      );
      expect(sent.ok).toBe(true);
      if (!sent.ok) {
        continue;
      }
      expect(currentShape(JSON.parse(JSON.stringify(sent.state)), '')).toBeNull();
      const back = advanceTo(sent.state, opensAt + HOUR);
      expect(back.events.map((event) => event.type)).toContain('expeditionReturned');
      expect(back.state.guild.reports).toHaveLength(1);
      expect(currentShape(JSON.parse(JSON.stringify(back.state)), '')).toBeNull();
    }
  });
});

/**
 * A carta da estrangeira nas partidas que já existiam (ADR 0017, decisão 6: "Sim, a todos";
 * roadmap da v0.3, V3C-T3.4 e QA-01). Nenhum passo de migração a agenda: quem a entrega é o
 * motor, na primeira audiência com lugar depois da fronteira. Vale para todo retrato de toda
 * versão: os que ainda não chegaram ao 13º dia, os que já passaram dele, o que está no ano 2,
 * os que migraram com a cadência fora dos dias 5, 9 e 13 e os que já tinham heróis.
 */
describe('a carta da estrangeira em toda partida que já existia', () => {
  // Até a versão 14: a carta nasceu com a 15, e os retratos dela em diante já a trazem.
  const old = fixtures.filter((fixture) => fixture.version < 15);
  const INTERVAL = balance.council.drawIntervalDays * 2 * HOUR;
  const DAY_13 = 12 * 2 * HOUR;

  it('os retratos cobrem antes e depois do 13º dia, o ano 2, a cadência fora dos dias 5, 9 e 13 e a mesa cheia', () => {
    const states = old.map((fixture) => migrated(fixture));
    expect(states.some((state) => state.lastProcessedAt < DAY_13)).toBe(true);
    expect(states.some((state) => state.lastProcessedAt > DAY_13)).toBe(true);
    expect(states.some((state) => state.clock.year >= 2)).toBe(true);
    expect(states.some((state) => state.council.nextDrawAtMs % INTERVAL !== 0)).toBe(true);
    expect(states.some((state) => state.council.pending.length > 0)).toBe(true);
    expect(states.some((state) => state.council.scheduled.length > 0)).toBe(true);
    expect(states.some((state) => state.guild.heroes.length > 0)).toBe(true);
    for (const state of states) {
      expect(state.stats['cardsDrawn:woundedStranger']).toBeUndefined();
    }
  });

  it.each(old)(
    '$name: a carta chega uma vez, em uma audiência depois da fronteira, e dá um herói',
    (fixture) => {
      const state = migrated(fixture);
      const boundary = state.lastProcessedAt;
      const heroesBefore = state.ids.hero ?? 0;
      const span = Math.round(60 * DAY_REAL * state.settings.timeScale);
      const later = advanceTo(state, boundary + span);
      const stranger = later.events.filter((event) => event.data.cardId === 'woundedStranger');
      // Chega pelo roteiro, uma vez, e o conselho a resolve no prazo: ninguém respondeu.
      expect(stranger.map((event) => event.type)).toEqual(['cardDrawn', 'cardExpired']);
      const [drawn, expired] = stranger as [GameEvent, GameEvent];
      expect(drawn.data.source).toBe('scripted');
      expect(later.state.stats['cardsDrawn:woundedStranger']).toBe(1);
      // Depois da fronteira e nunca antes do 13º dia de jogo.
      expect(drawn.atMs).toBeGreaterThan(boundary);
      expect(drawn.atMs).toBeGreaterThanOrEqual(DAY_13);
      // Em uma audiência: uma virada de dia, a primeira a partir de um instante da cadência.
      expect(drawn.atMs % (2 * HOUR)).toBe(0);
      const sinceCadence =
        (((drawn.atMs - state.council.nextDrawAtMs) % INTERVAL) + INTERVAL) % INTERVAL;
      expect(sinceCadence).toBeLessThan(2 * HOUR);
      // O prazo é o de toda carta: 24 h reais, no ritmo da partida.
      expect(expired.atMs - drawn.atMs).toBe(Math.round(DAY_REAL * state.settings.timeScale));
      // Um herói, e só um: o da opção que a dificuldade aplica.
      const joined = later.events.filter((event) => event.type === 'heroJoined');
      const iron = state.settings.difficulty === 'ironKing';
      expect(expired.data.optionId).toBe(iron ? 'tend' : 'shelter');
      expect(later.state.guild.arriving).toEqual([]);
      // Os retratos da guilda na versão 14 foram montados à mão, com heróis de teste chamados
      // Edda e Rolf (no jogo, ninguém tinha herói antes desta carta). Um herói com nome é um
      // só (`promiseHero`): quem já o tem no feudo não ganha outro.
      const promised = namedHeroes[iron ? 'rolf' : 'edda'].name;
      if (state.guild.heroes.some((hero) => hero.name === promised)) {
        expect(joined).toEqual([]);
        expect(expired.data.hero).toBeUndefined();
        expect(later.state.ids.hero).toBe(heroesBefore);
        return;
      }
      expect(joined).toHaveLength(1);
      expect(joined[0]?.data.namedHeroId).toBe(iron ? 'rolf' : 'edda');
      expect(joined[0]?.atMs).toBe(expired.atMs + (iron ? 2 * HOUR : 0));
      expect(later.state.ids.hero).toBe(heroesBefore + 1);
    },
  );

  it.each(old)('$name: nenhum evento de herói antes da fronteira nem na fronteira', (fixture) => {
    const state = migrated(fixture);
    const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
    expect(
      atBoundary.events.filter((event) =>
        /^hero|woundedStranger/.test(`${event.type}${String(event.data.cardId)}`),
      ),
    ).toEqual([]);
  });
});

describe('a fronteira é de cada passo', () => {
  // A v0.2 chega à produção em mais de uma publicação, e cada uma migra as partidas em um
  // instante diferente. Este passo ainda não existe: é o próximo que alguém vai escrever, com a
  // mesma conta que o passo do Conselho faz para a primeira carta (`v7ToV8`): o primeiro prazo
  // de uma mecânica nova conta a partir da fronteira **deste** passo.
  const NEXT = CURRENT_SCHEMA_VERSION + 1;
  const INTERVAL = 8 * HOUR;
  const nextShape: Shape = (value, path) => {
    const { syntheticDeadlineMs, schemaVersion, ...rest } = value as Draft;
    if (schemaVersion !== NEXT) {
      return 'schemaVersion: esperada a versão do passo sintético';
    }
    return (
      natural(syntheticDeadlineMs, 'syntheticDeadlineMs') ??
      currentShape({ ...rest, schemaVersion: CURRENT_SCHEMA_VERSION }, path)
    );
  };
  const seen: Array<{ boundaryMs: number; timeScale: number }> = [];
  const chain: MigrationChain = {
    steps: [
      ...migrationSteps,
      {
        from: CURRENT_SCHEMA_VERSION,
        summary: 'passo sintético de teste: uma mecânica com prazo',
        shape: currentShape,
        migrate: (state, context) => {
          seen.push({ ...context });
          return {
            ...state,
            schemaVersion: NEXT,
            syntheticDeadlineMs: context.boundaryMs + INTERVAL,
          };
        },
      },
    ],
    shape: nextShape,
  };
  const throughBank = (state: GameState) => JSON.parse(JSON.stringify(state)) as Draft;
  const YEAR_3 = 400 * HOUR;

  it('partida que nasceu na versão atual, sem fronteira: o prazo novo conta de onde ela está', () => {
    const born = throughBank(advanceTo(newGame(), YEAR_3).state);
    expect(born.clock.year).toBe(3);
    expect(born.migratedAtMs).toBeNull();

    const after = migrateWith(born, { timeScale: 1 }, chain);
    expect(after.schemaVersion).toBe(NEXT);
    expect(after.lastProcessedAt).toBe(YEAR_3);
    expect(after.migratedAtMs).toBe(YEAR_3);
    expect(after.syntheticDeadlineMs).toBe(YEAR_3 + INTERVAL);
    expect(born.migratedAtMs).toBeNull();
  });

  it('partida migrada há muito tempo: a fronteira antiga não vale para a mecânica nova', () => {
    const old = migrateState(read(named('state-v1-construction.json')), { timeScale: 3 });
    const played = throughBank(advanceTo(old, YEAR_3).state);
    expect(played.migratedAtMs).toBe(127_321);

    const after = migrateWith(played, { timeScale: 3 }, chain);
    // Com a fronteira antiga, o prazo cairia no passado e a ausência inteira seria recalculada
    // com uma regra que não existia.
    expect(after.migratedAtMs).toBe(YEAR_3);
    expect(after.syntheticDeadlineMs).toBe(YEAR_3 + INTERVAL);
    expect(after.syntheticDeadlineMs).toBeGreaterThan(after.lastProcessedAt as number);
  });

  it('partida que atravessa dois passos de uma vez: os dois veem o mesmo instante', () => {
    seen.length = 0;
    const before = read(named('state-v1-week-bot-3x.json'));
    const after = migrateWith(before, { timeScale: 3 }, chain);
    expect(after.migratedAtMs).toBe(before.lastProcessedAt);
    expect(after.syntheticDeadlineMs).toBe((before.lastProcessedAt as number) + INTERVAL);
    expect(seen).toEqual([{ boundaryMs: before.lastProcessedAt, timeScale: 3 }]);
  });

  it('um passo que esquece a fronteira não a deixa para trás', () => {
    const forgetful: MigrationChain = {
      steps: [
        ...migrationSteps,
        {
          from: CURRENT_SCHEMA_VERSION,
          summary: 'passo sintético de teste: só troca o número da versão',
          shape: currentShape,
          migrate: (state) => ({ ...state, schemaVersion: NEXT, syntheticDeadlineMs: 0 }),
        },
      ],
      shape: nextShape,
    };
    const born = throughBank(advanceTo(newGame(), YEAR_3).state);
    expect(migrateWith(born, { timeScale: 1 }, forgetful).migratedAtMs).toBe(YEAR_3);
  });

  it('a cadeia do jogo é a que `migrateState` usa', () => {
    const real: MigrationChain = { steps: migrationSteps, shape: currentShape };
    for (const fixture of fixtures) {
      expect(migrateWith(read(fixture), { timeScale: fixture.timeScale }, real)).toEqual(
        migrated(fixture),
      );
    }
  });
});

describe('estados que o motor não aceita', () => {
  const valid = () => read(named('state-v1-objectives.json'));
  const failure = (stored: unknown): StateMigrationError => {
    try {
      migrateState(stored, { timeScale: 1 });
    } catch (error) {
      if (error instanceof StateMigrationError) {
        return error;
      }
      throw error;
    }
    throw new Error('A migração aceitou um estado que devia recusar.');
  };

  it('versão mais nova que a do motor: recusa sem tocar no estado', () => {
    const future = { ...newGame(), schemaVersion: CURRENT_SCHEMA_VERSION + 1, novidade: true };
    const copy = JSON.parse(JSON.stringify(future)) as unknown;
    const error = failure(future);
    expect(error.reason).toBe('future');
    expect(error.message).toContain(`versão ${CURRENT_SCHEMA_VERSION + 1}`);
    expect(future).toEqual(copy);
  });

  it.each([
    ['null', null],
    ['uma lista', []],
    ['um texto', 'estado'],
    ['um objeto vazio', {}],
    ['versão em texto', { schemaVersion: '1' }],
    ['versão zero', { schemaVersion: 0 }],
    ['versão fracionária', { schemaVersion: 1.5 }],
  ])('%s: não dá para saber a versão', (_, stored) => {
    expect(failure(stored).reason).toBe('invalid');
  });

  it.each<[string, (state: Draft) => void, string]>([
    [
      'campo ausente',
      (state) => delete state.settlement.famine,
      'settlement.famine: campo ausente',
    ],
    [
      'campo a mais',
      (state) => {
        state.settlement.morale = 50;
      },
      'settlement.morale: campo desconhecido',
    ],
    [
      'estoque fracionário',
      (state) => {
        state.settlement.resources.food = 10.5;
      },
      'settlement.resources.food: esperado inteiro a partir de zero, veio número não inteiro',
    ],
    [
      'estoque negativo',
      (state) => {
        state.settlement.resources.wood = -1;
      },
      'settlement.resources.wood: esperado inteiro a partir de zero',
    ],
    [
      'edifício que a versão 1 não tinha',
      (state) => {
        state.settlement.buildings.granary = 1;
      },
      'settlement.buildings.granary: campo desconhecido',
    ],
    [
      'obra de um edifício desconhecido',
      (state) => {
        state.settlement.constructionQueues[0] = {
          building: 'castle',
          targetLevel: 2,
          startedAtMs: 0,
          finishesAtMs: 1,
        };
      },
      'settlement.constructionQueues.0.building: esperado um de',
    ],
    [
      'limite de estoque ligado, que a v0.1 nunca teve',
      (state) => {
        state.settings.capsEnabled = true;
      },
      'settings.capsEnabled: esperado o valor fixo false',
    ],
    [
      'estado da versão 2 com o número da versão 1',
      (state) => {
        state.migratedAtMs = 0;
      },
      'migratedAtMs: campo desconhecido',
    ],
    [
      'fila de recrutamento que não é lista',
      (state) => {
        state.settlement.recruitmentQueue = {};
      },
      'settlement.recruitmentQueue: esperado lista, veio objeto',
    ],
  ])('versão 1 com %s', (_, damage, expected) => {
    const state = valid();
    damage(state as Draft);
    const copy = JSON.parse(JSON.stringify(state)) as unknown;
    const error = failure(state);
    expect(error.reason).toBe('invalid');
    expect(error.message).toContain(expected);
    // A entrada fica como estava: quem chamou não tem nada novo para gravar.
    expect(state).toEqual(copy);
  });

  it('a mensagem cita o caminho, nunca o que o jogador escreveu', () => {
    const state = valid() as Draft;
    state.settlement.name = 12;
    state.settings.settlementName = 'Nome Que Não Vai Para o Log';
    state.seed = 'semente-secreta';
    const { message } = failure(state);
    expect(message).toContain('settlement.name: esperado texto, veio inteiro');
    expect(message).not.toContain('Nome Que Não Vai Para o Log');
    expect(message).not.toContain('semente-secreta');
  });
});

describe('versão 17 → 18', () => {
  const version17 = fixtures.filter((fixture) => fixture.version === 17);
  const withHeroes = version17.filter(
    (fixture) => (read(fixture) as Draft).guild.heroes.length > 0,
  );
  const withJourneys = version17.filter((fixture) => {
    const { guild } = read(fixture) as Draft;
    return guild.expeditions.length + guild.reports.length > 0;
  });

  it('há retratos da versão 17 com herói, com expedição em curso e com relatório', () => {
    expect(withHeroes.length).toBeGreaterThan(0);
    expect(withJourneys.length).toBeGreaterThan(0);
    expect(version17.some((fixture) => (read(fixture) as Draft).guild.reports.length > 0)).toBe(
      true,
    );
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v17-fresh.json'));
    expect(fresh.guild.inventory).toEqual([]);
    expect(fresh.map.discovered).toEqual([]);
    expect(newGame().guild.inventory).toEqual([]);
    expect(newGame().map.discovered).toEqual([]);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version17)(
    '$name: só acrescenta o arsenal e os destinos vazios, e a cada herói e a cada registro o que nada aconteceu',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.guild.inventory).toStrictEqual([]);
      expect(after.map.discovered).toStrictEqual([]);
      for (const hero of after.guild.heroes) {
        expect(hero.injury).toBeNull();
        expect(hero.captivity).toBeNull();
        expect(hero.equipment).toStrictEqual({ weapon: null, armor: null, accessory: null });
      }
      // Quem estava no feudo continua pronto, e quem estava em expedição continua nela.
      expect(after.guild.heroes.map((hero) => hero.status)).toStrictEqual(
        (before.guild.heroes as Draft[]).map((hero) => hero.status),
      );
      for (const journey of [...after.guild.expeditions, ...after.guild.reports]) {
        expect(journey.loot.items).toStrictEqual([]);
        for (const entry of journey.log) {
          expect(entry).toMatchObject({
            xp: 0,
            harm: null,
            leveled: [],
            found: [],
            revealed: null,
            cleared: null,
            rescued: null,
            lootLost: false,
          });
        }
      }
      for (const report of after.guild.reports) {
        expect(report).toMatchObject({ sold: [], lost: false });
      }
      // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, tile, expedição ou
      // relatório muda, ninguém ganha identificador e o gerador fica palavra por palavra.
      expect(after.map.tiles).toStrictEqual(before.map.tiles);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect({ ...withoutOutcomes(after), schemaVersion: 17 }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version17)(
    '$name: nada acontece na fronteira, e o passo não cria prazo, identificador nem sorteio',
    (fixture) => {
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      const mine =
        /^(hero(Injured|Recovered|Captured|Died|Rescued|LeveledUp)|item|destination|threatTile)/;
      expect(atBoundary.events.filter((event) => mine.test(event.type))).toEqual([]);
      expect(state.ids.item).toBeUndefined();
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(view.guild.inventory).toEqual([]);
      expect(view.guild.captiveText).toBeNull();
      expect(view.guild.heroes.every((hero) => hero.injury === null && !hero.captive)).toBe(true);
      expect(view.guild.available.map((offer) => offer.modelId)).not.toContain('rescue');
      expect(view.guild.available.map((offer) => offer.modelId)).not.toContain('ruins');
      expect(view.threat.clearedText).toBeNull();
      // O soldo de ninguém muda com o passo.
      expect(view.guild.wage.perHour).toBe(
        state.guild.heroes.reduce(
          (sum, hero) => sum + (balance.heroes.wagePerHourByLevel[hero.level - 1] ?? 0),
          0,
        ) * state.settings.timeScale,
      );
    },
  );

  it.each(withJourneys)(
    '$name: a expedição em curso continua de onde estava e termina pelas regras novas',
    (fixture) => {
      const state = migrated(fixture);
      const month = Math.round(30 * DAY_REAL * state.settings.timeScale);
      const later = advanceTo(state, state.lastProcessedAt + month);
      // Toda expedição que estava em curso voltou ou se perdeu: nenhuma fica presa.
      for (const expedition of state.guild.expeditions) {
        expect(later.state.guild.expeditions.map((entry) => entry.id)).not.toContain(expedition.id);
        const ended = later.events.filter(
          (event) =>
            (event.type === 'expeditionReturned' || event.type === 'expeditionLost') &&
            event.data.expeditionId === expedition.id,
        );
        expect(ended).toHaveLength(1);
      }
      expect(currentShape(JSON.parse(JSON.stringify(later.state)), '')).toBeNull();
    },
  );

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    addHero(start, { name: 'Brann' });
    const old = asVersion17(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(20 * HOUR);
    expect(slow.guild.heroes).toMatchObject([
      { name: 'Brann', status: 'idle', injury: null, captivity: null },
    ]);
    expect(slow).toEqual({ ...asMigrated(start), migratedAtMs: 20 * HOUR });
  });

  it('um estado da versão 17 que já traz os campos da 18 é recusado: não é da versão que diz', () => {
    const stocked = asVersion17(newGame());
    stocked.guild.inventory = [];
    expect(() => migrateState(stocked, { timeScale: 1 })).toThrow(
      /guild\.inventory: campo desconhecido/,
    );
    const mapped = asVersion17(newGame());
    mapped.map.discovered = [];
    expect(() => migrateState(mapped, { timeScale: 1 })).toThrow(
      /map\.discovered: campo desconhecido/,
    );
    const staffed = newGame();
    addHero(staffed);
    const hurt = asVersion17(staffed);
    hurt.guild.heroes[0].status = 'injured';
    expect(() => migrateState(hurt, { timeScale: 1 })).toThrow(/guild\.heroes\.0\.status/);
    const armed = asVersion17(staffed);
    armed.guild.heroes[0].equipment = { weapon: null, armor: null, accessory: null };
    expect(() => migrateState(armed, { timeScale: 1 })).toThrow(
      /guild\.heroes\.0\.equipment: campo desconhecido/,
    );
  });
});

describe('versão 18 → 19', () => {
  const version18 = fixtures.filter((fixture) => fixture.version === 18);
  const withJourneys = version18.filter((fixture) => {
    const { guild } = read(fixture) as Draft;
    return guild.expeditions.length + guild.reports.length > 0;
  });

  it('há retratos da versão 18 com expedição em curso, com relatório e com um nó que deu errado', () => {
    expect(withJourneys.length).toBeGreaterThan(2);
    const entries = withJourneys.flatMap((fixture) => {
      const { guild } = read(fixture) as Draft;
      return [...guild.expeditions, ...guild.reports].flatMap(
        (journey: Draft) => journey.log as Draft[],
      );
    });
    expect(entries.some((entry) => entry.outcome === 'setback')).toBe(true);
    expect(entries.some((entry) => entry.outcome === 'chosen')).toBe(true);
    expect(entries.some((entry) => entry.outcome === 'passed')).toBe(true);
  });

  it('os tipos de lição da forma são os do motor', () => {
    // A versão 20 acrescentou `level`; a 19 continua com os quatro dela.
    const kinds: ExpeditionLessonKind[] = ['class', 'posture', 'item', 'strength'];
    expect(EXPEDITION_LESSON_KINDS_V19).toEqual(kinds);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v18-fresh.json'));
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version18)(
    '$name: só acrescenta a cada registro do percurso o destaque e a lição, vazios',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      for (const journey of [...after.guild.expeditions, ...after.guild.reports]) {
        for (const entry of journey.log) {
          // Nada é reconstituído: a versão 18 não escolhia quem se destacava.
          expect(entry.standout).toBeNull();
          expect(entry.lesson).toBeNull();
        }
      }
      // O resto é o estado antigo, campo por campo: nenhum estoque, prazo, herói, expedição ou
      // relatório muda, ninguém ganha identificador e o gerador fica palavra por palavra.
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect({ ...withoutReport(after), schemaVersion: 18 }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version18)(
    '$name: nada acontece na fronteira, e o passo não cria prazo, identificador nem sorteio',
    (fixture) => {
      const before = read(fixture) as Draft;
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type.startsWith('expedition'))).toEqual([]);
      expect(besidesPrizes(atBoundary.state.ids, before.ids)).toStrictEqual({
        ...before.ids,
        outpost: 0,
      });
      expect(atBoundary.state.rng).toStrictEqual(before.rng);
    },
  );

  it.each(withJourneys)(
    '$name: a expedição em curso termina pelas regras novas, e o relatório antigo continua legível',
    (fixture) => {
      const state = migrated(fixture);
      // O relatório gravado pela versão 18 não tem destaque: a visão não deixa lacuna à vista.
      const view = deriveViewState(state, state.lastProcessedAt);
      const texts = [...view.guild.reports, ...view.guild.expeditions].flatMap((journey) =>
        journey.log.map((step) => step.text),
      );
      for (const text of texts) {
        expect(text).not.toMatch(/[{}]/);
      }
      const month = Math.round(30 * DAY_REAL * state.settings.timeScale);
      const later = advanceTo(state, state.lastProcessedAt + month);
      // Toda expedição que estava em curso voltou ou se perdeu: nenhuma fica presa, mesmo com o
      // grafo trocado debaixo dela (o catálogo mudou na mesma tarefa).
      for (const expedition of state.guild.expeditions) {
        expect(later.state.guild.expeditions.map((entry) => entry.id)).not.toContain(expedition.id);
        const ended = later.events.filter(
          (event) =>
            (event.type === 'expeditionReturned' || event.type === 'expeditionLost') &&
            event.data.expeditionId === expedition.id,
        );
        expect(ended).toHaveLength(1);
      }
      expect(currentShape(JSON.parse(JSON.stringify(later.state)), '')).toBeNull();
    },
  );

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    addHero(start, { name: 'Brann' });
    const old = asVersion18(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(20 * HOUR);
    expect(slow).toEqual({ ...asMigrated(start), migratedAtMs: 20 * HOUR });
  });

  it('um estado da versão 18 que já traz os campos da 19 é recusado, e a 19 recusa o destaque fora de uma prova e a lição fora de um desfecho ruim', () => {
    const journey = read(named('state-v18-hero-injured.json')) as Draft;
    const entry = journey.guild.reports[0].log.find((step: Draft) => step.outcome === 'setback');
    expect(entry).toBeDefined();
    entry.standout = 'Edda';
    expect(() => migrateState(journey, { timeScale: 3 })).toThrow(/standout: campo desconhecido/);
    const current = migrated(named('state-v18-hero-injured.json'));
    const broken = (edit: (step: Draft) => void, outcome: string): string | null => {
      const copy = JSON.parse(JSON.stringify(current)) as Draft;
      edit(copy.guild.reports[0].log.find((step: Draft) => step.outcome === outcome));
      return currentShape(copy, '');
    };
    expect(broken(() => undefined, 'setback')).toBeNull();
    expect(broken((step) => (step.standout = 'Edda'), 'setback')).toBeNull();
    expect(
      broken(
        (step) => (step.lesson = { kind: 'strength', heroName: null, posture: null }),
        'setback',
      ),
    ).toBeNull();
    expect(broken((step) => (step.standout = 'Edda'), 'chosen')).toMatch(/standout/);
    expect(
      broken((step) => (step.lesson = { kind: 'class', heroName: null, posture: null }), 'passed'),
    ).toMatch(/lesson/);
    expect(
      broken((step) => (step.lesson = { kind: 'luck', heroName: null, posture: null }), 'setback'),
    ).toMatch(/lesson\.kind/);
    expect(
      broken((step) => (step.lesson = { kind: 'item', heroName: null, posture: null }), 'setback'),
    ).toMatch(/lesson\.heroName/);
    expect(
      broken(
        (step) => (step.lesson = { kind: 'posture', heroName: 'Edda', posture: null }),
        'setback',
      ),
    ).toMatch(/lesson\.posture/);
  });
});

describe('versão 19 → 20', () => {
  const version19 = fixtures.filter((fixture) => fixture.version === 19);
  const withHeroes = version19.filter(
    (fixture) => (read(fixture) as Draft).guild.heroes.length > 0,
  );

  it('há retratos da versão 19 com heróis, com um cativo e com o soldo em atraso', () => {
    expect(withHeroes.length).toBeGreaterThan(5);
    const states = withHeroes.map((fixture) => read(fixture) as Draft);
    expect(
      states.some((state) => state.guild.heroes.some((hero: Draft) => hero.status === 'captured')),
    ).toBe(true);
    expect(states.some((state) => state.guild.wageArrears !== null)).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v19-fresh.json'));
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version19)('$name: só acrescenta a cada herói a volta do cativeiro, vazia', (fixture) => {
    const before = read(fixture) as Draft;
    const after = migrated(fixture);
    expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    for (const hero of after.guild.heroes) {
      // Nada é reconstituído: a versão 19 não guardava a volta.
      expect(hero.freedAtMs).toBeNull();
    }
    expect(after.rng).toStrictEqual(before.rng);
    expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
    expect({ ...withoutFreed(after), schemaVersion: 19 }).toStrictEqual({
      ...before,
      migratedAtMs: before.lastProcessedAt,
    });
  });

  it.each(version19)(
    '$name: nada acontece na fronteira, e o passo não cria prazo, identificador nem sorteio',
    (fixture) => {
      const before = read(fixture) as Draft;
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type.startsWith('hero'))).toEqual([]);
      expect(besidesPrizes(atBoundary.state.ids, before.ids)).toStrictEqual({
        ...before.ids,
        outpost: 0,
      });
      expect(atBoundary.state.rng).toStrictEqual(before.rng);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    addHero(start, { name: 'Brann' });
    const old = asVersion19(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(20 * HOUR);
    expect(slow).toEqual({ ...asMigrated(start), migratedAtMs: 20 * HOUR });
  });

  it('os tipos de lição da forma são os do motor, e só a versão 20 aceita a lição da equipe completa', () => {
    const kinds: ExpeditionLessonKind[] = ['class', 'posture', 'item', 'strength', 'level'];
    expect(EXPEDITION_LESSON_KINDS_V20).toEqual(kinds);
    const old = read(named('state-v19-hero-injured.json')) as Draft;
    const setback = (state: Draft): Draft =>
      state.guild.reports[0].log.find((step: Draft) => step.outcome === 'setback');
    expect(setback(old)).toBeDefined();
    setback(old).lesson = { kind: 'level', heroName: null, posture: null };
    expect(() => migrateState(old, { timeScale: 3 })).toThrow(/lesson\.kind/);
    const current = JSON.parse(
      JSON.stringify(migrated(named('state-v19-hero-injured.json'))),
    ) as Draft;
    setback(current).lesson = { kind: 'level', heroName: null, posture: null };
    expect(currentShape(current, '')).toBeNull();
    setback(current).lesson = { kind: 'level', heroName: 'Edda', posture: null };
    expect(currentShape(current, '')).toMatch(/lesson\.heroName/);
  });

  it('um estado da versão 19 que já traz o campo da 20 é recusado, e a 20 recusa a volta no futuro ou antes da chegada', () => {
    const old = read(named('state-v19-hero-captured.json')) as Draft;
    old.guild.heroes[0].freedAtMs = null;
    expect(() => migrateState(old, { timeScale: 3 })).toThrow(/freedAtMs: campo desconhecido/);
    const current = migrated(named('state-v19-hero-captured.json'));
    const broken = (edit: (hero: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(current)) as Draft;
      edit(copy.guild.heroes[0]);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((hero) => (hero.freedAtMs = hero.joinedAtMs))).toBeNull();
    expect(broken((hero) => (hero.freedAtMs = current.lastProcessedAt + 1))).toMatch(
      /freedAtMs: herói que voltou do cativeiro depois de agora/,
    );
    expect(
      broken((hero) => {
        hero.joinedAtMs = 10;
        hero.freedAtMs = 9;
      }),
    ).toMatch(/freedAtMs: herói que voltou do cativeiro antes de chegar/);
    expect(broken((hero) => (hero.freedAtMs = -1))).toMatch(/freedAtMs/);
    expect(broken((hero) => delete hero.freedAtMs)).toMatch(/freedAtMs/);
  });
});

describe('versão 20 → 21', () => {
  const version20 = fixtures.filter((fixture) => fixture.version === 20);
  // O ferro entra na versão 25, na base e sem nada negociado: toda partida antiga chega assim.
  const NO_MARKET = {
    prices: { food: 1000, wood: 1200, stone: 2000, iron: 8000 },
    previousPrices: { food: 1000, wood: 1200, stone: 2000, iron: 8000 },
    quoteDay: 0,
    tradedToday: { food: 0, wood: 0, stone: 0, iron: 0 },
    // As caravanas são da versão 22: toda partida antiga chega sem nenhuma na estrada.
    caravans: [],
    // Segunda junção: o Mercado migrado recebe a lista vazia da v36 (balance-v0.4.md, seção 19).
    effects: [],
  };

  it('os identificadores e os preços escritos na forma e no passo são os do conteúdo de hoje', () => {
    expect([...BUILDING_IDS_V21, 'smithy', 'barracks', 'chapel', 'academy']).toEqual([
      ...BUILDING_IDS,
    ]);
    // O ferro entrou na versão 25: o conteúdo de hoje é o da 21 com ele no fim.
    expect([...MARKET_RESOURCE_IDS_V21, 'iron']).toEqual([...MARKET_RESOURCE_IDS]);
    expect([...MARKET_RESOURCE_IDS_V21, 'iron']).toEqual([...balance.market.resources]);
    expect(RNG_FIXED_STREAMS_V21).toEqual([...RNG_FIXED_STREAMS_V16, 'market']);
    expect({ ...MARKET_BASE_PRICES_V21, iron: 8000 }).toEqual(balance.market.basePrice);
  });

  it('há retratos da versão 20 com o Salão no nível 3 ou mais, com obra em curso e com o gerador em uso', () => {
    expect(version20.length).toBeGreaterThan(30);
    const states = version20.map((fixture) => read(fixture) as Draft);
    expect(states.some((state) => state.settlement.buildings.townHall >= 3)).toBe(true);
    expect(
      states.some((state) =>
        state.settlement.constructionQueues.some((slot: unknown) => slot !== null),
      ),
    ).toBe(true);
    expect(states.some((state) => Object.keys(state.rng).length >= 3)).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v20-fresh.json'));
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version20)(
    '$name: só acrescenta o Mercado, por erguer, com os preços na base e nada negociado',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.buildings.market).toBe(0);
      expect(after.market).toStrictEqual(NO_MARKET);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.rng.market).toBeUndefined();
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect({ ...withoutMarket(after), schemaVersion: 20 }).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version20)(
    '$name: nada acontece na fronteira, e o passo não cria prazo, identificador nem sorteio',
    (fixture) => {
      const before = read(fixture) as Draft;
      const state = migrated(fixture);
      expect(nextEventAt(state)).toBe(
        nextEventAt({ ...state, market: { ...state.market, quoteDay: 99 } }),
      );
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type.startsWith('market'))).toEqual([]);
      expect(atBoundary.state.market).toStrictEqual(NO_MARKET);
      expect(besidesPrizes(atBoundary.state.ids, before.ids)).toStrictEqual({
        ...before.ids,
        outpost: 0,
      });
      expect(atBoundary.state.rng).toStrictEqual(before.rng);
    },
  );

  it.each(version20)(
    '$name: sem o Mercado, os preços não andam por mais dias que passem, e o fluxo dele não nasce',
    (fixture) => {
      const state = migrated(fixture);
      const later = advanceTo(state, state.lastProcessedAt + 3 * 2 * HOUR + 7).state;
      if (later.settlement.buildings.market === 0) {
        expect(later.market).toStrictEqual(NO_MARKET);
        expect(later.rng.market).toBeUndefined();
      }
      // A visão diz como obter o Mercado e não mostra preço nenhum.
      const view = deriveViewState(state, state.lastProcessedAt);
      expect(view.market).toMatchObject({
        level: 0,
        quoteDay: 0,
        nextChangeInSeconds: null,
        prices: [],
      });
      const listed = view.constructions.available.find((entry) => entry.building === 'market');
      expect(listed).toMatchObject({ fromLevel: 0, targetLevel: 1 });
      // Com o Salão no nível 3 a obra não fica presa por ele (pode ficar pela fila ou pelo custo).
      if (state.settlement.buildings.townHall >= 3) {
        expect(listed?.blockedCode).not.toBe('GATE_LOCKED');
      }
    },
  );

  it('quem já tem o Salão no nível 3 ergue o Mercado logo depois da migração, e o preço anda na primeira virada com ele de pé', () => {
    const start = advanceTo(newGame('mercado-migrado'), 20 * HOUR).state;
    const old = asVersion20(start);
    old.settlement.buildings.townHall = 3;
    old.settlement.constructionQueues = [null, null];
    old.settlement.planned = [];
    Object.assign(old.settlement.resources, { wood: 400_000, stone: 400_000, gold: 400_000 });
    const state = migrateState(old, { timeScale: 1 });
    expect(state.migratedAtMs).toBe(20 * HOUR);
    const ordered = applyCommand(
      state,
      command('startConstruction', { building: 'market' }),
      state.lastProcessedAt,
    );
    expect(ordered.ok).toBe(true);
    if (!ordered.ok) {
      return;
    }
    const opened = advanceTo(ordered.state, 21 * HOUR).state;
    expect(opened.settlement.buildings.market).toBe(1);
    expect(opened.market).toStrictEqual(NO_MARKET);
    // A virada seguinte é a das 22 h de jogo: o 12º dia.
    const turned = advanceTo(opened, 22 * HOUR).state;
    expect(turned.market.quoteDay).toBe(12);
    expect(turned.market.previousPrices).toStrictEqual(NO_MARKET.prices);
    expect(turned.rng.market).toBeDefined();
  });

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    const old = asVersion20(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow.migratedAtMs).toBe(20 * HOUR);
    expect(slow).toEqual({ ...asMigrated(start), migratedAtMs: 20 * HOUR });
  });

  it('um estado da versão 20 que já traz o Mercado é recusado, e a 21 recusa o Mercado fora da forma', () => {
    const old = read(named('state-v20-fresh.json')) as Draft;
    old.market = NO_MARKET;
    expect(() => migrateState(old, { timeScale: 1 })).toThrow(/market: campo desconhecido/);
    const built = read(named('state-v20-fresh.json')) as Draft;
    built.settlement.buildings.market = 0;
    expect(() => migrateState(built, { timeScale: 1 })).toThrow(/buildings\.market/);
    const streamed = read(named('state-v20-fresh.json')) as Draft;
    streamed.rng.market = [1, 2, 3, 4];
    expect(() => migrateState(streamed, { timeScale: 1 })).toThrow(/rng\.market/);

    const current = migrated(named('state-v20-fresh.json'));
    const broken = (edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(current)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((state) => delete state.market)).toMatch(/market/);
    expect(broken((state) => (state.market.prices.food = 0))).toMatch(/market\.prices\.food/);
    expect(broken((state) => (state.market.prices.food = 1.5))).toMatch(/market\.prices\.food/);
    expect(broken((state) => (state.market.prices.weapons = 8000))).toMatch(
      /market\.prices\.weapons/,
    );
    expect(broken((state) => delete state.market.prices.stone)).toMatch(/market\.prices\.stone/);
    expect(broken((state) => (state.market.tradedToday.wood = -1))).toMatch(
      /market\.tradedToday\.wood/,
    );
    expect(broken((state) => (state.market.quoteDay = -1))).toMatch(/market\.quoteDay/);
    // A lista vazia passou a ser válida na v36; a ausência continua inválida (Segunda junção, §19).
    expect(broken((state) => delete state.market.effects)).toMatch(/market\.effects/);
    expect(broken((state) => delete state.market.caravans)).toMatch(/market\.caravans/);
    // Sem o edifício nada andou: nem cotação, nem negociação, nem preço diferente do de ontem.
    expect(broken((state) => (state.market.quoteDay = 3))).toBe(
      'market.quoteDay: cotação sem Mercado',
    );
    expect(broken((state) => (state.market.tradedToday.food = 5))).toBe(
      'market.tradedToday.food: negociação sem Mercado',
    );
    expect(broken((state) => (state.market.prices.wood = 1300))).toBe(
      'market.previousPrices.wood: preço que andou sem Mercado',
    );
    // Com o edifício, o fluxo e a cotação andam juntos.
    const open = (edit: (state: Draft) => void) =>
      broken((state) => {
        state.settlement.buildings.market = 1;
        edit(state);
      });
    expect(open(() => undefined)).toBeNull();
    expect(open((state) => (state.market.tradedToday.food = 5))).toBeNull();
    expect(open((state) => (state.market.quoteDay = 3))).toBe(
      'market.quoteDay: cotação feita sem o fluxo do Mercado',
    );
    expect(open((state) => (state.rng.market = [1, 2, 3, 4]))).toBe(
      'rng.market: fluxo do Mercado sem cotação feita',
    );
    expect(
      open((state) => {
        // O dia de hoje: a guarda da versão 24 recusa a cotação de um dia que ainda não chegou.
        state.market.quoteDay = Math.floor(state.lastProcessedAt / (2 * HOUR)) + 1;
        state.market.prices.wood = 1300;
        state.rng.market = [1, 2, 3, 4];
      }),
    ).toBeNull();
  });
});

describe('versão 21 → 22', () => {
  const version21 = fixtures.filter((fixture) => fixture.version === 21);
  /** Um estado da versão atual como a versão 21 o gravava: sem a lista de caravanas. */
  const asVersion21 = (state: GameState): Draft => {
    const old = JSON.parse(JSON.stringify(state)) as Draft;
    old.schemaVersion = 21;
    delete old.settlement.wall;
    delete old.settlement.wallRepair;
    stripComposition(old);
    stripMasters(old);
    delete old.market.caravans;
    return old;
  };

  it('há retratos da versão 21 com o Mercado de pé, com heróis e com expedição em curso', () => {
    expect(version21.length).toBeGreaterThan(35);
    const states = version21.map((fixture) => read(fixture) as Draft);
    expect(states.some((state) => state.settlement.buildings.market > 0)).toBe(true);
    expect(states.some((state) => state.guild.heroes.length > 0)).toBe(true);
    expect(states.some((state) => state.guild.expeditions.length > 0)).toBe(true);
    expect(states.some((state) => state.rng.market !== undefined)).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v21-fresh.json'));
    expect(fresh.market.caravans).toEqual([]);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version21)(
    '$name: só acrescenta a lista de caravanas, vazia; ninguém muda de estado, e o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.market.caravans).toEqual([]);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(after.ids.caravan).toBeUndefined();
      expect(after.guild.heroes.map((hero) => hero.status)).toEqual(
        before.guild.heroes.map((hero: { status: string }) => hero.status),
      );
      expect(asVersion21(after)).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version21)(
    '$name: nada acontece na fronteira, e o passo não cria prazo, identificador nem sorteio',
    (fixture) => {
      const before = read(fixture) as Draft;
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type.startsWith('caravan'))).toEqual([]);
      expect(atBoundary.state.market.caravans).toEqual([]);
      expect(besidesPrizes(atBoundary.state.ids, before.ids)).toStrictEqual({
        ...before.ids,
        outpost: 0,
      });
      expect(Object.keys(atBoundary.state.rng).filter((key) => key.startsWith('caravan:'))).toEqual(
        [],
      );
      // Trinta dias sem ordem nenhuma: nenhuma caravana nasce sozinha.
      const later = advanceTo(state, state.lastProcessedAt + 30 * 2 * HOUR).state;
      expect(later.market.caravans).toEqual([]);
      expect(later.ids.caravan).toBeUndefined();
    },
  );

  it('quem já tem o Mercado no nível 2 manda uma caravana logo depois da migração, e ela chega 4 h de jogo depois', () => {
    const old = read(named('state-v21-market.json')) as Draft;
    old.settlement.buildings.market = 2;
    const state = migrateState(old, { timeScale: 3 });
    const sent = applyCommand(
      state,
      command('sendCaravan', {
        resource: 'food',
        amount: 50,
        escortHeroId: null,
        quoteDay: state.market.quoteDay,
      }),
      state.lastProcessedAt,
    );
    if (!sent.ok) {
      throw new Error(sent.message);
    }
    expect(sent.state.market.caravans).toHaveLength(1);
    expect(sent.state.ids.caravan).toBe(1);
    const arrived = advanceTo(sent.state, state.lastProcessedAt + balance.market.caravan.tripMs);
    expect(arrived.state.market.caravans).toEqual([]);
    expect(
      arrived.events.filter(
        (event) => event.type === 'caravanArrived' || event.type === 'caravanAmbushed',
      ),
    ).toHaveLength(1);
  });

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    const old = asVersion21(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow).toEqual({ ...asMigrated(start), migratedAtMs: 20 * HOUR });
  });

  it('um estado da versão 21 que já traz caravanas ou um herói em escolta é recusado', () => {
    const old = read(named('state-v21-fresh.json')) as Draft;
    old.market.caravans = [];
    expect(() => migrateState(old, { timeScale: 1 })).toThrow(
      /market\.caravans: campo desconhecido/,
    );
    const guild = read(named('state-v21-guild.json')) as Draft;
    guild.guild.heroes[0].status = 'escort';
    expect(() => migrateState(guild, { timeScale: 3 })).toThrow(/guild\.heroes\.0\.status/);
  });

  it('a 22 recusa a caravana fora da forma, fora do tempo, sem Mercado, sem escolta de verdade e o fluxo de quem não está na estrada', () => {
    // Um feudo com o Mercado no nível 4, dois heróis e duas caravanas na estrada, uma com escolta.
    const road = JSON.parse(JSON.stringify(caravanEscortScenario())) as Draft;
    const broken = (edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(road)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    const first = (state: Draft) => state.market.caravans[0];
    expect(broken(() => undefined)).toBeNull();
    expect(road.market.caravans).toHaveLength(2);
    expect(broken((state) => (first(state).id = 'caravan-0'))).toMatch(/caravans\.0\.id/);
    expect(broken((state) => (first(state).id = 'expedition-1'))).toMatch(/caravans\.0\.id/);
    expect(broken((state) => (first(state).resource = 'gold'))).toMatch(/caravans\.0\.resource/);
    expect(broken((state) => (first(state).amount = 0))).toMatch(/caravans\.0\.amount/);
    expect(broken((state) => (first(state).amount = 1.5))).toMatch(/caravans\.0\.amount/);
    expect(broken((state) => (first(state).unitPrice = 0))).toMatch(/caravans\.0\.unitPrice/);
    expect(broken((state) => delete first(state).escortHeroId)).toMatch(
      /caravans\.0\.escortHeroId: campo ausente/,
    );
    // O desfecho não cabe no estado: ele só existe na chegada.
    expect(broken((state) => (first(state).ambushed = true))).toBe(
      'market.caravans.0.ambushed: campo desconhecido',
    );
    expect(broken((state) => (state.market.caravans[1].id = 'caravan-9'))).toBe(
      'market.caravans.1.id: caravana além do contador de ids.caravan',
    );
    expect(broken((state) => state.market.caravans.reverse())).toBe(
      'market.caravans.1.id: caravanas fora da ordem de identificador',
    );
    expect(
      broken((state) => {
        state.ids.caravan = 3;
        state.market.caravans.push({ ...state.market.caravans[1], id: 'caravan-3' });
      }),
    ).toBe('market.caravans: esperada lista de até 2 caravanas, veio de 3');
    expect(broken((state) => (first(state).arrivesAtMs = state.lastProcessedAt))).toBe(
      'market.caravans.0.arrivesAtMs: chegada vencida e não processada',
    );
    expect(
      broken((state) => {
        state.settlement.buildings.market = 0;
        state.market.quoteDay = 0;
        state.market.previousPrices = { ...state.market.prices };
        state.market.tradedToday = { food: 0, wood: 0, stone: 0, iron: 0 };
        delete state.rng.market;
      }),
    ).toBe('market.caravans: caravana sem Mercado');
    // A escolta: quem escolta está em escolta, em uma caravana só, e quem está em escolta escolta.
    expect(broken((state) => (first(state).escortHeroId = 'hero-2'))).toBe(
      'market.caravans.0.escortHeroId: herói que não serve ao feudo em escolta',
    );
    expect(broken((state) => (first(state).escortHeroId = 'hero-9'))).toBe(
      'market.caravans.0.escortHeroId: herói que não serve ao feudo em escolta',
    );
    expect(broken((state) => (first(state).escortHeroId = null))).toBe(
      'guild.heroes.0.status: herói em escolta sem caravana',
    );
    expect(broken((state) => (state.market.caravans[1].escortHeroId = 'hero-1'))).toBe(
      'market.caravans.1.escortHeroId: herói em duas escoltas',
    );
    expect(
      broken((state) => {
        state.guild.heroes[0].injury = { severity: 'light', untilMs: state.lastProcessedAt + 1 };
      }),
    ).toBe('guild.heroes.0.injury: herói em escolta com ferimento');
    // O fluxo (R2): só o de uma caravana na estrada cabe; o de uma que já chegou, não.
    expect(broken((state) => (state.rng['caravan:caravan-2'] = [1, 2, 3, 4]))).toBeNull();
    expect(
      broken((state) => {
        state.ids.caravan = 3;
        state.rng['caravan:caravan-3'] = [1, 2, 3, 4];
      }),
    ).toBe('rng.caravan:caravan-3: fluxo de uma caravana que não está na estrada');
    expect(broken((state) => (state.rng['caravan:caravan-7'] = [1, 2, 3, 4]))).toBe(
      'rng.caravan:caravan-7: fluxo de uma entidade além do contador de ids.caravan',
    );
  });
});

describe('versão 22 → 23', () => {
  const version22 = fixtures.filter((fixture) => fixture.version === 22);
  const journeysOf = (state: Draft): Draft[] => [
    ...(state.guild.expeditions as Draft[]),
    ...(state.guild.reports as Draft[]),
  ];

  it('os identificadores e os tetos escritos na forma são os do conteúdo de hoje', () => {
    expect(MASTER_IDS_V23).toEqual([...MASTER_IDS]);
    expect(PRODUCTION_BUILDING_IDS_V23).toEqual([...PRODUCTION_BUILDING_IDS]);
    expect(MASTERS_CAP_V23).toBe(balance.masters.rosterCap);
    // A guarda recusa dois Mestres no mesmo edifício: é o `maxPerBuilding` do conteúdo.
    expect(balance.masters.maxPerBuilding).toBe(1);
  });

  it('há retratos da versão 22 com expedição em curso, com relatório guardado, com casas cheias e com gente em adaptação', () => {
    expect(version22.length).toBeGreaterThan(40);
    const states = version22.map((fixture) => read(fixture) as Draft);
    expect(states.some((state) => state.guild.expeditions.length > 0)).toBe(true);
    expect(states.some((state) => state.guild.reports.length > 0)).toBe(true);
    expect(
      states.some((state) => journeysOf(state).some((journey) => journey.log.length > 0)),
    ).toBe(true);
    expect(states.some((state) => state.settlement.adaptation.length > 0)).toBe(true);
    expect(states.some((state) => state.settlement.injured.length > 0)).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v22-fresh.json'));
    expect(fresh.settlement.masters).toEqual([]);
    expect(fresh.settlement.mastersWaiting).toEqual([]);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version22)(
    '$name: só acrescenta as duas listas de Mestres, vazias, e o Mestre de cada registro do percurso, nulo; os aldeões, o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.masters).toEqual([]);
      expect(after.settlement.mastersWaiting).toEqual([]);
      expect(after.settlement.population).toStrictEqual(before.settlement.population);
      expect(after.settlement.workers).toStrictEqual(before.settlement.workers);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(after.ids.master).toBeUndefined();
      for (const journey of journeysOf(after as unknown as Draft)) {
        for (const entry of journey.log as Draft[]) {
          expect(entry.master).toBeNull();
        }
      }
      expect(asVersion22(after)).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
    },
  );

  it.each(version22)(
    '$name: nada acontece na fronteira, e o passo não cria prazo, identificador nem sorteio',
    (fixture) => {
      const before = read(fixture) as Draft;
      const state = migrated(fixture);
      const atBoundary = advanceTo(state, state.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type.startsWith('master'))).toEqual([]);
      expect(atBoundary.state.settlement.masters).toEqual([]);
      expect(atBoundary.state.settlement.mastersWaiting).toEqual([]);
      expect(atBoundary.state.ids.master).toBeUndefined();
      expect(besidesPrizes(atBoundary.state.ids, before.ids)).toStrictEqual({
        ...before.ids,
        outpost: 0,
      });
      // Trinta dias sem ordem nenhuma e sem expedição ao lugar certo: nenhum Mestre nasce sozinho
      // do passo (o que uma expedição em curso encontrar é regra do motor, não do passo).
      expect(Object.keys(atBoundary.state.rng).filter((key) => key.startsWith('master'))).toEqual(
        [],
      );
    },
  );

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(newGame(), 20 * HOUR).state;
    const old = asVersion22(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    expect(slow).toEqual({ ...asMigrated(start), migratedAtMs: 20 * HOUR });
  });

  it('um estado da versão 22 que já traz Mestres, ou um registro com Mestre, é recusado', () => {
    const old = read(named('state-v22-fresh.json')) as Draft;
    old.settlement.masters = [];
    expect(() => migrateState(old, { timeScale: 1 })).toThrow(
      /settlement\.masters: campo desconhecido/,
    );
    const away = read(named('state-v22-expedition-returning.json')) as Draft;
    (journeysOf(away)[0] as Draft).log[0].master = null;
    expect(() => migrateState(away, { timeScale: 1 })).toThrow(
      /log\.0\.master: campo desconhecido/,
    );
  });

  it('a 23 recusa o Mestre fora da forma, repetido, fora da ordem, além do contador, em edifício ocupado e em adaptação sem edifício ou vencida', () => {
    // Odo na Pedreira, já adaptado, e Berta na Fazenda, em adaptação.
    const crafted = JSON.parse(JSON.stringify(mastersScenario())) as Draft;
    const broken = (edit: (state: Draft) => void, from: Draft = crafted): string | null => {
      const copy = JSON.parse(JSON.stringify(from)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    const first = (state: Draft) => state.settlement.masters[0];
    const second = (state: Draft) => state.settlement.masters[1];
    expect(broken(() => undefined)).toBeNull();
    expect(crafted.settlement.masters).toHaveLength(2);
    expect(broken((state) => (first(state).id = 'master-0'))).toMatch(/masters\.0\.id/);
    expect(broken((state) => (first(state).id = 'hero-1'))).toMatch(/masters\.0\.id/);
    expect(broken((state) => (first(state).masterId = 'merlin'))).toMatch(/masters\.0\.masterId/);
    expect(broken((state) => (first(state).building = 'tavern'))).toMatch(/masters\.0\.building/);
    expect(broken((state) => (first(state).adaptingUntilMs = 1.5))).toMatch(
      /masters\.0\.adaptingUntilMs/,
    );
    expect(broken((state) => delete first(state).building)).toBe(
      'settlement.masters.0.building: campo ausente',
    );
    // O Mestre não tem nome gravado, nem posto, nem data de partida.
    expect(broken((state) => (first(state).name = 'Odo'))).toBe(
      'settlement.masters.0.name: campo desconhecido',
    );
    expect(broken((state) => (second(state).masterId = 'odo'))).toBe(
      'settlement.masters.1.masterId: o mesmo Mestre duas vezes',
    );
    expect(broken((state) => state.settlement.masters.reverse())).toBe(
      'settlement.masters.1.id: Mestres fora da ordem de chegada',
    );
    expect(broken((state) => (second(state).id = 'master-9'))).toBe(
      'settlement.masters.1.id: Mestre além do contador de ids.master',
    );
    expect(broken((state) => (second(state).building = 'quarry'))).toBe(
      'settlement.masters.1.building: dois Mestres no mesmo edifício',
    );
    expect(
      broken((state) => {
        second(state).building = null;
      }),
    ).toBe('settlement.masters.1.adaptingUntilMs: Mestre sem edifício em adaptação');
    expect(broken((state) => (second(state).adaptingUntilMs = state.lastProcessedAt))).toBe(
      'settlement.masters.1.adaptingUntilMs: adaptação vencida e não processada',
    );
    // O teto vale para a soma do feudo com a porta.
    expect(
      broken((state) => {
        state.ids.master = 5;
        state.settlement.masters.push(
          { id: 'master-3', masterId: 'gil', building: null, adaptingUntilMs: null, worked: false },
          {
            id: 'master-4',
            masterId: 'ximena',
            building: null,
            adaptingUntilMs: null,
            worked: false,
          },
        );
        state.settlement.mastersWaiting.push({ id: 'master-5', masterId: 'odo' });
      }),
    ).toBe('settlement.masters: esperados até 4 Mestres, no feudo e à porta, vieram 5');
    // A porta: só quem é; em ordem, depois de quem já entrou, sem repetir ninguém.
    const atDoor = JSON.parse(JSON.stringify(masterWaitingScenario())) as Draft;
    expect(broken(() => undefined, atDoor)).toBeNull();
    expect(broken((state) => (state.settlement.mastersWaiting[0].building = null), atDoor)).toBe(
      'settlement.mastersWaiting.0.building: campo desconhecido',
    );
    expect(broken((state) => (state.settlement.mastersWaiting[0].masterId = 'odo'), atDoor)).toBe(
      'settlement.mastersWaiting.0.masterId: o mesmo Mestre duas vezes',
    );
    expect(broken((state) => (state.settlement.mastersWaiting[0].id = 'master-1'), atDoor)).toBe(
      'settlement.mastersWaiting.0.id: Mestres fora da ordem de chegada',
    );
    expect(broken((state) => (state.settlement.mastersWaiting[0].id = 'master-3'), atDoor)).toBe(
      'settlement.mastersWaiting.0.id: Mestre além do contador de ids.master',
    );
    // Mestre nenhum tem fluxo de sorteio: a família não existe.
    expect(broken((state) => (state.rng['master:master-1'] = [1, 2, 3, 4]))).toMatch(/rng/);
  });

  it('a 23 recusa o registro do percurso sem o Mestre, com um Mestre que o conteúdo não tem e com Mestre em nó perdido ou em escolha', () => {
    const away = migrated(named('state-v22-expedition-returning.json')) as unknown as Draft;
    const broken = (edit: (entry: Draft, state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(away)) as Draft;
      const journey = journeysOf(copy).find((entry) => entry.log.length > 0) as Draft;
      edit(journey.log[0], copy);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((entry) => delete entry.master)).toMatch(/log\.0\.master: campo ausente/);
    expect(broken((entry) => (entry.master = 'merlin'))).toMatch(/log\.0\.master/);
    expect(
      broken((entry) => {
        entry.master = 'odo';
        entry.outcome = 'chosen';
        entry.optionId = 'stream';
        entry.decidedBy = 'player';
        entry.xp = 0;
        entry.standout = null;
        entry.lesson = null;
        entry.harm = null;
        entry.lootLost = false;
        entry.found = [];
      }),
    ).toMatch(/log\.0\.master: só um nó vencido encontra um Mestre/);
  });

  it('quem migra recebe um Mestre, dá-lhe um edifício e o vê render logo depois da migração', () => {
    const old = read(named('state-v22-crafts.json')) as Draft;
    const state = JSON.parse(JSON.stringify(migrateState(old, { timeScale: 1 }))) as GameState;
    const arrived: GameEvent[] = [];
    expect(deliverMaster(state, 'odo', state.lastProcessedAt, arrived)).toBe(true);
    expect(arrived.map((event) => event.type)).toEqual(['masterArrived']);
    const assigned = applyCommand(
      state,
      masterOrder('master-1', 'goldMine'),
      state.lastProcessedAt,
    );
    if (!assigned.ok) {
      throw new Error(assigned.message);
    }
    expect(assigned.state.settlement.masters).toEqual([
      {
        id: 'master-1',
        masterId: 'odo',
        building: 'goldMine',
        // A primeira alocação é imediata (versão 24; resposta do autor de 2026-10-07).
        adaptingUntilMs: null,
        worked: true,
      },
    ]);
    const settled = advanceTo(
      assigned.state,
      state.lastProcessedAt + balance.masters.adaptationMs,
    ).state;
    expect(settled.settlement.masters[0]?.adaptingUntilMs).toBeNull();
    expect(currentShape(settled, '')).toBeNull();
  });
});

describe('versão 23 → 24', () => {
  const version23 = fixtures.filter((fixture) => fixture.version === 23);
  /** Um estado como a versão 23 o gravava, a partir de um da versão atual: sem `worked`. */
  const asVersion23 = (state: GameState): Draft => {
    const old = JSON.parse(JSON.stringify(state)) as Draft;
    old.schemaVersion = 23;
    delete old.settlement.wall;
    delete old.settlement.wallRepair;
    stripComposition(old);
    stripIron(old);
    for (const entry of old.settlement.masters as Draft[]) {
      delete entry.worked;
    }
    return old;
  };

  it('há retratos da versão 23 com Mestre trabalhando, em adaptação, sem edifício e à porta', () => {
    expect(version23.length).toBeGreaterThan(40);
    const masters = version23.flatMap(
      (fixture) => (read(fixture) as Draft).settlement.masters as Draft[],
    );
    expect(masters.some((entry) => entry.building !== null && entry.adaptingUntilMs === null)).toBe(
      true,
    );
    expect(masters.some((entry) => entry.adaptingUntilMs !== null)).toBe(true);
    expect(masters.some((entry) => entry.building === null)).toBe(true);
    expect(
      version23.some((fixture) => (read(fixture) as Draft).settlement.mastersWaiting.length > 0),
    ).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v23-fresh.json'));
    expect(fresh.settlement.masters).toEqual([]);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version23)(
    '$name: só acrescenta `worked` a cada Mestre do feudo: verdadeiro para quem tem edifício ou se adapta, falso para quem está sem edifício; prazo, porta, gerador e contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.masters).toEqual(
        (before.settlement.masters as Draft[]).map((entry) => ({
          ...entry,
          worked: entry.building !== null,
        })),
      );
      expect(after.settlement.mastersWaiting).toStrictEqual(before.settlement.mastersWaiting);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(asVersion23(after)).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
      // Nada acontece na fronteira: o passo não cria prazo nem evento de Mestre.
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type.startsWith('master'))).toEqual([]);
      expect(atBoundary.state.settlement.masters).toStrictEqual(after.settlement.masters);
    },
  );

  it('quem estava em adaptação continua nela, com o prazo que tinha, e quem estava sem edifício ganha a alocação imediata', () => {
    // Odo na Pedreira, adaptado, e Berta na Fazenda, em adaptação (da primeira alocação, que na
    // versão 23 ainda custava a adaptação).
    const crafted = migrated(named('state-v23-masters.json'));
    const before = read(named('state-v23-masters.json')) as Draft;
    expect(crafted.settlement.masters.map((entry) => [entry.masterId, entry.worked])).toEqual([
      ['odo', true],
      ['berta', true],
    ]);
    expect(crafted.settlement.masters[1]?.adaptingUntilMs).toBe(
      before.settlement.masters[1].adaptingUntilMs,
    );
    // Odo, sem edifício, e Gil à porta.
    const atDoor = migrated(named('state-v23-master-waiting.json'));
    expect(atDoor.settlement.masters).toEqual([
      { id: 'master-1', masterId: 'odo', building: null, adaptingUntilMs: null, worked: false },
    ]);
    const assigned = applyCommand(
      atDoor,
      masterOrder('master-1', 'quarry'),
      atDoor.lastProcessedAt,
    );
    if (!assigned.ok) {
      throw new Error(assigned.message);
    }
    expect(assigned.state.settlement.masters[0]).toMatchObject({
      building: 'quarry',
      adaptingUntilMs: null,
      worked: true,
    });
  });

  it('o passo não altera a entrada e não depende do ritmo nem da fronteira', () => {
    const start = advanceTo(mastersScenario(), mastersScenario().lastProcessedAt + HOUR).state;
    const old = asVersion23(start);
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toEqual(copy);
    expect(slow).toEqual(fast);
    const expected = JSON.parse(JSON.stringify(start)) as GameState;
    delete expected.map.tiles.raiderCamp;
    delete expected.map.tiles.hordeFortress;
    expect(slow).toEqual({ ...asMigrated(expected), migratedAtMs: start.lastProcessedAt });
  });

  it('um estado da versão 23 que já traz `worked` é recusado, e a 24 recusa o Mestre sem ele, com ele fora da forma e com edifício sem nunca ter trabalhado', () => {
    const old = read(named('state-v23-masters.json')) as Draft;
    old.settlement.masters[0].worked = true;
    expect(() => migrateState(old, { timeScale: 1 })).toThrow(
      /settlement\.masters\.0\.worked: campo desconhecido/,
    );
    const crafted = JSON.parse(JSON.stringify(mastersScenario())) as Draft;
    const broken = (edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(crafted)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((state) => delete state.settlement.masters[0].worked)).toBe(
      'settlement.masters.0.worked: campo ausente',
    );
    expect(broken((state) => (state.settlement.masters[0].worked = 1))).toMatch(
      /masters\.0\.worked/,
    );
    expect(broken((state) => (state.settlement.masters[0].worked = false))).toBe(
      'settlement.masters.0.worked: Mestre com edifício que nunca trabalhou',
    );
    // Livre e já tendo trabalhado é um estado possível.
    expect(
      broken((state) => {
        state.settlement.masters[0].building = null;
      }),
    ).toBeNull();
    // Quem espera à porta não tem o campo.
    const atDoor = JSON.parse(JSON.stringify(masterWaitingScenario())) as Draft;
    atDoor.settlement.mastersWaiting[0].worked = false;
    expect(currentShape(atDoor, '')).toBe('settlement.mastersWaiting.0.worked: campo desconhecido');
  });
});

describe('os limites do Mercado e das caravanas na guarda da versão 24 (revisão da Fase E, R5)', () => {
  const broken = (from: GameState, edit: (state: Draft) => void): string | null => {
    const copy = JSON.parse(JSON.stringify(from)) as Draft;
    edit(copy);
    return currentShape(copy, '');
  };

  it('os números escritos na forma são os do conteúdo de hoje', () => {
    const { market, calendar } = balance;
    expect(DAILY_VOLUME_PER_LEVEL_V24).toBe(market.dailyVolumePerLevel);
    expect(DAY_MS_V24).toBe(calendar.dayMs);
    expect(CARAVAN_MAX_UNITS_V24).toBe(market.caravan.maxUnits);
    expect(CARAVAN_TRIP_MS_V24).toBe(market.caravan.tripMs);
    expect(CARAVAN_SLOTS_BY_LEVEL_V24).toEqual([...market.caravan.slotsByLevel]);
  });

  it('recusa o negociado além do volume do dia do nível de agora e a cotação de um dia que ainda não chegou', () => {
    // O Mercado no nível 1, em dia de feira: 200 por recurso.
    const fair = marketDayScenario();
    expect(broken(fair, () => undefined)).toBeNull();
    const level = fair.settlement.buildings.market;
    expect(broken(fair, (state) => (state.market.tradedToday.wood = 200 * level))).toBeNull();
    expect(broken(fair, (state) => (state.market.tradedToday.wood = 200 * level + 1))).toBe(
      `market.tradedToday.wood: negociado além do volume do dia (${200 * level})`,
    );
    const today = Math.floor(fair.lastProcessedAt / (2 * HOUR)) + 1;
    expect(fair.market.quoteDay).toBe(today);
    expect(broken(fair, (state) => (state.market.quoteDay = today + 1))).toBe(
      'market.quoteDay: cotação de um dia que ainda não chegou',
    );
  });

  it('recusa a caravana com o Mercado abaixo do nível, além dos lugares, com carga acima do máximo e com chegada além de uma viagem', () => {
    // Uma caravana na estrada com o Mercado no nível 2.
    const road = caravanScenario();
    expect(broken(road, () => undefined)).toBeNull();
    expect(road.market.caravans).toHaveLength(1);
    expect(broken(road, (state) => (state.settlement.buildings.market = 1))).toBe(
      'market.caravans: 1 na estrada, e o Mercado Nv1 mantém 0',
    );
    expect(broken(road, (state) => (state.market.caravans[0].amount = 301))).toBe(
      'market.caravans.0.amount: carga além do máximo de uma caravana (300)',
    );
    expect(broken(road, (state) => (state.market.caravans[0].amount = 300))).toBeNull();
    expect(
      broken(
        road,
        (state) => (state.market.caravans[0].arrivesAtMs = state.lastProcessedAt + 4 * HOUR + 1),
      ),
    ).toBe('market.caravans.0.arrivesAtMs: chegada além de uma viagem inteira');
    expect(
      broken(
        road,
        (state) => (state.market.caravans[0].arrivesAtMs = state.lastProcessedAt + 4 * HOUR),
      ),
    ).toBeNull();
    // Duas na estrada só a partir do Mercado Nv4.
    const two = caravanEscortScenario();
    expect(broken(two, () => undefined)).toBeNull();
    expect(two.market.caravans).toHaveLength(2);
    expect(broken(two, (state) => (state.settlement.buildings.market = 3))).toBe(
      'market.caravans: 2 na estrada, e o Mercado Nv3 mantém 1',
    );
  });
});

/**
 * Um estado como a versão 24 o gravava, a partir de um da versão 25: sem o ferro em lugar
 * nenhum (estoque, acumulador, desperdício, Mercado e as quantidades de cada expedição).
 */
function asVersion24(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 24;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripIron(old);
  return old;
}

describe('versão 24 → 25 (V4B-T1: o ferro)', () => {
  const version24 = fixtures.filter((fixture) => fixture.version === 24);

  it('os identificadores e os números escritos na forma são os do conteúdo de hoje', () => {
    expect(RESOURCE_IDS_V25).toEqual([...RESOURCE_IDS]);
    expect(MARKET_RESOURCE_IDS_V25).toEqual([...MARKET_RESOURCE_IDS]);
    expect(MARKET_RESOURCE_IDS_V25).toEqual([...balance.market.resources]);
    expect(IRON_BASE_PRICE_V25).toBe(balance.market.basePrice.iron);
    const { floor, ceiling } = balance.market.walk;
    expect(IRON_PRICE_FLOOR_V25).toBe((IRON_BASE_PRICE_V25 * floor.num) / floor.den);
    expect(IRON_PRICE_CEILING_V25).toBe((IRON_BASE_PRICE_V25 * ceiling.num) / ceiling.den);
  });

  it('há retratos da versão 24 com o Armazém cheio, com Mercado e caravana, com expedição em curso e com relatório', () => {
    expect(version24.length).toBeGreaterThan(40);
    const all = version24.map((fixture) => read(fixture) as Draft);
    expect(all.some((state) => state.settlement.wasted.wood > 0)).toBe(true);
    expect(all.some((state) => state.market.caravans.length > 0)).toBe(true);
    expect(all.some((state) => state.market.quoteDay > 0)).toBe(true);
    expect(all.some((state) => state.guild.expeditions.length > 0)).toBe(true);
    expect(all.some((state) => state.guild.reports.length > 0)).toBe(true);
    expect(all.some((state) => state.settings.difficulty === 'ironKing')).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v24-fresh.json'));
    expect(fresh.settlement.resources.iron).toBe(0);
    expect(fresh.market.prices.iron).toBe(8000);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version24)(
    '$name: só acrescenta o ferro, em zero no feudo e na base no Mercado; o resto, o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.resources.iron).toBe(0);
      expect(after.settlement.accumulators.iron).toBe(0);
      expect(after.settlement.wasted.iron).toBe(0);
      expect(after.market.prices.iron).toBe(8000);
      expect(after.market.previousPrices.iron).toBe(8000);
      expect(after.market.tradedToday.iron).toBe(0);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(statsBeforeVigil(after)).toStrictEqual(before.stats);
      expect(asVersion24(after)).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
      // Nada acontece na fronteira: o passo não cria prazo nem evento.
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => JSON.stringify(event).includes('iron'))).toEqual(
        [],
      );
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion24(caravanScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a guarda recusa o ferro ausente, negativo, negociado sem Mercado e o preço fora do piso e do teto', () => {
    const broken = (from: GameState, edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(from)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    const fresh = newGame('guarda-do-ferro');
    expect(broken(fresh, () => undefined)).toBeNull();
    expect(broken(fresh, (state) => delete state.settlement.resources.iron)).not.toBeNull();
    expect(broken(fresh, (state) => (state.settlement.resources.iron = -1))).not.toBeNull();
    expect(broken(fresh, (state) => (state.market.tradedToday.iron = 5))).toBe(
      'market.tradedToday.iron: negociação sem Mercado',
    );
    expect(broken(fresh, (state) => (state.market.prices.iron = 4799))).not.toBeNull();
    const fair = marketDayScenario();
    expect(broken(fair, () => undefined)).toBeNull();
    expect(broken(fair, (state) => (state.market.prices.iron = 4800))).toBeNull();
    expect(broken(fair, (state) => (state.market.prices.iron = 12_801))).toBe(
      'market.prices.iron: preço fora do piso e do teto do passeio',
    );
    // As quantidades de uma expedição pedem o ferro também.
    const away = migrated(named('state-v24-expedition-returning.json'));
    expect(currentShape(away, '')).toBeNull();
    expect(
      broken(away, (state) => delete state.guild.expeditions[0].loot.resources.iron),
    ).not.toBeNull();
    expect(
      broken(away, (state) => delete state.guild.expeditions[0].log[0].gained.iron),
    ).not.toBeNull();
  });
});

/** Um estado como a versão 25 o gravava, a partir de um da versão 26: sem o Ferreiro e a forja. */
function asVersion25(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 25;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripSmithy(old);
  return old;
}

describe('versão 25 → 26 (V4B-T2: o Ferreiro e as armas)', () => {
  const version25 = fixtures.filter((fixture) => fixture.version === 25);

  it('os identificadores e os números escritos na forma são os do conteúdo de hoje', () => {
    expect([...BUILDING_IDS_V26, 'barracks', 'chapel', 'academy']).toEqual([...BUILDING_IDS]);
    expect(FORGE_BATCH_MAX_V26).toBe(balance.smithy.batchMax);
  });

  it('há retratos da versão 25 com o Salão no nível 4 ou mais, com obra em curso e com ferro', () => {
    expect(version25.length).toBeGreaterThan(40);
    const all = version25.map((fixture) => read(fixture) as Draft);
    expect(all.some((state) => state.settlement.buildings.townHall >= 4)).toBe(true);
    expect(all.some((state) => state.settlement.constructionQueues[0] !== null)).toBe(true);
    expect(all.some((state) => state.settlement.planned.length > 0)).toBe(true);
    expect(all.some((state) => state.settings.difficulty === 'ironKing')).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v25-fresh.json'));
    expect(fresh.settlement.buildings.smithy).toBe(0);
    expect(fresh.settlement.weapons).toBe(0);
    expect(fresh.settlement.forge).toBeNull();
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version25)(
    '$name: só acrescenta o Ferreiro no nível 0, nenhuma arma e a forja vazia; o resto, o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.buildings.smithy).toBe(0);
      expect(after.settlement.weapons).toBe(0);
      expect(after.settlement.forge).toBeNull();
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(statsBeforeVigil(after)).toStrictEqual(before.stats);
      expect(asVersion25(after)).toStrictEqual({
        ...before,
        migratedAtMs: before.lastProcessedAt,
      });
      // Nada acontece na fronteira: o passo não cria prazo nem evento.
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(
        atBoundary.events.filter((event) => /forge|weapons/.test(JSON.stringify(event))),
      ).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion25(caravanScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a partida migrada com o Salão no nível 4 ergue o Ferreiro e forja na fronteira', () => {
    const state = migrated(named('state-v25-migrated-iron-king-caravan.json'));
    const rich = JSON.parse(JSON.stringify(state)) as GameState;
    rich.settlement.buildings.townHall = 4;
    rich.settlement.resources = {
      food: 600_000,
      wood: 600_000,
      stone: 600_000,
      gold: 600_000,
      iron: 40_000,
    };
    const started = applyCommand(
      rich,
      command('startConstruction', { building: 'smithy' }),
      rich.lastProcessedAt,
    );
    expect(started.ok).toBe(true);
    if (!started.ok) {
      return;
    }
    const done = advanceTo(
      started.state,
      started.state.settlement.constructionQueues[0]?.finishesAtMs ?? 0,
    );
    expect(done.state.settlement.buildings.smithy).toBe(1);
    const forged = applyCommand(
      done.state,
      command('forgeWeapons', { amount: 2 }),
      done.state.lastProcessedAt,
    );
    expect(forged.ok).toBe(true);
  });

  it('a guarda recusa o Ferreiro ausente, armas negativas, lote sem Ferreiro, lote grande demais e lote que termina antes de começar', () => {
    const broken = (from: GameState, edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(from)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    const fresh = newGame('guarda-da-forja');
    expect(broken(fresh, () => undefined)).toBeNull();
    expect(broken(fresh, (state) => delete state.settlement.buildings.smithy)).not.toBeNull();
    expect(broken(fresh, (state) => delete state.settlement.weapons)).not.toBeNull();
    expect(broken(fresh, (state) => (state.settlement.weapons = -1))).not.toBeNull();
    expect(broken(fresh, (state) => delete state.settlement.forge)).not.toBeNull();
    const lot = { kind: 'weapons', amount: 3, startedAtMs: 0, endsAtMs: 1000 };
    expect(broken(fresh, (state) => (state.settlement.forge = lot))).toBe(
      'settlement.forge: trabalho na forja sem Ferreiro',
    );
    const built = (edit: (state: Draft) => void) =>
      broken(fresh, (state) => {
        state.settlement.buildings.smithy = 1;
        state.settlement.forge = { ...lot };
        edit(state);
      });
    expect(built(() => undefined)).toBeNull();
    expect(built((state) => (state.settlement.forge.amount = 11))).toBe(
      'settlement.forge.amount: lote acima do máximo',
    );
    expect(built((state) => (state.settlement.forge.amount = 0))).not.toBeNull();
    expect(built((state) => (state.settlement.forge.endsAtMs = -5))).not.toBeNull();
    expect(built((state) => (state.settlement.forge.startedAtMs = 2000))).toBe(
      'settlement.forge.endsAtMs: trabalho que termina antes de começar',
    );
  });
});

/** Um estado como a versão 26 o gravava, a partir de um da versão 27: sem condição nos itens e com o lote sem tipo. */
function asVersion26(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 26;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripRepair(old);
  return old;
}

describe('versão 26 → 27 (V4B-T3: desgaste e reparo do equipamento)', () => {
  const version26 = fixtures.filter((fixture) => fixture.version === 26);

  it('os identificadores e os números escritos na forma são os do conteúdo de hoje', () => {
    expect(DURABILITY_V27).toEqual(
      Object.fromEntries(ITEM_RARITY_IDS.map((id) => [id, itemRarities[id].durability])),
    );
    // A tabela congelada coincide com o conteúdo nos itens que ela conhece; um item acrescentado
    // depois não precisa entrar nela (a guarda confere o teto: revisão do reparo, achado 1).
    for (const [id, rarity] of Object.entries(ITEM_RARITY_V27)) {
      expect(items[id as keyof typeof items]?.rarity, id).toBe(rarity);
    }
    expect(FORGE_BATCH_MAX_V27).toBe(balance.smithy.batchMax);
    expect(INVENTORY_CAP_V27).toBe(balance.equipment.inventoryCap);
  });

  it('há retratos da versão 26 com item no arsenal, item equipado e lote na forja', () => {
    const all = version26.map((fixture) => read(fixture) as Draft);
    expect(all.some((state) => state.guild.inventory.length > 0)).toBe(true);
    expect(
      all.some((state) =>
        state.guild.heroes.some((hero: Draft) =>
          Object.values(hero.equipment).some((piece) => piece !== null),
        ),
      ),
    ).toBe(true);
    expect(all.some((state) => state.settlement.forge !== null)).toBe(true);
  });

  it.each(version26)(
    '$name: só acrescenta a condição cheia a cada item e o tipo ao lote da forja; o resto, o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(statsBeforeVigil(after)).toStrictEqual(before.stats);
      expect(asVersion26(after)).toStrictEqual({ ...before, migratedAtMs: before.lastProcessedAt });
      if (before.settlement.forge !== null) {
        expect(after.settlement.forge?.kind).toBe('weapons');
      }
      const everyItem: Array<{ defId: string; condition: number }> = [];
      const collect = (node: unknown): void => {
        if (Array.isArray(node)) {
          node.forEach(collect);
        } else if (typeof node === 'object' && node !== null) {
          const entry = node as Record<string, unknown>;
          if (typeof entry.defId === 'string') {
            everyItem.push(entry as { defId: string; condition: number });
          }
          Object.values(entry).forEach(collect);
        }
      };
      collect(after.guild);
      for (const item of everyItem) {
        expect(item.condition, item.defId).toBe(
          itemRarities[items[item.defId as keyof typeof items].rarity].durability,
        );
      }
      // Nada acontece na fronteira: o passo não cria prazo nem evento.
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(
        atBoundary.events.filter((event) => /itemWorn|repair|itemRepaired/.test(event.type)),
      ).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion26(heroInjuredScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a guarda confere a condição dos itens, o tipo da forja e o reparo', () => {
    const broken = (from: GameState, edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(from)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    const injured = heroInjuredScenario();
    expect(broken(injured, () => undefined)).toBeNull();
    // O arsenal, o que um herói leva e o saque.
    expect(broken(injured, (state) => delete state.guild.inventory[0].condition)).not.toBeNull();
    expect(broken(injured, (state) => (state.guild.inventory[0].condition = -1))).not.toBeNull();
    expect(broken(injured, (state) => (state.guild.inventory[0].condition = 1.5))).not.toBeNull();
    expect(broken(injured, (state) => (state.guild.inventory[0].condition = 21))).toContain(
      'condição acima da durabilidade',
    );
    expect(
      broken(injured, (state) => {
        state.guild.inventory[0].defId = 'huntingSpear';
        state.guild.inventory[0].condition = 9;
      }),
    ).toContain('condição acima da durabilidade');
    const wearer = (state: Draft): Draft =>
      state.guild.heroes.find((hero: Draft) => hero.equipment.weapon !== null);
    expect(
      broken(injured, (state) => delete wearer(state).equipment.weapon.condition),
    ).not.toBeNull();
    // A forja: o tipo, o item e a conta dos pontos.
    const stall = smithyStall(0, (draft) => {
      giveItem(draft, 'ashBow');
    });
    const job = { kind: 'repair', points: 4, startedAtMs: 500, endsAtMs: 480_000 };
    const repairing = (edit: (state: Draft) => void) =>
      broken(stall, (state) => {
        const item = state.guild.inventory.pop();
        item.condition = 6;
        state.settlement.forge = { ...job, item };
        edit(state);
      });
    expect(repairing(() => undefined)).toBeNull();
    expect(repairing((state) => (state.settlement.forge.kind = 'melt'))).toContain('kind');
    expect(repairing((state) => (state.settlement.forge.points = 3))).toBe(
      'settlement.forge.points: o reparo não devolve exatamente o que falta ao item',
    );
    expect(repairing((state) => delete state.settlement.forge.item.condition)).not.toBeNull();
    // Um item que o conteúdo acrescentou depois da versão 27: o reparo vale até o teto de 20.
    expect(
      repairing((state) => {
        state.settlement.forge.item.defId = 'aNewEpicBlade';
        state.settlement.forge.item.condition = 3;
        state.settlement.forge.points = 17;
      }),
    ).toBeNull();
    expect(
      repairing((state) => {
        state.settlement.forge.item.defId = 'aNewEpicBlade';
        state.settlement.forge.item.condition = 3;
        state.settlement.forge.points = 18;
      }),
    ).toBe('settlement.forge.points: o reparo passa da maior durabilidade');
    expect(repairing((state) => (state.settlement.buildings.smithy = 0))).toBe(
      'settlement.forge: trabalho na forja sem Ferreiro',
    );
    expect(repairing((state) => (state.settlement.forge.endsAtMs = 100))).toBe(
      'settlement.forge.endsAtMs: trabalho que termina antes de começar',
    );
    expect(
      repairing((state) => {
        state.guild.inventory = Array.from({ length: 30 }, (_, index) => ({
          id: `item-${index + 5}`,
          defId: 'ashBow',
          condition: 10,
        }));
        state.ids.item = 40;
      }),
    ).toContain('arsenal e item em reparo acima do teto');
  });
});

/** Um estado como a versão 27 o gravava, a partir de um da versão 28: sem o Quartel e o exército. */
function asVersion27(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 27;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  stripArmy(old);
  return old;
}

describe('versão 27 → 28 (V4C-T1: o Quartel e os soldados)', () => {
  const version27 = fixtures.filter((fixture) => fixture.version === 27);

  it('os identificadores e os números escritos na forma são os do conteúdo de hoje', () => {
    expect([...BUILDING_IDS_V28, 'chapel', 'academy']).toEqual([...BUILDING_IDS]);
    expect(UNIT_IDS_V28).toEqual([...UNIT_IDS]);
    expect(ARMY_CAP_PER_LEVEL_V28).toBe(balance.army.capPerLevel);
    expect(TRAINING_BATCH_MAX_V28).toBe(balance.army.batchMax);
  });

  it('há retratos da versão 27 com as casas cheias, a fome aberta e o Salão no nível 4', () => {
    expect(version27.length).toBeGreaterThan(40);
    const all = version27.map((fixture) => read(fixture) as Draft);
    expect(all.some((state) => state.settlement.buildings.townHall >= 4)).toBe(true);
    expect(all.some((state) => state.settlement.famine !== null)).toBe(true);
    expect(version27.some((fixture) => fixture.name === 'state-v27-housing-full.json')).toBe(true);
    expect(version27.some((fixture) => fixture.name === 'state-v27-famine-smithy.json')).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v27-fresh.json'));
    expect(fresh.settlement.buildings.barracks).toBe(0);
    expect(fresh.army).toEqual({
      units: { spearman: 0, swordsman: 0, archer: 0, knight: 0, shieldbearer: 0 },
      training: null,
      formations: [],
      activeFormationId: null,
      reports: [],
      preview: null,
      campaign: null,
    });
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version27)(
    '$name: só acrescenta o Quartel no nível 0 e o exército vazio; o resto, o gerador e os contadores ficam como estavam, e a comida de ninguém muda',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.buildings.barracks).toBe(0);
      expect(after.army.training).toBeNull();
      expect(Object.values(after.army.units).every((count) => count === 0)).toBe(true);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(statsBeforeVigil(after)).toStrictEqual(before.stats);
      expect(asVersion27(after)).toStrictEqual({ ...before, migratedAtMs: before.lastProcessedAt });
      // Nada acontece na fronteira: o passo não cria prazo nem evento.
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => /training|soldiers/.test(event.type))).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion27(caravanScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a partida migrada com o Salão no nível 4 ergue o Quartel e treina na fronteira', () => {
    const state = migrated(named('state-v27-housing-full.json'));
    const rich = JSON.parse(JSON.stringify(state)) as GameState;
    rich.settlement.resources = {
      food: 600_000,
      wood: 600_000,
      stone: 600_000,
      gold: 600_000,
      iron: 0,
    };
    const started = applyCommand(
      rich,
      command('startConstruction', { building: 'barracks' }),
      rich.lastProcessedAt,
    );
    expect(started.ok).toBe(true);
    if (!started.ok) {
      return;
    }
    const done = advanceTo(
      started.state,
      started.state.settlement.constructionQueues[0]?.finishesAtMs ?? 0,
    );
    expect(done.state.settlement.buildings.barracks).toBe(1);
    const trained = applyCommand(
      done.state,
      command('trainSoldiers', { unit: 'spearman', amount: 2 }),
      done.state.lastProcessedAt,
    );
    expect(trained.ok).toBe(true);
  });

  it('a guarda recusa o exército ausente, a unidade que falta, soldados sem Quartel, acima do limite e o lote impossível', () => {
    const broken = (from: GameState, edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(from)) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    const fresh = newGame('guarda-do-quartel');
    expect(broken(fresh, () => undefined)).toBeNull();
    expect(broken(fresh, (state) => delete state.army)).not.toBeNull();
    expect(broken(fresh, (state) => delete state.settlement.buildings.barracks)).not.toBeNull();
    expect(broken(fresh, (state) => delete state.army.units.archer)).not.toBeNull();
    expect(broken(fresh, (state) => (state.army.units.archer = -1))).not.toBeNull();
    expect(broken(fresh, (state) => (state.army.units.archer = 1))).toBe(
      'army: soldados ou treino sem Quartel',
    );
    const batch = { unit: 'knight', amount: 3, startedAtMs: 0, endsAtMs: 1000 };
    expect(broken(fresh, (state) => (state.army.training = { ...batch }))).toBe(
      'army: soldados ou treino sem Quartel',
    );
    const built = (edit: (state: Draft) => void) =>
      broken(fresh, (state) => {
        state.settlement.buildings.barracks = 1;
        edit(state);
      });
    expect(built((state) => (state.army.units.archer = 10))).toBeNull();
    expect(built((state) => (state.army.units.archer = 11))).toBe(
      'army.units: soldados acima do limite do Quartel',
    );
    expect(built((state) => (state.army.training = { ...batch }))).toBeNull();
    expect(built((state) => (state.army.training = { ...batch, unit: 'dragon' }))).not.toBeNull();
    expect(built((state) => (state.army.training = { ...batch, amount: 0 }))).not.toBeNull();
    expect(built((state) => (state.army.training = { ...batch, amount: 11 }))).toBe(
      'army.training.amount: lote acima do máximo',
    );
    expect(built((state) => (state.army.training = { ...batch, endsAtMs: -5 }))).not.toBeNull();
    expect(built((state) => (state.army.training = { ...batch, startedAtMs: 2000 }))).toBe(
      'army.training.endsAtMs: lote que termina antes de começar',
    );
    expect(
      built((state) => {
        state.army.units.archer = 8;
        state.army.training = { ...batch };
      }),
    ).toBe('army.training.amount: soldados e lote acima do limite do Quartel');
  });
});

/** Um estado como a versão 28 o gravava, a partir de um da versão 29: sem formações nem Defesa ativa. */
function asVersion28(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 28;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.army.formations;
  delete old.army.activeFormationId;
  delete old.army.reports;
  delete old.army.preview;
  return old;
}

describe('versão 28 → 29 (V4C-T2: as formações salvas e a Defesa ativa)', () => {
  const version28 = fixtures.filter((fixture) => fixture.version === 28);

  it('os identificadores e os números escritos na forma são os do conteúdo de hoje', () => {
    expect(WING_IDS_V29).toEqual([...WING_IDS]);
    expect(LINE_IDS_V29).toEqual([...LINE_IDS]);
    expect(FORMATIONS_CAP_V29).toBe(balance.army.formationsCap);
    expect(POST_MAX_V29).toBe(balance.army.postMaxFromLevel.max);
    expect(FORMATION_NAME_MAX_V29).toBe(balance.army.formationNameMaxLength);
    for (const id of UNIT_IDS) {
      expect(UNIT_LINE_V29[id]).toBe(units[id].line);
    }
  });

  it('há retratos da versão 28 com o Quartel e o exército', () => {
    expect(version28.length).toBeGreaterThan(40);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v28-fresh.json'));
    expect(fresh.army.formations).toEqual([]);
    expect(fresh.army.activeFormationId).toBeNull();
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version28)(
    '$name: só acrescenta a lista vazia e a Defesa ativa nula; o resto, o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.army.formations).toStrictEqual([]);
      expect(after.army.activeFormationId).toBeNull();
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(asVersion28(after)).toStrictEqual({ ...before, migratedAtMs: before.lastProcessedAt });
      // Nada acontece na fronteira: o passo não cria prazo nem evento.
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => /formation/.test(event.type))).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion28(caravanScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a guarda recusa a lista ausente, o teto, o id fora do contador, o posto na linha errada e o comandante que não serve', () => {
    const broken = (edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(withFormation())) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((state) => delete state.army.formations)).not.toBeNull();
    expect(broken((state) => delete state.army.activeFormationId)).not.toBeNull();
    expect(
      broken((state) => {
        for (let index = 0; index < 5; index += 1) {
          state.army.formations.push({ ...state.army.formations[0], id: `formation-${index + 2}` });
        }
        state.ids.formation = 9;
      }),
    ).toBe('army.formations: mais formações que o teto');
    expect(broken((state) => (state.ids.formation = 0))).toBe(
      'army.formations.0.id: identificador fora do contador de ids.formation ou repetido',
    );
    expect(broken((state) => (state.army.formations[0].name = ''))).not.toBeNull();
    expect(broken((state) => (state.army.formations[0].name = ' x '))).toBe(
      'army.formations.0.name: nome vazio ou não aparado',
    );
    expect(broken((state) => (state.army.formations[0].name = 'x'.repeat(31)))).toBe(
      'army.formations.0.name: nome acima do máximo',
    );
    expect(broken((state) => (state.army.formations[0].posts.center.front.count = 31))).toBe(
      'army.formations.0.posts.center.front.count: posto acima do máximo',
    );
    expect(
      broken((state) => (state.army.formations[0].posts.center.front.count = 0)),
    ).not.toBeNull();
    expect(broken((state) => (state.army.formations[0].posts.center.front.unit = 'archer'))).toBe(
      'army.formations.0.posts.center.front.unit: unidade na linha errada',
    );
    expect(
      broken((state) => {
        for (const wing of WING_IDS) {
          state.army.formations[0].posts[wing] = { front: null, back: null };
        }
      }),
    ).toBe('army.formations.0.posts: formação sem nenhum posto');
    expect(broken((state) => (state.army.formations[0].commanders.left = 'hero-9'))).toBe(
      'army.formations.0.commanders.left: comandante que não é herói do feudo',
    );
    expect(
      broken((state) => {
        state.army.formations[0].commanders.center = 'hero-1';
      }),
    ).toBe('army.formations.0.commanders.center: o mesmo herói comanda duas alas');
    expect(
      broken((state) => {
        state.guild.heroes[0].status = 'captured';
        state.guild.heroes[0].captivity = { sinceMs: 0, modelId: 'ruins' };
      }),
    ).toBe('army.formations.0.commanders.left: comandante em cativeiro');
    expect(broken((state) => (state.army.activeFormationId = 'formation-7'))).toBe(
      'army.activeFormationId: Defesa ativa que não é uma formação salva',
    );
    expect(broken((state) => (state.army.activeFormationId = 'formation-1'))).toBeNull();
  });
});

/** Uma partida com uma formação salva (Edda comanda a ala esquerda) e nenhuma ativa. */
function withFormation(): GameState {
  const start = barracksYard(0, (draft) => {
    addHero(draft, { name: 'Edda', gender: 'f' });
  });
  return accept(
    start,
    saveFormationOrder('Muralha', {
      commanders: { left: 'hero-1', center: null, right: null },
    }),
  ).state;
}

/** O estado da versão 29: o de hoje sem a lista de relatórios. */
function asVersion29(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 29;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.army.reports;
  delete old.army.preview;
  return old;
}

/** Uma partida com uma batalha guardada (a do cenário 2.3 do documento, com sorte sorteada). */
function withBattleReport(): GameState {
  const draft = JSON.parse(JSON.stringify(newGame('fixture-battle'))) as GameState;
  const none = { front: null, back: null };
  const { id, resolution } = fightBattle(draft, {
    mode: 'defense',
    player: {
      posts: {
        left: none,
        center: { front: { unit: 'spearman', count: 12 }, back: null },
        right: none,
      },
      commanders: { left: null, center: null, right: null },
    },
    horde: {
      posts: {
        left: none,
        center: { front: { unit: 'blackKnight', count: 6 }, back: null },
        right: none,
      },
    },
    wall: {},
    watchtowerLevel: 0,
    heroCapture: 'capture',
  });
  draft.army.reports.push(buildBattleReport(id, draft.lastProcessedAt, resolution));
  return draft;
}

describe('versão 29 → 30 (V4D-T1.6: os relatórios de batalha)', () => {
  const version29 = fixtures.filter((fixture) => fixture.version === 29);

  it('os identificadores e os números escritos na forma são os do conteúdo e do motor de hoje', () => {
    expect(BATTLE_REPORTS_CAP_V30).toBe(balance.army.reportsKept);
    expect([...HORDE_UNIT_IDS_V30, 'troll']).toEqual([...HORDE_UNIT_IDS]);
    expect(HERO_CLASS_IDS_V30).toEqual([...HERO_CLASS_IDS]);
    expect(BATTLE_FACTORS_V30).toEqual([...BATTLE_FACTOR_IDS]);
    expect(BATTLE_OUTCOMES_V30).toEqual(['victory', 'held', 'defeat', 'withdrew']);
    expect(BATTLE_ENDINGS_V30).toEqual(['annihilation', 'rout', 'chiefFell', 'rounds']);
  });

  it('há retratos da versão 29 com as formações', () => {
    expect(version29.length).toBeGreaterThan(40);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v29-fresh.json'));
    expect(fresh.army.reports).toEqual([]);
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version29)(
    '$name: só acrescenta a lista vazia; o resto, o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.army.reports).toStrictEqual([]);
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(asVersion29(after)).toStrictEqual({ ...before, migratedAtMs: before.lastProcessedAt });
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => /battle/i.test(event.type))).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion29(caravanScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a guarda aceita um relatório de verdade e recusa a lista ausente, o teto, o id fora do contador e o fluxo de batalha gravado', () => {
    const broken = (edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(withBattleReport())) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((state) => delete state.army.reports)).toBe('army.reports: campo ausente');
    expect(
      broken((state) => {
        for (let index = 2; index <= 4; index += 1) {
          state.army.reports.push({ ...state.army.reports[0], id: `battle-${index}` });
        }
        state.ids.battle = 4;
      }),
    ).toBe('army.reports: mais relatórios que o teto');
    expect(broken((state) => (state.ids.battle = 0))).toBe(
      'army.reports.0.id: identificador fora do contador de ids.battle, repetido ou fora de ordem',
    );
    expect(broken((state) => (state.army.reports[0].outcome = 'tie'))).not.toBeNull();
    expect(broken((state) => (state.army.reports[0].extra = 1))).not.toBeNull();
    expect(broken((state) => (state.army.reports[0].decisive[0].amount = 0.5))).not.toBeNull();
    expect(
      broken((state) => {
        state.rng['battle:battle-1'] = [1, 2, 3, 4];
      }),
    ).not.toBeNull();
  });
});

/** O estado da versão 30: o de hoje sem a última prévia. */
function asVersion30(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 30;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  delete old.army.preview;
  return old;
}

/** Uma partida com uma formação e a prévia dela, pelo caminho do jogo. */
function withPreview(): GameState {
  const start = barracksYard(0, (draft) => {
    draft.army.units.spearman = 6;
    draft.army.units.archer = 4;
  });
  const saved = accept(start, saveFormationOrder('Muralha')).state;
  return accept(saved, command('simulateBattle', { formationId: 'formation-1' })).state;
}

describe('versão 30 → 31 (V4D-T2.2: a prévia do Conselho de Guerra)', () => {
  const version30 = fixtures.filter((fixture) => fixture.version === 30);

  it('os números escritos na forma são os do conteúdo de hoje', () => {
    expect(PREVIEW_RUNS_V31).toBe(balance.battle.previewRuns);
  });

  it('há retratos da versão 30 com os relatórios', () => {
    expect(version30.length).toBeGreaterThan(40);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v30-fresh.json'));
    expect(fresh.army.preview).toBeNull();
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version30)(
    '$name: só acrescenta a prévia vazia; o resto, o gerador e os contadores ficam como estavam',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.army.preview).toBeNull();
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(statsBeforeVigil(after)).toStrictEqual(before.stats);
      expect(asVersion30(after)).toStrictEqual({ ...before, migratedAtMs: before.lastProcessedAt });
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type === 'battleSimulated')).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion30(caravanScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a guarda aceita uma prévia de verdade e recusa a ausente, a de formação inexistente e as contas que não fecham', () => {
    const broken = (edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(withPreview())) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((state) => delete state.army.preview)).toBe('army.preview: campo ausente');
    expect(broken((state) => (state.army.preview = null))).toBeNull();
    expect(broken((state) => (state.army.preview.formationId = 'formation-9'))).toBe(
      'army.preview.formationId: formação que não está entre as salvas',
    );
    expect(broken((state) => (state.army.preview.runs = 100))).toBe(
      'army.preview.runs: a prévia roda 200 simulações',
    );
    expect(broken((state) => (state.army.preview.wins += 1))).toBe(
      'army.preview: as vitórias, as derrotas e as gloriosas não fecham com as simulações',
    );
    expect(broken((state) => (state.army.preview.glorious = 201))).not.toBeNull();
    expect(broken((state) => (state.army.preview.signature = 1.5))).not.toBeNull();
    expect(broken((state) => (state.army.preview.extra = 1))).not.toBeNull();
    expect(broken((state) => (state.army.preview.enemy[0].unit = 'dragon'))).not.toBeNull();
    expect(
      broken((state) => (state.army.preview.risk = { factor: 'luck', wing: null, amount: 1 })),
    ).not.toBeNull();
  });
});

/** O estado da versão 31: o de hoje sem a muralha. */
function asVersion31(state: GameState): Draft {
  const old = JSON.parse(JSON.stringify(state)) as Draft;
  old.schemaVersion = 31;
  delete old.settlement.wall;
  delete old.settlement.wallRepair;
  stripComposition(old);
  return old;
}

describe('versão 31 → 32 (V4E-T1.2: a muralha)', () => {
  const version31 = fixtures.filter((fixture) => fixture.version === 31);

  it('os números escritos na forma são os do conteúdo de hoje', () => {
    expect(WALL_HP_BY_LEVEL_V32).toEqual(balance.wall.hpByLevel);
  });

  it('há retratos da versão 31, com e sem Paliçada', () => {
    expect(version31.length).toBeGreaterThan(40);
    const levels = new Set(
      version31.map((fixture) => (read(fixture) as Draft).settlement.buildings.palisade),
    );
    expect(levels.has(0)).toBe(true);
    expect([...levels].some((level) => level > 0)).toBe(true);
  });

  it('o que o passo escreve é o que uma partida nova tem', () => {
    const fresh = migrated(named('state-v31-fresh.json'));
    expect(fresh.settlement.wall.hp).toEqual({ left: 0, center: 0, right: 0 });
    expect(fresh.settlement.wallRepair).toBeNull();
    expect({ ...fresh, migratedAtMs: null }).toEqual(asMigrated(newGame('fixture-fresh')));
  });

  it.each(version31)(
    '$name: a muralha entra cheia pelo nível da Paliçada, sem reparo; o resto fica como estava',
    (fixture) => {
      const before = read(fixture) as Draft;
      const after = migrated(fixture);
      const full = balance.wall.hpByLevel[before.settlement.buildings.palisade - 1] ?? 0;
      expect(after.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
      expect(after.settlement.wall.hp).toEqual({ left: full, center: full, right: full });
      expect(after.settlement.wallRepair).toBeNull();
      expect(after.rng).toStrictEqual(before.rng);
      expect(after.ids).toStrictEqual({ ...before.ids, outpost: 0 });
      expect(asVersion31(after)).toStrictEqual({ ...before, migratedAtMs: before.lastProcessedAt });
      const atBoundary = advanceTo(after, after.lastProcessedAt + 1);
      expect(atBoundary.events.filter((event) => event.type.startsWith('wall'))).toEqual([]);
    },
  );

  it('o passo não altera a entrada e não depende do ritmo', () => {
    const old = asVersion31(palisadeScenario());
    const copy = JSON.parse(JSON.stringify(old)) as unknown;
    const slow = migrateState(old, { timeScale: 0.5 });
    const fast = migrateState(old, { timeScale: 3 });
    expect(old).toStrictEqual(copy);
    expect(slow).toStrictEqual(fast);
  });

  it('a guarda recusa a ala acima do nível, a muralha sem Paliçada e o reparo fora do intervalo', () => {
    const broken = (edit: (state: Draft) => void): string | null => {
      const copy = JSON.parse(JSON.stringify(wallSite(2, { left: 40 }))) as Draft;
      edit(copy);
      return currentShape(copy, '');
    };
    expect(broken(() => undefined)).toBeNull();
    expect(broken((state) => delete state.settlement.wall)).not.toBeNull();
    expect(broken((state) => (state.settlement.wall.hp.left = 101))).toBe(
      'settlement.wall.hp.left: acima da vida da Paliçada no nível dela',
    );
    expect(broken((state) => (state.settlement.buildings.palisade = 0))).not.toBeNull();
    expect(broken((state) => (state.settlement.wall.hp.center = 1.5))).not.toBeNull();
    const repairing = (edit: (repair: Draft) => void) =>
      broken((state) => {
        state.settlement.wallRepair = {
          untilMs: state.lastProcessedAt + 60_000,
          toHp: { left: 100, center: 100, right: 100 },
        };
        edit(state.settlement.wallRepair);
      });
    expect(repairing(() => undefined)).toBeNull();
    expect(repairing((repair) => (repair.toHp.left = 30))).not.toBeNull();
    expect(repairing((repair) => (repair.toHp.right = 120))).not.toBeNull();
    expect(repairing((repair) => (repair.untilMs = 0))).not.toBeNull();
  });
});

describe('versão 46 → 47', () => {
  it('v47 mantém todos os retratos v46 válidos sem inventar um ano encerrado', () => {
    for (const fixture of fixtures.filter((f) => f.version === 46)) {
      const before = read(fixture) as Draft;
      const after = migrateState(before, { timeScale: 1 });
      expect(after.rules.renown).toBe(before.clock.year + 1);
      expect(after.stats.renownRecord).toBe(before.stats.yearScore);
      expect(after.rng).toEqual(before.rng);
      expect(after.ids).toEqual(before.ids);
    }
  });
});
