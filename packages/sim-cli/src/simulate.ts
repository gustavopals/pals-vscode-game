import { balance, UNIT_IDS, type UnitId } from '@lotg/content';
import {
  advanceTo,
  type BuildingId,
  createInitialState,
  deriveViewState,
  type DifficultyId,
  type GameEvent,
  type GameState,
  type MarketResourceId,
  type MoraleBandId,
  type ResourceId,
  type SeasonId,
  type EngineViewState as ViewState,
} from '@lotg/engine';

import { botFor, strategies, type StrategyName } from './bots';
import { nothingLeftToBuild } from './bots/policies';
import type { Act, Bot } from './bots/types';
import { applySimCommand, type SimCommand as Command } from './engine';

const HOUR_MS = 3_600_000;
const HOURS_PER_REAL_DAY = 24;
/** Um dia de jogo, em ms de jogo: é o dia do Mercado (o simulador mede o mundo pelo estado). */
const GAME_DAY_MS = balance.calendar.dayMs;

export { strategies, type StrategyName };

export type SimulationOptions = {
  seed: string;
  /** Dias reais simulados; no ritmo Normal, 7 dias são um ano de jogo. */
  days: number;
  /**
   * Duração em horas reais, para as janelas que não fecham em dias inteiros (um ano de jogo no
   * ritmo 3 são 56 h reais). Quando presente, vale no lugar de `days`.
   */
  hours?: number;
  strategy: StrategyName;
  /** Sessões por dia real, a intervalos iguais. */
  sessionsPerDay: number;
  /**
   * Horas de jogo por hora real (ADR 0011). Padrão 1, o ritmo Normal do GDD; o jogo recomenda o
   * 3. As faixas de balanceamento existem para cada ritmo que o jogo oferece (`bands.ts`).
   */
  timeScale?: number;
  /** Dificuldade da partida (GDD §12.1). Padrão `lord`, a de quem não escolhe. */
  difficulty?: DifficultyId;
  /** Preferência inicial da Hora da Vigília; por padrão, a das rodadas de referência. */
  vigilHourLocal?: number;
  /**
   * Partida de controle: o mesmo bot, mas as obras que ele planeja entram como manuais e nenhuma
   * começa sozinha, como antes do início automático (V2C-T5). Serve para medir o que o início
   * automático muda; o resumo de uma partida traz as duas medidas lado a lado.
   */
  manualPlans?: boolean;
  /**
   * Um bot no lugar do de `strategy`: para medir uma variação (um bot sem uma política) e para
   * os testes que precisam das mesmas ordens em duas partidas. O resumo continua dizendo o
   * nome de `strategy`.
   */
  bot?: Bot;
  /**
   * O jogador que volta quando a equipe para (revisão da Fase D, M-D2): além das sessões do
   * dia, uma **visita extra** ao fim da hora real em que uma expedição chega a uma encruzilhada,
   * uma por encruzilhada. É o jogador que atende o aviso do jogo; o simulador o lê da visão
   * (`pendingDecisions`), como o bot lê tudo. Sem isto, só as sessões do dia.
   */
  crossroadsVisit?: boolean;
  /** O envelope do mistério do Sino, que na partida de verdade só o servidor dá. Sem ele, não abre. */
  bellEnvelope?: string;
  /** Os portões do Ano 1, que na partida de verdade só a pessoal tem. Sem isto, nunca fecham. */
  gates?: boolean;
  /**
   * Só os eventos: `rows` volta vazia, porque o retrato de cada hora leva quase metade do tempo. A
   * partida é a mesma. Não combina com `crossroadsVisit`, que olha a visão a cada hora.
   */
  eventsOnly?: boolean;
};

/**
 * Retrato do feudo ao fim de uma hora real, como o jogador o veria no painel. As taxas `perHour`
 * são por hora real. As contagens de ordens são acumuladas desde a criação da partida.
 */
export type HourRow = {
  hour: number;
  realDay: number;
  year: number;
  season: SeasonId;
  dayOfSeason: number;
  stock: Record<ResourceId, number>;
  /** As armas forjadas até esta hora (V4B-T2): uma contagem, fora do estoque dos recursos. */
  weapons: number;
  /** Os soldados treinados (V4C-T1.8), somados e por unidade, e os lotes já começados. */
  soldiers: number;
  soldiersByUnit: Partial<Record<UnitId, number>>;
  trainingBatches: number;
  /** A comida que os soldados comem por hora real, em unidades. */
  armyFood: number;
  perHour: Record<ResourceId, number>;
  villagers: number;
  capacity: number;
  free: number;
  inTraining: number;
  levels: Record<BuildingId, number>;
  famine: boolean;
  /** O feudo passa frio: é inverno e a madeira da lareira acabou. */
  cold: boolean;
  /** A moral do feudo naquela hora, de 0 a 100, e a faixa dela, como a visão as mostra. */
  morale: number;
  moraleBand: MoraleBandId;
  /**
   * Desperdício acumulado de cada recurso, em unidades: o que os eventos `storageWasted` já
   * relataram mais o que a visão mostra como ainda não relatado (`wastedToday`).
   */
  wasted: Record<ResourceId, number>;
  /** Algum depósito está cheio e perdendo produção nesta hora. */
  wasting: boolean;
  /**
   * O que cada ofício produz por hora real nesta hora, antes do consumo e do limite do depósito
   * (`workers[].grossPerHour`): é o denominador de "quanto da produção foi ao chão".
   */
  gross: Record<ResourceId, number>;
  /**
   * O feudo não tem mais o que construir: nenhuma obra em curso e nenhuma que esperar resolva
   * (todas no teto, presas ao Salão que não sobe ou com o custo acima do que o depósito guarda).
   */
  exhausted: boolean;
  /** A fila de obras está livre e ao menos uma obra poderia começar agora: ninguém a iniciou. */
  queueIdle: boolean;
  /** Idem, contando só as obras que o jogador deixou planejadas. */
  plannedIdle: boolean;
  /**
   * A Ameaça ao fim da hora, de 0 a 100, **lida do estado**: o simulador mede o mundo, e a
   * visão só a mostra a quem tem a Torre de Vigia. O bot continua sem vê-la.
   */
  threat: number;
  /** Presságios recebidos, acumulados, e o dia de jogo da aparição mais recente da Fortaleza. */
  omens: number;
  fortressDay: number | null;
  /** Cerco atual e contagens acumuladas da partida, lidas do estado pelo medidor. */
  siege: SiegeCounts;
  /**
   * O Conselho até aqui, contado dos eventos: as cartas que chegaram (por sorteio ou como
   * continuação), as que o bot respondeu e as que expiraram sem resposta.
   */
  cards: CardCounts;
  /**
   * As incursões até aqui, contadas dos eventos: as sofridas, as repelidas, os aldeões que se
   * feriram e o que os lobos levaram de cada recurso, em unidades (`raided_<recurso>`).
   */
  raids: RaidCounts;
  /** Objetivos do Senhor concluídos até aqui, como a visão os mostra (GDD §12.2). */
  objectives: number;
  /**
   * A Guilda até aqui (GDD §9.1): os heróis a serviço do feudo nesta hora, como a visão os
   * mostra; as horas reais que terminaram com o soldo em atraso, contadas uma a uma (uma
   * amostra ao fim de cada hora); e, dos eventos, os heróis que partiram, sem soldo ou
   * dispensados.
   */
  guild: GuildCounts;
  /**
   * As expedições até aqui (GDD §9.2), contadas dos eventos: as enviadas, os nós com
   * dificuldade por desfecho, as encruzilhadas decididas pelo bot e as que a Postura decidiu
   * no prazo; e as herói-horas reais com herói parado no feudo, uma amostra ao fim de cada hora
   * (quantos heróis estavam sem tarefa naquele instante).
   */
  expeditions: ExpeditionCounts;
  /**
   * O Mercado até aqui (GDD §5.9): o nível dele nesta hora e, dos eventos, o que foi vendido e
   * comprado de cada recurso e o ouro que entrou e saiu; e o volume que o Mercado ofereceu, uma
   * amostra ao fim de cada hora (os dias de jogo que passaram com ele de pé, vezes o volume do
   * dia dos três recursos).
   */
  market: MarketCounts & { level: number };
  /**
   * Os Mestres nesta hora (GDD §5.4), como a visão os mostra: quantos moram no feudo, quantos
   * esperam à porta e em que edifício cada um trabalha (`null` para quem está sem edifício).
   */
  masters: MasterCounts;
  /** Ordens aceitas pelo motor até aqui. */
  commandsAccepted: number;
  /** Ordens recusadas pelo motor até aqui, por código de recusa. */
  commandsRefused: Record<string, number>;
};

export type SimulationResult = {
  options: SimulationOptions;
  rows: HourRow[];
  events: GameEvent[];
  finalState: GameState;
  commands: CommandCounts;
  /** Dificuldade e ritmo como a visão os mostra ao jogador. */
  game: { difficultyLabel: string; paceLabel: string };
};

type CommandCounts = { accepted: number; refused: Record<string, number> };
export type CardCounts = { seen: number; answered: number; expired: number };
export type SiegeCounts = {
  result: NonNullable<GameState['siege']>['result'];
  /** Vitórias incluem as Gloriosas. */
  won: number;
  glorious: number;
  fallen: number;
  wavesFought: number;
  wavesWon: number;
  /** Aldeões convocados, somados em todas as convocações. */
  militiaCalled: number;
};

export function noSieges(): SiegeCounts {
  return {
    result: null,
    won: 0,
    glorious: 0,
    fallen: 0,
    wavesFought: 0,
    wavesWon: 0,
    militiaCalled: 0,
  };
}
export type RaidCounts = {
  suffered: number;
  repelled: number;
  /** Incursões que os vigias da Torre anunciaram antes de chegar. */
  announced: number;
  injured: number;
  lost: Record<ResourceId, number>;
};

/**
 * A fila de obras parada à toa, como o jogador a veria no painel: há ao menos uma obra que
 * poderia começar agora (`queueIdle`), ou ao menos uma das que ele planejou (`plannedIdle`). Uma
 * obra só "pode começar" com fila livre, então vale também para a segunda fila: com uma obra em
 * curso e a outra fila aberta e vazia, a fila está ociosa. É um dos sinais de tédio do
 * simulador: o jogo tinha o que fazer e esperou a próxima visita.
 */
export function idleQueue(view: ViewState): { queueIdle: boolean; plannedIdle: boolean } {
  // A Academia é escolha, não fila esquecida: os bots de referência não a erguem.
  const startable = view.constructions.available.filter(
    (upgrade) => upgrade.blockedCode === null && upgrade.building !== 'academy',
  );
  return {
    queueIdle: startable.length > 0,
    plannedIdle: startable.some((upgrade) => upgrade.planned),
  };
}

/**
 * O `act` da partida de controle: o bot dá as mesmas ordens, mas uma planejada nunca entra como
 * automática. `planConstruction` perde a marca e `setAutoStart` não chega ao motor.
 */
export function withManualPlans(act: Act, current: () => ViewState): Act {
  // O tipo de `Act` amarra o payload ao tipo da ordem; aqui a ordem só é repassada.
  type Loose = (type: Command['type'], payload: Command['payload']) => Promise<ViewState>;
  const pass = act as Loose;
  const manual: Loose = async (type, payload) => {
    if (type === 'setAutoStart') {
      return current();
    }
    if (type === 'planConstruction') {
      // Só a marca sai; o resto da ordem (o edifício, o nível que a visão mostrou) segue igual.
      const plan = payload as Extract<Command, { type: 'planConstruction' }>['payload'];
      return pass(type, {
        building: plan.building,
        ...(plan.targetLevel === undefined ? {} : { targetLevel: plan.targetLevel }),
      });
    }
    return pass(type, payload);
  };
  return manual as Act;
}

/** Soma, por recurso, o que os eventos de desperdício relataram (`wasted_<recurso>`). */
function addReportedWaste(reported: Record<ResourceId, number>, events: GameEvent[]): void {
  for (const event of events) {
    if (event.type !== 'storageWasted') {
      continue;
    }
    for (const id of Object.keys(reported) as ResourceId[]) {
      reported[id] += Number(event.data[`wasted_${id}`] ?? 0);
    }
  }
}

/** Os heróis de uma partida, hora a hora: ver `HourRow.guild`. */
export type GuildCounts = { heroes: number; arrearsHours: number; departed: number };

export type OutcomeCounts = { full: number; success: number; setback: number; disaster: number };

/** As expedições de uma partida, hora a hora: ver `HourRow.expeditions`. */
export type ExpeditionCounts = {
  sent: number;
  outcomes: OutcomeCounts;
  /** Os envios e os desfechos dos nós com prova, por destino (a chave do modelo, dos eventos). */
  byModel: Record<string, { sent: number; outcomes: OutcomeCounts }>;
  crossroadsByPlayer: number;
  crossroadsByPosture: number;
  /** As visitas extras que o jogador fez por causa de uma encruzilhada (`crossroadsVisit`). */
  extraVisits: number;
  heroIdleHours: number;
  /** O que os desfechos fizeram aos heróis e ao mundo (V3D-T2), acumulado, pelos eventos. */
  fates: {
    injured: number;
    captured: number;
    died: number;
    rescued: number;
    levelUps: number;
    itemsFound: number;
    tilesCleared: number;
    lost: number;
  };
};

/** O começo da contagem: nada enviado, nada resolvido. */
export function noExpeditions(): ExpeditionCounts {
  return {
    sent: 0,
    outcomes: { full: 0, success: 0, setback: 0, disaster: 0 },
    byModel: {},
    crossroadsByPlayer: 0,
    crossroadsByPosture: 0,
    extraVisits: 0,
    heroIdleHours: 0,
    fates: {
      injured: 0,
      captured: 0,
      died: 0,
      rescued: 0,
      levelUps: 0,
      itemsFound: 0,
      tilesCleared: 0,
      lost: 0,
    },
  };
}

/** Conta, dos eventos, os envios, os desfechos dos nós com dificuldade e quem decidiu nas encruzilhadas. */
const FATE_EVENTS: Partial<Record<GameEvent['type'], keyof ExpeditionCounts['fates']>> = {
  heroInjured: 'injured',
  heroCaptured: 'captured',
  heroDied: 'died',
  heroRescued: 'rescued',
  heroLeveledUp: 'levelUps',
  itemFound: 'itemsFound',
  threatTileCleared: 'tilesCleared',
  expeditionLost: 'lost',
};

export function addExpeditions(counts: ExpeditionCounts, events: GameEvent[]): void {
  for (const event of events) {
    const fate = FATE_EVENTS[event.type];
    if (fate !== undefined) {
      counts.fates[fate] += 1;
    }
    const model = (): { sent: number; outcomes: OutcomeCounts } =>
      (counts.byModel[String(event.data.modelId)] ??= {
        sent: 0,
        outcomes: { full: 0, success: 0, setback: 0, disaster: 0 },
      });
    if (event.type === 'expeditionSent') {
      counts.sent += 1;
      model().sent += 1;
    } else if (event.type === 'expeditionPathChosen') {
      counts.crossroadsByPlayer += 1;
    } else if (event.type === 'expeditionPostureDecided') {
      counts.crossroadsByPosture += 1;
    } else if (event.type === 'expeditionNodeResolved' || event.type === 'expeditionNodeFailed') {
      const outcome = String(event.data.outcome);
      if (
        outcome === 'full' ||
        outcome === 'success' ||
        outcome === 'setback' ||
        outcome === 'disaster'
      ) {
        counts.outcomes[outcome] += 1;
        model().outcomes[outcome] += 1;
      }
    }
  }
}

/** O Mercado de uma partida, hora a hora: ver `HourRow.market`. */
export type MarketCounts = {
  /** Unidades vendidas e compradas de cada recurso, acumuladas. */
  sold: Record<MarketResourceId, number>;
  bought: Record<MarketResourceId, number>;
  /** Ouro recebido nas vendas e pago nas compras, em unidades, acumulado. */
  goldEarned: number;
  goldSpent: number;
  /** Unidades que o Mercado ofereceu negociar, somados os recursos e os dias de jogo com ele de pé. */
  offered: number;
  /**
   * As caravanas (GDD §5.9; V3E-T2), dos eventos, acumuladas: as enviadas, quantas delas com
   * escolta, as que chegaram, as emboscadas, o ouro que as chegadas puseram no cofre e as
   * unidades que as emboscadas levaram.
   */
  caravansSent: number;
  caravansEscorted: number;
  caravansArrived: number;
  caravansAmbushed: number;
  caravanGold: number;
  caravanLost: number;
  /**
   * O ouro por fonte e por destino (revisão da Fase E, R6), em unidades, acumulado. As fontes e
   * os destinos discretos vêm dos eventos (`gained_gold` e `spent_gold`); o soldo, que é
   * contínuo, é amostrado ao fim de cada hora real, com o soldo em dia. A Mina está em
   * `Summary.market.mineGold`.
   */
  goldIn: GoldIn;
  goldOut: GoldOut;
  /**
   * O que a política `especular` moveu (o bot `especulador`): o ouro pago nas compras e o
   * recebido das caravanas, por recurso. Em um bot que não especula, é o mesmo que as compras e
   * as caravanas de sempre.
   */
  boughtGold: Record<MarketResourceId, number>;
  caravanGoldBy: Record<MarketResourceId, number>;
  caravanUnits: Record<MarketResourceId, number>;
};

/** De onde o ouro veio, fora a Mina: o balcão, as caravanas, o saque das expedições e o resto. */
export type GoldIn = { counter: number; caravans: number; loot: number; other: number };
/**
 * Para onde o ouro foi: o soldo, a Taverna, as obras, o recrutamento, as compras, o treino de
 * soldados (V4C-T4.3: a medição do ouro com o exército) e o resto.
 */
export type GoldOut = {
  wages: number;
  tavern: number;
  works: number;
  recruits: number;
  purchases: number;
  army: number;
  other: number;
};

const GOLD_IN_BY_EVENT: Partial<Record<GameEvent['type'], keyof GoldIn>> = {
  marketTraded: 'counter',
  caravanArrived: 'caravans',
  caravanAmbushed: 'caravans',
  expeditionReturned: 'loot',
  itemSold: 'loot',
};
const GOLD_OUT_BY_EVENT: Partial<Record<GameEvent['type'], keyof GoldOut>> = {
  marketTraded: 'purchases',
  heroHired: 'tavern',
  festivalHeld: 'tavern',
  constructionStarted: 'works',
  constructionAutoStarted: 'works',
  recruitmentStarted: 'recruits',
  trainingStarted: 'army',
};

/** Os Mestres de uma hora: os do feudo, os da porta e onde cada um trabalha. */
export type MasterCounts = {
  count: number;
  waiting: number;
  /** O edifício de cada Mestre do feudo, na ordem em que entraram; `null` é "sem edifício". */
  at: Array<ViewState['masters'][number]['building']>;
  /** Quantos deles já dão o bônus (têm edifício e passaram da adaptação). */
  active: number;
};

/** O começo da contagem: nada negociado, nada oferecido. */
export function noMarket(): MarketCounts {
  return {
    sold: { food: 0, wood: 0, stone: 0, iron: 0 },
    bought: { food: 0, wood: 0, stone: 0, iron: 0 },
    goldEarned: 0,
    goldSpent: 0,
    offered: 0,
    caravansSent: 0,
    caravansEscorted: 0,
    caravansArrived: 0,
    caravansAmbushed: 0,
    caravanGold: 0,
    caravanLost: 0,
    goldIn: { counter: 0, caravans: 0, loot: 0, other: 0 },
    goldOut: { wages: 0, tavern: 0, works: 0, recruits: 0, purchases: 0, army: 0, other: 0 },
    boughtGold: { food: 0, wood: 0, stone: 0, iron: 0 },
    caravanGoldBy: { food: 0, wood: 0, stone: 0, iron: 0 },
    caravanUnits: { food: 0, wood: 0, stone: 0, iron: 0 },
  };
}

/**
 * Conta, dos eventos, o que foi negociado no Mercado e o ouro que isso moveu, e as caravanas:
 * as enviadas, as que chegaram, as emboscadas e o ouro delas.
 */
function addTrades(market: MarketCounts, events: GameEvent[]): void {
  for (const event of events) {
    // O ouro por fonte e por destino: todo evento que ganha ou gasta ouro diz quanto.
    const gained = Number(event.data.gained_gold ?? 0);
    if (gained > 0) {
      market.goldIn[GOLD_IN_BY_EVENT[event.type] ?? 'other'] += gained;
    }
    const spent = Number(event.data.spent_gold ?? 0);
    if (spent > 0) {
      market.goldOut[GOLD_OUT_BY_EVENT[event.type] ?? 'other'] += spent;
    }
    if (event.type === 'caravanSent') {
      market.caravansSent += 1;
      market.caravansEscorted += Number(event.data.escorted ?? 0);
    }
    if (event.type === 'caravanArrived' || event.type === 'caravanAmbushed') {
      market.caravansArrived += 1;
      market.caravanGold += Number(event.data.gained_gold ?? 0);
      const cargo = event.data.resource as MarketResourceId;
      market.caravanGoldBy[cargo] += Number(event.data.gained_gold ?? 0);
      market.caravanUnits[cargo] += Number(event.data.sold ?? 0);
    }
    if (event.type === 'caravanAmbushed') {
      market.caravansAmbushed += 1;
      market.caravanLost += Number(event.data.lost ?? 0);
    }
    if (event.type !== 'marketTraded') {
      continue;
    }
    const resource = event.data.resource as MarketResourceId;
    const amount = Number(event.data.amount);
    if (event.data.direction === 'sell') {
      market.sold[resource] += amount;
      market.goldEarned += Number(event.data.gained_gold ?? 0);
    } else {
      market.bought[resource] += amount;
      market.goldSpent += Number(event.data.spent_gold ?? 0);
      market.boughtGold[resource] += Number(event.data.spent_gold ?? 0);
    }
  }
}

/** Conta, dos eventos, os heróis que partiram: os que o soldo em atraso levou e os dispensados. */
function addDepartures(guild: GuildCounts, events: GameEvent[]): void {
  for (const event of events) {
    if (event.type === 'heroLeft' || event.type === 'heroDismissed') {
      guild.departed += 1;
    }
  }
}

/** Conta, dos eventos, as cartas do Conselho que chegaram, foram respondidas e expiraram. */
function addCards(cards: CardCounts, events: GameEvent[]): void {
  for (const event of events) {
    if (event.type === 'cardDrawn') {
      cards.seen += 1;
    } else if (event.type === 'cardAnswered') {
      cards.answered += 1;
    } else if (event.type === 'cardExpired') {
      cards.expired += 1;
    }
  }
}

/** Conta, dos eventos, as incursões, os feridos e o que os lobos levaram de cada recurso. */
function addRaids(raids: RaidCounts, events: GameEvent[]): void {
  for (const event of events) {
    if (event.type === 'raidRepelled') {
      raids.repelled += 1;
    } else if (event.type === 'raidAnnounced') {
      raids.announced += 1;
    } else if (event.type === 'raidSuffered') {
      raids.suffered += 1;
      raids.injured += Number(event.data.injured ?? 0);
      for (const id of Object.keys(raids.lost) as ResourceId[]) {
        raids.lost[id] += Number(event.data[`raided_${id}`] ?? 0);
      }
    }
  }
}

function rowAt(
  state: GameState,
  hour: number,
  timeScale: number,
  commands: CommandCounts,
  reportedWaste: Record<ResourceId, number>,
  cards: CardCounts,
  raids: RaidCounts,
  guild: GuildCounts,
  expeditions: ExpeditionCounts,
  market: MarketCounts,
  trainingBatches: number,
): HourRow {
  const view = deriveViewState(state, state.lastProcessedAt, { timeScale });
  const byResource = <T>(pick: (row: (typeof view.resources)[number]) => T) =>
    Object.fromEntries(view.resources.map((row) => [row.id, pick(row)])) as Record<ResourceId, T>;
  return {
    hour,
    realDay: Math.ceil(hour / HOURS_PER_REAL_DAY),
    year: view.calendar.year,
    season: view.calendar.season,
    dayOfSeason: view.calendar.dayOfSeason,
    stock: byResource((row) => row.stock),
    weapons: view.smithy.weapons,
    soldiers: view.army.total,
    soldiersByUnit: Object.fromEntries(
      UNIT_IDS.filter((id) => state.army.units[id] > 0).map((id) => [id, state.army.units[id]]),
    ),
    trainingBatches,
    armyFood:
      (view.army.total * balance.army.foodPerSoldierPerHour.num * timeScale) /
      balance.army.foodPerSoldierPerHour.den,
    perHour: byResource((row) => row.perHour),
    villagers: view.population.villagers,
    capacity: view.population.capacity,
    free: view.population.free,
    inTraining: view.population.inTraining,
    levels: { ...state.settlement.buildings },
    famine: view.famine !== null,
    cold: view.winter !== null && view.winter.cold !== null,
    morale: view.morale.value,
    moraleBand: view.morale.band,
    wasted: byResource((row) => reportedWaste[row.id] + row.wastedToday),
    wasting: view.resources.some((row) => row.wastingPerHour > 0),
    gross: byResource(
      (row) => view.workers.find((entry) => entry.resource === row.id)?.grossPerHour ?? 0,
    ),
    exhausted: nothingLeftToBuild(view),
    ...idleQueue(view),
    threat: state.map.threat,
    omens: state.stats.omens ?? 0,
    fortressDay: state.stats.fortressAppearedAtDay ?? null,
    siege: {
      result: state.siege?.result ?? null,
      won: state.stats.siegesWon ?? 0,
      glorious: state.stats.siegesGlorious ?? 0,
      fallen: state.stats.siegesFallen ?? 0,
      wavesFought: state.stats.siegeWavesFought ?? 0,
      wavesWon: state.stats.siegeWavesWon ?? 0,
      militiaCalled: state.stats.militiaCalled ?? 0,
    },
    cards: { ...cards },
    raids: { ...raids, lost: { ...raids.lost } },
    objectives: view.objectives.filter((objective) => objective.status === 'completed').length,
    guild: { ...guild, heroes: view.guild.heroes.length },
    expeditions: {
      ...expeditions,
      outcomes: { ...expeditions.outcomes },
      byModel: Object.fromEntries(
        Object.entries(expeditions.byModel).map(([id, counts]) => [
          id,
          { sent: counts.sent, outcomes: { ...counts.outcomes } },
        ]),
      ),
      fates: { ...expeditions.fates },
    },
    market: {
      ...market,
      sold: { ...market.sold },
      bought: { ...market.bought },
      goldIn: { ...market.goldIn },
      goldOut: { ...market.goldOut },
      boughtGold: { ...market.boughtGold },
      caravanGoldBy: { ...market.caravanGoldBy },
      caravanUnits: { ...market.caravanUnits },
      level: view.market.level,
    },
    masters: {
      count: view.masters.length,
      waiting: view.mastersWaiting.count,
      at: view.masters.map((master) => master.building),
      active: view.masters.filter((master) => master.bonusActive).length,
    },
    commandsAccepted: commands.accepted,
    commandsRefused: { ...commands.refused },
  };
}

/** Horas reais da simulação: `hours`, ou `days` inteiros. */
export function realHoursOf(options: Pick<SimulationOptions, 'days' | 'hours'>): number {
  return options.hours ?? options.days * HOURS_PER_REAL_DAY;
}

/**
 * Joga uma partida inteira em processo, só com o motor. As sessões começam na criação da partida
 * e se repetem a intervalos iguais de tempo real; entre elas o mundo anda sozinho. Uma linha por
 * hora real. No ritmo `N`, cada hora real são `N` horas de jogo: o bot joga as mesmas sessões por
 * dia e encontra `N` vezes mais mundo andado entre uma e outra.
 */
export async function simulate(options: SimulationOptions): Promise<SimulationResult> {
  const { seed, sessionsPerDay } = options;
  const timeScale = options.timeScale ?? 1;
  if (!Number.isFinite(timeScale) || timeScale <= 0) {
    throw new Error(`Ritmo inválido: ${timeScale}.`);
  }
  const realHours = realHoursOf(options);
  if (!Number.isInteger(realHours) || realHours <= 0) {
    throw new Error(`Duração inválida: ${realHours} horas reais.`);
  }
  /** Instante de jogo de um instante real, os dois em ms desde a criação da partida. */
  const gameMs = (realMs: number) => Math.round(realMs * timeScale);
  if (options.eventsOnly === true && options.crossroadsVisit === true) {
    throw new Error('`eventsOnly` não olha a visão a cada hora, e `crossroadsVisit` precisa dela.');
  }
  const bot: Bot = options.bot ?? botFor(options.strategy, sessionsPerDay);
  let state = createInitialState(seed, {
    settlementName: 'Pedra Alta',
    timezone: 'America/Sao_Paulo',
    vigilHourLocal: options.vigilHourLocal ?? 20,
    difficulty: options.difficulty ?? 'lord',
    timeScale,
    ...(options.bellEnvelope === undefined ? {} : { bellEnvelope: options.bellEnvelope }),
    ...(options.gates === undefined ? {} : { gates: options.gates }),
  });
  const { difficultyLabel, paceLabel } = deriveViewState(state, 0, { timeScale }).settlement;
  const events: GameEvent[] = [];
  const rows: HourRow[] = [];
  const commands: CommandCounts = { accepted: 0, refused: {} };
  const reportedWaste: Record<ResourceId, number> = {
    food: 0,
    wood: 0,
    stone: 0,
    gold: 0,
    iron: 0,
  };
  const cards: CardCounts = { seen: 0, answered: 0, expired: 0 };
  const raids: RaidCounts = {
    suffered: 0,
    repelled: 0,
    announced: 0,
    injured: 0,
    lost: { food: 0, wood: 0, stone: 0, gold: 0, iron: 0 },
  };
  const guild: GuildCounts = { heroes: 0, arrearsHours: 0, departed: 0 };
  const expeditions = noExpeditions();
  const market = noMarket();
  // O último dia de jogo cujo volume já entrou na conta do que o Mercado ofereceu.
  let marketDayCounted: number | null = null;
  const visitedCrossroads = new Set<string>();
  let commandCount = 0;

  const order: Act = async (type, payload) => {
    commandCount += 1;
    const command = { commandId: `${seed}-${commandCount}`, type, payload } as Command;
    const result = applySimCommand(state, command, state.lastProcessedAt);
    if (result.ok) {
      state = result.state;
      events.push(...result.events);
      // A resposta a uma carta, e a continuação que ela deixa entrar na mesa.
      addCards(cards, result.events);
      addDepartures(guild, result.events);
      addExpeditions(expeditions, result.events);
      addTrades(market, result.events);
      commands.accepted += 1;
    } else {
      commands.refused[result.code] = (commands.refused[result.code] ?? 0) + 1;
    }
    return deriveViewState(state, state.lastProcessedAt, { timeScale });
  };
  const act = options.manualPlans
    ? withManualPlans(order, () => deriveViewState(state, state.lastProcessedAt, { timeScale }))
    : order;

  // Daqui em diante os instantes são reais; `gameMs` converte na hora de mover o motor.
  const sessionEveryMs = Math.round((HOURS_PER_REAL_DAY * HOUR_MS) / sessionsPerDay);
  const endMs = realHours * HOUR_MS;
  let nextSessionMs = 0;

  if (options.eventsOnly === true) {
    for (; nextSessionMs < endMs; nextSessionMs += sessionEveryMs) {
      const advanced = advanceTo(state, gameMs(nextSessionMs));
      state = advanced.state;
      events.push(...advanced.events);
      await bot(deriveViewState(state, state.lastProcessedAt, { timeScale }), act);
    }
    const last = advanceTo(state, gameMs(endMs));
    state = last.state;
    events.push(...last.events);
    return {
      options,
      rows,
      events,
      finalState: state,
      commands,
      game: { difficultyLabel, paceLabel },
    };
  }

  for (let hour = 1; hour <= realHours; hour += 1) {
    const hourEndMs = hour * HOUR_MS;
    while (nextSessionMs < hourEndMs && nextSessionMs < endMs) {
      const advanced = advanceTo(state, gameMs(nextSessionMs));
      state = advanced.state;
      events.push(...advanced.events);
      addReportedWaste(reportedWaste, advanced.events);
      addCards(cards, advanced.events);
      addRaids(raids, advanced.events);
      addDepartures(guild, advanced.events);
      addExpeditions(expeditions, advanced.events);
      addTrades(market, advanced.events);
      await bot(deriveViewState(state, state.lastProcessedAt, { timeScale }), act);
      nextSessionMs += sessionEveryMs;
    }
    const advanced = advanceTo(state, gameMs(hourEndMs));
    state = advanced.state;
    events.push(...advanced.events);
    addReportedWaste(reportedWaste, advanced.events);
    addCards(cards, advanced.events);
    addRaids(raids, advanced.events);
    addDepartures(guild, advanced.events);
    addExpeditions(expeditions, advanced.events);
    addTrades(market, advanced.events);
    // O atraso é amostrado ao fim da hora, como o frio e a fome.
    if (state.guild.wageArrears !== null) {
      guild.arrearsHours += 1;
    }
    // E a equipe parada: quantos heróis estavam no feudo, sem tarefa, ao fim desta hora.
    const atHourEnd = deriveViewState(state, state.lastProcessedAt, { timeScale });
    expeditions.heroIdleHours += atHourEnd.guild.heroes.filter((hero) => hero.atHome).length;
    // O soldo é contínuo e não tem evento: amostrado ao fim da hora, com o soldo em dia (a
    // visão o dá por hora real). Com o atraso aberto só sai o que a Mina entrega, e não conta.
    if (atHourEnd.guild.wage.arrears === null) {
      market.goldOut.wages += atHourEnd.guild.wage.perHour;
    }
    // O jogador que atende o aviso: uma visita a mais por encruzilhada que apareceu nesta hora.
    if (options.crossroadsVisit === true && hour < realHours) {
      const waiting = atHourEnd.pendingDecisions
        .filter((decision) => decision.kind === 'crossroads')
        .map((decision) => decision.id);
      if (waiting.some((id) => !visitedCrossroads.has(id))) {
        expeditions.extraVisits += 1;
        await bot(atHourEnd, act);
      }
      for (const id of waiting) {
        visitedCrossroads.add(id);
      }
    }
    // O volume que o Mercado ofereceu: os dias de jogo que passaram com ele de pé desde a
    // última amostra (o primeiro conta inteiro), vezes o volume do dia de cada recurso.
    if (atHourEnd.market.level > 0) {
      const day = Math.floor(state.lastProcessedAt / GAME_DAY_MS);
      const days = marketDayCounted === null ? 1 : day - marketDayCounted;
      market.offered += days * atHourEnd.market.dailyVolume * atHourEnd.market.prices.length;
      marketDayCounted = day;
    }
    rows.push(
      rowAt(
        state,
        hour,
        timeScale,
        commands,
        reportedWaste,
        cards,
        raids,
        guild,
        expeditions,
        market,
        events.filter((event) => event.type === 'trainingStarted').length,
      ),
    );
  }

  return {
    options,
    rows,
    events,
    finalState: state,
    commands,
    game: { difficultyLabel, paceLabel },
  };
}
