import { z } from 'zod';

import { LESSON_IDS } from './academy';
import { ART_THEME_IDS } from './art';
import { bondMoments } from './bonds';
import { caravanTexts } from './caravans';
import { councilCards } from './cards';
import { masterTexts } from './masters';
import {
  caravanTemplates,
  CHRONICLE_PLACEHOLDERS,
  masterTemplates,
  cutRewardTemplates,
  EVENT_TYPES,
  foundingTemplates,
  heroHarmTemplates,
  injuryTemplates,
  marketTemplates,
  wageArrearsReliefs,
} from './chronicle';
import { COUNCIL_EFFECT_TYPES } from './council';
import type { ExpeditionsDef } from './balance';
import { expeditionTemplates, expeditionTexts } from './expeditions';
import { equipmentTexts } from './items';
import {
  BUILDING_IDS,
  DIFFICULTY_IDS,
  ENEMY_IDS,
  EXPEDITION_DISASTER_IDS,
  EXPEDITION_MODEL_IDS,
  EXPEDITION_NODE_KINDS,
  EXPEDITION_OUTCOME_IDS,
  HERO_CAPTURE_RULE_IDS,
  INJURY_SEVERITY_IDS,
  ITEM_IDS,
  MASTER_IDS,
  ITEM_RARITY_IDS,
  ITEM_SLOT_IDS,
  MARKET_RESOURCE_IDS,
  POSTURE_IDS,
  HERO_ATTRIBUTE_IDS,
  HERO_CLASS_IDS,
  HERO_GENDER_IDS,
  HERO_STATUS_IDS,
  HERO_TRAIT_IDS,
  NAMED_HERO_IDS,
  MORALE_BAND_IDS,
  PRODUCTION_BUILDING_IDS,
  RAID_SIZE_IDS,
  WATCHTOWER_COMPOSITION_IDS,
  RESOURCE_IDS,
  RELIC_IDS,
  SCENARIO_IDS,
  SEASON_IDS,
  TAVERN_CANDIDATE_IDS,
  TERRAIN_IDS,
  TILE_TYPE_IDS,
  UNIT_IDS,
  HORDE_UNIT_IDS,
  LINE_IDS,
  WING_IDS,
} from './ids';
import { ARCHETYPES, hordeUnits } from './enemies';
import { mapTexts, terrains } from './map';
import { OBJECTIVE_CONDITION_TYPES } from './objectives';
import {
  crestFields,
  crestFigures,
  crestMetals,
  type CrestFieldId,
  type CrestFigureId,
  type CrestMetalId,
} from './crest';
import { HOUSE_IDS, type HouseId } from './neighbors';
import { firstNight } from './firstNight';
import { MARK_SOURCES } from './stories';
import { namedYears } from './years';

const positiveInt = z.number().int().positive();
const nonNegInt = z.number().int().nonnegative();
const label = z.string().trim().min(1);

export const HordeWavesSchema = z
  .array(
    z.strictObject({
      number: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      baseCount: positiveInt,
      mix: z.partialRecord(z.enum(HORDE_UNIT_IDS), positiveInt),
      mixFromYear2: z.partialRecord(z.enum(HORDE_UNIT_IDS), positiveInt).optional(),
      fixed: z.array(
        z.strictObject({
          wing: z.enum(WING_IDS),
          line: z.enum(LINE_IDS),
          unit: z.enum(HORDE_UNIT_IDS),
          count: positiveInt,
          extra: z.boolean(),
        }),
      ),
    }),
  )
  .length(3)
  .superRefine((waves, context) => {
    for (const [index, wave] of waves.entries()) {
      if (wave.number !== index + 1)
        context.addIssue({
          code: 'custom',
          message: 'ondas fora de ordem',
          path: [index, 'number'],
        });
      const keys = wave.fixed.map((post) => `${post.wing}/${post.line}`);
      if (new Set(keys).size !== keys.length)
        context.addIssue({
          code: 'custom',
          message: 'posto fixo repetido',
          path: [index, 'fixed'],
        });
      for (const post of wave.fixed) {
        if (hordeUnits[post.unit].line !== post.line)
          context.addIssue({
            code: 'custom',
            message: 'inimigo na linha errada',
            path: [index, 'fixed'],
          });
      }
      if (Object.values(wave.mix).reduce((sum, weight) => sum + weight, 0) !== 100)
        context.addIssue({
          code: 'custom',
          message: 'pesos-base não somam 100',
          path: [index, 'mix'],
        });
      if (
        wave.mixFromYear2 !== undefined &&
        Object.values(wave.mixFromYear2).reduce((sum, weight) => sum + weight, 0) !== 100
      )
        context.addIssue({
          code: 'custom',
          message: 'pesos do Ano 2 não somam 100',
          path: [index, 'mixFromYear2'],
        });
    }
  });

export const HordeWaveYearFactorsSchema = z
  .array(
    z.strictObject({
      num: positiveInt,
      den: positiveInt,
    }),
  )
  .min(2)
  .refine(
    (factors) => factors.every(({ num, den }) => num <= den),
    'fatores de ano das ondas não podem ser superiores a 1',
  );

const resourceId = z.enum(RESOURCE_IDS);
const buildingId = z.enum(BUILDING_IDS);
const productionBuildingId = z.enum(PRODUCTION_BUILDING_IDS);

const resourceAmounts = z
  .partialRecord(resourceId, positiveInt)
  .refine((amounts) => Object.keys(amounts).length > 0, 'ao menos um recurso');

const ratio = z.strictObject({ num: positiveInt, den: positiveInt });
/** Uma fração que pode ser zero: a lenha das estações em que nada se queima. */
const ratioOrZero = z.strictObject({ num: z.number().int().nonnegative(), den: positiveInt });

const perResource = <T extends z.ZodType>(value: T) =>
  z.strictObject({ food: value, wood: value, stone: value, gold: value, iron: value });

const exactlyOneRecommended = (items: ReadonlyArray<{ recommended: boolean }>) =>
  items.filter((item) => item.recommended).length === 1;

const seasonEffects = z.strictObject({
  production: perResource(ratio),
  recruitmentDuration: ratio,
  constructionDuration: ratio,
  // Uma estação pode encurtar a jornada, nunca alongá-la além do anunciado fora dela.
  expeditionDuration: ratio.refine(({ num, den }) => num <= den, 'estação que alonga a expedição'),
  firewoodPerVillagerPerHour: ratioOrZero,
});

const difficulty = z.strictObject({
  label,
  description: label,
  recommended: z.boolean(),
  storageCapacity: ratio,
  famineDesertion: z.boolean(),
  heroCapture: z.enum(HERO_CAPTURE_RULE_IDS),
  cunning: ratio,
  siegeFactor: ratio,
  siegeGrowth: z.enum(['years', 'victories']),
});

const storageBuilding = z.strictObject({
  resources: z.array(resourceId).min(1),
  level1: positiveInt,
  perLevel: positiveInt,
  unbuilt: z.strictObject({ label, article: z.enum(['o', 'a']) }),
});

const negativeInt = z.number().int().negative();
/** Uma chance: de zero a um. */
const chance = ratio.refine(({ num, den }) => num <= den, 'chance maior que 1');

const morale = z
  .strictObject({
    base: z.number().int().nonnegative(),
    foodReserve: z.strictObject({ coverMs: positiveInt, bonus: positiveInt }),
    famine: negativeInt,
    faminePerDay: negativeInt,
    housingFull: negativeInt,
    cold: negativeInt,
    multiplier: z.strictObject({ base: ratio, perPoint: ratio }),
    // Uma faixa por id, na ordem, cada uma acima da anterior: juntas cobrem de 0 ao máximo.
    bands: z
      .array(
        z.strictObject({ id: z.enum(MORALE_BAND_IDS), max: z.number().int().nonnegative(), label }),
      )
      .length(MORALE_BAND_IDS.length)
      .refine(
        (bands) => bands.every((band, index) => band.id === MORALE_BAND_IDS[index]),
        'faixas fora da ordem',
      )
      .refine(
        (bands) =>
          bands.every((band, index) => index === 0 || band.max > (bands[index - 1]?.max ?? 0)),
        'faixas que não sobem',
      ),
    arrival: z.strictObject({ minMorale: positiveInt, chance }),
    departure: z.strictObject({ maxMorale: z.number().int().nonnegative(), chance }),
    famineDesertionAfterRealMs: positiveInt,
    famineDesertionEveryRealMs: positiveInt,
    famineResumeWithinRealMs: positiveInt,
    populationFloor: positiveInt,
  })
  .refine(
    ({ base, bands }) => base <= (bands[bands.length - 1]?.max ?? 0),
    'moral base acima do máximo',
  )
  // Quem pode ganhar um colono não pode perder um aldeão na mesma virada.
  .refine(
    ({ arrival, departure }) => departure.maxMorale < arrival.minMorale,
    'partida e chegada na mesma moral',
  );

/** As marcas da Crônica, as incursões e a Torre de Vigia (GDD §8.2). */
const threat = z
  .strictObject({
    max: positiveInt,
    tileClearedDrop: positiveInt,
    perActiveTilePerDay: positiveInt,
    seasonPerDay: z.partialRecord(z.enum(SEASON_IDS), positiveInt),
    seasonEnemy: z.partialRecord(z.enum(SEASON_IDS), z.enum(ENEMY_IDS)),
    chronicleMarks: z
      .array(positiveInt)
      .min(1)
      .refine(
        (marks) => marks.every((mark, index) => index === 0 || mark > (marks[index - 1] ?? 0)),
        'marcas fora de ordem',
      ),
    raidChanceAbove: z.number().int().nonnegative(),
    mediumRaidAbove: positiveInt,
    raidDrop: positiveInt,
    raidLeadMs: positiveInt,
    approximateRoundTo: positiveInt,
    // Cada nível avisa mais cedo que o anterior, o que já distingue o tamanho não o esquece, e
    // cada um revela da composição ao menos o que o anterior revelava; o dano das torres nunca
    // cai (V4E-T1; ADR 0020, decisão 16).
    watchtowerLevels: z
      .array(
        z.strictObject({
          warningRealMs: positiveInt,
          revealsRaidSize: z.boolean(),
          composition: z.enum(WATCHTOWER_COMPOSITION_IDS),
          towerDamage: z.number().int().nonnegative(),
        }),
      )
      .min(1)
      .refine(
        (levels) =>
          levels.every((level, index) => {
            const previous = levels[index - 1];
            return (
              previous === undefined ||
              (level.warningRealMs > previous.warningRealMs &&
                (level.revealsRaidSize || !previous.revealsRaidSize) &&
                WATCHTOWER_COMPOSITION_IDS.indexOf(level.composition) >=
                  WATCHTOWER_COMPOSITION_IDS.indexOf(previous.composition) &&
                level.towerDamage >= previous.towerDamage)
            );
          }),
        'nível da Torre que avisa menos que o anterior',
      ),
    // Cada nível da Paliçada segura ao menos o que o anterior segurava (da Muralha de Pedra em
    // diante o que cresce é a vida de cada ala, em `wall`).
    palisadeLevels: z
      .array(z.strictObject({ absorbs: z.enum(RAID_SIZE_IDS) }))
      .min(1)
      .refine(
        (levels) =>
          levels.every((level, index) => {
            const previous = levels[index - 1];
            return (
              previous === undefined ||
              RAID_SIZE_IDS.indexOf(level.absorbs) >= RAID_SIZE_IDS.indexOf(previous.absorbs)
            );
          }),
        'nível da Paliçada que segura menos que o anterior',
      ),
    // O que passa por uma Paliçada pequena demais é uma parte do estrago, nunca ele inteiro.
    palisadeBreach: ratio.refine(({ num, den }) => num < den, 'a Paliçada não segura nada'),
  })
  .refine(
    ({ max, chronicleMarks }) => chronicleMarks.every((mark) => mark <= max),
    'marca acima do máximo da Ameaça',
  )
  .refine(
    ({ max, raidChanceAbove, mediumRaidAbove }) =>
      raidChanceAbove < mediumRaidAbove && mediumRaidAbove <= max,
    'limites de incursão fora de ordem',
  );

const raidDamage = z.strictObject({
  // Uma incursão leva uma parte do estoque, nunca ele inteiro.
  lossRatio: ratio.refine(({ num, den }) => num < den, 'a incursão leva o estoque inteiro'),
  resources: z
    .array(resourceId)
    .min(1)
    .refine((resources) => new Set(resources).size === resources.length, 'recurso repetido'),
  injuries: positiveInt,
});

/** As incursões: a do roteiro, o estrago de cada tamanho e o que fica depois (GDD §8.2). */
const raids = z.strictObject({
  scripted: z
    .array(
      z
        .strictObject({
          id: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
          enemy: z.enum(ENEMY_IDS),
          size: z.enum(RAID_SIZE_IDS),
          atGameDay: positiveInt,
          howlAtGameDay: positiveInt,
        })
        // O prenúncio vem antes do que ele anuncia.
        .refine((raid) => raid.howlAtGameDay < raid.atGameDay, 'uivos depois da incursão'),
    )
    .refine(
      (scripted) => new Set(scripted.map((raid) => raid.id)).size === scripted.length,
      'incursões do roteiro com o mesmo id',
    )
    // No máximo uma incursão marcada por vez: o roteiro não marca duas para o mesmo dia.
    .refine(
      (scripted) => new Set(scripted.map((raid) => raid.atGameDay)).size === scripted.length,
      'duas incursões do roteiro no mesmo dia',
    ),
  damage: z.strictObject(
    Object.fromEntries(
      ENEMY_IDS.map((enemy) => [
        enemy,
        z
          .strictObject(Object.fromEntries(RAID_SIZE_IDS.map((size) => [size, raidDamage])))
          // Um tamanho maior nunca custa menos que o anterior.
          .refine((sizes) => {
            const ordered = RAID_SIZE_IDS.map((size) => sizes[size] as z.infer<typeof raidDamage>);
            return ordered.every((damage, index) => {
              const previous = ordered[index - 1];
              return (
                previous === undefined ||
                (damage.injuries >= previous.injuries &&
                  damage.lossRatio.num * previous.lossRatio.den >=
                    previous.lossRatio.num * damage.lossRatio.den)
              );
            });
          }, 'incursão maior que custa menos que a menor'),
      ]),
    ),
  ),
  injuryMs: positiveInt,
  moraleOnLosses: z.number().int().negative(),
  moraleLossDays: positiveInt,
  // Entra na conta da moral como o nome de um termo: maiúscula, sem ponto.
  moraleLabel: label.regex(/^\p{Lu}[^.{}]*$/u),
});

const pace = z.strictObject({
  timeScale: z.number().positive(),
  label,
  description: label,
  hint: label,
  recommended: z.boolean(),
});

/**
 * Heróis e soldo (GDD §9.1; ADR 0017). O soldo tem um número por nível e sobe sempre; o
 * Descontente nunca rende mais; a tabela de experiência
 * sobe sempre e tem uma entrada por nível que ainda tem para onde subir; o poder conta ao menos
 * um atributo; e o teto da lista nunca fica abaixo do que o feudo contrata sem Taverna.
 */
const heroes = z
  .strictObject({
    wagePerHourByLevel: z
      .array(positiveInt)
      .min(1)
      .refine(
        (table) => table.every((wage, index) => index === 0 || wage > (table[index - 1] ?? 0)),
        'tabela de soldo que não sobe com o nível',
      ),
    limitBase: positiveInt,
    rosterCap: positiveInt,
    arrivingCap: positiveInt,
    arrears: z
      .strictObject({
        discontentAfterRealMs: positiveInt,
        leaveAfterRealMs: positiveInt,
        leaveEveryRealMs: positiveInt,
        resumeWithinRealMs: positiveInt,
        discontentFactor: ratio.refine(({ num, den }) => num <= den, 'Descontente que rende mais'),
      })
      // Quem parte por soldo já estava Descontente: o aviso vem antes da perda.
      .refine(
        ({ discontentAfterRealMs, leaveAfterRealMs }) => discontentAfterRealMs <= leaveAfterRealMs,
        'herói que parte antes de ficar Descontente',
      ),
    maxLevel: positiveInt.min(2),
    levelBonus: ratio,
    xpToNext: z
      .array(positiveInt)
      .refine(
        (table) => table.every((xp, index) => index === 0 || xp > (table[index - 1] ?? 0)),
        'tabela de experiência que não sobe',
      ),
    power: z
      .partialRecord(z.enum(HERO_ATTRIBUTE_IDS), ratio)
      .refine((weights) => Object.keys(weights).length > 0, 'poder sem atributo nenhum'),
  })
  .refine(
    ({ maxLevel, xpToNext }) => xpToNext.length === maxLevel - 1,
    'a tabela de experiência tem uma entrada por nível abaixo do máximo',
  )
  .refine(
    ({ maxLevel, wagePerHourByLevel }) => wagePerHourByLevel.length === maxLevel,
    'a tabela de soldo tem uma entrada por nível',
  )
  .refine(({ limitBase, rosterCap }) => rosterCap >= limitBase, 'teto abaixo do limite inicial');

/**
 * A Taverna (ADR 0017, decisões 4, 5 e 10): toda rotação traz ao menos um candidato, um nível a
 * mais nunca traz menos, e o festival soma moral. Que a duração do festival é um número inteiro
 * de dias de jogo, `BalanceSchema` confere, porque a conta precisa do calendário.
 */
const tavern = z.strictObject({
  offersByLevel: z
    .array(positiveInt)
    .min(1)
    .refine(
      (offers) => offers.every((count, index) => index === 0 || count >= (offers[index - 1] ?? 0)),
      'nível da Taverna que traz menos candidatos que o anterior',
    ),
  rotationMs: positiveInt,
  moralePerLevel: positiveInt,
  heroLimitPerLevel: positiveInt,
  festival: z.strictObject({
    cost: resourceAmounts,
    morale: positiveInt,
    durationMs: positiveInt,
    moraleLabel: label.regex(/^\p{Lu}[^.{}]*$/u),
  }),
});

/**
 * As expedições (ADR 0017, decisões 1 e 7; ADR 0018, decisões 11 a 13): os limiares do desfecho
 * descem do Sucesso Pleno ao Revés, a sorte tem o valor neutro dentro da faixa, o saque nunca
 * cresce com um desfecho pior, um nível a mais da Guilda nunca sustenta menos expedições, e os
 * limites do grafo estão em ordem.
 */
const expeditions = z.strictObject({
  crossroadsWaitRealMs: positiveInt,
  outcome: z
    .strictObject({ full: ratio, success: ratio, setback: ratio })
    .refine(
      ({ full, success, setback }) =>
        full.num * success.den > success.num * full.den &&
        success.num * setback.den > setback.num * success.den,
      'limiares de desfecho fora de ordem',
    ),
  luck: z
    .strictObject({ min: positiveInt, max: positiveInt, base: positiveInt })
    .refine(({ min, max, base }) => min <= base && base <= max, 'sorte neutra fora da faixa'),
  lootShare: z
    .strictObject(
      Object.fromEntries(
        EXPEDITION_OUTCOME_IDS.map((id) => [
          id,
          // O Sucesso Pleno pode trazer mais do que o nó guarda; nunca o dobro.
          ratioOrZero.refine(({ num, den }) => num <= 2 * den, 'desfecho que dobra o saque'),
        ]),
      ),
    )
    .refine(
      ({ success }) => success !== undefined && success.num === success.den,
      'o Sucesso traz o saque do nó, nem mais nem menos',
    )
    .refine((share) => {
      const values = EXPEDITION_OUTCOME_IDS.map((id) => share[id] ?? { num: 0, den: 1 });
      return values.every(
        (value, index) =>
          index === 0 ||
          value.num * (values[index - 1]?.den ?? 1) <= (values[index - 1]?.num ?? 0) * value.den,
      );
    }, 'desfecho pior que traz mais saque'),
  // A experiência segue a mesma ordem, mas todo desfecho ensina alguma coisa.
  xpShare: z
    .strictObject(Object.fromEntries(EXPEDITION_OUTCOME_IDS.map((id) => [id, ratio])))
    .refine((share) => {
      const values = EXPEDITION_OUTCOME_IDS.map((id) => share[id] ?? { num: 0, den: 1 });
      return values.every(
        (value, index) =>
          index === 0 ||
          value.num * (values[index - 1]?.den ?? 1) <= (values[index - 1]?.num ?? 0) * value.den,
      );
    }, 'desfecho pior que ensina mais'),
  slotsByGuildLevel: z
    .array(positiveInt)
    .min(1)
    .refine(
      (slots) => slots.every((count, index) => index === 0 || count >= (slots[index - 1] ?? 0)),
      'nível da Guilda que sustenta menos expedições que o anterior',
    ),
  reportsKept: positiveInt,
  variantsPerModel: positiveInt,
  teamMax: positiveInt,
  graph: z
    .strictObject({
      minDepth: positiveInt,
      maxDepth: positiveInt,
      maxSteps: positiveInt,
      minNodeMs: positiveInt,
      maxNodeMs: positiveInt,
    })
    .refine(
      ({ minDepth, maxDepth, maxSteps, minNodeMs, maxNodeMs }) =>
        minDepth <= maxDepth && maxDepth <= maxSteps && minNodeMs <= maxNodeMs,
      'limites do grafo fora de ordem',
    ),
});

const perMarketResource = <T extends z.ZodType>(value: T) =>
  z.strictObject({ food: value, wood: value, stone: value, iron: value });

/** Uma fração de um preço-base que dá milésimos inteiros: é o que o piso, o teto e as marcas pedem. */
const wholeShareOf = (price: number, { num, den }: { num: number; den: number }) =>
  (price * num) % den === 0;

const below = (a: { num: number; den: number }, b: { num: number; den: number }) =>
  a.num * b.den < b.num * a.den;
const ONE = { num: 1, den: 1 };

/**
 * O Mercado (ADR 0018, decisão 16). O que a forma garante, além dos tipos:
 *
 * - a lista do que se negocia é `MARKET_RESOURCE_IDS`, na ordem (é a ordem do sorteio);
 * - a venda paga **menos** que a compra cobra: é o que impede o lucro de comprar e vender no
 *   mesmo dia;
 * - o passo cabe em um preço (menos de mil por mil), e a reversão não passa da distância inteira;
 * - piso < marca de baixo < base < marca de cima < teto, e cada uma dá milésimos inteiros em
 *   cada preço-base (o motor compara inteiros);
 * - o fator de uma estação é uma fração positiva de um recurso que o Mercado negocia.
 */
/**
 * As caravanas (ADR 0018, decisão 17). O que a forma garante, além dos tipos:
 *
 * - o preço da caravana é **maior** que o de venda do dia (é o prêmio da espera e do risco) e,
 *   conferido em `market`, **menor** que o de compra (`sellRatio × priceRatio < 1`);
 * - os lugares não diminuem com o nível, não há lugar abaixo de `requiresLevel` e há a partir
 *   dele;
 * - a chance de emboscada fica entre o piso e a base, e o piso é maior que zero: sem escolta o
 *   risco nunca some;
 * - a emboscada leva uma parte da carga, nunca tudo.
 */
const caravan = z
  .strictObject({
    resources: z
      .array(z.enum(MARKET_RESOURCE_IDS))
      .min(1)
      .refine(
        (list) =>
          list.every(
            (id, index) =>
              index === 0 ||
              MARKET_RESOURCE_IDS.indexOf(id) >
                MARKET_RESOURCE_IDS.indexOf(list[index - 1] as (typeof list)[number]),
          ),
        'recursos de caravana fora da ordem do Mercado',
      ),
    requiresLevel: positiveInt,
    maxUnits: positiveInt,
    tripMs: positiveInt,
    priceRatio: ratio.refine(
      (value) => below(ONE, value),
      'caravana que não paga mais que a venda',
    ),
    slotsByLevel: z.array(z.number().int().nonnegative()).min(1),
    ambush: z
      .strictObject({
        basePercent: positiveInt.max(100),
        perWatchtowerLevel: positiveInt,
        floorPercent: positiveInt.max(100),
        lossRatio: ratio.refine((value) => below(value, ONE), 'emboscada que leva a carga inteira'),
      })
      .refine(({ basePercent, floorPercent }) => floorPercent <= basePercent, 'piso acima da base'),
  })
  .refine(
    ({ requiresLevel, slotsByLevel }) =>
      requiresLevel <= slotsByLevel.length &&
      slotsByLevel.every(
        (slots, index) =>
          (index + 1 < requiresLevel ? slots === 0 : slots > 0) &&
          (index === 0 || slots >= (slotsByLevel[index - 1] ?? 0)),
      ),
    'lugares de caravana fora de ordem com o nível do Mercado',
  );

const market = z
  .strictObject({
    resources: z
      .array(z.enum(MARKET_RESOURCE_IDS))
      .refine(
        (list) =>
          list.length === MARKET_RESOURCE_IDS.length &&
          list.every((id, index) => id === MARKET_RESOURCE_IDS[index]),
        'recursos fora da ordem de MARKET_RESOURCE_IDS',
      ),
    basePrice: perMarketResource(positiveInt),
    sellRatio: ratio.refine((value) => below(value, ONE), 'venda que paga o preço de compra'),
    dailyVolumePerLevel: positiveInt,
    walk: z.strictObject({
      maxStepPerMille: positiveInt.max(999),
      reversion: ratio.refine(({ num, den }) => num <= den, 'reversão além da base'),
      floor: ratio.refine((value) => below(value, ONE), 'piso que não fica abaixo da base'),
      ceiling: ratio.refine((value) => below(ONE, value), 'teto que não fica acima da base'),
    }),
    seasonal: z.partialRecord(
      z.enum(MARKET_RESOURCE_IDS),
      z.partialRecord(z.enum(SEASON_IDS), ratio),
    ),
    swing: z.strictObject({
      low: ratio.refine((value) => below(value, ONE), 'marca de baixo que não fica abaixo da base'),
      high: ratio.refine((value) => below(ONE, value), 'marca de cima que não fica acima da base'),
    }),
    caravan,
  })
  .refine(
    ({ walk, swing }) => below(walk.floor, swing.low) && below(swing.high, walk.ceiling),
    'marca da Crônica fora do piso e do teto',
  )
  .refine(
    ({ basePrice, walk, swing }) =>
      Object.values(basePrice).every((price) =>
        [walk.floor, walk.ceiling, swing.low, swing.high].every((share) =>
          wholeShareOf(price, share),
        ),
      ),
    'piso, teto ou marca que não dá milésimos inteiros em um preço-base',
  )
  .refine(
    // Resposta do autor de 2026-10-07 (revisão da Fase E, D1): a venda do balcão vezes o prêmio
    // da caravana tem de ficar abaixo do preço de compra, ou comprar para revender dá lucro.
    ({ sellRatio, caravan: { priceRatio } }) =>
      sellRatio.num * priceRatio.num < sellRatio.den * priceRatio.den,
    'caravana que paga o preço de compra ou mais: comprar para revender daria lucro',
  );

const balanceFields = z.strictObject({
  resources: perResource(z.strictObject({ label })),
  initial: z.strictObject({
    villagers: positiveInt,
    resources: perResource(z.number().int().nonnegative()),
  }),
  production: z.strictObject({
    perWorkerPerHour: z.strictObject({
      farm: positiveInt,
      lumberMill: positiveInt,
      quarry: positiveInt,
      goldMine: positiveInt,
    }),
    levelBonus: ratio,
  }),
  consumption: z.strictObject({ foodPerVillagerPerHour: positiveInt }),
  housing: z.strictObject({ capacityPerLevel: z.partialRecord(buildingId, positiveInt) }),
  recruitment: z.strictObject({
    cost: resourceAmounts,
    durationMs: positiveInt,
    maxQueue: positiveInt,
    maxPerOrder: positiveInt,
  }),
  construction: z.strictObject({
    costFactor: ratio,
    costFactorByBuilding: z.partialRecord(buildingId, ratio),
    timeFactor: ratio,
    maxDurationMs: positiveInt,
    cancelRefund: ratio,
    // Só a segunda fila tem regra de abertura: uma terceira pediria outro número.
    queues: positiveInt.max(2),
    secondQueueTownHallLevel: positiveInt,
    gateLevelsAboveTownHall: z.number().int().nonnegative(),
  }),
  storage: z
    .strictObject({
      baseCapacity: positiveInt,
      buildings: z.partialRecord(buildingId, storageBuilding),
    })
    .refine(({ buildings }) => {
      const stored = Object.values(buildings).flatMap((entry) => entry?.resources ?? []);
      return new Set(stored).size === stored.length;
    }, 'um recurso guardado por dois edifícios'),
  famine: z.strictObject({ productionMultiplier: ratio }),
  craft: z.strictObject({
    adaptationMs: positiveInt,
    // Quem está em adaptação nunca vale mais que um trabalhador adaptado.
    adaptationMultiplier: ratio.refine(({ num, den }) => num <= den, 'adaptação que rende mais'),
    experiencePerDay: positiveInt,
    experienceLossPerDay: positiveInt,
    maxExperience: positiveInt,
    masteryBonus: ratio,
    occupiedWorkersPerLevel: positiveInt,
  }),
  morale,
  winter: z.strictObject({ cold: z.strictObject({ productionMultiplier: ratio }) }),
  calendar: z.strictObject({
    dayMs: positiveInt,
    seasons: z
      .array(
        z.strictObject({
          id: z.enum(SEASON_IDS),
          label,
          article: z.enum(['a', 'o']),
          days: positiveInt,
          effects: seasonEffects,
        }),
      )
      .length(SEASON_IDS.length),
  }),
  settlement: z.strictObject({ nameMinLength: positiveInt, nameMaxLength: positiveInt }),
  objectives: z.strictObject({ maxActive: positiveInt }),
  difficulties: z
    .strictObject({ peasant: difficulty, lord: difficulty, ironKing: difficulty })
    .refine(
      (difficulties) => exactlyOneRecommended(Object.values(difficulties)),
      'exatamente uma dificuldade recomendada',
    ),
  paces: z
    .array(pace)
    .min(1)
    .refine(exactlyOneRecommended, 'exatamente um ritmo recomendado')
    .refine(
      (paces) => new Set(paces.map((entry) => entry.timeScale)).size === paces.length,
      'ritmos repetidos',
    ),
  council: z.strictObject({
    drawIntervalDays: positiveInt,
    maxPending: positiveInt,
    expiryRealMs: positiveInt,
  }),
  threat,
  raids,
  heroes,
  outposts: z.strictObject({
    cost: resourceAmounts,
    repairCost: z.strictObject({ wood: positiveInt, stone: positiveInt }),
    durationMs: positiveInt,
    limit: positiveInt,
    townHallLevel: positiveInt,
    ironPerHour: positiveInt,
    productionFactor: ratio,
    resources: z.strictObject({
      forest: z.literal('wood'),
      fields: z.literal('food'),
      hills: z.literal('stone'),
      ironVein: z.literal('iron'),
    }),
  }),
  chapel: z.strictObject({ morale: positiveInt, healingDuration: ratio, effectText: label }),
  tavern,
  expeditions,
  // Os ferimentos (ADR 0017, decisão 8): o grave dura mais que o leve.
  injuries: z
    .strictObject({
      durationMs: z.strictObject(
        Object.fromEntries(INJURY_SEVERITY_IDS.map((id) => [id, positiveInt])),
      ),
      harmWeight: positiveInt,
    })
    .refine(
      ({ durationMs }) => (durationMs.light ?? 0) < (durationMs.severe ?? 0),
      'ferimento leve que dura mais que o grave',
    ),
  equipment: z.strictObject({
    inventoryCap: positiveInt,
    wearPerExpedition: positiveInt,
    wearPerBattle: positiveInt,
    repair: z.strictObject({
      ironPerPoint: z.strictObject(
        Object.fromEntries(ITEM_RARITY_IDS.map((id) => [id, positiveInt])),
      ),
      msPerPoint: positiveInt,
    }),
  }),
  market,
  // Os Mestres (ADR 0018, decisão 18): o bônus é uma fração positiva, e o teto guarda ao menos um.
  masters: z.strictObject({
    bonus: ratio,
    maxPerBuilding: positiveInt,
    adaptationMs: positiveInt,
    rosterCap: positiveInt,
  }),
  smithy: z.strictObject({
    weaponsLabel: z.string().min(1),
    recipe: z.strictObject({ iron: positiveInt, wood: positiveInt }),
    perWeaponMs: positiveInt,
    speedPerLevel: ratio,
    batchMax: positiveInt,
  }),
  army: z.strictObject({
    campaign: z.strictObject({
      travelMs: positiveInt,
      campWall: positiveInt,
      minCommanders: positiveInt,
      campGarrison: z.strictObject(
        Object.fromEntries(
          SEASON_IDS.map((season) => [
            season,
            z
              .array(
                z.strictObject({
                  wing: z.enum(WING_IDS),
                  line: z.enum(LINE_IDS),
                  unit: z.enum(HORDE_UNIT_IDS),
                  count: positiveInt,
                }),
              )
              .min(1),
          ]),
        ),
      ),
      loot: resourceAmounts,
    }),
    capPerLevel: positiveInt,
    trainingSpeedPerLevel: ratio,
    batchMax: positiveInt,
    foodPerSoldierPerHour: ratio,
    formationsCap: positiveInt,
    postMax: positiveInt,
    postMaxFromLevel: z.strictObject({ level: positiveInt, max: positiveInt }),
    formationNameMinLength: positiveInt,
    formationNameMaxLength: positiveInt,
    reportsKept: positiveInt,
    militia: z.strictObject({
      maxShare: ratio,
      readyShare: ratio,
      unit: z.literal('militia'),
      takesDamage: ratio,
    }),
  }),
  score: z.strictObject({
    populationMax: nonNegInt,
    battlesWon: nonNegInt,
    expeditions: nonNegInt,
    expeditionLimit: positiveInt,
    cards: nonNegInt,
    siegeVictory: nonNegInt,
    siegeGlorious: nonNegInt,
    feat: nonNegInt,
  }),
  siege: z
    .strictObject({
      waveIntervalRealMs: positiveInt,
      waveYearFactors: HordeWaveYearFactorsSchema,
      wavePlaces: z.partialRecord(z.enum(HORDE_UNIT_IDS), positiveInt),
      fall: z.strictObject({
        resourcesLost: ratio,
        populationLost: ratio,
        buildingsDamaged: positiveInt,
        levelsLost: positiveInt,
      }),
      reconstruction: z.strictObject({ costFactor: ratio, days: positiveInt }),
      mourning: z.strictObject({ morale: z.number().int().negative(), days: positiveInt }),
      feast: z.strictObject({ morale: positiveInt, days: positiveInt }),
      aftermathRepairFactor: ratio,
    })
    .refine(
      ({ fall, reconstruction, aftermathRepairFactor }) =>
        [
          fall.resourcesLost,
          fall.populationLost,
          reconstruction.costFactor,
          aftermathRepairFactor,
        ].every(({ num, den }) => num > 0 && num < den),
      'perdas e descontos do cerco ficam estritamente entre zero e um',
    ),
  // A Horda que aprende e os presságios (ADR 0020, decisões 15 e 18).
  horde: z.strictObject({
    counterWeights: z.strictObject(
      Object.fromEntries(UNIT_IDS.map((id) => [id, nonNegInt])) as Record<
        (typeof UNIT_IDS)[number],
        typeof nonNegInt
      >,
    ),
    sabotage: z.strictObject({
      maxPerYear: positiveInt,
      waveReduction: ratio,
      alertIncrease: ratio,
      guardIncreasePerAttempt: ratio,
    }),
  }),
  omens: z
    .strictObject({
      chancePercent: positiveInt,
      perTowerLevelAbove1: nonNegInt,
      maxChancePercent: positiveInt,
      clarityByLevel: z.array(z.enum(['vague', 'partial', 'exact'])).min(1),
      kept: positiveInt,
      roundTo: positiveInt,
    })
    .refine(({ maxChancePercent }) => maxChancePercent <= 100, 'a chance não passa de 100')
    .refine(
      ({ chancePercent, maxChancePercent }) => chancePercent <= maxChancePercent,
      'a chance inicial cabe no teto',
    ),
  // A muralha (GDD §6.1 a §6.3; ADR 0020): a vida por ala em cada nível da Paliçada e o reparo.
  wall: z
    .strictObject({
      hpByLevel: z.array(positiveInt).min(1),
      repair: z.strictObject({
        stoneRatio: ratio,
        goldRatio: ratio,
        quarterMs: positiveInt,
      }),
    })
    .refine(
      ({ hpByLevel }) =>
        hpByLevel.every((hp, index) => index === 0 || hp > (hpByLevel[index - 1] ?? 0)),
      'a vida da muralha tem de crescer a cada nível',
    ),
  // A batalha (ADR 0019, decisão 11): a sorte é um intervalo de inteiros em torno de 100.
  battle: z
    .strictObject({
      maxRounds: positiveInt,
      previewRuns: positiveInt,
      previewEnemy: z
        .strictObject({
          units: z.strictObject({ light: positiveInt, medium: positiveInt }),
          shares: z.strictObject({
            left: z.strictObject({ front: nonNegInt, back: nonNegInt }),
            center: z.strictObject({ front: nonNegInt, back: nonNegInt }),
            right: z.strictObject({ front: nonNegInt, back: nonNegInt }),
          }),
        })
        .refine(
          ({ shares }) =>
            Object.values(shares).reduce((sum, wing) => sum + wing.front + wing.back, 0) === 100,
          'as partes dos postos da prévia somam 100',
        ),
      luck: z.strictObject({ min: positiveInt, max: positiveInt }),
      absorb: ratio,
      minDamage: ratio,
      flank: ratio,
      counter: ratio,
      shieldbearerShare: ratio,
      wall: z.strictObject({
        enemyRangedFactor: ratio,
        coverFactor: ratio,
        ignoresHalfShare: ratio,
      }),
      towers: z.strictObject({ fromLevel: positiveInt, damagePerLevel: positiveInt }),
      morale: z.strictObject({
        start: positiveInt,
        perSquad: positiveInt,
        perWing: positiveInt,
        perCommander: positiveInt,
        routAtOrBelow: positiveInt,
      }),
      undeadFactor: ratio,
      commanderXp: positiveInt,
      commanderXpShare: z.strictObject({ won: ratio, lost: ratio }),
      commanderInjury: z.strictObject({ severeAtLoss: ratio }),
    })
    .refine(({ luck }) => luck.min <= 100 && 100 <= luck.max, 'a sorte tem de conter 100')
    .refine(
      ({ morale }) => morale.routAtOrBelow < morale.start,
      'a debandada tem de ficar abaixo da moral inicial',
    ),
});

/**
 * Os números de jogo. O aviso da Torre é tempo real e o prazo da incursão sorteada, tempo de
 * jogo: em todo ritmo oferecido o aviso mais longo cabe nesse prazo. Ninguém avisa do que ainda
 * não foi sorteado.
 */
export const BalanceSchema = balanceFields
  // Até o nível 2 o aviso cabe no prazo da incursão sorteada em todo ritmo; do nível 3 em diante
  // ele pode passar dele (3, 4 e 5 h reais, ADR 0020, decisão 16): a incursão sorteada é avisada
  // na virada que a sorteia, e a antecedência a mais vale para as marcadas antes (as do roteiro).
  .refine(
    ({ paces, threat: { raidLeadMs, watchtowerLevels } }) =>
      paces.every(({ timeScale }) =>
        watchtowerLevels
          .slice(0, 2)
          .every((level) => level.warningRealMs * timeScale <= raidLeadMs),
      ),
    'aviso da Torre maior que o prazo da incursão em um ritmo oferecido',
  )
  // O festival é um efeito temporário da moral, e esses contam em viradas de dia.
  .refine(
    ({ calendar, tavern: { festival } }) => festival.durationMs % calendar.dayMs === 0,
    'festival que não dura um número inteiro de dias de jogo',
  )
  // O teto da lista de heróis nunca fica abaixo do que a Taverna no nível máximo contrata.
  .refine(
    ({ heroes, tavern: { offersByLevel, heroLimitPerLevel } }) =>
      heroes.limitBase + offersByLevel.length * heroLimitPerLevel <= heroes.rosterCap,
    'limite de contratação acima do teto da lista de heróis',
  );

const buildingSchema = (levels: number) =>
  z
    .strictObject({
      label,
      article: z.enum(['o', 'a', 'os', 'as']),
      baseCost: resourceAmounts,
      baseDurationMs: positiveInt,
      initialLevel: z.number().int().nonnegative(),
      maxLevel: z.number().int().min(levels),
      produces: resourceId.nullable(),
      requires: z.partialRecord(buildingId, positiveInt),
      // Entra depois de "já está no nível máximo.": uma frase inteira.
      maxLevelNote: label.regex(/^\p{Lu}.*\.$/u).optional(),
      levelTable: z
        .array(
          z.strictObject({
            level: positiveInt,
            label,
            cost: resourceAmounts,
            durationMs: positiveInt,
          }),
        )
        .min(1)
        .refine(
          (levels) =>
            levels.every(
              (entry, index) => index === 0 || entry.level === (levels[index - 1]?.level ?? 0) + 1,
            ),
          'níveis da tabela fora de sequência',
        )
        .optional(),
    })
    .refine((def) => def.maxLevel > def.initialLevel, 'nível máximo abaixo do inicial')
    .refine(
      (def) =>
        (def.levelTable ?? []).every(
          (entry) => entry.level > def.initialLevel + 1 && entry.level <= def.maxLevel,
        ),
      'nível de tabela fora do intervalo do edifício',
    );
export const BuildingSchema = buildingSchema(2);
/** A Academia é um banco e uma lareira: um nível só, e cresce com as lições. */
const SingleLevelBuildingSchema = buildingSchema(1);

export const BuildingsSchema = z.strictObject({
  townHall: BuildingSchema,
  farm: BuildingSchema,
  lumberMill: BuildingSchema,
  quarry: BuildingSchema,
  goldMine: BuildingSchema,
  housing: BuildingSchema,
  granary: BuildingSchema,
  warehouse: BuildingSchema,
  watchtower: BuildingSchema,
  palisade: BuildingSchema,
  tavern: BuildingSchema,
  guild: BuildingSchema,
  market: BuildingSchema,
  smithy: BuildingSchema,
  barracks: BuildingSchema,
  chapel: BuildingSchema,
  academy: SingleLevelBuildingSchema,
});

export const ObjectiveConditionSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('soldiersTrained'), count: positiveInt }),
  z.strictObject({ type: z.literal('formationSaved') }),
  z.strictObject({ type: z.literal('battleSimulated'), count: positiveInt }),
  z.strictObject({ type: z.literal('raidRepelled'), count: positiveInt }),
  z.strictObject({
    type: z.literal('workersAtLeast'),
    building: productionBuildingId,
    count: positiveInt,
  }),
  z.strictObject({ type: z.literal('constructionStarted'), building: buildingId }),
  z.strictObject({ type: z.literal('villagersRecruited'), count: positiveInt }),
  z.strictObject({ type: z.literal('buildingLevel'), building: buildingId, level: positiveInt }),
  z.strictObject({
    type: z.literal('anyBuildingLevel'),
    // Com um edifício só, a condição é `buildingLevel`.
    buildings: z
      .array(buildingId)
      .min(2)
      .refine((list) => new Set(list).size === list.length, 'edifício repetido'),
    level: positiveInt,
  }),
  z.strictObject({ type: z.literal('cardAnswered'), count: positiveInt }),
  z.strictObject({ type: z.literal('plannedAutoStart') }),
  z.strictObject({
    type: z.literal('seasonSurvived'),
    season: z.enum(SEASON_IDS),
    count: positiveInt,
  }),
  z.strictObject({ type: z.literal('heroCount'), count: positiveInt }),
  z.strictObject({
    type: z.literal('expeditionSent'),
    model: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
    count: positiveInt,
  }),
  z.strictObject({
    type: z.literal('tradeDone'),
    direction: z.literal('sell'),
    count: positiveInt,
  }),
  z.strictObject({ type: z.literal('crossroadsChosen'), count: positiveInt }),
  z.strictObject({
    type: z.literal('expeditionCompleted'),
    model: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
    count: positiveInt,
  }),
]);

export const ObjectiveSchema = z
  .strictObject({
    id: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
    // O título é a ação, sem ponto: entra na Crônica depois de "cumpriu-se um objetivo:".
    title: label.regex(/^\p{Lu}.*[^.]$/u),
    // O porquê é uma frase inteira: a tela a põe ao lado da recompensa.
    hint: label.regex(/^\p{Lu}.*\.$/u),
    condition: ObjectiveConditionSchema,
    reward: z.partialRecord(resourceId, positiveInt),
    // A moral de um objetivo é sempre um prêmio. O nome entra na conta da moral como um termo:
    // maiúscula, sem ponto.
    morale: z
      .strictObject({
        amount: positiveInt,
        durationDays: positiveInt,
        label: label.regex(/^\p{Lu}[^.{}]*$/u),
      })
      .optional(),
    // Entra depois de "Recompensa:" e ao lado de "+20 ouro": minúscula, sem ponto final.
    rewardText: label.regex(/^\p{Ll}.*[^.]$/u).optional(),
    // Um item do catálogo, dado ao arsenal.
    item: z.enum(ITEM_IDS).optional(),
    weapons: positiveInt.optional(),
    omen: z.literal(true).optional(),
    commanderXp: positiveInt.optional(),
  })
  .refine(
    (objective) =>
      Object.keys(objective.reward).length > 0 ||
      objective.morale !== undefined ||
      objective.item !== undefined ||
      objective.weapons !== undefined ||
      objective.omen !== undefined ||
      objective.commanderXp !== undefined ||
      objective.rewardText !== undefined,
    'objetivo sem recompensa',
  );

export const ObjectivesSchema = z
  .array(ObjectiveSchema)
  .min(1)
  .refine(
    (list) => new Set(list.map((objective) => objective.id)).size === list.length,
    'id de objetivo repetido',
  )
  // O nome do termo é o que distingue um efeito do outro na conta da moral.
  .refine((list) => {
    const labels = list.flatMap((objective) => objective.morale?.label ?? []);
    return new Set(labels).size === labels.length;
  }, 'dois objetivos com o mesmo nome de efeito de moral');

const placeholderPattern = /\{([^}]*)\}/g;
const knownPlaceholders: readonly string[] = CHRONICLE_PLACEHOLDERS;

const chronicleTemplate = label.refine(
  (template) =>
    [...template.matchAll(placeholderPattern)].every((match) =>
      knownPlaceholders.includes(match[1] ?? ''),
    ),
  'marcador desconhecido no modelo de frase',
);

export const ChronicleTemplatesSchema = z.strictObject(
  Object.fromEntries(EVENT_TYPES.map((type) => [type, chronicleTemplate])),
);

/** As frases da obra que ergue um edifício do zero: só para eventos que existem. */
export const FoundingTemplatesSchema = z.strictObject(
  Object.fromEntries(Object.keys(foundingTemplates).map((type) => [type, chronicleTemplate])),
);

/** As frases da recompensa cortada no limite do depósito: só para eventos que existem. */
export const CutRewardTemplatesSchema = z.strictObject(
  Object.fromEntries(Object.keys(cutRewardTemplates).map((type) => [type, chronicleTemplate])),
);

/** As frases do fim do soldo em atraso, uma por motivo. */
export const WageArrearsReliefsSchema = z.strictObject(
  Object.fromEntries(Object.keys(wageArrearsReliefs).map((reason) => [reason, chronicleTemplate])),
);

/**
 * As frases do Mercado: a compra e a venda dizem quanto, de quê e por quanto ouro; o preço que
 * cruza uma marca diz de que recurso fala.
 */
export const MarketTemplatesSchema = z.strictObject(
  Object.fromEntries(
    Object.keys(marketTemplates).map((key) => [
      key,
      chronicleTemplate.refine(
        (template) =>
          template.includes('{recurso}') &&
          (key === 'high' ||
            key === 'low' ||
            (template.includes('{quantidade}') && template.includes('{preco}'))),
        'frase do Mercado sem o que promete',
      ),
    ]),
  ),
);

/**
 * As frases das caravanas que mudam com o caso: todas dizem a carga e o destino; as da escolta,
 * quem escolta; a da chegada, por quanto ouro.
 */
export const CaravanTemplatesSchema = z.strictObject(
  Object.fromEntries(
    Object.keys(caravanTemplates).map((key) => [
      key,
      chronicleTemplate.refine(
        (template) =>
          ['{quantidade}', '{recurso}', '{destino}', '{heroi}'].every((marker) =>
            template.includes(marker),
          ) &&
          (key !== 'escortedArrival' || template.includes('{preco}')),
        'frase de caravana sem o que promete',
      ),
    ]),
  ),
);

/** As frases das caravanas na tela: nenhum número de regra escrito, só lacunas. */
export const CaravanTextsSchema = z.strictObject(
  Object.fromEntries(Object.keys(caravanTexts).map((key) => [key, label.regex(/^[^0-9]*$/)])),
);

/** As frases dos Mestres que mudam com o caso: todas dizem de quem falam. */
export const MasterTemplatesSchema = z.strictObject(
  Object.fromEntries(
    Object.keys(masterTemplates).map((key) => [
      key,
      chronicleTemplate.refine(
        (template) => template.includes('{mestre}'),
        'frase de Mestre sem o Mestre',
      ),
    ]),
  ),
);

/** As frases dos Mestres na tela: nenhum número de regra escrito, só lacunas. */
export const MasterTextsSchema = z.strictObject(
  Object.fromEntries(Object.keys(masterTexts).map((key) => [key, label.regex(/^[^0-9]*$/)])),
);

/**
 * A ficha dos Mestres: um por id, com nome, tratamento e ofício de origem; a frase da origem
 * entra depois do nome, em minúscula e sem ponto.
 */
export const MastersSchema = z.strictObject(
  Object.fromEntries(
    MASTER_IDS.map((id) => [
      id,
      z.strictObject({
        name: label,
        gender: z.enum(HERO_GENDER_IDS),
        origin: z.enum(PRODUCTION_BUILDING_IDS),
        originText: label.regex(/^\p{Ll}[^.{}0-9]*$/u),
      }),
    ]),
  ),
);

/**
 * Quem trabalha em cada edifício produtivo e o que se diz deles: os dois entram no meio de uma
 * frase, em minúscula e sem ponto.
 */
const midSentence = label.regex(/^\p{Ll}[^.{}]*$/u);
export const CraftGuildsSchema = z.strictObject(
  Object.fromEntries(
    PRODUCTION_BUILDING_IDS.map((id) => [
      id,
      z.strictObject({ artisans: midSentence, artisan: midSentence, feat: midSentence }),
    ]),
  ),
);

/** Quem parte sem ofício: entra no meio da frase, como os de `craftGuilds`. */
export const IdleVillagerSchema = midSentence;

/** As frases da mudança de faixa da moral: uma por faixa de chegada e por sentido. */
export const MoraleBandTemplatesSchema = z.strictObject(
  Object.fromEntries(
    MORALE_BAND_IDS.map((id) => [
      id,
      z.strictObject({ rose: chronicleTemplate.optional(), fell: chronicleTemplate.optional() }),
    ]),
  ),
);

/**
 * As frases da Ameaça que cruza uma marca, com o número dela como chave: a da primeira vez e a
 * de quando ela volta depois de uma incursão a derrubar, que não podem ser iguais.
 */
export const ThreatMarkTemplatesSchema = z.record(
  z.string().regex(/^[1-9]\d*$/),
  z
    .strictObject({ first: chronicleTemplate, again: chronicleTemplate })
    .refine(({ first, again }) => first !== again, 'a marca cruzada de novo repete a frase'),
);

/**
 * As frases das incursões, por inimigo. As que abrem a linha levam a data; as que vêm depois
 * (o desfecho e o conselho) são frases inteiras, com maiúscula e ponto, e não repetem a data.
 */
const datedTemplate = chronicleTemplate.regex(/^No \{dia\}º dia \{daEstacao\}, .*\.$/);
/** A frase de `mapRevealed` para expedições: leva data e o nome da expedição. */
export const ExpeditionMapTemplateSchema = datedTemplate.refine(
  (template) => template.includes('{expedicao}'),
  'frase do mapa sem a expedição',
);
/** A frase de `sanctuaryExplored` quando o feudo já possui todas as relíquias. */
export const SanctuaryConsolationTemplateSchema = datedTemplate.refine(
  (template) => template.includes('{feudo}') && template.includes('{quantidade}'),
  'frase de consolo do Santuário sem feudo ou quantidade',
);
const followingSentence = chronicleTemplate
  .regex(/^\p{Lu}.*\.$/u)
  .refine((template) => !template.includes('{dia}'), 'frase de continuação com data');
export const RaidTemplatesSchema = z.strictObject(
  Object.fromEntries(
    ENEMY_IDS.map((enemy) => [
      enemy,
      z.strictObject({
        howl: z.strictObject({ unwatched: datedTemplate, watched: datedTemplate }),
        announced: z.strictObject({
          warned: datedTemplate,
          // O aviso que distingue o tamanho o diz.
          sized: datedTemplate.refine((template) => template.includes('{bando}'), 'sem {bando}'),
        }),
        arrival: z.strictObject({
          unwarned: datedTemplate,
          warned: datedTemplate,
          sized: datedTemplate.refine((template) => template.includes('{bando}'), 'sem {bando}'),
        }),
        outcome: z.strictObject({
          held: followingSentence,
          // A incursão que passa diz o que custou.
          breached: followingSentence.refine((t) => t.includes('{perda}'), 'sem {perda}'),
          open: followingSentence.refine((t) => t.includes('{perda}'), 'sem {perda}'),
          emptyHanded: followingSentence,
        }),
        advice: z.strictObject({
          build: followingSentence,
          upgrade: followingSentence.refine((t) => t.includes('{nivel}'), 'sem {nivel}'),
        }),
      }),
    ]),
  ),
);

/** As frases de quem se fere e de quem sara: com ofício e sem ofício, todas com {aldeao}. */
const injuryTemplate = datedTemplate.refine((t) => t.includes('{aldeao}'), 'sem {aldeao}');
export const InjuryTemplatesSchema = z.strictObject(
  Object.fromEntries(
    Object.keys(injuryTemplates).map((type) => [
      type,
      z.strictObject({ worker: injuryTemplate, idle: injuryTemplate }),
    ]),
  ),
);

/** O que um ataque custa em gente: entra no fim de uma lista, em minúscula e sem ponto. */
export const InjuredLossSchema = z.strictObject({
  one: label.regex(/^\p{Ll}[^.{}]*$/u),
  many: label.regex(/^\{quantidade\} \p{Ll}[^.{}]*$/u),
});

/** Os tipos de tile: rótulo, artigo e o inimigo que mora nele. */
export const TileTypesSchema = z.strictObject(
  Object.fromEntries(
    TILE_TYPE_IDS.map((id) => [
      id,
      z.strictObject({
        label,
        article: z.enum(['o', 'a']),
        enemy: z.enum(ENEMY_IDS),
        threatPerDay: z.number().int().nonnegative().optional(),
      }),
    ]),
  ),
);

/** Os tiles com que um feudo nasce: ids únicos, de tipos que existem. */
export const StartingTilesSchema = z
  .array(
    z.strictObject({
      id: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
      type: z.enum(TILE_TYPE_IDS),
      threatActive: z.boolean(),
    }),
  )
  .refine(
    (tiles) => new Set(tiles.map((tile) => tile.id)).size === tiles.length,
    'tiles com o mesmo id',
  );

/** Os inimigos: o nome e o que os vigias dizem de cada tamanho, tudo para o meio da frase. */
export const EnemiesSchema = z.strictObject(
  Object.fromEntries(
    ENEMY_IDS.map((id) => [
      id,
      z.strictObject({
        label: midSentence,
        sizes: z.strictObject(Object.fromEntries(RAID_SIZE_IDS.map((size) => [size, midSentence]))),
      }),
    ]),
  ),
);

/** Os tamanhos de incursão, como as frases os chamam em geral: no plural e em minúscula. */
export const RaidSizesSchema = z.strictObject(
  Object.fromEntries(RAID_SIZE_IDS.map((size) => [size, z.strictObject({ plural: midSentence })])),
);

/** As classes de herói: o nome e os seis atributos-base, inteiros e positivos. */
export const HeroClassesSchema = z.strictObject(
  Object.fromEntries(
    HERO_CLASS_IDS.map((id) => [
      id,
      z.strictObject({
        label,
        labelFeminine: label,
        attributes: z.strictObject(
          Object.fromEntries(HERO_ATTRIBUTE_IDS.map((attribute) => [attribute, positiveInt])),
        ),
        // A aura de comandante (GDD §10.1; V4D-T3.1), em frações e inteiros.
        aura: z.discriminatedUnion('kind', [
          z.strictObject({ kind: z.literal('defense'), ratio }),
          z.strictObject({ kind: z.literal('ranged'), ratio }),
          z.strictObject({
            kind: z.literal('area'),
            everyRounds: positiveInt,
            damage: positiveInt,
          }),
          z.strictObject({
            kind: z.literal('heal'),
            everyRounds: positiveInt,
            heal: ratio,
            morale: positiveInt,
          }),
        ]),
        // Sem número escrito: os da aura entram pelos marcadores.
        commanderText: z
          .string()
          .min(1)
          .regex(/^[^\d]*$/, 'a frase não escreve número'),
      }),
    ]),
  ),
);

/**
 * Os traços: o nome, uma frase inteira sem números (o número de um efeito mora no campo dele, e
 * a frase não o repete) e só os efeitos que a versão usa.
 */
export const HeroTraitsSchema = z.strictObject(
  Object.fromEntries(
    HERO_TRAIT_IDS.map((id) => [
      id,
      z.strictObject({
        label,
        labelFeminine: label,
        text: label.regex(/^\p{Lu}[^0-9{}]*\.$/u),
        effects: z.strictObject({
          loyalInArrears: z.literal(true).optional(),
          // Um desconto: nunca encarece.
          tavernPrice: ratio
            .refine(({ num, den }) => num <= den, 'desconto que encarece')
            .optional(),
          morale: positiveInt.optional(),
          // Um traço que rende mais em uma Postura: nunca rende menos.
          expeditionPower: z
            .strictObject({
              posture: z.enum(POSTURE_IDS),
              ratio: ratio.refine(({ num, den }) => num >= den, 'traço que tira poder'),
            })
            .optional(),
          harmWeight: positiveInt.optional(),
          dodgesSetbackIn: z.array(z.enum(EXPEDITION_NODE_KINDS)).min(1).optional(),
          // O Ganancioso traz mais, e a chance de perder o saque do nó é uma chance, não certeza.
          greed: z
            .strictObject({
              ratio: ratio.refine(({ num, den }) => num >= den, 'traço que diminui o saque'),
              lossPercent: positiveInt.max(99),
            })
            .optional(),
          revealsOnSetback: z.literal(true).optional(),
        }),
      }),
    ]),
  ),
);

/** Como a explicação do poder chama cada atributo: no meio de uma conta, em minúscula. */
export const HeroAttributesSchema = z.strictObject(
  Object.fromEntries(
    HERO_ATTRIBUTE_IDS.map((id) => [
      id,
      z.strictObject({ label: label.regex(/^\p{Ll}[^.{}]*$/u) }),
    ]),
  ),
);

/** Como a ficha diz o que o herói está fazendo: um rótulo por estado. */
export const HeroStatusesSchema = z.strictObject(
  Object.fromEntries(HERO_STATUS_IDS.map((id) => [id, z.strictObject({ label })])),
);

/**
 * Os heróis com nome próprio: um nome sem números, a forma de tratamento, uma classe e traços
 * que existem (sem repetir) e, se houver, a frase da chegada, que diz o nome dele.
 */
export const NamedHeroesSchema = z.strictObject(
  Object.fromEntries(
    NAMED_HERO_IDS.map((id) => [
      id,
      z.strictObject({
        name: label.regex(/^\p{Lu}[^0-9{}.]*$/u),
        gender: z.enum(HERO_GENDER_IDS),
        classId: z.enum(HERO_CLASS_IDS),
        level: positiveInt,
        traits: z
          .array(z.enum(HERO_TRAIT_IDS))
          .refine((traits) => new Set(traits).size === traits.length, 'traço repetido'),
        arrival: chronicleTemplate
          .refine((template) => template.includes('{heroi}'), 'a chegada não diz quem chegou')
          .optional(),
      }),
    ]),
  ),
);

/**
 * Os modelos de candidato da Taverna, na ordem de `TAVERN_CANDIDATE_IDS`: classe e traços que
 * existem (um ou dois, sem repetir), peso inteiro e preço fixo na faixa da decisão 4 do ADR
 * 0017 (de 80 a 300 de ouro).
 */
export const TavernCandidatesSchema = z
  .array(
    z.strictObject({
      id: z.enum(TAVERN_CANDIDATE_IDS),
      classId: z.enum(HERO_CLASS_IDS),
      traits: z
        .array(z.enum(HERO_TRAIT_IDS))
        .min(1)
        .max(2)
        .refine((traits) => new Set(traits).size === traits.length, 'traço repetido'),
      level: positiveInt,
      weight: positiveInt,
      price: positiveInt.min(80).max(300),
    }),
  )
  .refine(
    (list) =>
      list.length === TAVERN_CANDIDATE_IDS.length &&
      list.every((entry, index) => entry.id === TAVERN_CANDIDATE_IDS[index]),
    'modelos fora da ordem de TAVERN_CANDIDATE_IDS',
  );

/** Os nomes dos candidatos: um nome próprio sem números e a forma de tratamento; nenhum repetido. */
export const HeroNamesSchema = z
  .array(
    z.strictObject({
      name: label.regex(/^\p{Lu}[^0-9{}.]*$/u),
      gender: z.enum(HERO_GENDER_IDS),
    }),
  )
  .min(1)
  .refine((list) => new Set(list.map((entry) => entry.name)).size === list.length, 'nome repetido');

const identifier = z.string().regex(/^[a-z][A-Za-z0-9]*$/);
/** Uma flag: identificadores separados por ponto, o primeiro sendo a cadeia: `commonGranary.open`. */
const flag = z.string().regex(/^[a-z][A-Za-z0-9]*(\.[a-z][A-Za-z0-9]*)+$/);
const nonZeroInt = z
  .number()
  .int()
  .refine((value) => value !== 0, 'zero não é efeito');

const CouncilImmediateEffectSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('smithySpeed'), factor: ratio, durationDays: positiveInt }),
  z.strictObject({ type: z.literal('smithyBatch'), extra: positiveInt, durationDays: positiveInt }),
  z.strictObject({ type: z.literal('addItem'), itemId: z.enum(ITEM_IDS) }),
  z.strictObject({ type: z.literal('addWeapons'), amount: positiveInt }),
  z.strictObject({ type: z.literal('trainBoost'), factor: ratio }),
  z.strictObject({
    type: z.literal('startBuilding'),
    building: buildingId,
    level: positiveInt,
    discount: ratio,
  }),
  z.strictObject({
    type: z.literal('omen'),
    wave: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    clarity: z.union([z.literal(1), z.literal(3), z.literal(5)]),
  }),
  z.strictObject({ type: z.literal('threat'), delta: nonZeroInt }),
  z.strictObject({
    type: z.literal('scheduleRaid'),
    kind: z.literal('weak'),
    afterMs: positiveInt,
  }),
  z.strictObject({ type: z.literal('repairWall'), discount: ratio }),
  z.strictObject({ type: z.literal('healWall'), fraction: ratio }),
  z.strictObject({ type: z.literal('revealRaid') }),
  z.strictObject({ type: z.literal('repairDiscount'), points: positiveInt.max(100) }),
  z.strictObject({ type: z.literal('militiaReady') }),
  z.strictObject({
    type: z.literal('unlockExpedition'),
    modelId: z.enum(EXPEDITION_MODEL_IDS),
    forDays: positiveInt,
  }),
  z.strictObject({ type: z.literal('tavernExtraOffer') }),
  z.strictObject({ type: z.literal('injureHero'), kind: z.literal('light') }),
  z.strictObject({ type: z.literal('healHero'), mode: z.enum(['full', 'half']) }),
  z.strictObject({
    type: z.literal('resources'),
    amounts: z
      .partialRecord(resourceId, nonZeroInt)
      .refine((amounts) => Object.keys(amounts).length > 0, 'ao menos um recurso'),
  }),
  z.strictObject({
    type: z.literal('resourcesPercent'),
    resource: resourceId.exclude(['iron']),
    ratio: z
      .strictObject({ num: nonZeroInt, den: positiveInt })
      .refine(({ num, den }) => Math.abs(num) <= den, 'fração acima de um estoque'),
  }),
  z.strictObject({
    type: z.literal('marketPrice'),
    resources: z
      .array(z.enum(MARKET_RESOURCE_IDS))
      .min(1)
      .refine((ids) => new Set(ids).size === ids.length, 'recurso repetido'),
    factor: z.strictObject({ num: positiveInt, den: positiveInt }),
    durationDays: positiveInt,
  }),
  z.strictObject({ type: z.literal('morale'), amount: nonZeroInt, durationDays: positiveInt }),
  z.strictObject({ type: z.literal('setFlag'), flag }),
  z.strictObject({ type: z.literal('clearFlag'), flag }),
  z.strictObject({
    type: z.literal('scheduleCard'),
    cardId: identifier,
    afterDays: positiveInt,
    ifFlags: z.array(flag).min(1).optional(),
  }),
  z.strictObject({
    type: z.literal('addHero'),
    heroId: z.enum(NAMED_HERO_IDS),
    afterDays: positiveInt.optional(),
  }),
  z.strictObject({
    type: z.literal('addMaster'),
    masterId: z.enum(MASTER_IDS),
    ifFlags: z.array(flag).min(1).optional(),
  }),
  z.strictObject({
    type: z.literal('revealDestination'),
    modelId: z.enum(EXPEDITION_MODEL_IDS).optional(),
  }),
  z.strictObject({
    type: z.literal('addSoldiers'),
    unit: z.enum(UNIT_IDS),
    amount: positiveInt,
    fromPopulation: z.literal(false).optional(),
  }),
]);

const rollChance = z
  .strictObject({ num: positiveInt, den: positiveInt })
  .refine(({ num, den }) => num <= den, 'chance acima de um');
const rollOutcome = z.strictObject({
  // Um risco aplica estoque, moral ou ferimento leve; o ramo bom pode não ter efeito (§7.5).
  effects: z
    .array(CouncilImmediateEffectSchema)
    .refine(
      (list) =>
        list.every((effect) =>
          ['resources', 'resourcesPercent', 'morale', 'injureHero'].includes(effect.type),
        ),
      'efeito fora do desfecho de risco',
    ),
  chronicle: chronicleTemplate,
});
export const CouncilEffectSchema = z.union([
  CouncilImmediateEffectSchema,
  z.strictObject({
    type: z.literal('rollEffect'),
    chance: rollChance,
    withHeroClass: z
      .strictObject({ heroClass: z.enum(HERO_CLASS_IDS), chance: rollChance })
      .optional(),
    onHit: rollOutcome,
    onMiss: rollOutcome,
  }),
]);

const effects = z
  .array(CouncilEffectSchema)
  // Dois efeitos de moral na mesma lista seriam um só com a soma, e a explicação diria dois.
  .refine(
    (list) => list.filter((effect) => effect.type === 'morale').length <= 1,
    'mais de um efeito de moral na mesma lista',
  );

/** Uma frase de pista ou de situação: começa em maiúscula e termina com ponto. */
const sentence = label.regex(/^(?:\p{Lu}|\{heroi\}).*[.!?]$/su);
const sentenceCount = (text: string) => text.split(/[.!?]+(?:\s+|$)/u).filter(Boolean).length;

const givesHero = (list: ReadonlyArray<{ type: string }>) =>
  list.filter((effect) => effect.type === 'addHero').length;

/** Verbo no infinitivo, sem números: o rótulo de uma opção, em carta ou em história. */
const INFINITIVE_LABEL =
  /^(?:Ir|\p{Lu}\p{Ll}*(?:(?:ar|er|ir|or|ôr)(?:-lhe)?|[áêíô]-(?:lo|la|los|las)))(?:\s[^\d.]*)?$/u;

export const CouncilOptionSchema = z
  .strictObject({
    id: identifier,
    // Verbo no infinitivo, sem números: o custo aparece ao lado, e não pode haver dois lugares
    // dizendo o mesmo número.
    label: label.refine(
      (value) =>
        value === 'Erguer a Torre de Vigia ao Nv3' ||
        value === 'Não dar importância' ||
        INFINITIVE_LABEL.test(value),
      'verbo no infinitivo, sem números',
    ),
    requires: z
      .strictObject({
        building: buildingId.optional(),
        buildings: z.partialRecord(buildingId, positiveInt).optional(),
        flags: z.array(flag).min(1).optional(),
        undiscovered: z.enum(EXPEDITION_MODEL_IDS).optional(),
        heroTrait: z.enum(HERO_TRAIT_IDS).optional(),
        minSoldiers: positiveInt.optional(),
        resources: resourceAmounts.optional(),
        soldierRoom: positiveInt.optional(),
        rosterRoom: z.literal(true).optional(),
        heroPresent: positiveInt.optional(),
        armyRoom: positiveInt.optional(),
        training: z.literal(true).optional(),
        commanderTrait: z.enum(HERO_TRAIT_IDS).optional(),
        siegeCasualties: z.literal(true).optional(),
        siegeWon: z.literal(true).optional(),
      })
      .refine((requires) => Object.keys(requires).length > 0, 'requisito vazio')
      .optional(),
    cost: resourceAmounts.optional(),
    weaponsCost: positiveInt.optional(),
    effects,
    hint: sentence,
    hidden: z
      .strictObject({
        afterDays: positiveInt,
        effects: effects.min(1),
        chronicle: chronicleTemplate,
      })
      .optional(),
    chronicle: chronicleTemplate,
    expiredChronicle: chronicleTemplate.optional(),
  })
  .superRefine((option, context) => {
    // Um herói de carta é recompensa, nunca compra: a opção que o dá não cobra nem exige nada
    // (GDD §9.1: "o primeiro herói chega grátis"). E a promessa não é segredo: nunca vem
    // escondida. Um herói por opção.
    const known = givesHero(option.effects);
    if (
      option.effects.filter((effect) => effect.type === 'rollEffect').length > 1 ||
      (option.hidden !== undefined &&
        option.effects.some((effect) => effect.type === 'rollEffect')) ||
      (option.hidden?.effects ?? []).some((effect) => effect.type === 'rollEffect')
    ) {
      context.addIssue({
        code: 'custom',
        message: 'um risco conhecido por opção, sem efeito escondido junto',
      });
    }
    if (known > 1) {
      context.addIssue({ code: 'custom', message: 'mais de um herói na mesma opção' });
    }
    // Um herói que o senhor contrata por um preço (docs/content-v0.4.md, 10.4) traz o custo e a
    // vaga na lista de heróis; sem custo, a opção não exige nada, nem a vaga: o herói espera.
    if (known > 0 && option.cost === undefined && option.requires !== undefined) {
      context.addIssue({ code: 'custom', message: 'herói de carta sem custo com requisito' });
    }
    if ((option.hidden?.effects ?? []).some((effect) => effect.type === 'addMaster')) {
      context.addIssue({ code: 'custom', message: 'Mestre de carta em efeito escondido' });
    }
    if (givesHero(option.hidden?.effects ?? []) > 0) {
      context.addIssue({ code: 'custom', message: 'herói de carta em efeito escondido' });
    }
  });

const moralRange = z
  .tuple([z.number().int().nonnegative(), z.number().int().nonnegative()])
  .refine(([min, max]) => min <= max, 'faixa de moral invertida');

export const CouncilCardSchema = z
  .strictObject({
    id: identifier,
    title: label,
    // A contagem é validada abaixo, com exceção nominal para os corvos aprovados (§10.2).
    text: sentence,
    weight: z.number().int().nonnegative(),
    recurring: z.boolean().optional(),
    requires: z
      .strictObject({
        seasons: z.array(z.enum(SEASON_IDS)).min(1).optional(),
        minDay: positiveInt.optional(),
        buildings: z.partialRecord(buildingId, positiveInt).optional(),
        flags: z.array(flag).min(1).optional(),
        notFlags: z.array(flag).min(1).optional(),
        moralRange: moralRange.optional(),
        undiscovered: z.union([z.literal(true), z.enum(EXPEDITION_MODEL_IDS)]).optional(),
        resourcesAbove: resourceAmounts.optional(),
        heroPresent: positiveInt.max(2).optional(),
        injuredHero: z.literal(true).optional(),
        tile: z.enum(TILE_TYPE_IDS).optional(),
        clearedTiles: z.array(z.enum(TILE_TYPE_IDS)).min(1).optional(),
        wallDamaged: z.literal(true).optional(),
        activeRaid: z.literal(true).optional(),
        phase: z.literal('aftermath').optional(),
        armyRoom: positiveInt.optional(),
      })
      .refine((requires) => Object.keys(requires).length > 0, 'requisito vazio')
      .optional(),
    scripted: z
      .union([
        z.strictObject({ atGameDay: positiveInt }),
        z.strictObject({ onHallLevel: positiveInt }),
        z.strictObject({ atSeasonStart: z.enum(SEASON_IDS), year: positiveInt }),
        z.strictObject({ atSeasonEnd: z.enum(SEASON_IDS), year: positiveInt }),
        z.strictObject({ beforeSiege: z.literal(true) }),
      ])
      .optional(),
    autoResolve: z.strictObject(
      Object.fromEntries(DIFFICULTY_IDS.map((id) => [id, identifier])) as Record<
        (typeof DIFFICULTY_IDS)[number],
        typeof identifier
      >,
    ),
    autoResolveIfUnlocked: identifier.optional(),
    options: z.array(CouncilOptionSchema).min(2).max(4),
    variants: z
      .array(
        z.strictObject({
          flag,
          text: sentence.refine((text) => {
            const count = sentenceCount(text);
            return count >= 2 && count <= 4;
          }, 'a situação tem de 2 a 4 frases'),
          arrival: chronicleTemplate.optional(),
        }),
      )
      .min(1)
      .optional(),
    arrival: chronicleTemplate.optional(),
  })
  .superRefine((card, context) => {
    // V4H-T2: preservar as fichas aprovadas; as demais cartas mantêm os limites editoriais.
    const count = sentenceCount(card.text);
    if (count < 2 || count > (card.id === 'northernCrows' ? 5 : 4)) {
      context.addIssue({
        code: 'custom',
        message: 'a situação tem de 2 a 4 frases',
        path: ['text'],
      });
    }
    if (card.options.length > 3 && card.id !== 'afterTheStorm') {
      context.addIssue({
        code: 'custom',
        message: 'quatro opções só no Rescaldo aprovado',
        path: ['options'],
      });
    }
    for (const option of card.options) {
      if (
        ['Erguer a Torre de Vigia ao Nv3', 'Não dar importância'].includes(option.label) &&
        card.id !== 'northernCrows'
      ) {
        context.addIssue({
          code: 'custom',
          message: 'exceção editorial exclusiva dos corvos',
          path: ['options'],
        });
      }
    }
    const ids = card.options.map((option) => option.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: 'custom', message: 'opções com o mesmo id', path: ['options'] });
    }
    // A opção que o conselho aplica sozinho existe e não cobra nada: a expiração nunca tira do
    // jogador o que ele não tem (ADR 0014, decisão 9).
    for (const difficulty of DIFFICULTY_IDS) {
      const option = card.options.find((entry) => entry.id === card.autoResolve[difficulty]);
      const path = ['autoResolve', difficulty];
      if (option === undefined) {
        context.addIssue({ code: 'custom', message: 'opção automática inexistente', path });
      } else if (
        option.cost !== undefined ||
        option.weaponsCost !== undefined ||
        option.requires !== undefined
      ) {
        context.addIssue({
          code: 'custom',
          message: 'opção automática com custo ou requisito',
          path,
        });
      }
    }
    // A que o conselho aplica quando o feudo já tem o que ela exige: existe, exige algo (sem
    // requisito ela seria só mais uma automática) e também não cobra nada.
    if (card.autoResolveIfUnlocked !== undefined) {
      const option = card.options.find((entry) => entry.id === card.autoResolveIfUnlocked);
      const path = ['autoResolveIfUnlocked'];
      if (option === undefined) {
        context.addIssue({ code: 'custom', message: 'opção automática inexistente', path });
      } else if (option.requires === undefined || option.cost !== undefined) {
        context.addIssue({
          code: 'custom',
          message: 'opção automática destrancada sem requisito ou com custo',
          path,
        });
      }
    }
  });

/**
 * O catálogo inteiro: além de cada carta, o que só se vê olhando todas. Ids únicos; toda flag
 * exigida, proibida, lembrada ou apagada tem quem a grave; toda continuação aponta para uma
 * carta que existe; e toda carta de peso zero tem como chegar (uma continuação ou um roteiro).
 */
export const CouncilCatalogSchema = z.array(CouncilCardSchema).superRefine((cards, context) => {
  const ids = cards.map((card) => card.id);
  ids.forEach((id, index) => {
    if (ids.indexOf(id) !== index) {
      context.addIssue({ code: 'custom', message: `carta repetida: ${id}`, path: [index, 'id'] });
    }
  });
  const everyEffect = cards.flatMap((card) =>
    card.options.flatMap((option) => [...option.effects, ...(option.hidden?.effects ?? [])]),
  );
  const written = new Set(
    everyEffect.flatMap((effect) =>
      effect.type === 'setFlag'
        ? [effect.flag]
        : effect.type === 'unlockExpedition' && effect.modelId === 'whiteWolfHunt'
          ? ['whiteWolf.slain']
          : [],
    ),
  );
  const scheduled = new Set(
    everyEffect.flatMap((effect) => (effect.type === 'scheduleCard' ? [effect.cardId] : [])),
  );
  cards.forEach((card, index) => {
    const read = [
      ...(card.requires?.flags ?? []),
      ...(card.requires?.notFlags ?? []),
      ...(card.variants ?? []).map((variant) => variant.flag),
      ...card.options.flatMap((option) =>
        [...option.effects, ...(option.hidden?.effects ?? [])].flatMap((effect) =>
          effect.type === 'clearFlag'
            ? [effect.flag]
            : effect.type === 'addMaster' || effect.type === 'scheduleCard'
              ? (effect.ifFlags ?? [])
              : [],
        ),
      ),
      ...card.options.flatMap((option) => option.requires?.flags ?? []),
    ];
    for (const name of read) {
      if (!written.has(name)) {
        context.addIssue({
          code: 'custom',
          message: `flag que ninguém grava: ${name}`,
          path: [index],
        });
      }
    }
    for (const option of card.options) {
      for (const effect of [...option.effects, ...(option.hidden?.effects ?? [])]) {
        if (effect.type === 'scheduleCard' && !ids.includes(effect.cardId)) {
          context.addIssue({
            code: 'custom',
            message: `continuação para uma carta que não existe: ${effect.cardId}`,
            path: [index, 'options'],
          });
        }
      }
    }
    if (card.weight === 0 && card.scripted === undefined && !scheduled.has(card.id)) {
      context.addIssue({
        code: 'custom',
        message: `carta sem peso e sem quem a agende: ${card.id}`,
        path: [index, 'weight'],
      });
    }
  });
});

export { COUNCIL_EFFECT_TYPES, EVENT_TYPES, OBJECTIVE_CONDITION_TYPES };

/** O título de um nó, de uma opção ou de um modelo: começa em maiúscula, sem ponto nem lacuna. */
const expeditionTitle = label.regex(/^\p{Lu}[^.{}]*$/u);
/** Uma frase inteira da Crônica: começa em maiúscula, termina em ponto e só usa marcadores conhecidos. */
const expeditionSentence = chronicleTemplate.regex(/^\p{Lu}.*\.$/u);
/** Uma frase inteira sem lacuna nem número: o que a tela diz de uma encruzilhada ou de um caminho. */
const expeditionProse = label.regex(/^\p{Lu}[^0-9{}]*\.$/u);

/**
 * O que um nó rende: recursos, cada um com uma faixa em ordem; um item, com uma chance de
 * verdade e uma lista sem repetição; a revelação de um destino; a limpeza de um tile; a
 * libertação de um cativo. Ao menos uma coisa. Nada de versão futura cabe aqui.
 */
const expeditionReward = z
  .strictObject({
    resources: z
      .partialRecord(
        resourceId,
        z
          .strictObject({ min: positiveInt, max: positiveInt })
          .refine(({ min, max }) => min <= max, 'faixa de saque fora de ordem'),
      )
      .refine((amounts) => Object.keys(amounts).length > 0, 'saque sem recurso nenhum')
      .optional(),
    item: z
      .strictObject({
        chance: ratio.refine(({ num, den }) => num <= den, 'chance acima de 1'),
        from: z
          .array(z.enum(ITEM_IDS))
          .min(1)
          .refine((list) => new Set(list).size === list.length, 'item repetido na lista'),
      })
      .optional(),
    relic: z
      .strictObject({
        from: z
          .array(z.enum(RELIC_IDS))
          .min(1)
          .refine((ids) => new Set(ids).size === ids.length, 'relíquia repetida na lista'),
        consolationGold: positiveInt,
      })
      .optional(),
    reveals: z.enum(EXPEDITION_MODEL_IDS).optional(),
    clearsTile: identifier.optional(),
    rescues: z.literal(true).optional(),
    master: z
      .strictObject({
        id: z.enum(MASTER_IDS),
        chance: ratio.refine(({ num, den }) => num <= den, 'chance acima de 1'),
      })
      .optional(),
    weakensWave: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    revealsWave: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  })
  .refine((reward) => Object.keys(reward).length > 0, 'recompensa sem nada')
  .refine(
    (reward) => reward.item === undefined || reward.relic === undefined,
    'um nó só pode registrar um achado: item ou relíquia',
  );

const expeditionTrial = z.strictObject({
  difficulty: positiveInt,
  xp: positiveInt,
  weights: z
    .partialRecord(z.enum(HERO_ATTRIBUTE_IDS), ratio)
    .refine((weights) => Object.keys(weights).length > 0, 'pesos sem atributo nenhum')
    .optional(),
  onDisaster: z.enum(EXPEDITION_DISASTER_IDS),
  helps: z.enum(HERO_CLASS_IDS),
  lesson: expeditionProse.optional(),
  alertsHorde: z.literal(true).optional(),
  // A frase de cada desfecho diz quem se destacou: `{heroi}` é obrigatório.
  outcomes: z.strictObject(
    Object.fromEntries(
      EXPEDITION_OUTCOME_IDS.map((id) => [
        id,
        expeditionSentence.refine((text) => text.includes('{heroi}'), 'desfecho sem {heroi}'),
      ]),
    ),
  ),
});

const expeditionStageNode = z
  .strictObject({
    kind: z.enum(['travel', 'encounter', 'discovery', 'hazard', 'camp', 'boss']),
    title: expeditionTitle,
    durationMs: positiveInt,
    text: expeditionSentence.optional(),
    trial: expeditionTrial.optional(),
    rewards: expeditionReward.optional(),
    next: identifier,
  })
  .refine(
    (node) => (node.text === undefined) !== (node.trial === undefined),
    'nó com a frase e a prova, ou sem nenhuma das duas',
  );

const expeditionCrossroadsNode = z
  .strictObject({
    kind: z.literal('crossroads'),
    title: expeditionTitle,
    text: expeditionProse,
    options: z
      .array(
        z.strictObject({
          id: identifier,
          label: expeditionTitle,
          hint: expeditionProse,
          requires: z
            .union([
              z.strictObject({ heroClass: z.enum(HERO_CLASS_IDS) }),
              z.strictObject({ trait: z.enum(HERO_TRAIT_IDS) }),
            ])
            .optional(),
          next: identifier,
        }),
      )
      .min(2),
    posture: z.strictObject(Object.fromEntries(POSTURE_IDS.map((id) => [id, identifier]))),
  })
  .superRefine((node, context) => {
    for (const posture of POSTURE_IDS) {
      const option = node.options.find((entry) => entry.id === node.posture[posture]);
      if (option === undefined) {
        context.addIssue({ code: 'custom', message: `Postura ${posture} sem opção que exista` });
      } else if (posture === 'cautious' && option.requires !== undefined) {
        context.addIssue({ code: 'custom', message: 'opção da Cautelosa com requisito' });
      }
    }
  });

const expeditionReturnNode = z.strictObject({
  kind: z.literal('return'),
  title: expeditionTitle,
  durationMs: positiveInt,
  text: expeditionSentence,
});

const expeditionNode = z.union([
  expeditionStageNode,
  expeditionCrossroadsNode,
  expeditionReturnNode,
]);
type ParsedExpeditionNode = z.infer<typeof expeditionNode>;

/** Os nós para onde um nó leva: o seguinte, os das opções, ou nenhum no retorno. */
function expeditionExits(node: ParsedExpeditionNode): string[] {
  if (node.kind === 'return') {
    return [];
  }
  return node.kind === 'crossroads' ? node.options.map((option) => option.next) : [node.next];
}

/**
 * Um grafo: o nó de partida existe, todo `next` leva a um nó que existe, não há ciclo, todo nó é
 * alcançado, todo caminho termina em um retorno e cabe nos limites (profundidade, passos e
 * duração por nó), e as opções de encruzilhada não repetem identificador no grafo. Devolve os
 * problemas e a duração do caminho mais longo.
 */
function inspectExpeditionGraph(
  variant: { start: string; nodes: Record<string, ParsedExpeditionNode> },
  rules: ExpeditionsDef['graph'],
): { problems: string[]; longestMs: number } {
  const problems: string[] = [];
  const { nodes, start } = variant;
  if (!Object.hasOwn(nodes, start)) {
    return { problems: ['nó de partida que não existe'], longestMs: 0 };
  }
  const options = new Set<string>();
  for (const [key, node] of Object.entries(nodes)) {
    for (const exit of expeditionExits(node)) {
      if (!Object.hasOwn(nodes, exit)) {
        problems.push(`${key}: leva a um nó que não existe`);
      }
    }
    if (node.kind === 'crossroads') {
      for (const option of node.options) {
        if (options.has(option.id)) {
          problems.push(`${key}: opção repetida no grafo`);
        }
        options.add(option.id);
      }
    } else if (node.durationMs < rules.minNodeMs || node.durationMs > rules.maxNodeMs) {
      problems.push(`${key}: duração fora da faixa`);
    }
  }
  if (problems.length > 0) {
    return { problems, longestMs: 0 };
  }
  const reached = new Set<string>();
  let longestMs = 0;
  const walk = (key: string, trail: string[], depth: number, elapsedMs: number): void => {
    if (trail.includes(key)) {
      problems.push(`${key}: ciclo`);
      return;
    }
    reached.add(key);
    const node = nodes[key] as ParsedExpeditionNode;
    const timed = node.kind !== 'crossroads';
    const nextDepth = depth + (timed ? 1 : 0);
    const nextElapsed = elapsedMs + (node.kind === 'crossroads' ? 0 : node.durationMs);
    const path = [...trail, key];
    if (node.kind === 'return') {
      longestMs = Math.max(longestMs, nextElapsed);
      if (nextDepth < rules.minDepth || nextDepth > rules.maxDepth) {
        problems.push(`${path.join(' → ')}: profundidade fora da faixa`);
      }
      if (path.length > rules.maxSteps) {
        problems.push(`${path.join(' → ')}: caminho com passos demais`);
      }
      return;
    }
    for (const exit of expeditionExits(node)) {
      walk(exit, path, nextDepth, nextElapsed);
    }
  };
  walk(start, [], 0, 0);
  for (const key of Object.keys(nodes)) {
    if (!reached.has(key)) {
      problems.push(`${key}: nó que nenhum caminho alcança`);
    }
  }
  return { problems, longestMs };
}

/**
 * O catálogo de expedições, conferido contra os limites de `balance.expeditions` (roadmap da
 * v0.3, V3D-T1.2): os modelos na ordem de `EXPEDITION_MODEL_IDS`, o número de variantes de cada
 * um, a equipe dentro do teto, o nível da Guilda que existe e, em cada variante, um grafo
 * acíclico em que todo caminho chega a um retorno dentro dos limites. A duração anunciada do
 * modelo é a do caminho mais longo de qualquer variante.
 */
/** Os destinos que rendem ferro (V4B-T1): só a Mina Abandonada. */
const IRON_SOURCES: readonly string[] = ['abandonedMine'];

export function expeditionModelsSchema(rules: ExpeditionsDef) {
  const model = z
    .strictObject({
      id: z.enum(EXPEDITION_MODEL_IDS),
      label: expeditionTitle,
      riskLabel: expeditionTitle,
      durationMs: positiveInt,
      requires: z
        .strictObject({
          guildLevel: positiveInt.max(rules.slotsByGuildLevel.length),
          chapel: z.literal(true).optional(),
          teamMin: positiveInt,
          teamMax: positiveInt.max(rules.teamMax),
          minHeroLevel: positiveInt,
          classes: z
            .array(z.enum(HERO_CLASS_IDS))
            .refine((list) => new Set(list).size === list.length, 'classe repetida'),
          season: z.enum(SEASON_IDS).optional(),
          tile: identifier.optional(),
          teamSize: positiveInt.optional(),
        })
        .refine(({ teamMin, teamMax }) => teamMin <= teamMax, 'equipe mínima acima da máxima')
        .refine(
          ({ classes, teamMax }) => classes.length <= teamMax,
          'mais classes exigidas do que cabem na equipe',
        ),
      access: z.discriminatedUnion('kind', [
        z.strictObject({ kind: z.literal('open') }),
        z.strictObject({ kind: z.literal('discovered') }),
        z.strictObject({ kind: z.literal('council') }),
        z.strictObject({ kind: z.literal('captive') }),
        z.strictObject({ kind: z.literal('tile'), tileId: identifier }),
      ]),
      variants: z
        .array(z.strictObject({ start: identifier, nodes: z.record(identifier, expeditionNode) }))
        .length(rules.variantsPerModel),
    })
    .superRefine((entry, context) => {
      let longestMs = 0;
      for (const [index, variant] of entry.variants.entries()) {
        const found = inspectExpeditionGraph(variant, rules.graph);
        for (const node of Object.values(variant.nodes)) {
          if (
            'rewards' in node &&
            node.rewards?.relic &&
            (node.trial === undefined || variant.nodes[node.next]?.kind !== 'return')
          ) {
            context.addIssue({ code: 'custom', message: 'relíquia fora do último nó com prova' });
          }
        }
        longestMs = Math.max(longestMs, found.longestMs);
        for (const problem of found.problems) {
          context.addIssue({ code: 'custom', message: `variante ${index}: ${problem}` });
        }
      }
      // O ferro só vem da Mina Abandonada (V4B-T1; ADR 0019, decisão 3).
      if (!IRON_SOURCES.includes(entry.id)) {
        for (const variant of entry.variants) {
          for (const node of Object.values(variant.nodes)) {
            if ('rewards' in node && node.rewards?.resources?.iron !== undefined) {
              context.addIssue({ code: 'custom', message: 'ferro fora da Mina Abandonada' });
            }
          }
        }
      }
      if (context.issues.length === 0 && longestMs !== entry.durationMs) {
        context.addIssue({
          code: 'custom',
          message: 'duração anunciada diferente da do caminho mais longo',
        });
      }
    });
  return z
    .array(model)
    .refine(
      (list) =>
        list.length === EXPEDITION_MODEL_IDS.length &&
        list.every((entry, index) => entry.id === EXPEDITION_MODEL_IDS[index]),
      'modelos fora da ordem de EXPEDITION_MODEL_IDS',
    );
}

/** As Posturas: um nome sem ponto e uma frase sem números para cada uma. */
export const ExpeditionPosturesSchema = z.strictObject(
  Object.fromEntries(
    POSTURE_IDS.map((id) => [
      id,
      z.strictObject({ label: expeditionTitle, text: expeditionProse }),
    ]),
  ),
);

/** Os rótulos do relatório: um por desfecho, mais o do nó sem prova e o da escolha. */
export const ExpeditionOutcomesSchema = z.strictObject(
  Object.fromEntries(
    [...EXPEDITION_OUTCOME_IDS, 'passed', 'chosen'].map((id) => [
      id,
      z.strictObject({ label: expeditionTitle }),
    ]),
  ),
);

/** As frases da Guilda sobre as expedições: nenhum número de regra escrito, só lacunas. */
export const ExpeditionTextsSchema = z.strictObject(
  Object.fromEntries(Object.keys(expeditionTexts).map((key) => [key, label.regex(/^[^0-9]*$/)])),
);

/** As outras frases da Crônica de uma expedição: só marcadores conhecidos. */
export const ExpeditionTemplatesSchema = z.strictObject(
  Object.fromEntries(Object.keys(expeditionTemplates).map((key) => [key, expeditionSentence])),
);

/**
 * Os itens (ADR 0018, decisão 15): um por id, na ordem de `ITEM_IDS`, cada um com um espaço, uma
 * raridade, um fator que nunca tira poder e um valor em ouro. A frase não traz número.
 */
export const ItemsSchema = z
  .strictObject(
    Object.fromEntries(
      ITEM_IDS.map((id) => [
        id,
        z.strictObject({
          label: expeditionTitle,
          text: label.regex(/^\p{Lu}[^0-9{}]*\.$/u),
          slot: z.enum(ITEM_SLOT_IDS),
          rarity: z.enum(ITEM_RARITY_IDS),
          power: ratio.refine(({ num, den }) => num > den, 'item que não soma poder'),
          value: positiveInt,
        }),
      ]),
    ),
  )
  .refine(
    (catalog) => new Set(Object.values(catalog).map((item) => item.label)).size === ITEM_IDS.length,
    'dois itens com o mesmo nome',
  );

export const ItemSlotsSchema = z.strictObject(
  Object.fromEntries(ITEM_SLOT_IDS.map((id) => [id, z.strictObject({ label: expeditionTitle })])),
);

export const ItemRaritiesSchema = z.strictObject(
  Object.fromEntries(
    ITEM_RARITY_IDS.map((id) => [
      id,
      z.strictObject({ label: expeditionTitle, durability: positiveInt }),
    ]),
  ),
);

export const EquipmentTextsSchema = z.strictObject(
  Object.fromEntries(Object.keys(equipmentTexts).map((key) => [key, label.regex(/^[^0-9]*$/)])),
);

/** As frases do ferimento de um herói: uma frase inteira da Crônica para cada caso. */
export const HeroHarmTemplatesSchema = z.strictObject(
  Object.fromEntries(Object.keys(heroHarmTemplates).map((key) => [key, expeditionSentence])),
);

const unitDef = z.strictObject({
  label: z.string().min(1),
  pluralLabel: z.string().min(1),
  attack: positiveInt,
  defense: positiveInt,
  health: positiveInt,
  initiative: positiveInt,
  line: z.enum(['front', 'back']),
  cost: z.strictObject({
    food: positiveInt.optional(),
    wood: positiveInt.optional(),
    stone: positiveInt.optional(),
    gold: positiveInt.optional(),
  }),
  weapons: z.number().int().min(0),
  trainMs: positiveInt,
  counters: z.enum(UNIT_IDS).nullable(),
});

/** As unidades do Quartel (`units.ts`): nenhuma custa ferro direto, e o ciclo fecha. */
export const UnitsSchema = z.strictObject(Object.fromEntries(UNIT_IDS.map((id) => [id, unitDef])));

const optionalRatio = ratio.optional();
const unitRatios = z.partialRecord(z.enum(UNIT_IDS), ratio).optional();

/** Os inimigos da Horda (`enemies.ts`): atributos inteiros e as regras especiais como dado. */
export const HordeUnitsSchema = z.strictObject(
  Object.fromEntries(
    HORDE_UNIT_IDS.map((id) => [
      id,
      z.strictObject({
        label: z.string().min(1),
        pluralLabel: z.string().min(1),
        archetype: z.enum(ARCHETYPES),
        attack: positiveInt,
        defense: positiveInt,
        health: positiveInt,
        initiative: positiveInt,
        line: z.enum(['front', 'back']),
        alwaysLateral: z.literal(true).optional(),
        ignoresWallHalf: z.literal(true).optional(),
        noMorale: z.literal(true).optional(),
        auraWing: optionalRatio,
        auraArmy: optionalRatio,
        endsWaveOnDeath: z.literal(true).optional(),
        takesDoubleFrom: z
          .array(z.enum(['mage', 'cleric']))
          .min(1)
          .optional(),
        takesBonusFrom: unitRatios,
        bonusAgainst: unitRatios,
      }),
    ]),
  ),
);

/** As incursões como batalha (`raidWar.ts`; V4E-T2.1): conteúdo que o motor ainda não lê. */
function warSizeRecord<T extends z.ZodType>(value: T) {
  return z.strictObject({ light: value, medium: value, strong: value });
}

export const WarRaidsSchema = z
  .strictObject({
    sizeBudget: warSizeRecord(positiveInt),
    thresholds: z.strictObject(
      Object.fromEntries(
        SEASON_IDS.map((season) => [
          season,
          z
            .strictObject({ medium: positiveInt, strong: positiveInt })
            .refine((band) => band.medium < band.strong, 'forte antes da média'),
        ]),
      ),
    ),
    postShares: z.strictObject(
      Object.fromEntries(
        WING_IDS.map((wing) => [
          wing,
          z.strictObject(Object.fromEntries(LINE_IDS.map((line) => [line, nonNegInt]))),
        ]),
      ),
    ),
    unitCost: z.strictObject(Object.fromEntries(HORDE_UNIT_IDS.map((id) => [id, positiveInt]))),
    scripted: z
      .array(
        z.strictObject({
          id: z.string().regex(/^[a-z][A-Za-z0-9]*$/),
          size: z.enum(['light', 'medium', 'strong']),
          atGameDay: positiveInt,
          rehearsal: z.boolean(),
          injures: z.boolean(),
        }),
      )
      .min(1),
    losses: warSizeRecord(
      z.strictObject({
        lossRatio: ratio.refine(({ num, den }) => num < den, 'a incursão leva o estoque inteiro'),
        resources: z.array(resourceId).min(1),
        injuries: positiveInt,
      }),
    ),
    bandSizes: z.strictObject({
      raider: warSizeRecord(label),
      banditArcher: warSizeRecord(label),
      wolf: warSizeRecord(label),
      mixed: warSizeRecord(label),
    }),
  })
  .refine(
    (war) =>
      Object.values(war.postShares)
        .flatMap((lines) => Object.values(lines))
        .reduce((sum, share) => sum + share, 0) === 100,
    'as partes dos postos não somam 100',
  );

/** As oito relíquias e os seus fatores, com os mesmos ids do estado. */
export const RelicsSchema = z.strictObject({
  ancestralHorn: z.strictObject({ label, effectText: label, battleMorale: positiveInt }),
  oakHeart: z.strictObject({ label, effectText: label, production: ratio }),
  watchersEye: z.strictObject({ label, effectText: label, clarityLevel: positiveInt }),
  ancientKingsSeal: z.strictObject({ label, effectText: label, crownGold: ratio }),
  wolfBone: z.strictObject({ label, effectText: label, wolfAttack: ratio }),
  hermitsLamp: z.strictObject({ label, effectText: label, duration: ratio }),
  saltStone: z.strictObject({ label, effectText: label, foodCapacity: ratio }),
  wintersCloak: z.strictObject({ label, effectText: label, firewood: ratio }),
});

const terrainWeightsSchema = z
  .strictObject({
    forest: nonNegInt,
    hills: nonNegInt,
    fields: nonNegInt,
    lake: nonNegInt,
    swamp: nonNegInt,
    ruins: nonNegInt,
    ironVein: nonNegInt,
    sanctuary: nonNegInt,
  })
  .refine(
    (weights) => Object.values(weights).reduce((sum, weight) => sum + weight, 0) === 100,
    'pesos dos terrenos não somam 100',
  )
  .refine((weights) => weights.sanctuary === 0, 'o Santuário tem posição única e peso zero');

const mapScenarioDef = z.strictObject({
  label,
  description: label.regex(/^\p{Lu}[^0-9{}]*\.$/u),
  legacyCost: nonNegInt,
  recommended: z.boolean(),
  terrainWeights: terrainWeightsSchema,
});

/** Cenários de mapa (`map.ts`; D-18): pesos em 100, Santuário em 0 e um único recomendado. */
export const MapScenariosSchema = z
  .strictObject({
    standard: mapScenarioDef,
    ironRidge: mapScenarioDef,
  })
  .refine(
    (scenarios) =>
      Object.keys(scenarios).length === SCENARIO_IDS.length &&
      exactlyOneRecommended(Object.values(scenarios)),
    'exatamente um cenário recomendado',
  )
  .refine(
    (scenarios) =>
      TERRAIN_IDS.every((id) => scenarios.standard.terrainWeights[id] === terrains[id].weight),
    'cenário padrão diverge dos pesos de terrenos publicados',
  );

/** Recompensa do Santuário (`map.ts`; D-6): todas as relíquias sem repetição e ouro de consolo. */
export const SanctuaryRewardSchema = z.strictObject({
  from: z
    .array(z.enum(RELIC_IDS))
    .length(RELIC_IDS.length)
    .refine((list) => new Set(list).size === list.length, 'relíquia repetida no Santuário'),
  consolationGold: positiveInt,
});

/** Frases do mapa e cenários: nenhum número de regra escrito, só lacunas. */
export const MapTextsSchema = z.strictObject(
  Object.fromEntries(Object.keys(mapTexts).map((key) => [key, label.regex(/^[^0-9]*$/)])),
);

/** As opções que deixam marca fora das cartas e das histórias, por fonte (`MARK_SOURCES`). */
const MARK_SOURCE_OPTIONS: Record<keyof typeof MARK_SOURCES, readonly string[]> = {
  'bond:warm': bondMoments.warm.options.map((option) => option.id),
  'bond:sour': bondMoments.sour.options.map((option) => option.id),
  siege: ['fall', 'victory', 'glorious', 'slain'],
  outpost: ['claimed'],
  'lesson:ditches': ['left'],
  'lesson:decoyFires': ['left'],
  'lesson:cellars': ['left'],
  'lesson:commonPot': ['left'],
  'lesson:evenings': ['left'],
  'lesson:winterRye': ['left'],
  'lesson:families': ['left'],
  'lesson:rammedEarth': ['left'],
  'lesson:scouts': ['left'],
  'lesson:company': ['left'],
  'lesson:salting': ['left'],
  'firstNight:stake': firstNight.stake.options.map((option) => option.id),
  'firstNight:answer': firstNight.answer.options.map((option) => option.id),
};
const markSource = (cardId: string | undefined) =>
  cardId !== undefined && Object.hasOwn(MARK_SOURCES, cardId)
    ? (cardId as keyof typeof MARK_SOURCES)
    : null;

/**
 * Os nomes que uma lembrança pode citar; quais, depende da fonte da marca, e quem confere é o
 * catálogo. O do posto só o dono vê: cabe no texto e nunca na Crônica (E-11).
 */
const STORY_TEXT_NAMES: readonly string[] = Object.values(MARK_SOURCES).flat();
const STORY_CHRONICLE_NAMES = STORY_TEXT_NAMES.filter((name) => name !== 'posto');
const placeholdersOf = (phrase: string) =>
  [...phrase.matchAll(placeholderPattern)].map((match) => match[1] ?? '');

/** O que o motor preenche na chegada e na resposta de uma história, além dos nomes da marca. */
const STORY_PLACEHOLDERS: readonly string[] = ['dia', 'daEstacao', 'feudo', 'ano'];
const storyChronicle = label.refine(
  (phrase) =>
    phrase.startsWith('No {dia}º dia {daEstacao}, ') &&
    phrase.includes('{feudo}') &&
    phrase.endsWith('.') &&
    placeholdersOf(phrase).every(
      (name) => STORY_PLACEHOLDERS.includes(name) || STORY_CHRONICLE_NAMES.includes(name),
    ),
  'frase da Crônica fora do padrão ou com marcador desconhecido',
);
const plainSentence = sentence.regex(/^[^{}\d]*$/, 'texto com lacuna ou número');
const storyText = sentence.refine(
  (text) =>
    placeholdersOf(text).every((name) => STORY_TEXT_NAMES.includes(name)) &&
    /^[^{}\d]*$/.test(text.replace(placeholderPattern, '')),
  'texto com lacuna desconhecida ou número',
);

/** Só ganho: um eco nunca tira nada além do custo à vista. */
const StoryEffectSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('resources'),
    amounts: z
      .partialRecord(resourceId, positiveInt)
      .refine((amounts) => Object.keys(amounts).length > 0, 'ao menos um recurso'),
  }),
  z.strictObject({ type: z.literal('morale'), amount: positiveInt, durationDays: positiveInt }),
  z.strictObject({ type: z.literal('addWeapons'), amount: positiveInt }),
  z.strictObject({
    type: z.literal('revealDestination'),
    modelId: z.enum(EXPEDITION_MODEL_IDS).optional(),
  }),
]);

const uniqueBy = <T>(list: readonly T[], key: (entry: T) => string) =>
  new Set(list.map(key)).size === list.length;

const StoryOptionSchema = z.strictObject({
  id: identifier,
  label: label
    .regex(INFINITIVE_LABEL, 'verbo no infinitivo, sem números')
    .regex(/^[^{}]*$/, 'rótulo com lacuna'),
  cost: resourceAmounts.optional(),
  effects: z
    .array(StoryEffectSchema)
    .min(1)
    .refine((list) => uniqueBy(list, (effect) => effect.type), 'efeito repetido')
    // Quem já conhece todos os destinos não pode escolher (nem pagar) por nada.
    .refine(
      (list) => list.some((effect) => effect.type !== 'revealDestination'),
      'destino revelado sem outro ganho junto',
    ),
  hint: plainSentence,
  chronicle: storyChronicle,
});

export const StorySchema = z.strictObject({
  id: identifier,
  title: label.regex(/^\p{Lu}[^{}\d]*[^.{}\d]$/u),
  theme: z.enum(ART_THEME_IDS),
  afterYears: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(5)]),
  readings: z
    .array(
      z.strictObject({
        mark: identifier,
        text: storyText.refine((text) => {
          const count = sentenceCount(text);
          return count >= 2 && count <= 4;
        }, 'a situação tem de 2 a 4 frases'),
        arrival: storyChronicle,
        options: z
          .array(StoryOptionSchema)
          .min(2)
          .max(3)
          .refine((list) => uniqueBy(list, (option) => option.id), 'opções com o mesmo id')
          .refine(
            (list) => list.some((option) => option.cost === undefined),
            'nenhuma opção sem custo',
          ),
      }),
    )
    .min(1)
    .refine((list) => uniqueBy(list, (reading) => reading.mark), 'duas leituras da mesma marca'),
});

const yearCouncilCards = namedYears.flatMap((year) => year.cards.map((entry) => entry.card));

/**
 * A memória inteira: além de cada história, o que só se vê olhando tudo. A marca aponta para uma
 * opção que existe, de carta, de história (e então de uma leitura só, para a cadeia saber de onde
 * vem) ou de `MARK_SOURCES`, e alguma leitura a usa; a leitura só cita os nomes que a fonte da marca
 * dá; nenhuma história depende de si mesma.
 */
export const StoryCatalogSchema = z
  .strictObject({
    choiceMarks: z.array(
      z.strictObject({
        id: identifier,
        cardId: identifier.or(
          z.custom<string>((id) => typeof id === 'string' && markSource(id) !== null),
        ),
        optionId: identifier,
      }),
    ),
    stories: z.array(StorySchema),
  })
  .superRefine(({ choiceMarks: marks, stories }, context) => {
    const fail = (message: string) => context.addIssue({ code: 'custom', message });
    if (!uniqueBy(marks, (mark) => mark.id)) fail('marca repetida');
    if (!uniqueBy(marks, (mark) => `${mark.cardId}/${mark.optionId}`)) {
      fail('duas marcas para a mesma opção');
    }
    const cards = [...councilCards, ...yearCouncilCards];
    if (!uniqueBy([...cards, ...stories], (entry) => entry.id)) fail('id repetido');
    if (!uniqueBy([...cards, ...stories], (entry) => entry.title)) fail('título repetido');
    const used = new Set(stories.flatMap((story) => story.readings.map((entry) => entry.mark)));
    for (const mark of marks) {
      const card = cards.find((entry) => entry.id === mark.cardId);
      const story = stories.find((entry) => entry.id === mark.cardId);
      const source = markSource(mark.cardId);
      const options =
        source !== null
          ? MARK_SOURCE_OPTIONS[source]
          : (card?.options ?? story?.readings.flatMap((entry) => entry.options) ?? []).map(
              (option: { id: string }) => option.id,
            );
      const count = options.filter((id) => id === mark.optionId).length;
      if (count === 0) fail(`marca de opção que não existe: ${mark.id}`);
      if (count > 1) fail(`marca de opção em mais de uma leitura: ${mark.id}`);
      if (!used.has(mark.id)) fail(`marca que nenhuma leitura usa: ${mark.id}`);
    }
    for (const id of used) {
      if (!marks.some((mark) => mark.id === id)) fail(`leitura de marca que não existe: ${id}`);
    }
    // Sem isto a lacuna sairia crua: o motor só preenche os nomes que a fonte da marca guarda.
    for (const story of stories) {
      for (const reading of story.readings) {
        const source = markSource(marks.find((mark) => mark.id === reading.mark)?.cardId);
        const names: readonly string[] = source === null ? [] : MARK_SOURCES[source];
        const phrases = [
          reading.text,
          reading.arrival,
          ...reading.options.map((option) => option.chronicle),
        ];
        for (const name of new Set(phrases.flatMap(placeholdersOf))) {
          if (!STORY_PLACEHOLDERS.includes(name) && !names.includes(name)) {
            fail(`nome que a marca ${reading.mark} não guarda: ${name}`);
          }
        }
      }
    }
    // De que histórias esta depende, direta ou indiretamente.
    const reaches = (from: string, target: string, seen: Set<string>): boolean => {
      const story = stories.find((entry) => entry.id === from);
      return (story?.readings ?? []).some((reading) => {
        const origin = marks.find((mark) => mark.id === reading.mark)?.cardId;
        if (origin === undefined || seen.has(origin)) return false;
        seen.add(origin);
        return origin === target || reaches(origin, target, seen);
      });
    };
    for (const story of stories) {
      if (reaches(story.id, story.id, new Set())) fail(`cadeia em círculo: ${story.id}`);
    }
  });

/** O que uma opção do ano pode fazer: o de um eco e a cura pela metade, e os sinais de rotina. */
const YearEffectSchema = z.union([
  StoryEffectSchema,
  z.strictObject({ type: z.literal('healHero'), mode: z.literal('half') }),
  z.strictObject({
    type: z.enum(['setFlag', 'clearFlag']),
    flag: z.string().regex(/^routine\./, 'uma opção do ano só mexe nos sinais de rotina'),
  }),
]);
const yearOption = CouncilOptionSchema.refine(
  (option) =>
    option.hidden === undefined &&
    option.weaponsCost === undefined &&
    option.effects.every((effect) => YearEffectSchema.safeParse(effect).success),
  'a opção do ano só dá ganho à vista',
);
/** Frase da virada e do sinal: a do nome começa pelo ano, a do sinal pelo dia. */
const YearCardSchema = z.strictObject({
  theme: z.enum(ART_THEME_IDS),
  card: CouncilCardSchema.refine(
    (card) =>
      card.weight === 0 &&
      card.scripted === undefined &&
      card.requires === undefined &&
      card.options.every((option) => yearOption.safeParse(option).success),
    'a carta do ano tem peso zero, nenhum requisito e só ganho à vista',
  ),
});

export const NamedYearSchema = z
  .strictObject({
    id: identifier,
    title: label.regex(/^Ano d[aeo]s? \p{Lu}[^.{}\d]*$/u),
    text: plainSentence,
    chronicle: chronicleTemplate.refine(
      (text) => text.includes('{feudo}') && text.includes('Ano {ano}') && text.endsWith('.'),
    ),
    sign: z.strictObject({ text: plainSentence, chronicle: storyChronicle }),
    cards: z.tuple([YearCardSchema, YearCardSchema, YearCardSchema]),
    twists: z
      .array(
        z.strictObject({
          cardId: identifier,
          replaces: identifier.nullable(),
          option: yearOption,
        }),
      )
      .length(4)
      .refine((list) => uniqueBy(list, (twist) => twist.cardId), 'duas opções na mesma carta'),
  })
  .superRefine((year, context) => {
    const fail = (message: string) => context.addIssue({ code: 'custom', message });
    if (year.sign.text.includes(year.title)) fail('o sinal diz o nome do ano');
    for (const twist of year.twists) {
      const card = councilCards.find((entry) => entry.id === twist.cardId);
      if (card === undefined) {
        fail(`carta que não existe: ${twist.cardId}`);
        continue;
      }
      if (Object.values(card.autoResolve).includes(twist.replaces ?? '')) {
        fail(`${card.id}: a opção que o conselho aplica sozinho não pode sair`);
      }
      const others = card.options.filter((option) => option.id !== twist.replaces);
      if (
        twist.replaces === null ? card.options.length !== 2 : others.length === card.options.length
      ) {
        fail(`${card.id}: a opção do ano não tem lugar`);
      }
      if (
        others.some(
          (option) => option.id === twist.option.id || option.label === twist.option.label,
        )
      ) {
        fail(`${card.id}: opção repetida`);
      }
    }
  });

/** A carta de vizinho (v0.7, Fase C): a de um Eco, com o que as casas acham de cada resposta. */
const LetterSchema = z.strictObject({
  id: identifier,
  title: label.regex(/^\p{Lu}[^{}\d]*[^.{}\d]$/u),
  theme: z.enum(ART_THEME_IDS),
  text: plainSentence.refine((text) => {
    const count = sentenceCount(text);
    return count >= 2 && count <= 5;
  }, 'a situação tem de 2 a 5 frases'),
  arrival: storyChronicle.refine(
    (text) => placeholdersOf(text).every((name) => STORY_PLACEHOLDERS.includes(name)),
    'a carta de vizinho não cita herói, rival nem posto',
  ),
  options: z
    .array(
      StoryOptionSchema.extend({
        regard: z
          .partialRecord(z.enum(HOUSE_IDS), z.union([z.literal(1), z.literal(-1)]))
          .optional(),
      }),
    )
    .min(2)
    .max(3)
    .refine((list) => uniqueBy(list, (option) => option.id), 'opções com o mesmo id')
    .refine((list) => list.some((option) => option.cost === undefined), 'nenhuma opção sem custo'),
});
const LetterPairSchema = z.strictObject({ warm: LetterSchema, cold: LetterSchema });

export const HouseSchema = z
  .strictObject({
    id: z.enum(HOUSE_IDS),
    name: label.regex(/^Casa d[eoa]s? \p{Lu}[^.{}\d]*$/u),
    crest: z.strictObject({
      partition: z.enum(['chief', 'bordure', 'waves']),
      field: z.enum(Object.keys(crestFields) as [CrestFieldId, ...CrestFieldId[]]),
      figure: z.enum(Object.keys(crestFigures) as [CrestFigureId, ...CrestFigureId[]]),
      metal: z.enum(Object.keys(crestMetals) as [CrestMetalId, ...CrestMetalId[]]),
    }),
    elder: z.strictObject({
      name: label,
      called: label.optional(),
      about: plainSentence,
      aged: plainSentence,
    }),
    heir: z.strictObject({ name: label, called: label.optional(), about: plainSentence }),
    intro: LetterSchema,
    need: LetterPairSchema,
    succession: LetterPairSchema,
  })
  .superRefine((house, context) => {
    const { intro, need, succession } = house;
    for (const letter of [intro, need.warm, need.cold, succession.warm, succession.cold]) {
      const touched = letter.options.flatMap((option) => Object.keys(option.regard ?? {}));
      if (touched.length === 0 || touched.some((id) => id !== house.id)) {
        context.addIssue({ code: 'custom', message: `${letter.id}: estima de outra casa` });
      }
    }
  });

export const MeetingSchema = z
  .strictObject({
    houses: z.tuple([z.enum(HOUSE_IDS), z.enum(HOUSE_IDS)]),
    letter: LetterSchema,
  })
  .refine(
    ({ houses, letter }) =>
      houses[0] !== houses[1] &&
      letter.options.every((option) => {
        const touched = Object.keys(option.regard ?? {});
        return touched.length === 2 && touched.every((id) => houses.includes(id as HouseId));
      }),
    'toda resposta de um encontro diz o que as duas casas acharam, e só elas',
  );

const lessonChronicle = chronicleTemplate.refine(
  (phrase) =>
    phrase.startsWith('No {dia}º dia {daEstacao}, ') &&
    phrase.includes('{feudo}') &&
    phrase.endsWith('.'),
  'frase da Academia fora do padrão',
);
const wholeSentence = sentence.regex(/^[^{}]*$/, 'texto com lacuna');

/** Uma lição da Academia; a primeira vez pode calar o nome de quem ensinou. */
/** Uma cena da primeira noite: a Crônica cita o feudo, e nenhuma resposta tem preço ou número. */
const firstNightChronicle = z
  .string()
  .regex(/^(?:No \{dia\}º dia \{daEstacao\}|Na primeira noite de \{feudo\}), [^\d]*\.$/u)
  .refine((text) => text.includes('{feudo}'), 'a Crônica não cita o feudo');

export const FirstNightTellingSchema = z.strictObject({
  title: label.regex(/^\p{Lu}[^{}\d]*[^.{}\d]$/u),
  theme: z.enum(ART_THEME_IDS),
  text: storyText.refine((text) => {
    const count = sentenceCount(text);
    return count >= 2 && count <= 4;
  }, 'a cena tem de 2 a 4 frases'),
  arrival: firstNightChronicle,
  options: z
    .array(
      z.strictObject({
        id: identifier,
        label: label.regex(INFINITIVE_LABEL),
        hint: z.string().regex(/^\p{Lu}[^{}\d]*\.$/u),
        chronicle: firstNightChronicle,
        effect: z.string().optional(),
      }),
    )
    .min(2)
    .max(3)
    .refine((list) => uniqueBy(list, (option) => option.id), 'respostas com o mesmo id'),
  openings: z.record(identifier, z.string()).optional(),
});

export const LessonSchema = z.strictObject({
  id: z.enum(LESSON_IDS),
  season: z.enum(SEASON_IDS),
  label: label.regex(/^\p{Lu}[^{}\d.]*$/u),
  teacher: z.strictObject({ name: label, called: label.optional(), about: plainSentence }),
  effect: wholeSentence,
  price: wholeSentence,
  saying: plainSentence,
  arrival: lessonChronicle,
  learned: lessonChronicle,
  first: lessonChronicle,
  farewell: lessonChronicle,
});
