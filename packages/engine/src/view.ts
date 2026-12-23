import { academyView } from './academy';
import { customAt } from './customs';
import { offeringView } from './offeringOrders';
import { firstNightView } from './firstNight';
import { gatesView } from './gates';
import { blessed } from './offerings';
import { bellView } from './bellView';
import { yearsView } from './years';
import { neighborsView } from './neighbors';
import { promiseView } from './promises';
import { storiesView } from './storiesView';
import { warlordView } from './warlord';
import { academyRules, offerings, type Ratio } from '@lotg/content';
import { yearProgress } from './yearScore';
import { vowsView } from './vowsView';
import { relics } from '@lotg/content';
import { relicIsActive } from './relics';
import { relicsView } from './relicsView';
import { siegeView } from './siegeView';
import {
  balance,
  BUILDING_IDS,
  buildings,
  marketTexts,
  mapTexts,
  vigilTexts,
  PRODUCTION_BUILDING_IDS,
  RESOURCE_IDS,
} from '@lotg/content';
import type { ResourceAmounts } from '@lotg/content';

import { advanceTo, stateAtNextMoraleTurn } from './advance';
import { calendarAt, nextDayBoundary, nextSeasonBoundary, seasonAfter } from './clock';
import {
  buildingLabelAt,
  cancelRefund,
  constructionOf,
  queuesUnlocked,
  upgradeDurationNow,
  upgradeDurationMs,
  upgradeQuote,
} from './construction';
import { crestView } from './crest';
import {
  consumptionRate,
  firewoodRate,
  netRates,
  producedBy,
  producerOrNull,
  productionFactors,
  productionRate,
} from './economy';
import { costView } from './costView';
import { councilView } from './councilView';
import { type CraftForecast, craftForecast, craftOutlook } from './craftProjection';
import { craftRow, handsClause, workersRulesView } from './craftView';
import { decimal, durationText, plural } from './format';
import { guildView } from './guildView';
import { paidHeroes, wageRate } from './heroes';
import { moraleAt } from './morale';
import { moraleView, recruitmentMoraleNote } from './moraleView';
import { objectivesView } from './objectivesView';
import { paceLabel } from './pace';
import { planCost } from './planned';
import { plannedWaiting, queuesNote } from './plannedView';
import { famineView } from './scarcityView';
import {
  freeVillagers,
  housingCapacity,
  housingVacancy,
  recruitmentBlock,
  recruitmentDurationMs,
  recruitmentLimits,
} from './population';
import {
  constructionDurationNote,
  firewoodForecast,
  foodForecast,
  recruitmentDurationNote,
  seasonChanges,
  seasonEffectsText,
  stateAtNextSeason,
  winterView,
} from './seasonView';
import { storable } from './storage';
import { storageEffect, storageRow } from './storageView';
import { guildEffect } from './expeditionsView';
import { marketEffect, marketView } from './marketView';
import { smithyEffect, smithyView } from './smithyView';
import { activeOutpostsFor } from './outposts';
import { mapView } from './mapView';
import { armyEffect, armyView } from './armyView';
import { soldierCount } from './army';
import { inhabitants } from './masters';
import { mastersView, mastersWaitingView, workerMasterView } from './mastersView';
import { tavernEffect, tavernView } from './tavernView';
import { palisadeEffect, threatView, watchtowerEffect } from './threatView';
import type {
  ActiveConstructionView,
  BuildingId,
  Construction,
  GameState,
  PlannedConstruction,
  PlannedUpgradeView,
  ProductionBuildingId,
  ResourceId,
  UpgradeView,
  ViewState,
} from './types';
import { assertTimeScale, MILLI, realSecondsCeil, SECOND_MS } from './units';

/**
 * Como o tempo de jogo aparece para o jogador. O motor roda em tempo de jogo; no ritmo `N`, uma
 * hora real são `N` horas de jogo (GDD §4.2). A interface só fala em tempo real: prazos são
 * divididos pelo ritmo e taxas "por hora" são multiplicadas por ele.
 */
export type ViewOptions = {
  /** Horas de jogo por hora real. Sem ele, vale o ritmo gravado na partida (`settings.timeScale`). */
  readonly timeScale?: number;
};

function realSecondsFloor(gameMs: number, timeScale: number): number {
  return Math.max(0, Math.floor(gameMs / timeScale / SECOND_MS));
}

/**
 * "4 trabalhadores × 10 × 1,2 (Nv2) × 1,12 (mestria 40) × 1,3 (outono) × 1,05 (moral 60) =
 * 73,38/h", por hora real: um termo para cada fator da conta de `productionRate`. O nível aparece sempre; os
 * outros, só quando mexem. Com gente em adaptação, o primeiro termo diz quantos são, até quando
 * e por quantos contam (`handsClause`).
 */
function productionBreakdown(
  state: GameState,
  building: ProductionBuildingId,
  timeScale: number,
): string {
  const { perWorkerPerHour } = balance.production;
  const factors = productionFactors(state, building)
    .filter(({ id, ratio }) => id === 'level' || ratio.num !== ratio.den)
    // Três casas: a mestria anda de 0,003 em 0,003, e os termos têm de dar o total escrito.
    .map(({ ratio, label }) => ` × ${decimal(ratio.num / ratio.den, 3)} (${label})`)
    .join('');
  const total = decimal((productionRate(state, building) * timeScale) / MILLI);
  const hands = handsClause(state, building, timeScale);
  const perWorker = decimal(perWorkerPerHour[building] * timeScale);
  return `${hands} × ${perWorker}${factors} = ${total}/h`;
}

function resourceBreakdown(state: GameState, resource: ResourceId, timeScale: number): string {
  const producer = producerOrNull(resource);
  if (producer === null) {
    const veins = activeOutpostsFor(state, resource);
    if (veins.length) {
      const rate = decimal(balance.outposts.ironPerHour * timeScale);
      return veins
        .map(({ hex }) => mapTexts.veinRate.replace('{hex}', hex).replace('{taxa}', rate))
        .join(' + ');
    }
    return marketTexts.unproduced.replace(
      '{recurso}',
      balance.resources[resource].label.toLowerCase(),
    );
  }
  const parts = [
    `${buildings[producer].label}: ${productionBreakdown(state, producer, timeScale)}`,
  ];
  // Quem come e queima lenha: os aldeões e os Mestres.
  const villagers = inhabitants(state);
  if (resource === 'food') {
    const perVillager = decimal(balance.consumption.foodPerVillagerPerHour * timeScale);
    const consumed = decimal((consumptionRate(state) * timeScale) / MILLI);
    const soldiers = soldierCount(state);
    parts.push(
      soldiers === 0
        ? `consumo ${villagers} × ${perVillager} = ${consumed}/h`
        : `consumo ${villagers - soldiers} × ${perVillager} + ${soldiers} × ${decimal((balance.army.foodPerSoldierPerHour.num / balance.army.foodPerSoldierPerHour.den) * timeScale)} (${plural(soldiers, 'soldado', 'soldados')}) = ${consumed}/h`,
    );
  }
  const firewood = firewoodRate(state);
  if (resource === 'wood' && firewood > 0) {
    const burned = decimal((firewood * timeScale) / MILLI);
    parts.push(
      `−${burned}/h (lenha de ${plural(villagers, 'habitante', 'habitantes')}${firewoodNote(state)})`,
    );
  }
  const wages = wageRate(state);
  if (resource === 'gold' && wages > 0) {
    const paid = decimal((wages * timeScale) / MILLI);
    const road = offerings.road;
    const reduction = blessed(state, 'road')
      ? ` × ${decimal(road.wage.num / road.wage.den)} (${road.label})`
      : '';
    parts.push(`−${paid}/h (soldo de ${plural(paidHeroes(state), 'herói', 'heróis')}${reduction})`);
  }
  return parts.join('; ');
}

/** " × 0,6 (Panela comum)": o que poupa lenha. */
function firewoodNote(state: GameState): string {
  const cloaked = relicIsActive(state, 'wintersCloak');
  const times = (factor: Ratio, label: string) =>
    ` × ${decimal(factor.num / factor.den)} (${label})`;
  const { num, den } = relics.wintersCloak.firewood;
  const pot = academyRules.commonPot.firewood;
  const custom = customAt(state, 'winter')?.lesson;
  if (custom?.id === 'commonPot' && !(cloaked && num * pot.den <= pot.num * den)) {
    return times(pot, custom.label);
  }
  return cloaked ? times(relics.wintersCloak.firewood, relics.wintersCloak.label) : '';
}

/**
 * O que o cancelamento devolve agora, já com o limite do depósito: `amount` entra no estoque e
 * `lost` é o que não cabe e se perde.
 */
function refundView(
  state: GameState,
  building: BuildingId,
  fromLevel: number,
  costPaid?: ResourceAmounts,
) {
  const refund = cancelRefund(building, fromLevel, costPaid);
  return RESOURCE_IDS.filter((resource) => refund[resource] > 0).map((resource) => {
    const stored = storable(state, resource, refund[resource]);
    return {
      resource,
      label: balance.resources[resource].label,
      amount: stored / MILLI,
      lost: (refund[resource] - stored) / MILLI,
    };
  });
}

/**
 * A frase que explica o prazo de uma obra iniciada agora, quando a estação mexe nele. Se o teto
 * de 8 h absorve o fator inteiro, o prazo é o de tabela e não há o que explicar.
 */
function durationNote(state: GameState, building: BuildingId, fromLevel: number): string | null {
  return upgradeDurationNow(state, building, fromLevel) === upgradeDurationMs(building, fromLevel)
    ? null
    : constructionDurationNote(state, calendarAt(state.lastProcessedAt).season);
}

/**
 * O que a obra muda, para ficar ao lado do custo: a capacidade de um depósito, o que a Torre de
 * Vigia passa a ver, o que a Paliçada passa a segurar, o que a Taverna passa a dar, quanto o Mercado passa a negociar. `null` nos edifícios cujo efeito já está
 * em outro lugar da tela.
 */
function upgradeEffect(state: GameState, building: BuildingId, targetLevel: number): string | null {
  return (
    (building === 'chapel' ? balance.chapel.effectText : null) ??
    storageEffect(state, building, targetLevel) ??
    watchtowerEffect(building, targetLevel) ??
    palisadeEffect(building, targetLevel) ??
    tavernEffect(building, targetLevel) ??
    guildEffect(building, targetLevel) ??
    marketEffect(building, targetLevel) ??
    smithyEffect(building, targetLevel) ??
    armyEffect(building, targetLevel, state.settings.timeScale)
  );
}

function upgradeView(state: GameState, building: BuildingId, timeScale: number): UpgradeView {
  const quote = upgradeQuote(state, building);
  return {
    building,
    label: buildingLabelAt(building, quote.targetLevel),
    fromLevel: quote.fromLevel,
    targetLevel: quote.targetLevel,
    cost: costView(state, quote.cost),
    durationSeconds: realSecondsCeil(quote.durationMs, timeScale),
    durationNote: durationNote(state, building, quote.fromLevel),
    affordable: Object.keys(quote.missing).length === 0,
    blockedCode: quote.blocked?.code ?? null,
    blockedReason: quote.blocked?.message ?? null,
    planned: state.settlement.planned.some(
      (plan) => plan.building === building && plan.targetLevel === quote.targetLevel,
    ),
    effect: upgradeEffect(state, building, quote.targetLevel),
  };
}

function plannedView(
  state: GameState,
  plan: PlannedConstruction,
  rates: Record<ResourceId, number>,
  timeScale: number,
  forecast: CraftForecast,
): PlannedUpgradeView {
  const { building, targetLevel } = plan;
  const costs = costView(state, planCost(plan, state));
  return {
    building,
    label: buildingLabelAt(building, targetLevel),
    fromLevel: targetLevel - 1,
    targetLevel,
    cost: costs,
    durationSeconds: realSecondsCeil(
      upgradeDurationNow(state, building, targetLevel - 1),
      timeScale,
    ),
    durationNote: durationNote(state, building, targetLevel - 1),
    affordable: costs.every((entry) => entry.missing === 0),
    blockedCode: null,
    blockedReason: null,
    planned: true,
    effect: upgradeEffect(state, building, targetLevel),
    autoStart: plan.autoStart,
    waiting: plannedWaiting(state, plan, rates, timeScale, forecast),
  };
}

/** Uma obra em curso, como a fila a mostra: prazo, andamento e o que o cancelamento devolve. */
function activeView(
  state: GameState,
  slot: Construction,
  timeScale: number,
): ActiveConstructionView {
  const now = state.lastProcessedAt;
  return {
    building: slot.building,
    label: buildingLabelAt(slot.building, slot.targetLevel),
    targetLevel: slot.targetLevel,
    secondsRemaining: realSecondsCeil(slot.finishesAtMs - now, timeScale),
    totalSeconds: realSecondsCeil(slot.finishesAtMs - slot.startedAtMs, timeScale),
    progressPercent: Math.floor(
      ((now - slot.startedAtMs) * 100) / (slot.finishesAtMs - slot.startedAtMs),
    ),
    refund: refundView(state, slot.building, slot.targetLevel - 1, slot.costPaid),
  };
}

/** "à Serraria", "ao Salão do Senhor": para onde o ferido volta. */
function toBuilding(building: BuildingId): string {
  const { article, label } = buildings[building];
  return `${article.startsWith('a') ? `à${article.slice(1)}` : `a${article}`} ${label}`;
}

/**
 * Os feridos das incursões na visão (GDD §8.2): quantos são, quando o primeiro sara e a frase
 * que diz o que isso muda. Quem tinha ofício volta a ele sozinho: não é preciso mexer em nada.
 */
function injuredView(
  state: GameState,
  timeScale: number,
): Pick<ViewState['population'], 'injured' | 'secondsToNextRecovery' | 'injuredNote'> {
  const { injured } = state.settlement;
  const [first] = injured;
  if (first === undefined) {
    return { injured: 0, secondsToNextRecovery: null, injuredNote: null };
  }
  const seconds = realSecondsCeil(first.untilMs - state.lastProcessedAt, timeScale);
  const wait = durationText(seconds);
  const together = injured.every((hurt) => hurt.untilMs === first.untilMs);
  let note: string;
  if (injured.length === 1) {
    const back = first.building === null ? '' : `, e então volta ${toBuilding(first.building)}`;
    note = `1 aldeão ferido na incursão: não trabalha até sarar, em ${wait}${back}.`;
  } else {
    const heal = together ? `Saram em ${wait}` : `O primeiro sara em ${wait}`;
    const back = injured.some((hurt) => hurt.building !== null)
      ? '; quem tinha ofício volta a ele sozinho'
      : '';
    note = `${injured.length} aldeões feridos na incursão: não trabalham até sarar. ${heal}${back}.`;
  }
  return { injured: injured.length, secondsToNextRecovery: seconds, injuredNote: note };
}

/**
 * Tudo que a interface precisa, já calculado, com o "por quê" de cada número.
 * A formatação de números para exibição fica com a UI; aqui saem números e textos de explicação.
 * Aceita um instante futuro: avança uma cópia do estado antes de derivar, sem mutar a entrada.
 * Prazos e taxas saem em tempo real, conforme o ritmo da partida (`settings.timeScale`, ou
 * `options.timeScale` quando quem chama quer ver o mesmo estado em outro ritmo).
 */
export function deriveViewState(
  input: GameState,
  gameTimeMs: number,
  options: ViewOptions = {},
): ViewState {
  const timeScale = options.timeScale ?? input.settings.timeScale;
  assertTimeScale(timeScale);
  const perRealHour = (milliPerGameHour: number) => (milliPerGameHour * timeScale) / MILLI;
  if (gameTimeMs < input.lastProcessedAt) {
    throw new Error(
      `deriveViewState não volta no tempo: o estado está em ${input.lastProcessedAt} e o pedido é ${gameTimeMs}.`,
    );
  }
  const state = advanceTo(input, gameTimeMs).state;
  const now = state.lastProcessedAt;
  const until = (gameMs: number) => realSecondsCeil(gameMs - now, timeScale);
  const { settlement } = state;
  const date = calendarAt(now);
  const rates = netRates(state);
  const capacity = housingCapacity(state);
  const { villagers } = settlement.population;
  // "Acaba em" conta com o que o ofício e a moral mudam sozinhos: quem ainda se adapta vai
  // render inteiro, e a próxima virada do dia recalcula a moral.
  const forecast = craftForecast(state);
  const outlook = craftOutlook(state, forecast);
  const runsOutIn: Partial<Record<ResourceId, number | null>> = {
    food: outlook.foodRunsOutIn,
    wood: outlook.woodRunsOutIn,
    // O ouro só acaba sozinho com soldo a pagar: é o instante em que o atraso abre.
    gold: outlook.goldRunsOutIn,
  };
  const nextSeason = seasonAfter(date.season);
  // O feudo como a próxima virada do dia vai encontrá-lo, e a moral que ela vai calcular: a
  // conta da moral e a da lenha saem daqui.
  const atTurn = stateAtNextMoraleTurn(state);
  const council = councilView(state, timeScale);
  const stories = storiesView(state, timeScale);
  const guild = guildView(state, timeScale, outlook);
  const army = armyView(state, timeScale);
  const siege = siegeView(state, timeScale);
  const nextMorale = moraleAt(atTurn, atTurn.lastProcessedAt);
  // O feudo como a próxima virada de estação deve encontrá-lo: daqui saem a previsão da comida
  // e a da lenha da estação que vem.
  const atNextSeason = stateAtNextSeason(state, forecast);
  const firewood = { timeScale, nextMorale, rates, forecast, outlook };
  const firewoodAhead = firewoodForecast(state, firewood, atNextSeason);

  // Uma entrada por fila aberta; a fila que o Salão ainda não abriu não aparece.
  const queues = Array.from({ length: queuesUnlocked(state) }, (_, index) => {
    const slot = settlement.constructionQueues[index] ?? null;
    return slot === null ? null : activeView(state, slot, timeScale);
  });
  const nextRecruit = settlement.recruitmentQueue[0];
  const { cost: recruitCost } = balance.recruitment;
  const { maxPerOrder, maxQueue } = recruitmentLimits(state);
  const maxQuantity = Math.max(
    0,
    Math.min(maxPerOrder, maxQueue - settlement.recruitmentQueue.length, housingVacancy(state)),
  );

  const offering = offeringView(state);
  const warlord = warlordView(state);
  const promise = promiseView(state);
  const bell = bellView(state);
  const years = yearsView(state);
  const neighbors = neighborsView(state);
  const academy = academyView(state);
  const firstNight = firstNightView(state);
  const gates = gatesView(state);
  // Antes do ano da Academia, a casa dela não aparece em lista nenhuma.
  const buildingIds = BUILDING_IDS.filter((id) => id !== 'academy' || academy !== undefined);

  return {
    seed: state.seed,
    ...(offering === undefined ? {} : { offering }),
    ...(warlord === undefined ? {} : { warlord }),
    ...(promise === undefined ? {} : { promise }),
    ...(bell === undefined ? {} : { bell }),
    ...(years === undefined ? {} : { years }),
    ...(neighbors === undefined ? {} : { neighbors }),
    ...(academy === undefined ? {} : { academy }),
    ...(firstNight === undefined ? {} : { firstNight }),
    ...(gates === undefined ? {} : { gates }),
    map: mapView(state, guild.guild, army, timeScale),
    settlement: {
      name: settlement.name,
      townHallLevel: settlement.buildings.townHall,
      difficulty: state.settings.difficulty,
      difficultyLabel: balance.difficulties[state.settings.difficulty].label,
      // O rótulo é o do ritmo em que os prazos desta visão foram escritos.
      paceLabel: paceLabel(timeScale),
      crest: crestView(state.settings.realOriginMs),
      vigil: {
        hourLocal: state.settings.vigil.hourLocal,
        timezone: state.settings.timezone,
        text: vigilTexts.about,
        warning: state.settings.vigil.timezoneResolved ? null : vigilTexts.unresolved,
      },
    },
    calendar: {
      year: date.year,
      completedYears: Array.from({ length: date.year - 1 }, (_, index) => index + 1),
      season: date.season.id,
      seasonLabel: date.season.label,
      dayOfSeason: date.dayOfSeason,
      dayOfYear: date.dayOfYear,
      secondsToNextDay: until(nextDayBoundary(now)),
      secondsToNextSeason: until(nextSeasonBoundary(now)),
      seasonEffects: seasonEffectsText(date.season, timeScale),
      nextSeason: {
        id: nextSeason.id,
        label: nextSeason.label,
        secondsUntil: until(nextSeasonBoundary(now)),
        changes: seasonChanges(state, date.season, nextSeason, timeScale),
        firewood: firewoodAhead?.season.id === nextSeason.id ? firewoodAhead.firewood : null,
        food: foodForecast(state, timeScale, atNextSeason),
      },
      nextFirewoodSeason:
        firewoodAhead === null
          ? null
          : {
              id: firewoodAhead.season.id,
              label: firewoodAhead.season.label,
              secondsUntil: until(firewoodAhead.startsMs),
              firewood: firewoodAhead.firewood,
            },
    },
    population: {
      villagers,
      capacity,
      free: freeVillagers(state),
      inTraining: settlement.recruitmentQueue.length,
      housed: capacity - housingVacancy(state),
      vacancies: housingVacancy(state),
      secondsToNextRecruit:
        nextRecruit === undefined || settlement.famine ? null : until(nextRecruit.finishesAtMs),
      ...injuredView(state, timeScale),
      masters: settlement.masters.length,
      soldiers: soldierCount(state),
      breakdown: BUILDING_IDS.flatMap((id) => {
        const perLevel = balance.housing.capacityPerLevel[id];
        return perLevel === undefined
          ? []
          : [`${buildings[id].label} Nv${settlement.buildings[id]} × ${perLevel}`];
      })
        .join(' + ')
        .concat(` = ${capacity} vagas`),
    },
    resources: RESOURCE_IDS.map((id) => {
      const runsOut = runsOutIn[id] ?? null;
      return {
        id,
        label: balance.resources[id].label,
        stock: Math.floor(settlement.resources[id] / MILLI),
        ...storageRow(state, id, rates, timeScale, forecast, outlook),
        perHour: Math.round((rates[id] * timeScale) / 100) / 10,
        depletesInSeconds: runsOut === null ? null : realSecondsFloor(runsOut, timeScale),
        breakdown: resourceBreakdown(state, id, timeScale),
      };
    }),
    workersRules: workersRulesView(timeScale),
    workers: PRODUCTION_BUILDING_IDS.map((building) => ({
      building,
      label: buildings[building].label,
      level: settlement.buildings[building],
      resource: producedBy(building),
      assigned: settlement.workers[building],
      grossPerHour: perRealHour(productionRate(state, building)),
      perWorkerPerHour: perRealHour(productionRate(state, building, { adapted: 1, adapting: 0 })),
      breakdown: productionBreakdown(state, building, timeScale),
      ...craftRow(state, building, timeScale),
      master: workerMasterView(state, building, timeScale),
    })),
    constructions: {
      active: queues.find((entry) => entry !== null) ?? null,
      queues,
      queuesUnlocked: queues.length,
      queuesNote: queuesNote(state),
      planned: settlement.planned.map((plan) =>
        plannedView(state, plan, rates, timeScale, forecast),
      ),
      available: buildingIds
        .filter(
          (id) =>
            constructionOf(state, id) === null && settlement.buildings[id] < buildings[id].maxLevel,
        )
        .map((id) => upgradeView(state, id, timeScale)),
      buildings: buildingIds.map((id) => {
        const works = constructionOf(state, id);
        return {
          id,
          label: buildings[id].label,
          level: settlement.buildings[id],
          maxLevel: buildings[id].maxLevel,
          underConstruction: works !== null,
          targetLevel: works === null ? null : works.targetLevel,
        };
      }),
    },
    recruitment: {
      cost: costView(state, recruitCost),
      secondsPerVillager: realSecondsCeil(recruitmentDurationMs(state, date.season), timeScale),
      durationNote: recruitmentDurationNote(state, date.season),
      maxQuantity,
      blockedReason: recruitmentBlock(state, 1)?.message ?? null,
      // Na fome ninguém se junta ao feudo: não há ordem cujo custo mostrar.
      moraleNote: settlement.famine === null ? recruitmentMoraleNote(state, maxQuantity) : null,
    },
    famine: famineView(state, timeScale, outlook),
    morale: moraleView(state, atTurn, timeScale, outlook),
    winter: winterView(state, firewood),
    objectives: objectivesView(state, timeScale),
    council: stories.length === 0 ? council.council : { ...council.council, stories },
    // Cartas, encruzilhadas e ondas, do prazo mais curto ao mais longo; no empate, carta antes.
    pendingDecisions: [
      ...council.pendingDecisions,
      ...guild.pendingDecisions,
      ...siege.pendingDecisions,
    ].sort((a, b) => a.expiresInSeconds - b.expiresInSeconds),
    threat: threatView(state, timeScale),
    guild: guild.guild,
    tavern: tavernView(state, timeScale),
    market: marketView(state, timeScale),
    smithy: smithyView(state, timeScale),
    relics: relicsView(state, timeScale),
    ...yearProgress(state, date),
    vows: vowsView(state, timeScale),
    army,
    siege: siege.siege,
    masters: mastersView(state, timeScale),
    mastersWaiting: mastersWaitingView(state),
  };
}

/** Alias mantido para os consumidores do motor anteriores ao protocolo 4. */
export const deriveEngineViewState = deriveViewState;
