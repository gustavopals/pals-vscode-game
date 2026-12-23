import {
  ART_THEME_IDS,
  BELL_TRUTHS,
  BOND_KINDS,
  BLESSING_IDS,
  VOW_IDS,
  TERRAIN_IDS,
  BUILDING_IDS,
  RELIC_IDS,
  DIFFICULTY_IDS,
  ENEMY_IDS,
  EVENT_TYPES,
  FIRST_NIGHT_SCENE_IDS,
  ITEM_SLOT_IDS,
  LINE_IDS,
  MARKET_RESOURCE_IDS,
  MORALE_BAND_IDS,
  MORALE_TERM_IDS,
  PRODUCTION_BUILDING_IDS,
  RESOURCE_IDS,
  SCENARIO_IDS,
  SEASON_IDS,
  UNIT_IDS,
  WING_IDS,
} from '@lotg/content';
import type { HeroClassId, HeroTraitId, LessonId } from '@lotg/content';
import { z } from 'zod';

const resourceId = z.enum(RESOURCE_IDS);

/**
 * Os campos de arte (V6B-T1) entram **por adição** no protocolo 4: todos opcionais, porque o recibo
 * gravado antes deles não os tem. As peças do rosto, a classe e os traços são texto livre na
 * leitura (a lista de identificadores do conteúdo não vai ao navegador: `bundle.test.ts`), para
 * uma peça nova não derrubar o app antigo, que desenha o que não conhece com a de reserva.
 */
const artTheme = z.enum(ART_THEME_IDS).optional();
const ClassAndTraitIds = {
  /** A classe pelo identificador (`HERO_CLASS_IDS`). */
  classId: z.string().min(1).pipe(z.custom<HeroClassId>()).optional(),
  /** Os traços pelo identificador, na ordem de `traits`. */
  traitIds: z.array(z.string().min(1).pipe(z.custom<HeroTraitId>())).optional(),
};
const buildingId = z.enum(BUILDING_IDS);

/** Códigos de recusa do motor. Um teste de tipo garante que a lista é a mesma de `@lotg/engine`. */
export const REJECTION_CODES = [
  'HEX_NOT_EXPLORED',
  'NOT_CLAIMABLE',
  'INVALID_OUTPOST_NAME',
  'OUTPOST_MISSING',
  'SANCTUARY_HIDDEN',
  'ALTAR_CLOSED',
  'OFFERING_YEAR',
  'ALREADY_OFFERED',
  'OFFERING_LATE',
  'BLESSING_REPEATED',
  'VIGIL_ENDED',
  'INVALID_BLESSING',
  'STORY_NOT_OPEN',
  'FIRST_NIGHT_NOT_OPEN',
  'FIRST_NIGHT_ANSWERED',
  'PROMISE_YEAR',
  'PROMISE_CLOSED',
  'ALREADY_PROMISED',
  'INVALID_PROMISE',
  'BOND_NOT_OPEN',
  'BELL_NOT_OPEN',
  'BELL_NOT_READY',
  'ACADEMY_YEAR',
  'ACADEMY_REQUIRED',
  'INVALID_LESSON',
  'LESSON_UNDERWAY',
  'LESSON_NOT_UNDERWAY',
  'LESSONS_SPENT',
  'LESSON_IN_USE',
  'LESSON_VOW',
  'WINTER_POT',
  'COMPANY_CUSTOM',
  'COMPANY_SEASON',
  'COMPANY_SIEGE',
  'COMPANY_HIRED',
  'OUTPOST_LIMIT',
  'OUTPOST_NOT_DAMAGED',
  'VOWS_CLOSED',
  'VOW_UNAVAILABLE',
  'CHAPEL_REQUIRED',
  'RELIC_NOT_FOUND',
  'NO_RELIC_SLOT',
  'RELIC_ALREADY_PLACED',
  'RELIC_NOT_PLACED',
  'ARMY_AWAY',
  'CAMP_NOT_FOUND',
  'NO_SOLDIERS',
  'INVALID_VIGIL',
  'UNKNOWN_COMMAND',
  'INVALID_BUILDING',
  'INVALID_WORKERS',
  'NOT_ENOUGH_VILLAGERS',
  'ALREADY_UPGRADING',
  'QUEUE_BUSY',
  'QUEUE_LOCKED',
  'MAX_LEVEL',
  'GATE_LOCKED',
  'EXCEEDS_STORAGE',
  'INSUFFICIENT_RESOURCES',
  'NOT_IN_CONSTRUCTION',
  'ALREADY_PLANNED',
  'NOT_PLANNED',
  'STALE_LEVEL',
  'INVALID_QUANTITY',
  'FAMINE',
  'RECRUIT_QUEUE_FULL',
  'HOUSING_FULL',
  'INVALID_NAME',
  'CARD_NOT_PENDING',
  'CARD_EXPIRED',
  'INVALID_OPTION',
  'OPTION_LOCKED',
  'HERO_NOT_FOUND',
  'TAVERN_REQUIRED',
  'OFFER_GONE',
  'HERO_LIMIT',
  'FESTIVAL_ALREADY_HELD',
  'HERO_BUSY',
  'GUILD_REQUIRED',
  'EXPEDITION_LIMIT',
  'EXPEDITION_LOCKED',
  'HERO_UNAVAILABLE',
  'TEAM_INVALID',
  'EXPEDITION_NOT_WAITING',
  'CROSSROADS_DECIDED',
  'ITEM_NOT_FOUND',
  'WRONG_SLOT',
  'INVENTORY_FULL',
  'MARKET_REQUIRED',
  'INVALID_AMOUNT',
  'PRICE_CHANGED',
  'DAILY_VOLUME_EXCEEDED',
  'STORAGE_FULL',
  'MARKET_LEVEL_REQUIRED',
  'CARAVAN_LIMIT',
  'MASTER_NOT_FOUND',
  'MASTER_WAITING',
  'BUILDING_HAS_MASTER',
  'NOT_A_PRODUCTION_BUILDING',
  'SMITHY_REQUIRED',
  'FORGE_BUSY',
  'NOT_FORGING',
  'FORMATION_NOT_FOUND',
  'FORMATIONS_CAP',
  'INVALID_FORMATION',
  'FORMATION_ACTIVE',
  'FORMATION_IN_CAMPAIGN',
  'BARRACKS_REQUIRED',
  'TRAINING_BUSY',
  'ARMY_LIMIT',
  'NOT_ENOUGH_WEAPONS',
  'NOT_TRAINING',
  'TRAINING_CHANGED',
  'INVALID_UNIT',
  'NOT_ENOUGH_SOLDIERS',
  'ITEM_INTACT',
  'WALL_REQUIRED',
  'WALL_INTACT',
  'WALL_REPAIRING',
  'SABOTAGE_SEASON',
  'SABOTAGE_LIMIT',
  'TEAM_SIZE',
  'SIEGE_NOT_SCHEDULED',
  'SIEGE_STARTED',
  'INVALID_WAVE',
  'NO_WAVE_DECISION',
  'MILITIA_NOT_ALLOWED',
  'MILITIA_ACTIVE',
  'INVALID_MILITIA_AMOUNT',
  'NO_MILITIA_SLOT',
] as const;
export const RejectionCodeSchema = z.enum(REJECTION_CODES);
export type RejectionCode = z.infer<typeof RejectionCodeSchema>;

/**
 * O que mudaria se um Mestre fosse para um edifício produtivo: é o que a tela mostra antes de o
 * jogador confirmar. Os ganhos são por hora real, contra o edifício sem este Mestre.
 */
const MasterOptionSchema = z.strictObject({
  building: z.enum(PRODUCTION_BUILDING_IDS),
  label: z.string(),
  level: z.number(),
  resource: resourceId,
  /** É o edifício em que ele já trabalha: a ordem não mudaria nada. */
  current: z.boolean(),
  /** Quanto o edifício rende a mais com este Mestre já adaptado: o braço dele e o bônus. */
  gainPerHour: z.number(),
  /**
   * Quanto rende a mais enquanto ele se adapta: só a fração do braço, sem o bônus. Onde não há
   * adaptação a pagar (o edifício em que já rende inteiro; a primeira alocação) é `gainPerHour`.
   */
  gainWhileAdaptingPerHour: z.number(),
  /** Por que a ordem seria recusada; `null` quando seria aceita. */
  blockedReason: z.string().nullable(),
});

/** Um Mestre do feudo: quem é, onde trabalha, o que soma e o que mudaria em cada edifício. */
const MasterSchema = z.strictObject({
  /** O identificador que a ordem `assignMaster` leva. */
  id: z.string(),
  /** "Mestre Odo". */
  name: z.string(),
  /** De onde veio, para depois do nome; é só narrativa. */
  originText: z.string(),
  building: z.enum(PRODUCTION_BUILDING_IDS).nullable(),
  /** "Pedreira", ou "Sem edifício". */
  buildingLabel: z.string(),
  /** Segundos reais até ele terminar a adaptação e passar a dar o bônus; `null` fora dela. */
  adaptationEndsInSeconds: z.number().nullable(),
  /** O que ele soma à produção do edifício em que trabalha, em pontos percentuais. */
  bonusPercent: z.number(),
  /** O bônus vale agora: tem edifício e já se adaptou. */
  bonusActive: z.boolean(),
  /** Nunca trabalhou: a primeira alocação é imediata, sem adaptação. */
  firstAssignment: z.boolean(),
  /** O que a ordem de alocar custa a este Mestre, em uma frase. */
  assignText: z.string(),
  /** Um edifício produtivo por linha, na ordem do conteúdo. */
  options: z.array(MasterOptionSchema),
});

const ResourceCostSchema = z.strictObject({
  resource: resourceId,
  label: z.string(),
  amount: z.number(),
  missing: z.number(),
});

const UpgradeSchema = z.strictObject({
  building: buildingId,
  label: z.string(),
  fromLevel: z.number(),
  targetLevel: z.number(),
  cost: z.array(ResourceCostSchema),
  durationSeconds: z.number(),
  /** Por que o prazo não é o de tabela (fator da estação); `null` sem efeito. */
  durationNote: z.string().nullable(),
  affordable: z.boolean(),
  blockedCode: RejectionCodeSchema.nullable(),
  blockedReason: z.string().nullable(),
  planned: z.boolean(),
  /** O que a obra muda, ao lado do custo: "Capacidade de comida: 500 → 1.000."; `null` sem frase. */
  effect: z.string().nullable(),
});

/** Por que uma obra planejada ainda não começou, e em quanto tempo a espera acaba. */
const PlannedWaitingSchema = z.strictObject({
  /**
   * `upgrading`: o edifício tem outra obra antes desta. `gate`: falta o nível de outro edifício.
   * `capacity`: o custo não cabe no depósito. `resources`: falta recurso que a produção ainda
   * junta. `queue`: os pedreiros estão ocupados.
   */
  reason: z.enum(['queue', 'resources', 'capacity', 'gate', 'upgrading']),
  /** "espera 120 de madeira"; "não cabe no Armazém: amplie-o". Minúscula, sem ponto final. */
  text: z.string(),
  /** Segundos reais até a espera acabar, com as taxas de agora; `null` quando esperar não resolve. */
  etaSeconds: z.number().nullable(),
});

/** Uma obra planejada: o orçamento, se é automática e o que ela espera. */
const PlannedUpgradeSchema = UpgradeSchema.extend({
  /** Marcada "iniciar quando houver recursos": o motor a inicia sozinho assim que puder. */
  autoStart: z.boolean(),
  /** O que a obra espera para começar; `null` quando já pode ser iniciada (só nas manuais). */
  waiting: PlannedWaitingSchema.nullable(),
});

/** Uma obra em curso em uma das filas. */
const ActiveConstructionSchema = z.strictObject({
  building: buildingId,
  label: z.string(),
  targetLevel: z.number(),
  secondsRemaining: z.number(),
  totalSeconds: z.number(),
  progressPercent: z.number(),
  /** `amount` volta ao estoque; `lost` não cabe no depósito e se perde. */
  refund: z.array(
    z.strictObject({
      resource: resourceId,
      label: z.string(),
      amount: z.number(),
      lost: z.number(),
    }),
  ),
});

/**
 * Onde um objetivo se cumpre: é para lá que a interface leva quem quer cumpri-lo, sem conhecer
 * objetivo nenhum pelo id.
 */
const ObjectiveTargetSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('workers'), building: z.enum(PRODUCTION_BUILDING_IDS) }),
  z.strictObject({ kind: z.literal('building'), building: buildingId }),
  z.strictObject({ kind: z.literal('recruitment') }),
  z.strictObject({ kind: z.literal('council') }),
  z.strictObject({ kind: z.literal('planned') }),
  z.strictObject({ kind: z.literal('season'), season: z.enum(SEASON_IDS) }),
  z.strictObject({ kind: z.literal('tavern') }),
  z.strictObject({ kind: z.literal('expeditions') }),
  z.strictObject({ kind: z.literal('army') }),
  z.strictObject({ kind: z.literal('market') }),
]);

const ObjectiveSchema = z.strictObject({
  id: z.string(),
  /** A ação, sem ponto: "Construa a Torre de Vigia". */
  title: z.string(),
  /** O porquê, em uma frase. */
  hint: z.string(),
  /** A recompensa, sem ponto: "+40 pedra"; "+10 de moral por 1 dia de jogo (40 min)". */
  reward: z.string(),
  status: z.enum(['active', 'completed']),
  progress: z.strictObject({ current: z.number(), target: z.number() }),
  /**
   * O que falta agora, em uma frase pronta; `null` no objetivo concluído e naquele a que só
   * falta uma ordem que o jogador já pode dar.
   */
  missing: z.string().nullable(),
  target: ObjectiveTargetSchema,
});

/**
 * A conta da lenha, em unidades, com os habitantes e os trabalhadores de agora: o que a lareira
 * queima, o que a Serraria entrega no mesmo prazo e quanto falta guardar.
 */
const FirewoodSchema = z.strictObject({
  /** Madeira queimada por hora real. */
  perHour: z.number(),
  winterTotal: z.number(),
  winterProduction: z.number(),
  stock: z.number(),
  /** Madeira que a Serraria ainda junta antes de a estação da conta começar. */
  gathered: z.number(),
  /** Madeira que as obras planejadas automáticas vão levar do estoque no prazo da conta. */
  reserved: z.number(),
  /** Quanto falta guardar, já sem o que as obras levam; 0 quando o estoque e a Serraria cobrem. */
  missing: z.number(),
  text: z.string(),
});

/**
 * A comida na estação que vem, com os habitantes e os trabalhadores de agora: o saldo logo
 * depois da virada e, se ele não cobre as bocas, quando a comida acaba. É o que o prazo da
 * estação de agora (`resources[].depletesInSeconds`) não vê.
 */
const FoodForecastSchema = z.strictObject({
  /** Saldo de comida por hora real logo depois da virada. */
  perHour: z.number(),
  /** Comida que a virada deve encontrar em estoque, em unidades. */
  stockAtTurn: z.number(),
  /**
   * Segundos reais, a contar de agora, até a comida acabar na estação que vem; `null` quando
   * ela cresce ou atravessa a estação, e quando a lenha acaba antes (com o frio a conta é outra).
   */
  depletesInSeconds: z.number().nullable(),
  text: z.string(),
});

/** O que uma moral vale: o número, a faixa e o fator que ela põe na produção. */
const MoraleLevelSchema = z.strictObject({
  /** De 0 a 100. */
  value: z.number(),
  band: z.enum(MORALE_BAND_IDS),
  /** "Inquieto". */
  bandLabel: z.string(),
  /** O fator na produção, em centésimos: 109 é "produção × 1,09"; pode ter meia unidade. */
  multiplierPercent: z.number(),
});

/**
 * A moral do feudo (GDD §5.7). Ela só muda na virada do dia: `value` é a que vale desde a
 * última virada, e `terms`, a conta que a **próxima** virada vai fazer se nenhuma ordem chegar
 * antes. Quando as duas não coincidem, `next` e `nextText` dizem para onde a moral vai.
 */
const MoraleSchema = MoraleLevelSchema.extend({
  /** "Moral 68 (Contente): produção × 1,09." */
  text: z.string(),
  /** Os termos da conta da próxima virada, a começar pela base; somam `next.value` antes do limite. */
  terms: z.array(
    z.strictObject({ id: z.enum(MORALE_TERM_IDS), label: z.string(), amount: z.number() }),
  ),
  /** A mesma conta em uma linha: "50 (base) + 10 (comida guardada para 8 h) = 60". */
  breakdown: z.string(),
  /** Segundos reais até a próxima virada do dia, quando a moral é recalculada. */
  nextUpdateInSeconds: z.number(),
  /** O que a próxima virada faz da moral, se nada mudar até lá. */
  next: MoraleLevelSchema,
  /** "A moral só muda na virada do dia: na próxima, cai de 60 para 30 (Inquieto)." */
  nextText: z.string(),
  /** O que mais pesa na conta e o que fazer; `null` quando não há o que melhorar. */
  advice: z.string().nullable(),
  /** A comida guardada que vale o bônus: quanto é preciso ter e quanto falta, em unidades. */
  foodReserve: z.strictObject({
    covered: z.boolean(),
    /** A próxima virada do dia vai encontrar a reserva: é ela que decide o bônus. */
    holdsAtNextTurn: z.boolean(),
    needed: z.number(),
    missing: z.number(),
    bonus: z.number(),
    text: z.string(),
  }),
  /** O que a moral e a fome longa fazem com a população nas viradas: frases prontas. */
  notes: z.array(z.string()),
  /** Efeitos temporários que a moral carrega; `endsInSeconds` é quando saem da conta. */
  effects: z.array(
    z.strictObject({ label: z.string(), amount: z.number(), endsInSeconds: z.number() }),
  ),
});

/** Uma opção de uma carta do Conselho: o custo e a consequência conhecida, lado a lado. */
const CouncilOptionSchema = z.strictObject({
  id: z.string(),
  /** "Ceder a madeira". */
  label: z.string(),
  /** O que a opção cobra, com o que falta de cada recurso; vazio quando não custa nada. */
  cost: z.array(ResourceCostSchema),
  /** O estoque paga o custo agora. */
  affordable: z.boolean(),
  /** A opção exige algo que o feudo não tem (um edifício, um estoque mínimo). */
  locked: z.boolean(),
  /** "Requer o Celeiro."; `null` quando não está trancada. */
  lockedReason: z.string().nullable(),
  /**
   * O custo e a consequência conhecida, em uma frase pronta: "−40 madeira; +5 de moral por 2 dias
   * de jogo (1 h 20 min)". O que a opção esconde não sai em lugar nenhum da visão: só a pista.
   */
  effectsText: z.string(),
  /** A pista do que pode vir depois. */
  hint: z.string(),
  /** O Conselho vai lembrar desta escolha; não diz como nem quando. */
  remembered: z.string().optional(),
  /** "Só no Ano da Feira.": a opção que o ano com nome pôs nesta carta. */
  year: z.string().optional(),
  /** Só na carta de vizinho: o que cada casa acha, com a mesma frase que fecha `effectsText`. */
  regard: z
    .array(z.strictObject({ house: z.string(), pleased: z.boolean(), text: z.string() }))
    .optional(),
});

/** As peças de um brasão. Os identificadores são texto livre: peça nova não derruba app antigo. */
const CrestSchema = z.strictObject({
  partition: z.string(),
  figure: z.string(),
  colors: z.strictObject({ field: z.string(), second: z.string(), figure: z.string() }),
  description: z.string(),
});

/** Uma história à espera (os Ecos): sem prazo e fora de `pendingDecisions`. */
const StorySchema = z.strictObject({
  instanceId: z.string(),
  title: z.string(),
  theme: z.enum(ART_THEME_IDS),
  origin: z.string(),
  /** Só na carta de vizinho: as casas que a mandaram. */
  houses: z.array(z.string()).optional(),
  /** Só na carta de vizinho: a pintura dela; a tela que não a tem usa o tema. */
  scene: z.string().optional(),
  text: z.string(),
  options: z.array(CouncilOptionSchema),
});

/** Uma carta do Conselho à espera de resposta. */
const CouncilCardSchema = z.strictObject({
  /** O que `answerCard` recebe: a ocorrência, não o modelo. */
  instanceId: z.string(),
  title: z.string(),
  /** A situação, já na variante que lembra a escolha anterior, quando há. */
  text: z.string(),
  /** Segundos reais até o conselho decidir sozinho. */
  expiresInSeconds: z.number(),
  /** A opção que o conselho aplica se o prazo acabar, na dificuldade desta partida. */
  defaultOptionId: z.string(),
  defaultOptionLabel: z.string(),
  /** O tema da cena, um dos oito públicos; ausente, a tela usa a moldura simples. */
  theme: artTheme,
  /** A pintura da carta própria do ano com nome ("wolf-spring"); a tela que não a tem usa o tema. */
  scene: z.string().optional(),
  /** "Sem resposta até o fim do prazo, o conselho decide sozinho: conservar as reservas." */
  expiryNote: z.string(),
  /**
   * De onde a história vem, quando a carta é a continuação de outra: a carta anterior, a opção
   * aplicada nela e a frase pronta; `null` na carta que veio do sorteio.
   */
  followsFrom: z
    .strictObject({ title: z.string(), optionLabel: z.string(), text: z.string() })
    .nullable(),
  options: z.array(CouncilOptionSchema),
});

/** O Conselho do Feudo (GDD §7). Flags e efeitos escondidos nunca saem do servidor. */
const CouncilSchema = z.strictObject({
  /** As cartas à espera, na ordem em que chegaram. */
  pending: z.array(CouncilCardSchema),
  /** As histórias à espera; ausente sem nenhuma. */
  stories: z.array(StorySchema).optional(),
  /**
   * Segundos reais até a próxima audiência, se ela puder trazer carta; `null` quando não pode
   * (a mesa cheia, ou nenhum assunto para o feudo como ele está: `note` diz qual).
   */
  nextCardInSeconds: z.number().nullable(),
  /** Na próxima audiência a mesa ainda vai estar cheia, se nenhuma carta for respondida. */
  blockedByPending: z.boolean(),
  /** Segundos reais até a próxima audiência, traga ela carta ou não. */
  nextAudienceInSeconds: z.number(),
  /** Por que a próxima audiência não traz carta, e o que fazer; `null` quando ela pode trazer. */
  note: z.string().nullable(),
  /** As regras em uma frase, no ritmo da partida: a cadência, o limite e o prazo de resposta. */
  rulesText: z.string(),
});

/**
 * Uma decisão à espera do jogador, uma união fechada por `kind`: uma carta do Conselho (`id` é o
 * `instanceId`), uma expedição na encruzilhada (`id` é o da expedição) ou a próxima onda do
 * Cerco (`siegeWave`, desde o protocolo 4). Um tipo
 * novo de decisão sobe o protocolo: o app que não o conhece recusaria a visão inteira.
 */
const PendingDecisionSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('card'),
    id: z.string(),
    title: z.string(),
    expiresInSeconds: z.number(),
    theme: artTheme,
  }),
  z.strictObject({
    kind: z.literal('crossroads'),
    id: z.string(),
    title: z.string(),
    expiresInSeconds: z.number(),
    theme: artTheme,
  }),
  z.strictObject({
    kind: z.literal('siegeWave'),
    id: z.string(),
    title: z.string(),
    wave: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    expiresInSeconds: z.number(),
    options: z.array(
      z.strictObject({
        formationId: z.string().nullable(),
        label: z.string(),
        selected: z.boolean(),
      }),
    ),
  }),
]);

/** Somente os fatos públicos do Cerco; a composição permanece sob névoa. */
const SiegeSchema = z.strictObject({
  year: z.number(),
  scheduledInSeconds: z.number(),
  current: z.number(),
  nextWaveInSeconds: z.number().nullable(),
  plan: z.strictObject({
    1: z.string().nullable(),
    2: z.string().nullable(),
    3: z.string().nullable(),
  }),
  result: z.enum(['glorious', 'victory', 'fall']).nullable(),
  resultText: z.string().nullable(),
  waves: z.array(
    z.strictObject({
      number: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      title: z.string(),
      omens: z.array(z.string()),
    }),
  ),
  militiaOffer: z.strictObject({
    maxCount: z.number(),
    canCall: z.boolean(),
    blockedReason: z.string().nullable(),
    untilInSeconds: z.number().nullable(),
    warningSeconds: z.number(),
    /** Adições do protocolo 4; ausentes nas visões anteriores. */
    targetId: z.string().nullable().optional(),
    termsText: z.string().optional(),
    activeCount: z.number().optional(),
  }),
  aftermath: z
    .strictObject({
      summary: z.string(),
      endsInSeconds: z.number(),
      repairText: z.string().nullable(),
      repairEndsInSeconds: z.number().nullable(),
      reconstructionText: z.string().nullable(),
      reconstructionEndsInSeconds: z.number().nullable(),
    })
    .nullable()
    .optional(),
  /** A Horda já rompeu a defesa neste Cerco (V7-D1); ausente antes da primeira onda. */
  breached: z.boolean().optional(),
  /** O relatório da última onda, em `army.reports`; ausente se já foi descartado. */
  lastReportId: z.string().optional(),
});

/**
 * Um item, como a tela o mostra: o nome, a frase, o espaço, a raridade e o que soma, em
 * palavras. `id` é o que `equipItem` recebe.
 */
const ItemSchema = z.strictObject({
  id: z.string(),
  label: z.string(),
  text: z.string(),
  slot: z.enum(ITEM_SLOT_IDS),
  slotLabel: z.string(),
  rarityLabel: z.string(),
  bonusText: z.string(),
  bonusPercent: z.number(),
  /** Os usos que restam e a durabilidade da raridade (V4B-T3). */
  condition: z.number(),
  durability: z.number(),
  /** Gasto: em 0, o item não dá bônus até o Ferreiro repará-lo. */
  worn: z.boolean(),
  conditionText: z.string(),
});

/** O rosto de um herói em peças, com o texto da mesma informação e o `hash` das peças. */
const HeroLookSchema = z.strictObject({
  skin: z.string(),
  face: z.string(),
  hair: z.string(),
  hairColor: z.string(),
  brow: z.string(),
  beard: z.string(),
  description: z.string(),
  hash: z.string(),
});

/** Um herói, como a ficha o mostra: o poder explicado e o soldo em ouro por hora real. */
const HeroSchema = z.strictObject({
  /** O identificador que `dismissHero` recebe. */
  id: z.string(),
  name: z.string(),
  classLabel: z.string(),
  ...ClassAndTraitIds,
  /** A aparência fixa, em peças: calculada no servidor, igual em qualquer navegador. */
  look: HeroLookSchema.optional(),
  /** O laço ou a rixa que ele tem com outro herói. */
  bond: z
    .strictObject({
      kind: z.enum(BOND_KINDS),
      withId: z.string(),
      label: z.string(),
      text: z.string(),
    })
    .optional(),
  level: z.number(),
  xp: z.number(),
  /** Quanto falta juntar, no total, para o nível seguinte; `null` no nível máximo. */
  xpToNext: z.number().nullable(),
  traits: z.array(z.strictObject({ label: z.string(), text: z.string() })),
  statusText: z.string(),
  /** Está no feudo, pronto ou em recuperação: pode ser dispensado e equipado. */
  atHome: z.boolean(),
  /** Está no feudo e sem ferimento: pode partir em uma expedição. */
  canDepart: z.boolean(),
  canDismiss: z.boolean(),
  dismissText: z.string(),
  /** O ferimento que ainda não sarou, com o prazo em segundos reais; `null` sem ele. */
  injury: z.strictObject({ severityLabel: z.string(), recoversInSeconds: z.number() }).nullable(),
  /** Está em cativeiro: não recebe soldo e só volta com um Resgate. */
  captive: z.boolean(),
  /** A ala que ele comanda em uma formação salva (a Defesa ativa antes das outras); `null` sem comando. */
  commanding: z
    .strictObject({
      formationId: z.string(),
      formationName: z.string(),
      wing: z.enum(WING_IDS),
      wingLabel: z.string(),
      isActive: z.boolean(),
    })
    .nullable(),
  /** É quem o próximo Resgate solta: entre os cativos, o que está lá há mais tempo. */
  nextRescued: z.boolean(),
  /** Os três espaços, com o que ele leva em cada um; `item` é `null` no espaço vazio. */
  equipment: z.array(
    z.strictObject({
      slot: z.enum(ITEM_SLOT_IDS),
      slotLabel: z.string(),
      item: ItemSchema.nullable(),
    }),
  ),
  power: z.number(),
  powerBreakdown: z.string(),
  wagePerHour: z.number(),
  wageNextLevelPerHour: z.number().nullable(),
  wageNextLevelText: z.string().nullable(),
  /** O que ele dá à ala que comandar em uma batalha: a aura da classe, em uma frase. */
  commanderText: z.string(),
  discontent: z.boolean(),
});

/**
 * Os heróis e o soldo deles. `coveredForSeconds` é por quanto tempo real o ouro ainda paga a
 * equipe (`null` sem herói e quando o ouro não acaba; zero com o soldo em atraso), sem contar
 * quem ainda vai chegar: isso é `afterArrivals`. No atraso, os dois prazos são segundos reais
 * até a virada de dia que cobra cada consequência.
 */
/**
 * Um passo do percurso de uma expedição: o nó, a frase e o desfecho em palavra. `notes` é o que
 * o passo fez à equipe e ao mundo, uma frase por fato (quem se feriu, quem subiu de nível, o que
 * foi achado).
 */
const ExpeditionLogSchema = z.strictObject({
  title: z.string(),
  text: z.string(),
  /** O desfecho do passo, para o ícone ao lado da palavra (`outcomeLabel`). */
  outcome: z.enum(['full', 'success', 'setback', 'disaster', 'passed', 'chosen']),
  outcomeLabel: z.string(),
  notes: z.array(z.string()),
  /** Quem se destacou em um nó com prova, pelo nome; `null` no resto. `text` já o diz. */
  standoutName: z.string().nullable(),
  /** O que o Revés ou o Desastre ensina, a frase que `text` já traz; `null` no resto. */
  lessonText: z.string().nullable(),
});

const GuildSchema = z.strictObject({
  /** A história entre dois heróis à espera da palavra do senhor: sem prazo. */
  bondMoment: z
    .strictObject({
      bondId: z.string(),
      heroIds: z.tuple([z.string(), z.string()]),
      title: z.string(),
      theme: z.enum(ART_THEME_IDS),
      text: z.string(),
      note: z.string(),
      options: z.array(CouncilOptionSchema),
    })
    .optional(),
  /**
   * A situação da equipe em uma frase: como o primeiro herói chega, o que abre a Guilda dos
   * Aventureiros ou quantas expedições ela sustenta.
   */
  text: z.string(),
  /** O edifício da Guilda dos Aventureiros, como `constructions.available` o chama. */
  building: buildingId,
  /** A Guilda dos Aventureiros está erguida. */
  built: z.boolean(),
  level: z.number(),
  /** Quantas expedições ela sustenta ao mesmo tempo; zero sem ela. */
  slots: z.number(),
  /** As Posturas, para a escolha no envio. */
  postures: z.array(
    z.strictObject({
      id: z.enum(['cautious', 'balanced', 'bold']),
      label: z.string(),
      text: z.string(),
    }),
  ),
  /**
   * Os destinos que a Guilda conhece, com o que o jogador sabe antes de enviar: a duração de
   * quem enviasse agora, em segundos reais, o risco em palavra, o que a equipe precisa ter e o
   * primeiro trecho, até a primeira encruzilhada. O que vem depois dela não sai do servidor.
   */
  available: z.array(
    z.strictObject({
      /** O identificador que `sendExpedition` recebe. */
      modelId: z.string(),
      label: z.string(),
      riskText: z.string(),
      /** Prazo de envio dos destinos especiais, em segundos reais. */
      expiresInSeconds: z.number().int().nonnegative().optional(),
      durationSeconds: z.number(),
      durationNote: z.string(),
      requirementsText: z.string(),
      teamMin: z.number(),
      teamMax: z.number(),
      /** O nível que todo herói da equipe precisa ter. */
      teamMinLevel: z.number(),
      /** A maior dificuldade do primeiro trecho, a que `firstStretchText` escreve; `null` sem prova. */
      firstStretchDifficulty: z.number().nullable(),
      /**
       * O que a equipe precisa valer contra a prova mais dura do primeiro trecho: com
       * `comfortPower` ou mais, nem a pior sorte tira o Sucesso; abaixo de `riskPower`, a pior
       * sorte dá Desastre. `null` quando o trecho não tem prova.
       */
      fit: z
        .strictObject({ comfortPower: z.number(), riskPower: z.number(), text: z.string() })
        .nullable(),
      /** O poder de cada herói que pode partir, contra essa prova: a equipe vale a soma. */
      heroFit: z.array(z.strictObject({ heroId: z.string(), power: z.number() })),
      /** O que cada dupla de companheiros soma a mais quando vai junta. */
      pairFit: z
        .array(z.strictObject({ heroIds: z.tuple([z.string(), z.string()]), power: z.number() }))
        .optional(),
      locked: z.boolean(),
      lockedReason: z.string().nullable(),
      /** Quem pode ir agora: está pronto e tem o nível que o modelo pede. */
      eligibleHeroIds: z.array(z.string()),
      /** Existe agora uma equipe que a ordem de envio aceitaria (tamanho, nível, classe, lugar). */
      canSend: z.boolean(),
      /** A menor equipe que serve, a que a tela marca de saída; vazia sem `canSend`. */
      suggestedTeam: z.array(z.string()),
      /** Por que nenhuma equipe pode partir agora, em uma frase; `null` com `canSend`. */
      sendBlockedReason: z.string().nullable(),
      firstStretchText: z.string(),
      /** É o Resgate: só existe com alguém em cativeiro, e é o que o traz de volta. */
      rescue: z.boolean(),
      /** O estado da sabotagem da Fortaleza da Horda; `null` nos outros destinos. */
      sabotage: z
        .strictObject({
          attemptsLeft: z.number(),
          wavesWeakened: z.array(z.number()),
          alerted: z.boolean(),
        })
        .nullable(),
    }),
  ),
  /**
   * As expedições em curso: onde a equipe está, quanto falta para o nó de agora (segundos
   * reais; `null` na encruzilhada), o que já aconteceu e, parada em uma encruzilhada, as
   * opções com a pista de cada uma, o prazo real e o que a Postura fará sem resposta.
   */
  expeditions: z.array(
    z.strictObject({
      /** O identificador que `chooseExpeditionPath` recebe. */
      id: z.string(),
      label: z.string(),
      postureLabel: z.string(),
      teamNames: z.array(z.string()),
      statusText: z.string(),
      nodeTitle: z.string(),
      nodeEndsInSeconds: z.number().nullable(),
      /** Só existe na volta para casa. */
      returning: z.literal(true).optional(),
      log: z.array(ExpeditionLogSchema),
      crossroads: z
        .strictObject({
          title: z.string(),
          theme: artTheme,
          text: z.string(),
          decidesInSeconds: z.number(),
          postureLabel: z.string(),
          postureOptionId: z.string(),
          postureOptionLabel: z.string(),
          postureText: z.string(),
          options: z.array(
            z.strictObject({
              id: z.string(),
              label: z.string(),
              hint: z.string(),
              locked: z.boolean(),
              lockedReason: z.string().nullable(),
            }),
          ),
        })
        .nullable(),
    }),
  ),
  /** Os relatórios guardados, do mais novo ao mais antigo, nó a nó. */
  reports: z.array(
    z.strictObject({
      expeditionId: z.string(),
      label: z.string(),
      postureLabel: z.string(),
      teamNames: z.array(z.string()),
      /** Um passo por nó e por escolha; o último é o caminho de volta, de quem voltou. */
      log: z.array(ExpeditionLogSchema),
      /** O que a jornada custou; "Sem perdas…" quando nada. */
      lossesText: z.string(),
      /** O que ela deixou além do saque: caminho novo, tile limpo, cativo solto, níveis; `null` sem nenhum. */
      deedsText: z.string().nullable(),
      lootText: z.string(),
      /** O que foi para o arsenal e o que virou ouro; `null` sem item. */
      itemsText: z.string().nullable(),
      /** Ninguém da equipe voltou. */
      lost: z.boolean(),
    }),
  ),
  /** O que dispensar um herói custa (sem devolução), para a confirmação da ordem. */
  dismissText: z.string(),
  heroLimit: z.number(),
  heroes: z.array(HeroSchema),
  /**
   * Os heróis que uma carta prometeu e que ainda não chegaram, na ordem em que chegam: quem é e
   * em quantos segundos reais chega. `blockedReason` diz por que quem já devia ter chegado
   * ainda espera.
   */
  arriving: z.array(
    z.strictObject({
      name: z.string(),
      classLabel: z.string(),
      ...ClassAndTraitIds,
      traits: z.array(z.strictObject({ label: z.string(), text: z.string() })),
      arrivesInSeconds: z.number(),
      blockedReason: z.string().nullable(),
    }),
  ),
  /** O arsenal: os itens sem dono, na ordem em que chegaram, o teto e a frase dele. */
  inventory: z.array(ItemSchema),
  inventoryCap: z.number(),
  /** Os espaços de equipamento, na ordem, com o nome: o `id` é o `slot` de `unequipItem`. */
  equipmentSlots: z.array(z.strictObject({ id: z.enum(ITEM_SLOT_IDS), label: z.string() })),
  inventoryText: z.string(),
  /** O que dizer de quem está em cativeiro; `null` sem ninguém lá. */
  captiveText: z.string().nullable(),
  /** Quem o próximo Resgate solta, pelo nome; `null` sem ninguém em cativeiro. */
  rescueTargetName: z.string().nullable(),
  wage: z.strictObject({
    perHour: z.number(),
    coveredForSeconds: z.number().nullable(),
    /**
     * O soldo depois de chegarem os heróis prometidos com instante marcado: quanto a equipe
     * passa a custar por hora real e por quantos segundos reais o ouro ainda a paga contando o
     * soldo de cada um desde a chegada. `null` sem ninguém a caminho.
     */
    afterArrivals: z
      .strictObject({
        perHour: z.number(),
        coveredForSeconds: z.number().nullable(),
      })
      .nullable(),
    arrears: z
      .strictObject({
        secondsElapsed: z.number(),
        text: z.string(),
        discontentInSeconds: z.number().nullable(),
        nextDepartureInSeconds: z.number().nullable(),
      })
      .nullable(),
    /**
     * O atraso que fechou há pouco e ainda cobra uma partida na próxima virada do dia: quem
     * parte, em uma frase, e em quantos segundos reais. `null` no caso comum.
     */
    lingering: z.strictObject({ text: z.string(), departureInSeconds: z.number() }).nullable(),
  }),
});

/**
 * A Taverna. Existe sempre: sem o edifício, `level` é zero, `text` diz como erguê-la e as listas
 * vêm vazias. `offers` são os candidatos **desta** rotação, com o preço de agora (já com o
 * desconto de um Carismático no feudo) e o soldo em ouro por hora real; os da próxima rotação
 * não saem do servidor. `nextRotationInSeconds` são segundos reais até a lista trocar.
 */
const TavernSchema = z.strictObject({
  level: z.number(),
  text: z.string(),
  offers: z.array(
    z.strictObject({
      /** O identificador que `hireHero` recebe. */
      offerId: z.string(),
      name: z.string(),
      classLabel: z.string(),
      ...ClassAndTraitIds,
      level: z.number(),
      traits: z.array(z.strictObject({ label: z.string(), text: z.string() })),
      price: z.number(),
      priceText: z.string(),
      wagePerHour: z.number(),
      affordable: z.boolean(),
      blockedReason: z.string().nullable(),
    }),
  ),
  nextRotationInSeconds: z.number().nullable(),
  festival: z.strictObject({
    available: z.boolean(),
    cost: z.array(ResourceCostSchema),
    effectText: z.string(),
    blockedReason: z.string().nullable(),
    /** Segundos reais até a moral deixar de contar o festival em curso; `null` sem festival. */
    activeForSeconds: z.number().nullable(),
  }),
});

/**
 * O Mercado. Existe sempre: sem o edifício, `level` é zero, `text` diz como erguê-lo e `prices`
 * vem vazia. Só sai o preço **de hoje**: o de amanhã ainda não foi sorteado, o de ontem só
 * aparece como tendência (`trend`), e o gerador nunca sai do servidor. `buy` e `sell` são
 * **milésimos de ouro por unidade** (inteiros): a ordem cobra `amount × buy` e paga
 * `amount × sell`, sem outro arredondamento. `quoteDay` é o que a ordem `trade` devolve.
 */
const SmithySchema = z.strictObject({
  /** O edifício do Ferreiro: é o que `startConstruction` recebe. */
  building: buildingId,
  built: z.boolean(),
  level: z.number(),
  text: z.string(),
  /** As armas forjadas, em unidades inteiras. */
  weapons: z.number(),
  weaponsLabel: z.string(),
  /** O lote na forja, com os segundos reais que faltam; `null` sem lote. */
  forge: z
    .strictObject({
      kind: z.enum(['weapons', 'repair']),
      amount: z.number(),
      label: z.string(),
      endsInSeconds: z.number(),
      totalSeconds: z.number(),
      /** Só o lote de armas se cancela; um reparo, não. */
      cancelable: z.boolean(),
      /** "Cancelar devolve 80%: 1 de ferro e 0 de madeira." */
      refundText: z.string(),
      /** O rótulo do botão: "Cancelar (devolve 80%)"; vazio no reparo. */
      cancelLabel: z.string(),
    })
    .nullable(),
  /** Os itens que o Ferreiro pode refazer, e por que cada um pode ou não (V4B-T3). */
  repairOffer: z.strictObject({
    items: z.array(
      z.strictObject({
        itemId: z.string(),
        label: z.string(),
        rarityLabel: z.string(),
        condition: z.number(),
        durability: z.number(),
        points: z.number(),
        ironCost: z.number(),
        costText: z.string(),
        seconds: z.number(),
        heroName: z.string().nullable(),
        canRepair: z.boolean(),
        blockedReason: z.string().nullable(),
      }),
    ),
  }),
  perWeaponSeconds: z.number(),
  offer: z.strictObject({
    maxAmount: z.number(),
    /** Um lote de cada tamanho, de 1 até `batchMax`: custo por extenso, segundos reais, se paga. */
    options: z.array(
      z.strictObject({
        amount: z.number(),
        costText: z.string(),
        seconds: z.number(),
        affordable: z.boolean(),
      }),
    ),
    batchMax: z.number(),
    costText: z.string(),
    batchSeconds: z.number(),
    blockedReason: z.string().nullable(),
  }),
});

const unitId = z.enum(UNIT_IDS);

const ArmySchema = z.strictObject({
  warCouncilTitle: z.string(),
  campaign: z
    .strictObject({
      formationId: z.string(),
      formationName: z.string(),
      tile: z.string(),
      destination: z.string(),
      phase: z.enum(['marching', 'returning']),
      text: z.string(),
      battleInSeconds: z.number(),
      returnsInSeconds: z.number(),
      reportId: z.string().nullable(),
    })
    .nullable(),
  campAssault: z.strictObject({
    text: z.string(),
    travelSeconds: z.number(),
    totalSeconds: z.number(),
    blockedReason: z.string().nullable(),
    formations: z.array(
      z.strictObject({
        formationId: z.string(),
        canAttack: z.boolean(),
        blockedReason: z.string().nullable(),
      }),
    ),
  }),
  /** O edifício do Quartel: é o que `startConstruction` recebe. */
  building: buildingId,
  built: z.boolean(),
  level: z.number(),
  text: z.string(),
  total: z.number(),
  omens: z.array(
    z.strictObject({
      text: z.string(),
      wave: z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable(),
    }),
  ),
  cap: z.number(),
  foodText: z.string(),
  hungerText: z.string().optional(),
  units: z.array(
    z.strictObject({
      id: unitId,
      label: z.string(),
      count: z.number(),
      line: z.enum(['front', 'back']),
      attack: z.number(),
      defense: z.number(),
      health: z.number(),
      initiative: z.number(),
      counters: z.string(),
      costText: z.string(),
      secondsEach: z.number(),
      foodPerHour: z.string(),
    }),
  ),
  /** O lote em treino, com os segundos reais que faltam; `null` sem lote. */
  training: z
    .strictObject({
      unit: unitId,
      unitLabel: z.string(),
      amount: z.number(),
      label: z.string(),
      endsInSeconds: z.number(),
      totalSeconds: z.number(),
      cancelRefundText: z.string(),
      lotKey: z.string(),
    })
    .nullable(),
  offer: z.array(
    z.strictObject({
      unit: unitId,
      maxAmount: z.number(),
      batchMax: z.number(),
      blockedReason: z.string().nullable(),
      /** Os lotes que a ordem aceitaria agora (1 até `maxAmount`): tropa, custo, segundos reais. */
      options: z.array(
        z.strictObject({
          amount: z.number(),
          label: z.string(),
          costText: z.string(),
          seconds: z.number(),
        }),
      ),
    }),
  ),
  /** As formações salvas, na ordem em que foram criadas. */
  formations: z.array(
    z.strictObject({
      id: z.string(),
      name: z.string(),
      isActive: z.boolean(),
      /** Os seis postos: alas da esquerda para a direita, frente antes da retaguarda. */
      posts: z.array(
        z.strictObject({
          wing: z.enum(WING_IDS),
          wingLabel: z.string(),
          line: z.enum(LINE_IDS),
          lineLabel: z.string(),
          unit: unitId.nullable(),
          unitLabel: z.string().nullable(),
          count: z.number(),
          text: z.string(),
        }),
      ),
      commanders: z.array(
        z.strictObject({
          wing: z.enum(WING_IDS),
          wingLabel: z.string(),
          heroId: z.string().nullable(),
          heroName: z.string().nullable(),
          classLabel: z.string().nullable(),
        }),
      ),
      total: z.number(),
      shortfall: z.array(
        z.strictObject({ unit: unitId, unitLabel: z.string(), missing: z.number() }),
      ),
      shortfallText: z.string(),
      canDelete: z.boolean(),
      /** Há uma prévia desta formação e ela mudou depois. */
      previewStale: z.boolean(),
    }),
  ),
  editor: z.strictObject({
    warning: z.string().nullable(),
    postMax: z.number(),
    formationsCap: z.number(),
    canSaveNew: z.boolean(),
    /** Os nomes das alas e das linhas, para a grade do editor. */
    wingLabels: z.strictObject({ left: z.string(), center: z.string(), right: z.string() }),
    lineLabels: z.strictObject({ front: z.string(), back: z.string() }),
    units: z.array(
      z.strictObject({
        id: unitId,
        label: z.string(),
        line: z.enum(LINE_IDS),
        available: z.number(),
      }),
    ),
    heroes: z.array(
      z.strictObject({
        heroId: z.string(),
        name: z.string(),
        classLabel: z.string(),
        reason: z.string().nullable(),
      }),
    ),
  }),
  /** A última prévia do Conselho de Guerra (V4D-T2); `null` até a primeira. */
  preview: z
    .strictObject({
      warning: z.string().nullable(),
      formationId: z.string(),
      siegeWave: z.union([z.literal(1), z.literal(2), z.literal(3)]).nullable(),
      runs: z.number(),
      /** Vitória % (inclui a Gloriosa), Gloriosa % e Derrota %; Vitória e Derrota somam 100. */
      winsPercent: z.number(),
      gloriousPercent: z.number(),
      lossesPercent: z.number(),
      /** O risco principal em uma frase, montada no motor a partir do fator. */
      riskText: z.string(),
      expectedLosses: z.array(
        z.strictObject({
          wing: z.enum(WING_IDS),
          line: z.enum(LINE_IDS),
          unit: unitId,
          unitLabel: z.string(),
          start: z.number(),
          expected: z.number(),
          text: z.string(),
        }),
      ),
      /** O inimigo que a prévia supôs por posto; `?` no texto onde a informação não existe. */
      knownEnemy: z.array(
        z.strictObject({
          wing: z.enum(WING_IDS),
          wingLabel: z.string(),
          line: z.enum(LINE_IDS),
          lineLabel: z.string(),
          known: z.boolean(),
          unitLabel: z.string(),
          count: z.number(),
          text: z.string(),
        }),
      ),
    })
    .nullable(),
  /** Os relatórios das batalhas, do mais novo ao mais antigo (V4D-T4.3). */
  reports: z.array(
    z.strictObject({
      id: z.string(),
      mode: z.enum(['defense', 'attack']),
      modeLabel: z.string(),
      outcome: z.enum(['victory', 'held', 'defeat', 'withdrew']),
      outcomeLabel: z.string(),
      ending: z.enum(['annihilation', 'rout', 'chiefFell', 'rounds']),
      endingText: z.string(),
      roundsCount: z.number(),
      factors: z.array(
        z.strictObject({
          factor: z.enum(['wallAbsorbed', 'counter', 'exposedRear', 'flank', 'tower', 'aura']),
          owner: z.enum(['player', 'horde']),
          wing: z.enum(WING_IDS).nullable(),
          wingLabel: z.string().nullable(),
          round: z.number(),
          amount: z.number(),
          percent: z.number().nullable(),
          text: z.string(),
        }),
      ),
      noFactorText: z.string(),
      rounds: z.array(
        z.strictObject({
          round: z.number(),
          attacks: z.array(z.string()),
          casualtiesPlayer: z.number(),
          casualtiesHorde: z.number(),
          moraleText: z.string(),
          wallText: z.string().nullable(),
        }),
      ),
      casualties: z.array(
        z.strictObject({
          owner: z.enum(['player', 'horde']),
          wing: z.enum(WING_IDS),
          line: z.enum(LINE_IDS),
          start: z.number(),
          lost: z.number(),
          text: z.string(),
        }),
      ),
      wall: z.array(
        z.strictObject({
          wing: z.enum(WING_IDS),
          start: z.number(),
          end: z.number(),
          text: z.string(),
        }),
      ),
      commanders: z.array(
        z.strictObject({
          heroId: z.string(),
          name: z.string(),
          classLabel: z.string(),
          wing: z.enum(WING_IDS),
          fate: z.enum(['wounded', 'died']).nullable(),
          fateText: z.string(),
          xp: z.number(),
          text: z.string(),
        }),
      ),
      adjustFormationId: z.string().nullable(),
      companyText: z.string().optional(),
      /** Posto avançado danificado quando esta batalha rompeu a defesa; ausente quando nenhum sofreu. */
      damagedOutpost: z
        .strictObject({
          outpostId: z.string(),
          hex: z.string(),
          text: z.string(),
        })
        .optional(),
    }),
  ),
});

const MarketSchema = z.strictObject({
  /** O edifício do Mercado: é o que `startConstruction` recebe. */
  building: buildingId,
  level: z.number(),
  text: z.string(),
  quoteDay: z.number(),
  /** Segundos reais até o preço e o volume mudarem; `null` sem Mercado. */
  nextChangeInSeconds: z.number().nullable(),
  /** Unidades por recurso por dia de jogo, no nível de agora; 0 sem Mercado. */
  dailyVolume: z.number(),
  prices: z.array(
    z.strictObject({
      resource: z.enum(MARKET_RESOURCE_IDS),
      label: z.string(),
      /**
       * O preço de compra e o de venda de hoje, em **milésimos de ouro por unidade**, inteiros.
       * **Contrato (pendência E-43):** uma ordem de `n` unidades custa ou paga exatamente
       * `n × buy` ou `n × sell` milésimos de ouro, sem outro arredondamento; a tela pode
       * mostrar esse produto como o total, e ele é o que o motor cobra.
       */
      buy: z.number(),
      sell: z.number(),
      buyText: z.string(),
      sellText: z.string(),
      baseText: z.string(),
      trend: z.enum(['up', 'down', 'flat']),
      breakdown: z.string(),
      tradedToday: z.number(),
      remainingToday: z.number(),
      /** A maior compra que seria aceita agora: o volume, o ouro e o lugar no depósito. */
      maxBuyable: z.number(),
      /** A maior venda que seria aceita agora: o volume e o estoque. */
      maxSellable: z.number(),
      /**
       * Quanto dá para vender hoje sem tirar do feudo o que ele guarda: o menor entre
       * `maxSellable` e o estoque acima de `reserve`. É o número do atalho "Vender até N".
       */
      surplusSellable: z.number(),
      /** O que o feudo guarda deste recurso, em unidades, e a frase que diz por quê. */
      reserve: z.number(),
      surplusText: z.string(),
      buyBlockedReason: z.string().nullable(),
      sellBlockedReason: z.string().nullable(),
    }),
  ),
  /**
   * As caravanas na estrada, em ordem de envio: a carga, o preço fixado no envio e a chegada.
   * **O desfecho de nenhuma sai antes da chegada**: a emboscada só é sorteada nela.
   */
  caravans: z.array(
    z.strictObject({
      id: z.string(),
      resource: z.enum(MARKET_RESOURCE_IDS),
      amount: z.number(),
      /** "300 de madeira". */
      cargoText: z.string(),
      /** O preço por unidade fixado no envio, em milésimos de ouro. */
      unitPrice: z.number(),
      unitPriceText: z.string(),
      /** O ouro que a carga inteira rende a esse preço, se chegar inteira. */
      goldText: z.string(),
      destination: z.string(),
      /** Segundos reais até a chegada. */
      arrivesInSeconds: z.number(),
      /** Quem a escolta, pelo nome; `null` sem escolta. */
      escortName: z.string().nullable(),
      text: z.string(),
    }),
  ),
  /**
   * O que uma caravana enviada agora levaria, pagaria e arriscaria. Existe sempre: sem o Mercado
   * no nível das caravanas, `available` é falso, `blockedReason` diz por quê e `resources` e
   * `eligibleEscortIds` vêm vazias. O risco é o de agora, e vale com a Torre de Vigia que o
   * feudo tiver na chegada. `eligibleEscortIds` são os heróis que a ordem `sendCaravan` aceita
   * como escolta: quem decide é o motor.
   */
  caravanOffer: z.strictObject({
    available: z.boolean(),
    blockedReason: z.string().nullable(),
    destination: z.string(),
    maxUnits: z.number(),
    priceRatioText: z.string(),
    /** Segundos reais de viagem. */
    tripSeconds: z.number(),
    /** A chance de emboscada sem escolta, em pontos percentuais. */
    riskPercent: z.number(),
    riskText: z.string(),
    /** "10% na estrada, −5 pela Torre de Vigia Nv1; com escolta, nenhum." */
    riskBreakdown: z.string(),
    lossText: z.string(),
    slots: z.number(),
    slotsInUse: z.number(),
    resources: z.array(
      z.strictObject({
        resource: z.enum(MARKET_RESOURCE_IDS),
        label: z.string(),
        /**
         * O preço por unidade que a caravana fixaria agora, em milésimos de ouro, inteiro.
         * **Contrato (pendência E-43):** a carga de `n` unidades que chega inteira rende
         * exatamente `n × unitPrice` milésimos de ouro, sem outro arredondamento.
         */
        unitPrice: z.number(),
        unitPriceText: z.string(),
        breakdown: z.string(),
        /** A maior carga que seria aceita agora; 0 sem lugar na estrada. */
        maxSendable: z.number(),
        /** O menor entre `maxSendable` e o estoque acima de `reserve`: o que sobra para mandar. */
        surplusSendable: z.number(),
        reserve: z.number(),
        surplusText: z.string(),
      }),
    ),
    eligibleEscortIds: z.array(z.string()),
  }),
});

/**
 * A Torre de Vigia, como o painel da Ameaça a mostra: o que ela faz hoje e o que o próximo nível
 * passaria a fazer. O custo e o botão da obra estão em `constructions.available`.
 */
const ThreatWatchtowerSchema = z.strictObject({
  /** O edifício da Torre: é o que `startConstruction` recebe e o que a lista de obras mostra. */
  building: buildingId,
  /** 0 enquanto não foi construída. */
  level: z.number(),
  /** "Torre de Vigia Nv1: mostra a Ameaça com a explicação e avisa de uma incursão com 1 h de antecedência." */
  text: z.string(),
  /** O que o próximo nível passa a fazer; `null` com a Torre no teto desta versão. */
  next: z.string().nullable(),
});

/**
 * O que protege o feudo de um ataque hoje, e o que a próxima obra da Paliçada mudaria. Sai nas
 * duas formas da Ameaça: só depende do nível da Paliçada, que o jogador conhece.
 */
const ThreatDefenseSchema = z.strictObject({
  /** O edifício da Paliçada: é o que `startConstruction` recebe e o que a lista de obras mostra. */
  building: buildingId,
  /** 0 enquanto não foi construída. */
  palisadeLevel: z.number(),
  /**
   * "Sem Paliçada, nada segura um ataque."; "Paliçada Nv1: segura ataques leves, sem perda nem
   * ferido; os médios passam, mas com metade do estrago."
   */
  text: z.string(),
  /** O que o próximo nível passa a segurar; `null` com a Paliçada no teto. */
  next: z.string().nullable(),
  /** A muralha (V4E-T1): a vida de cada ala e o reparo. */
  wall: z.strictObject({
    levelLabel: z.string(),
    hpText: z.strictObject({ left: z.string(), center: z.string(), right: z.string() }),
    /** A mesma vida em número (V7-D1); ausente sem muralha e nas visões anteriores. */
    wings: z
      .array(z.strictObject({ wing: z.enum(WING_IDS), hp: z.number(), maxHp: z.number() }))
      .optional(),
    repairOffer: z.strictObject({
      canRepair: z.boolean(),
      stone: z.number(),
      gold: z.number(),
      seconds: z.number(),
      text: z.string(),
      blockedText: z.string().nullable(),
      repairingInSeconds: z.number().nullable(),
    }),
  }),
  /** As torres na batalha e o que os vigias dizem da composição (V4E-T1). */
  tower: z.strictObject({
    damageText: z.string().nullable(),
    revealsComposition: z.enum(['none', 'archetypes', 'approximate', 'exact']),
  }),
});

/** Uma incursão que os vigias já avistaram. */
const ThreatIncomingSchema = z.strictObject({
  enemy: z.enum(ENEMY_IDS),
  size: z.enum(['light', 'medium', 'strong']).nullable(),
  /** "Lobos". */
  enemyLabel: z.string(),
  /** Segundos reais até a incursão chegar. */
  inSeconds: z.number(),
  /** "uma matilha pequena"; `null` quando a Torre ainda não distingue o tamanho. */
  sizeText: z.string().nullable(),
  /** "Lobos a caminho. Os vigias contam uma matilha pequena." O prazo fica em `inSeconds`. */
  text: z.string(),
  /**
   * O que este ataque custa a um feudo sem defesa, para ficar ao lado de `defenseText`: "Sem
   * defesa, uma matilha grande leva 15% do estoque de comida e madeira (hoje, 48 de comida e 45
   * de madeira) e fere 2 aldeões, que ficam 40 min sem trabalhar." Sem o tamanho à vista, diz o
   * que cada tamanho custa, e não o revela.
   */
  costText: z.string(),
  /**
   * O que a Paliçada faz a esta incursão: "A Paliçada Nv1 segura este ataque: sem perda nem
   * ferido."; "Sem Paliçada, nada segura este ataque." Sem o tamanho à vista, a frase vale para
   * qualquer um e não o revela. Com a obra da Paliçada em curso, diz se ela fica pronta a tempo.
   */
  defenseText: z.string(),
  /** O que os vigias dizem do exército da incursão, conforme o nível da Torre (V4E-T2.5). */
  compositionText: z.string().nullable(),
  /** Qual posto avançado ativo será danificado se a defesa ceder; ausente sem posto ativo. */
  outpostRiskText: z.string().optional(),
});

/**
 * A Ameaça (GDD §8.2), em duas formas fechadas. **Sem a Torre de Vigia (`known: false`) o
 * número, a tendência, as origens, os tiles e as incursões não saem do servidor**, e este
 * schema recusa uma resposta que os trouxesse. Quem lê confere `known` antes de procurar o
 * número.
 */
const ThreatSchema = z.discriminatedUnion('known', [
  z.strictObject({
    known: z.literal(false),
    /** "Sem uma Torre de Vigia, ninguém sabe o que ronda o feudo." */
    text: z.string(),
    /** Sem Torre não há aviso: sempre `null`. */
    incoming: z.null(),
    /** O tile que uma expedição do jogador limpou, sem o número da Ameaça; `null` sem nenhum. */
    clearedText: z.string().nullable(),
    watchtower: ThreatWatchtowerSchema,
    defense: ThreatDefenseSchema,
  }),
  z.strictObject({
    known: z.literal(true),
    /** "Ameaça 45 de 100." */
    text: z.string(),
    /** De 0 a `max`. */
    level: z.number(),
    /** O fim da barra. */
    max: z.number(),
    /** Quanto a próxima virada do dia soma, já com o limite: 0 com a Ameaça no máximo. */
    risePerDay: z.number(),
    /**
     * A Ameaça depois da próxima virada do dia: a subida e, com uma incursão à vista que chega
     * até lá, a queda dela. A incursão que os vigias ainda não viram não entra.
     */
    nextLevel: z.number(),
    /** Segundos reais até a próxima virada do dia, quando a Ameaça sobe. */
    nextRiseInSeconds: z.number(),
    /** "Sobe 5 a cada dia de jogo (40 min): na próxima virada, vai de 45 para 50." */
    trend: z.string(),
    /** De onde vem a subida, um termo por linha: "+2/dia: Covil de Lobos", "+3/dia: outono". */
    sources: z.array(z.string()),
    /** Os tiles de ameaça conhecidos, em lista: o mapa gráfico é de outra versão. */
    tiles: z.array(z.strictObject({ id: z.string(), label: z.string(), active: z.boolean() })),
    /**
     * A chance, em %, de a próxima virada do dia marcar uma incursão, com a Ameaça que essa
     * virada vai dar; 0 enquanto ela não passa do limiar, e com uma incursão já à vista.
     */
    raidChancePercent: z.number(),
    /** A regra das incursões em frases prontas, no ritmo da partida: a chance, o prazo, o tamanho e a queda. */
    raidRisk: z.string(),
    /**
     * O que cada tamanho de incursão custa a um feudo sem defesa, um por linha, e o que fica
     * depois (o ferimento e a moral): "Ataques leves: levam 10% do estoque de comida e madeira
     * e ferem 1 aldeão."
     */
    raidCosts: z.array(z.string()),
    /** A incursão que os vigias já avistaram; `null` quando não há nenhuma à vista. */
    incoming: ThreatIncomingSchema.nullable(),
    clearedText: z.string().nullable(),
    watchtower: ThreatWatchtowerSchema,
    defense: ThreatDefenseSchema,
  }),
]);

/** Tudo que a interface exibe. O cliente recebe isto pronto e não calcula regras (GDD §14.5). */
export const RelicsSchema = z.strictObject({
  slots: z.number().int().nonnegative(),
  items: z.array(
    z.strictObject({
      relicId: z.enum(RELIC_IDS),
      label: z.string(),
      effectText: z.string(),
      placed: z.boolean(),
      active: z.boolean(),
      effectiveInSeconds: z.number().int().nonnegative().nullable(),
      effectiveText: z.string().nullable(),
      canPlace: z.boolean(),
      canRemove: z.boolean(),
      blockedCode: RejectionCodeSchema.nullable(),
      blockedReason: z.string().nullable(),
    }),
  ),
});

export const VowSchema = z.strictObject({
  id: z.enum(VOW_IDS),
  label: z.string(),
  description: z.string(),
  legacyBonusPercent: z.number(),
});
export const VowsSchema = z.strictObject({
  offer: z.array(VowSchema),
  taken: z.array(VowSchema),
  closesInSeconds: z.number(),
});
export type VowView = z.infer<typeof VowSchema>;
export type VowsView = z.infer<typeof VowsSchema>;

const coordinates = { q: z.int(), r: z.int() };
const visibleTerrain = { ...coordinates, terrain: z.enum(TERRAIN_IDS), terrainLabel: z.string() };
const mapHexSchema = z.union([
  z.strictObject(coordinates),
  z.strictObject({ ...visibleTerrain, fog: z.literal('sighted') }),
  z.strictObject({
    ...visibleTerrain,
    fog: z.enum(['explored', 'claimed']),
    site: z.string().min(1).nullable(),
    label: z.string(),
    detail: z.string(),
    outpost: z
      .strictObject({
        id: z.string(),
        name: z.string().nullable().optional(),
        suggestions: z.array(z.string()).optional(),
        nameHint: z.string().optional(),
        status: z.enum(['building', 'active', 'damaged']),
        readyInSeconds: z.int().nonnegative().nullable(),
        detail: z.string().optional(),
        repairCost: z.array(ResourceCostSchema).optional(),
        repairBlockedReason: z.string().nullable().optional(),
      })
      .optional(),
    actions: z.array(
      z.discriminatedUnion('type', [
        z.strictObject({ type: z.literal('claimOutpost'), hex: z.string() }),
        z.strictObject({ type: z.literal('repairOutpost'), outpostId: z.string() }),
        z.strictObject({ type: z.literal('attackCamp') }),
        z.strictObject({ type: z.literal('sendExpedition'), modelId: z.string().min(1) }),
      ]),
    ),
  }),
]);

/**
 * Uma lição como a tela a apresenta. O identificador é texto livre na leitura, como o das classes:
 * a lista das lições não vai ao navegador.
 */
const LessonFace = {
  id: z.string().min(1).pipe(z.custom<LessonId>()),
  season: z.enum(SEASON_IDS),
  label: z.string(),
  teacher: z.strictObject({ name: z.string(), about: z.string() }),
  effect: z.string(),
  price: z.string(),
  saying: z.string(),
};

export const ViewStateSchema = z.strictObject({
  feats: z
    .strictObject({
      catalog: z.array(
        z.strictObject({
          id: z.string(),
          label: z.string(),
          description: z.string(),
          scoring: z.boolean(),
          scope: z.enum(['year', 'house']),
          earned: z.boolean(),
          /** A frase de um Feito longo já conquistado. */
          phrase: z.string().optional(),
          progress: z
            .strictObject({ current: z.int().nonnegative(), total: z.int().positive() })
            .optional(),
        }),
      ),
      highlights: z.array(z.string()).max(3),
    })
    .optional(),
  offering: z
    .strictObject({
      hex: z.string(),
      year: z.int(),
      text: z.string(),
      cost: z.array(ResourceCostSchema),
      reminder: z.string().nullable(),
      options: z.array(
        z.strictObject({
          id: z.enum(BLESSING_IDS),
          label: z.string(),
          effect: z.string(),
          blockedReason: z.string().nullable(),
        }),
      ),
    })
    .optional(),
  /** Quem conduz a Horda; só história, nunca um presságio. */
  warlord: z
    .strictObject({
      name: z.string(),
      slain: z.boolean(),
      crest: CrestSchema,
      text: z.string(),
    })
    .optional(),
  /** Os anos com nome; ausente antes do primeiro sinal. O nome do ano que vem não sai aqui. */
  years: z
    .strictObject({
      /** `id` escolhe o emblema: só do ano que já começou, nunca junto do sinal. */
      current: z
        .strictObject({ id: z.string().optional(), title: z.string(), text: z.string() })
        .nullable(),
      sign: z.string().nullable(),
      past: z.array(
        z.strictObject({ id: z.string().optional(), year: z.int().positive(), title: z.string() }),
      ),
    })
    .optional(),
  /** As casas vizinhas que já escreveram; ausente antes da primeira carta. */
  neighbors: z
    .strictObject({
      houses: z.array(
        z.strictObject({
          id: z.string(),
          name: z.string(),
          crest: CrestSchema,
          person: z.string(),
          about: z.string(),
          /** O rosto: "ford", "ford-aged" ou "ford-heir"; desconhecido, a tela fica só com o brasão. */
          face: z.string().optional(),
          /** Quem escrevia antes, depois da herança. */
          before: z.strictObject({ person: z.string(), face: z.string() }).optional(),
          regard: z.string(),
          last: z.strictObject({ title: z.string(), year: z.int().positive() }),
        }),
      ),
    })
    .optional(),
  /** A Academia; ausente antes do ano em que ela abre. */
  academy: z
    .strictObject({
      built: z.boolean(),
      text: z.string(),
      lessonsLeft: z.int().nonnegative(),
      windows: z.array(
        z.strictObject({
          season: z.enum(SEASON_IDS),
          label: z.string(),
          text: z.string(),
          custom: z
            .strictObject({
              ...LessonFace,
              sinceYear: z.int().positive(),
              years: z.int().nonnegative(),
              tradition: z.boolean(),
              notice: z.string().nullable(),
            })
            .nullable(),
        }),
      ),
      active: z
        .strictObject({
          ...LessonFace,
          endsInSeconds: z.int().nonnegative(),
          totalSeconds: z.int().nonnegative(),
          refundGold: z.number().nonnegative(),
          replaces: z.string().nullable(),
        })
        .nullable(),
      options: z.array(
        z.strictObject({
          ...LessonFace,
          cost: z.array(ResourceCostSchema),
          durationSeconds: z.int().nonnegative(),
          known: z.boolean(),
          replaces: z.string().nullable(),
          notice: z.string().nullable(),
          blockedCode: RejectionCodeSchema.nullable(),
          blockedReason: z.string().nullable(),
        }),
      ),
      gallery: z.array(
        z.strictObject({
          id: LessonFace.id,
          season: z.enum(SEASON_IDS),
          label: z.string(),
          teacher: z.string(),
          fromYear: z.int().positive(),
          toYear: z.int().positive(),
        }),
      ),
      /** A Companhia de passagem; ausente sem o costume e sem contrato. */
      company: z
        .strictObject({
          text: z.string(),
          action: z.string(),
          soldiers: z.int().nonnegative(),
          hired: z.boolean(),
          cost: z.array(ResourceCostSchema),
          notice: z.string().nullable(),
          blockedCode: RejectionCodeSchema.nullable(),
          blockedReason: z.string().nullable(),
        })
        .optional(),
      reminder: z.string().nullable(),
    })
    .optional(),
  /** A primeira noite: as cenas que já chegaram, em ordem; ausente na partida que nasceu sem ela. */
  firstNight: z
    .strictObject({
      scenes: z.array(
        z.strictObject({
          id: z.enum(FIRST_NIGHT_SCENE_IDS),
          title: z.string(),
          theme: z.enum(ART_THEME_IDS),
          text: z.string(),
          reducedText: z.string(),
          chosen: z.strictObject({ id: z.string(), label: z.string() }).nullable(),
          options: z.array(
            z.strictObject({
              id: z.string(),
              label: z.string(),
              hint: z.string(),
              effectText: z.string().optional(),
              remembered: z.string().optional(),
            }),
          ),
        }),
      ),
      waiting: z.string().nullable(),
      panorama: z.strictObject({
        stake: z.enum(['well', 'road']).nullable(),
        visitor: z.string().nullable(),
        light: z.enum(['unknown', 'brigida']).nullable(),
        night: z.boolean(),
        texts: z.array(z.string()),
      }),
    })
    .optional(),
  /** Os portões do Ano 1; ausente enquanto não há fechamento a contar. */
  gates: z
    .strictObject({
      closed: z.boolean(),
      closedSince: z
        .strictObject({
          year: z.int().positive(),
          season: z.enum(SEASON_IDS),
          dayOfSeason: z.int().positive(),
          text: z.string(),
          secondsAgo: z.int().nonnegative(),
        })
        .nullable(),
      turnedAway: z.int().nonnegative(),
      text: z.string().nullable(),
      returnText: z.string().nullable(),
      explanation: z.string().nullable(),
      /** Com o Cerco já marcado, o que a primeira ordem traz; `null` sem Cerco à vista. */
      siegeWarning: z.string().nullable(),
      noSiegeText: z.string().nullable(),
      report: z.array(z.string()),
    })
    .optional(),
  /** O caderno do sino; ausente enquanto o mistério não abre. */
  bell: z
    .strictObject({
      title: z.string(),
      sheets: z.array(
        z.strictObject({
          number: z.int().positive(),
          title: z.string(),
          from: z.string(),
          theme: z.enum(ART_THEME_IDS),
          text: z.string(),
          year: z.int().positive(),
          margin: z.string().nullable(),
          notes: z.array(z.strictObject({ id: z.string(), label: z.string() })).optional(),
        }),
      ),
      opinions: z.array(
        z.strictObject({
          id: z.enum(BELL_TRUTHS),
          who: z.string(),
          claim: z.string(),
          guessed: z.boolean(),
        }),
      ),
      blank: z.string().nullable(),
      decision: z
        .strictObject({
          title: z.string(),
          text: z.string(),
          options: z.array(
            z.strictObject({ id: z.enum(BELL_TRUTHS), label: z.string(), hint: z.string() }),
          ),
          wait: z.strictObject({ label: z.string(), hint: z.string() }),
        })
        .optional(),
      order: z
        .strictObject({
          choice: z.enum(BELL_TRUTHS),
          label: z.string(),
          text: z.string().nullable(),
        })
        .optional(),
      ending: z
        .strictObject({
          title: z.string(),
          text: z.string(),
          year: z.int().positive(),
          honor: z.string(),
          place: z.string(),
          keeper: z.string(),
          marks: z.array(z.string()),
          note: z.string().nullable(),
          scenes: z.array(z.strictObject({ title: z.string(), text: z.string() })),
        })
        .optional(),
      reminder: z.string().nullable(),
    })
    .optional(),
  /** A Promessa do Ano. */
  promise: z
    .strictObject({
      year: z.int(),
      text: z.string(),
      options: z.array(
        z.strictObject({
          id: z.string(),
          label: z.string(),
          goal: z.string(),
          title: z.string(),
        }),
      ),
      made: z
        .strictObject({
          id: z.string(),
          label: z.string(),
          goal: z.string(),
          title: z.string(),
          fulfilled: z.boolean(),
          progress: z
            .strictObject({ current: z.int().nonnegative(), total: z.int().positive() })
            .optional(),
        })
        .nullable(),
      reminder: z.string().nullable(),
    })
    .optional(),
  yearProgress: z
    .strictObject({
      year: z.int().positive(),
      score: z.int().nonnegative(),
      breakdown: z.array(z.strictObject({ label: z.string(), points: z.int().nonnegative() })),
      previousScore: z.int().nonnegative().nullable(),
      record: z.int().nonnegative().nullable(),
      nextFeat: z.string().nullable(),
    })
    .optional(),
  map: z
    .strictObject({
      radius: z.int().nonnegative(),
      scenario: z.enum(SCENARIO_IDS).optional(),
      scenarioLabel: z.string().optional(),
      hexes: z.array(mapHexSchema),
    })
    .default({ radius: 0, hexes: [] }),
  /** Semente da partida pessoal (D-19); opcional por adição no protocolo 4. */
  seed: z.string().min(1).optional(),
  settlement: z.strictObject({
    name: z.string(),
    townHallLevel: z.number(),
    /** Escolhida na criação da partida; não muda durante o ano. */
    difficulty: z.enum(DIFFICULTY_IDS),
    difficultyLabel: z.string(),
    /** O ritmo da partida, pronto para exibir: "Rápido: um ano em 56 horas". */
    paceLabel: z.string(),
    /**
     * O brasão do feudo, em peças; opcional por adição no protocolo 4. Os identificadores são
     * texto livre: uma peça nova não derruba o app antigo, que a desenha com a de reserva.
     */
    crest: CrestSchema.optional(),
    vigil: z.strictObject({
      hourLocal: z.number().int(),
      timezone: z.string(),
      text: z.string(),
      warning: z.string().nullable(),
    }),
  }),
  calendar: z.strictObject({
    year: z.number(),
    completedYears: z.array(z.number().int().positive()).optional(),
    season: z.enum(SEASON_IDS),
    seasonLabel: z.string(),
    dayOfSeason: z.number(),
    dayOfYear: z.number(),
    secondsToNextDay: z.number(),
    secondsToNextSeason: z.number(),
    /** O que a estação atual muda, em uma frase. */
    seasonEffects: z.string(),
    nextSeason: z.strictObject({
      id: z.enum(SEASON_IDS),
      label: z.string(),
      secondsUntil: z.number(),
      /** Uma frase para cada coisa que muda na virada. */
      changes: z.array(z.string()),
      /** A previsão da lenha, quando a próxima estação queima madeira. */
      firewood: FirewoodSchema.nullable(),
      /**
       * A previsão da comida depois da virada; `null` com fome, e quando a comida ou a lenha
       * acabam antes da virada (o alarme é o da estação de agora).
       */
      food: FoodForecastSchema.nullable(),
    }),
    /**
     * A próxima estação que queima lenha, com o prazo até ela e a conta; `null` quando a estação
     * de agora já queima (a conta é a de `winter.firewood`).
     */
    nextFirewoodSeason: z
      .strictObject({
        id: z.enum(SEASON_IDS),
        label: z.string(),
        secondsUntil: z.number(),
        firewood: FirewoodSchema,
      })
      .nullable(),
  }),
  population: z.strictObject({
    villagers: z.number(),
    capacity: z.number(),
    free: z.number(),
    inTraining: z.number(),
    housed: z.number(),
    vacancies: z.number(),
    secondsToNextRecruit: z.number().nullable(),
    /**
     * Aldeões feridos em uma incursão: moram e comem no feudo, mas não trabalham até sarar. Não
     * entram em `free`.
     */
    injured: z.number(),
    /** Segundos reais até o próximo ferido sarar; `null` sem feridos. */
    secondsToNextRecovery: z.number().nullable(),
    /**
     * "1 aldeão ferido na incursão: não trabalha até sarar, em 40 min, e então volta à
     * Serraria."; `null` sem feridos.
     */
    injuredNote: z.string().nullable(),
    /**
     * Os Mestres que moram no feudo: ocupam casa e comem como os aldeões, e não estão em
     * `villagers` nem em `free`. Quem espera à porta não entra aqui.
     */
    masters: z.number(),
    /** Os soldados: moram nas casas e comem, e não estão em `villagers`. */
    soldiers: z.number(),
    breakdown: z.string(),
  }),
  resources: z.array(
    z.strictObject({
      id: resourceId,
      label: z.string(),
      stock: z.number(),
      /** Limite do estoque, em unidades; `null` para o que não tem limite (o ouro). */
      cap: z.number().nullable(),
      /** De onde vem o limite: "500 iniciais", "Celeiro Nv2: 1.600 × 0,8 (Rei de Ferro) = 1.280". */
      capBreakdown: z.string().nullable(),
      /** O edifício que amplia o limite deste recurso; `null` sem limite. */
      storageBuilding: buildingId.nullable(),
      /** Onde o recurso fica hoje: "Celeiro", ou "Despensa" antes de ele existir. */
      storageLabel: z.string().nullable(),
      /** O estoque está no limite, ou acima dele (partida que veio de antes dos limites). */
      full: z.boolean(),
      /**
       * Segundos reais até encher; `null` quando não está subindo, quando já está cheio e
       * quando o enchimento cai depois de algo que muda a taxa (`fullNote` diz o quê).
       */
      fullInSeconds: z.number().nullable(),
      /**
       * Frase pronta sobre o limite: cheio, o que se perde por hora e o que fazer; enchendo só
       * depois de a taxa mudar, "Não enche antes da virada para o Outono."; `null` no resto.
       */
      fullNote: z.string().nullable(),
      /** Quanto deixa de entrar por hora real com o estoque cheio; 0 quando nada se perde. */
      wastingPerHour: z.number(),
      /** Unidades inteiras perdidas desde o último relato da Crônica (a virada do dia). */
      wastedToday: z.number(),
      perHour: z.number(),
      depletesInSeconds: z.number().nullable(),
      breakdown: z.string(),
    }),
  ),
  /**
   * As regras da troca de ofício e da experiência, em frases prontas e no ritmo da partida: é o
   * que a lista de alocação mostra antes de o jogador confirmar.
   */
  workersRules: z.strictObject({
    /** Quanto dura a adaptação de quem trocar de ofício agora, em segundos reais. */
    adaptationSeconds: z.number(),
    /** "Quem troca de ofício produz metade por 40 min." */
    adaptationText: z.string(),
    /** "Ao tirar trabalhadores, saem primeiro os que ainda estão em adaptação." */
    removalText: z.string(),
    /** A regra da experiência do ofício e da mestria, em uma frase. */
    experienceText: z.string(),
    /** O máximo da experiência do ofício: o fim da barra. */
    experienceMax: z.number(),
    /** O bônus de produção com a experiência no máximo, em pontos percentuais. */
    masteryMaxBonusPercent: z.number(),
    /** O que um Mestre soma ao edifício em que trabalha, em pontos percentuais. */
    masterBonusPercent: z.number(),
    /** Quanto dura a adaptação do Mestre que chegar a um edifício agora, em segundos reais. */
    masterAdaptationSeconds: z.number(),
    /** As regras do Mestre em uma frase: é o que a tela mostra antes de o jogador o mover. */
    masterText: z.string(),
  }),
  workers: z.array(
    z.strictObject({
      building: z.enum(PRODUCTION_BUILDING_IDS),
      label: z.string(),
      level: z.number(),
      resource: resourceId,
      assigned: z.number(),
      grossPerHour: z.number(),
      /** O que um trabalhador adaptado rende por hora real neste edifício agora. */
      perWorkerPerHour: z.number(),
      /** O que rende por hora real um trabalhador que chegar agora, enquanto se adapta. */
      perNewWorkerPerHour: z.number(),
      breakdown: z.string(),
      /** Experiência do ofício, de 0 a `workersRules.experienceMax`. */
      experience: z.number(),
      /** O que a experiência acrescenta à produção agora, em pontos percentuais. */
      masteryBonusPercent: z.number(),
      /** Com quantos trabalhadores o edifício conta como ocupado na virada do dia. */
      occupiedFrom: z.number(),
      /** Para onde a experiência vai na próxima virada do dia, se nada mudar. */
      experienceTrend: z.enum(['rising', 'steady', 'falling']),
      /** O porquê da tendência e o que fazer, em uma frase pronta. */
      experienceNote: z.string(),
      /** Quantos dos trabalhadores ainda estão em adaptação. */
      adapting: z.number(),
      /** Segundos reais até o último deles terminar a adaptação; `null` sem ninguém. */
      adaptationEndsInSeconds: z.number().nullable(),
      /** As levas em adaptação, da que termina antes à que termina depois. */
      adaptingCohorts: z.array(z.strictObject({ count: z.number(), endsInSeconds: z.number() })),
      /**
       * Feridos que saíram deste edifício e voltam a ele ao sarar, já adaptados. Não estão em
       * `assigned`: a ordem de trabalhadores não os conta nem os tira.
       */
      injured: z.number(),
      /**
       * O Mestre que trabalha neste edifício, ou `null`. Não está em `assigned`: conta como um
       * trabalhador a mais na produção (`grossPerHour` e `breakdown` já o incluem). `bonusText`
       * diz o que ele soma agora: "+15% na produção", ou que ainda se adapta.
       */
      master: z
        .strictObject({
          id: z.string(),
          name: z.string(),
          adapting: z.boolean(),
          bonusText: z.string(),
        })
        .nullable(),
    }),
  ),
  constructions: z.strictObject({
    /** Atalho para a primeira obra em curso, na ordem das filas; `null` sem nenhuma. */
    active: ActiveConstructionSchema.nullable(),
    /** Uma entrada por fila aberta, na ordem: a obra em curso, ou `null` se a fila está livre. */
    queues: z.array(ActiveConstructionSchema.nullable()),
    /** Quantas filas de obras o feudo tem abertas agora. */
    queuesUnlocked: z.number(),
    /** O que abre a próxima fila, em uma frase; `null` quando todas já estão abertas. */
    queuesNote: z.string().nullable(),
    /** As planejadas, na ordem da lista: é a ordem em que as automáticas são tentadas. */
    planned: z.array(PlannedUpgradeSchema),
    available: z.array(UpgradeSchema),
    /** O nível de todo edifício, inclusive o no teto ou em obra; ausente em recibo antigo. */
    buildings: z
      .array(
        z.strictObject({
          id: buildingId,
          label: z.string(),
          level: z.number().int().nonnegative(),
          maxLevel: z.number().int().positive(),
          underConstruction: z.boolean(),
          targetLevel: z.number().int().positive().nullable(),
        }),
      )
      .optional(),
  }),
  recruitment: z.strictObject({
    cost: z.array(ResourceCostSchema),
    secondsPerVillager: z.number(),
    /** Por que o tempo de treinamento não é o de tabela (fator da estação); `null` sem efeito. */
    durationNote: z.string().nullable(),
    maxQuantity: z.number(),
    blockedReason: z.string().nullable(),
    /** O que recrutar agora custa à moral (a comida guardada, as casas cheias); `null` sem custo. */
    moraleNote: z.string().nullable(),
  }),
  famine: z
    .strictObject({
      sinceMs: z.number(),
      secondsElapsed: z.number(),
      /** Segundos reais até a fome acabar sozinha; `null` quando só acaba com uma ordem. */
      endsInSeconds: z.number().nullable(),
      text: z.string(),
    })
    .nullable(),
  morale: MoraleSchema,
  /** A estação da lenha; `null` fora dela. `cold` é o frio, aberto quando a madeira acabou. */
  winter: z
    .strictObject({
      firewoodPerHour: z.number(),
      firewood: FirewoodSchema,
      cold: z
        .strictObject({
          secondsElapsed: z.number(),
          /** Segundos reais até o frio passar sozinho; `null` quando só passa com uma ordem. */
          endsInSeconds: z.number().nullable(),
          text: z.string(),
        })
        .nullable(),
    })
    .nullable(),
  objectives: z.array(ObjectiveSchema),
  council: CouncilSchema,
  /** A Ameaça, vista (ou não) pela Torre de Vigia. */
  threat: ThreatSchema,
  /** Os heróis a serviço do feudo e o soldo deles. */
  guild: GuildSchema,
  // Adição no protocolo 4: visões antigas de cache recebem o bloco vazio.
  relics: RelicsSchema.default({ slots: 0, items: [] }),
  vows: VowsSchema.default({ offer: [], taken: [], closesInSeconds: 0 }),
  /** A Taverna: os candidatos, a troca da lista e o festival. */
  tavern: TavernSchema,
  /** O Mercado: os preços de hoje e o volume que ainda cabe negociar. */
  market: MarketSchema,
  /** O Ferreiro: o lote na forja, as armas e o que uma ordem de forja pode pedir. */
  smithy: SmithySchema,
  /** O Quartel e o exército: os soldados, o lote em treino e o que uma ordem de treino pode pedir. */
  army: ArmySchema,
  siege: SiegeSchema.nullable(),
  /** Os Mestres do feudo, na ordem em que entraram. */
  masters: z.array(MasterSchema),
  /** Os Mestres que chegaram e esperam uma vaga nas casas. */
  mastersWaiting: z.strictObject({
    count: z.number(),
    /** Quem espera, com o tratamento, na ordem de chegada: "Mestre Odo". */
    names: z.array(z.string()),
    /** A frase que diz quem espera e por quê; `null` sem ninguém. */
    note: z.string().nullable(),
  }),
  /**
   * O que espera uma decisão do jogador, do prazo mais curto ao mais longo: o resumo para a
   * barra de status, a árvore e os avisos. A carta inteira está em `council.pending`, e a
   * encruzilhada, em `guild.expeditions[].crossroads`.
   */
  pendingDecisions: z.array(PendingDecisionSchema),
});
export type ViewState = z.infer<typeof ViewStateSchema>;

/**
 * Eventos que existem, saem em `GET /events` e servem ao Relatório de Retorno, mas não são
 * linhas da Crônica: a virada de dia (ADR 0007), o fecho diário do desperdício (ADR 0015) e o nó
 * de expedição que deu certo (`expeditionNodeResolved`; pendência D-12 da v0.3: a Crônica leva a
 * partida, a encruzilhada, o nó que terminou em Revés ou Desastre, `expeditionNodeFailed`, e a
 * volta; o nó a nó inteiro fica no relatório). O servidor os deixa fora de `GET /chronicle` e
 * de `/chronicle.md`; o app, da Crônica recente.
 */
export const CHRONICLE_HIDDEN_EVENT_TYPES = [
  'seasonPortrait',
  'dayStarted',
  'storageWasted',
  'expeditionNodeResolved',
  'battleSimulated',
] as const satisfies ReadonlyArray<(typeof EVENT_TYPES)[number]>;

/** Evento de jogo como a API o entrega: com a sequência na partida e o instante real (UTC). */
export const GameEventSchema = z.strictObject({
  seq: z.number().int().positive(),
  type: z.enum(EVENT_TYPES),
  /** Instante real do evento, ISO 8601 em UTC. */
  at: z.iso.datetime(),
  /** Instante do evento em tempo de jogo. */
  atMs: z.number().int().nonnegative(),
  /** Frase da Crônica, pronta em pt-BR. */
  text: z.string(),
  data: z.record(z.string(), z.union([z.string(), z.number()])),
});
export type GameEvent = z.infer<typeof GameEventSchema>;
