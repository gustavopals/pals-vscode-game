import type { ViewState } from '@lotg/protocol';

import {
  busyQueues,
  capitalize,
  fillsSoon,
  firewoodRunsOutIn,
  formatApprox,
  formatNumber,
  formatRate,
  FULL_SOON_SECONDS,
  isNewBuilding,
  isWasting,
  joinList,
  runsOutIn,
  runsOutWhy,
  soonestConstruction,
  upgradeName,
} from '../ui/format';
import { ARMY_SECTION, lacksDefense } from '../ui/army';
import { CROSSROADS_NEAR_SECONDS, sendable, waitingExpeditions } from '../ui/expeditions';
import {
  arrearsDeadlines,
  arrearsSince,
  lingeringLine,
  TAVERN_SECTION,
  wageRisk,
  wageRiskLine,
} from '../ui/guild';
import {
  CARAVANS_SECTION,
  freeMasters,
  goldText,
  hasMarket,
  MARKET_SECTION,
  sellShortcut,
} from '../ui/market';
import { palisadeWork, THREAT_SECTION } from '../ui/threat';
import { SIEGE_SECTION, siegeSummary, waveDeadline, waveDecision } from '../ui/siege';
import { SMITHY_SECTION } from '../ui/smithy';
import {
  isYearTurnVows,
  vowBonusText,
  VOWS_SECTION,
  vowsDeadlineText,
  vowsOf,
  vowsSecondsLeft,
  vowsWindowOpen,
} from '../ui/vows';

/**
 * "Antes de partir" (GDD §2.3, passo 4): o que vale resolver antes de fechar a aba, do mais
 * urgente ao menos. Não há regra de jogo aqui: cada frase é montada com prazos, taxas e estoques
 * que o servidor já mandou no `ViewState`, e cada item aponta o comando que resolve.
 */

export type LeavingSeverity = 'danger' | 'warning' | 'info';

export type LeavingItem = {
  /** Estável: um item por assunto (`storage:<edifício>` para cada depósito). */
  id: string;
  severity: LeavingSeverity;
  /** Uma frase curta, com o número e o prazo. */
  text: string;
  /** O que o botão do item faz: um comando de `palette/commands.ts`, com o seu rótulo. */
  command: { id: string; arg?: string; label: string };
};

const SEVERITY_ORDER: readonly LeavingSeverity[] = ['danger', 'warning', 'info'];

/** A lista nunca passa disto: é para caber em uma olhada. */
export const MAX_LEAVING_ITEMS = 5;

/**
 * Até onde a lista olha: um dia de relógio. É escolha de apresentação, como o destaque de
 * "cheio em": quem joga uma vez por dia sai sabendo o que acaba antes de voltar. Os prazos já
 * vêm do servidor em tempo real, em qualquer ritmo.
 */
export const LEAVING_HORIZON_SECONDS = 24 * 3600;

type Row = ViewState['resources'][number];

/** O que acaba antes de uma ausência comum é urgente; o que acaba mais tarde, um alerta. */
const urgency = (seconds: number): LeavingSeverity =>
  seconds < FULL_SOON_SECONDS ? 'danger' : 'warning';

/** O comando que leva ao edifício que produz `resource`: "Alocar na Fazenda". */
export function allocateTo(view: ViewState, resource: Row['id']): LeavingItem['command'] {
  const producer = view.workers.find((row) => row.resource === resource);
  return producer === undefined
    ? { id: 'lords.allocateWorkers', label: 'Alocar trabalhadores' }
    : {
        id: 'lords.allocateWorkers',
        arg: producer.building,
        label: `Alocar na ${producer.label}`,
      };
}

/** "na Fazenda", "na Serraria": onde trabalha quem produz `resource`. */
function atProducer(view: ViewState, resource: Row['id']): string {
  const producer = view.workers.find((row) => row.resource === resource);
  return producer === undefined ? 'nos trabalhadores' : `na ${producer.label}`;
}

/**
 * A venda que mais ouro rende agora, entre o que o Mercado aceita e o feudo pode dispensar
 * (`surplusSellable` da visão, que já respeita o volume de hoje e a reserva): o recurso, quanto
 * cabe e o ouro que dá, a `quantidade × preço de venda` que o servidor cobra. `null` sem Mercado
 * ou sem excedente vendável. É a saída para o soldo que o ouro não paga.
 */
export function bestSale(view: ViewState): { label: string; amount: number; gold: number } | null {
  let best: { label: string; amount: number; gold: number } | null = null;
  for (const row of view.market.prices) {
    const sale = sellShortcut(view, row.resource);
    if (sale === null) {
      continue;
    }
    const gold = sale.amount * sale.row.sell;
    if (best === null || gold > best.gold) {
      best = { label: sale.row.label.toLowerCase(), amount: sale.amount, gold };
    }
  }
  return best;
}

/** O botão que leva ao balcão do Mercado: a venda em si é conferida lá, com o total. */
const SELL_COMMAND = (label: string): LeavingItem['command'] => ({
  id: 'lords.openPanel',
  arg: MARKET_SECTION,
  label,
});

/**
 * Para a fome e o frio que o servidor já prevê acabarem sozinhos: não há ordem a dar, e o botão
 * leva ao feudo, onde o aviso diz o porquê e o painel mostra quem ainda se adapta.
 */
const SEE_WORKERS: LeavingItem['command'] = {
  id: 'lords.openPanel',
  arg: 'fief',
  label: 'Ver os trabalhadores',
};

/** Dispensar pergunta a unidade e a quantidade antes de mandar a ordem. */
const DISBAND: LeavingItem['command'] = {
  id: 'lords.disbandSoldiers',
  label: 'Dispensar soldados',
};

/**
 * A fome em andamento, ou a comida que acaba antes de um dia. O prazo atravessa a virada de
 * estação (`runsOutIn`): a comida que cresce no outono e acaba no começo do inverno entra aqui,
 * com a estação que vem, o saldo que ela traz e o prazo, todos da previsão do servidor.
 */
function foodItem(view: ViewState): LeavingItem | null {
  const food = view.resources.find((row) => row.id === 'food');
  if (food === undefined) {
    return null;
  }
  const { hungerText } = view.army;
  // Sem braço livre e com a tropa comendo mais do que o campo dá, a saída está no Quartel.
  const command: LeavingItem['command'] =
    hungerText === undefined ? allocateTo(view, 'food') : DISBAND;
  const why = hungerText === undefined ? '' : ` ${hungerText}`;
  if (view.famine !== null) {
    const lasts = `A fome já dura ${formatApprox(view.famine.secondsElapsed)}`;
    if (view.famine.endsInSeconds !== null) {
      // O servidor já prevê o fim: quem chegou à Fazenda ainda se adapta. Pedir mais gente
      // agora só abriria outra adaptação; o item avisa e leva a quem está trabalhando.
      return {
        id: 'food',
        severity: 'warning',
        text: `${lasts}, mas acaba sozinha em ${formatApprox(view.famine.endsInSeconds)}. Não é preciso mexer ${atProducer(view, 'food')}.`,
        command: SEE_WORKERS,
      };
    }
    return {
      id: 'food',
      severity: 'danger',
      text: `${lasts}: saldo de comida de ${formatRate(food.perHour)}.${why}`,
      command,
    };
  }
  const runsOut = runsOutIn(view, food);
  if (runsOut === null || runsOut >= LEAVING_HORIZON_SECONDS) {
    return null;
  }
  const next = view.calendar.nextSeason;
  if (next.food !== null && runsOutWhy(view, food) !== null) {
    return {
      id: 'food',
      severity: urgency(runsOut),
      text:
        `${next.label} em ${formatApprox(next.secondsUntil)}: ` +
        `o saldo de comida passa a ${formatRate(next.food.perHour)}, e ela acaba em ${formatApprox(runsOut)}.${why}`,
      command,
    };
  }
  return {
    id: 'food',
    severity: urgency(runsOut),
    text: `A comida acaba em ${formatApprox(runsOut)}: saldo de ${formatRate(food.perHour)}.${why}`,
    command,
  };
}

type Firewood = NonNullable<ViewState['winter']>['firewood'];
type FirewoodSeason = NonNullable<ViewState['calendar']['nextFirewoodSeason']>;

/**
 * A estação que queima lenha, quando chega antes de uma ausência de um dia e a conta do servidor
 * diz que a madeira não basta; `null` nos outros casos. Vale para a próxima estação e para a que
 * vem depois dela: o prazo e a conta já chegam prontos em `calendar.nextFirewoodSeason`.
 */
export function firewoodSeasonSoon(view: ViewState): FirewoodSeason | null {
  const season = view.calendar.nextFirewoodSeason;
  return season !== null &&
    season.firewood.missing > 0 &&
    season.secondsUntil < LEAVING_HORIZON_SECONDS
    ? season
    : null;
}

/**
 * Por que a conta da lenha não fecha com a madeira que há: o que as obras planejadas que começam
 * sozinhas vão levar do estoque (`firewood.reserved`, da conta do servidor). Vazia sem nenhuma.
 */
function takenByWorks(firewood: Firewood): string {
  return firewood.reserved > 0
    ? ` As obras que começam sozinhas levam ${formatNumber(firewood.reserved)} do estoque.`
    : '';
}

/**
 * A lenha: o frio em andamento, a madeira que acaba no meio do inverno, ou o inverno que chega
 * em menos de um dia sem lenha que baste. Quanto falta é a conta do servidor (`firewood.missing`),
 * que já desconta o que a Serraria repõe e o que as obras automáticas levam.
 */
function firewoodItem(view: ViewState): LeavingItem | null {
  const command = allocateTo(view, 'wood');
  const { winter } = view;
  if (winter !== null) {
    const hearth = `${formatNumber(winter.firewoodPerHour)} madeira/h`;
    const missing =
      winter.firewood.missing > 0
        ? ` e faltam ${formatNumber(winter.firewood.missing)} de madeira para o resto da estação`
        : '';
    if (winter.cold !== null) {
      const lasts = `O frio já dura ${formatApprox(winter.cold.secondsElapsed)}`;
      if (winter.cold.endsInSeconds !== null) {
        return {
          id: 'firewood',
          severity: 'warning',
          text: `${lasts}, mas passa sozinho em ${formatApprox(winter.cold.endsInSeconds)}. Não é preciso mexer ${atProducer(view, 'wood')}.`,
          command: SEE_WORKERS,
        };
      }
      return {
        id: 'firewood',
        severity: 'danger',
        text: `${lasts}: a lareira pede ${hearth}${missing}.`,
        command,
      };
    }
    const runsOut = firewoodRunsOutIn(view);
    if (runsOut === null || runsOut >= LEAVING_HORIZON_SECONDS) {
      return null;
    }
    return {
      id: 'firewood',
      severity: urgency(runsOut),
      text: `A lenha acaba em ${formatApprox(runsOut)}: a lareira queima ${hearth}${missing}.${takenByWorks(winter.firewood)}`,
      command,
    };
  }
  // A estação da lenha pode não ser a próxima: no ritmo Rápido o outono dura menos de um dia de
  // relógio, e quem sai no fim do verão volta com o inverno pela metade.
  const season = firewoodSeasonSoon(view);
  if (season === null) {
    return null;
  }
  const ahead = season.firewood;
  const { villagers } = view.population;
  return {
    id: 'firewood',
    severity: 'warning',
    text:
      `${season.label} em ${formatApprox(season.secondsUntil)}: ` +
      `${villagers} ${villagers === 1 ? 'habitante vai' : 'habitantes vão'} queimar ${formatNumber(ahead.perHour)} madeira/h, ` +
      `e faltam ${formatNumber(ahead.missing)} de madeira para a estação inteira.${takenByWorks(ahead)}`,
    command,
  };
}

type StorageBuilding = NonNullable<Row['storageBuilding']>;

/**
 * O que o botão de um depósito faz: erguer ou ampliar o edifício, quando a obra é oferecida e
 * nada a trava. Com a obra travada (falta recurso, falta o Salão) ou já em curso, o botão leva ao
 * feudo: é lá que o aviso do depósito traz o custo, o prazo e o motivo.
 */
export function storageCommand(view: ViewState, building: StorageBuilding): LeavingItem['command'] {
  const underway = busyQueues(view.constructions).some((queue) => queue.building === building);
  const upgrade = underway
    ? undefined
    : view.constructions.available.find((entry) => entry.building === building);
  return upgrade !== undefined && upgrade.blockedReason === null
    ? {
        id: 'lords.build',
        arg: building,
        label: `${isNewBuilding(upgrade) ? 'Construir' : 'Ampliar'} ${upgrade.label}`,
      }
    : { id: 'lords.openPanel', arg: 'fief', label: 'Ver os depósitos' };
}

/**
 * Um item por depósito que está cheio e perdendo, ou a menos de uma ausência comum de encher.
 * A madeira e a pedra dividem o Armazém: um item, um botão. Com a obra do depósito em curso e
 * pronta antes de ele encher, o jogador já fez o que havia a fazer: nada a dizer.
 */
function storageItems(view: ViewState): LeavingItem[] {
  const groups = new Map<StorageBuilding, Row[]>();
  for (const row of view.resources) {
    if (row.storageBuilding !== null && (isWasting(row) || fillsSoon(row))) {
      groups.set(row.storageBuilding, [...(groups.get(row.storageBuilding) ?? []), row]);
    }
  }
  const items: LeavingItem[] = [];
  for (const [building, rows] of groups) {
    const place = rows[0]?.storageLabel ?? 'Depósito';
    const wasting = rows.filter(isWasting);
    const filling = rows.filter((row) => !isWasting(row));
    const underway = busyQueues(view.constructions).find((queue) => queue.building === building);
    const soonestFill = Math.min(...filling.map((row) => row.fullInSeconds ?? 0));
    if (underway !== undefined && wasting.length === 0 && underway.secondsRemaining < soonestFill) {
      continue;
    }
    const sentences: string[] = [];
    if (wasting.length > 0) {
      const lost = wasting.map(
        (row) => `${formatNumber(row.wastingPerHour)}/h de ${row.label.toLowerCase()}`,
      );
      sentences.push(`${place} no limite: ${joinList(lost)} vão ao chão.`);
    }
    if (filling.length > 0) {
      const soon = joinList(
        filling.map(
          (row) =>
            `${row.label.toLowerCase()} no limite em ${formatApprox(row.fullInSeconds ?? 0)}`,
        ),
      );
      sentences.push(
        `${wasting.length > 0 ? capitalize(soon) : `${place}: ${soon}`}. O que passar disso vai ao chão.`,
      );
    }
    if (underway !== undefined) {
      sentences.push(
        `A obra de ${underway.label} termina em ${formatApprox(underway.secondsRemaining)}.`,
      );
    }
    // A saída do Mercado (IDEIA-11): com o balcão de pé e excedente vendável de algum dos
    // recursos do depósito, a frase diz quanto cabe hoje e o botão leva ao balcão. Os números
    // são os da visão (`surplusSellable`); sem eles, fica a obra do depósito.
    const sales = rows.flatMap((row) => {
      const sale = hasMarket(view.market) ? sellShortcut(view, row.id) : null;
      return sale === null ? [] : [{ row, amount: sale.amount }];
    });
    const [firstSale] = sales;
    if (firstSale !== undefined) {
      sentences.push(
        `No Mercado cabem hoje ${joinList(
          sales.map(({ row, amount }) => `${formatNumber(amount)} de ${row.label.toLowerCase()}`),
        )}.`,
      );
    }
    items.push({
      id: `storage:${building}`,
      severity: 'warning',
      text: sentences.join(' '),
      command:
        firstSale === undefined
          ? storageCommand(view, building)
          : SELL_COMMAND(`Vender: cabem ${formatNumber(firstSale.amount)} hoje`),
    });
  }
  return items;
}

/**
 * Os pedreiros na ausência: uma fila livre, ou prestes a ficar livre, sem nenhuma planejada que
 * comece sozinha. Uma automática que espera algo que chega (recurso, fila, outra obra) é o feudo
 * preparado; uma que espera o que esperar não resolve (não cabe no depósito, falta o Salão) não
 * vai começar, e o item diz o que a trava.
 */
function queueItem(view: ViewState): LeavingItem | null {
  const { constructions } = view;
  const autos = constructions.planned.filter((plan) => plan.autoStart);
  if (autos.some((plan) => plan.waiting === null || plan.waiting.etaSeconds !== null)) {
    return null;
  }
  const stuck = autos[0];
  if (stuck !== undefined && stuck.waiting !== null) {
    return {
      id: 'queue',
      severity: 'info',
      text: `${upgradeName(stuck)} não começa sozinha (${stuck.waiting.text}).`,
      command: { id: 'lords.openPanel', arg: 'fief', label: 'Ver as planejadas' },
    };
  }
  const manual = constructions.planned.length;
  const offered = constructions.available.some((upgrade) => !upgrade.planned);
  if (manual === 0 && !offered) {
    // Nada planejado e nada a planejar: não há ação possível.
    return null;
  }
  const command: LeavingItem['command'] =
    manual > 0
      ? { id: 'lords.toggleAutoStart', label: 'Ligar o início automático' }
      : { id: 'lords.planConstruction', label: 'Planejar obras' };
  const none =
    manual === 0
      ? 'nenhuma obra começa sozinha'
      : manual === 1
        ? 'a obra planejada não começa sozinha'
        : `nenhuma das ${manual} obras planejadas começa sozinha`;
  const busy = busyQueues(constructions);
  if (busy.length < constructions.queues.length) {
    return {
      id: 'queue',
      severity: 'info',
      text:
        busy.length === 0
          ? `Os pedreiros estão livres e ${none}.`
          : `Há uma fila de obras livre e ${none}.`,
      command,
    };
  }
  const soonest = soonestConstruction(constructions);
  if (soonest === null || soonest.secondsRemaining >= FULL_SOON_SECONDS) {
    return null;
  }
  return {
    id: 'queue',
    severity: 'info',
    text: `A obra de ${soonest.label} termina em ${formatApprox(soonest.secondsRemaining)} e ${
      manual === 0 ? 'nenhuma começa depois dela' : none
    }.`,
    command,
  };
}

/**
 * O que fazer a respeito de um ataque, pelo que a visão diz da obra da Paliçada (GDD §8.2 e §12.3;
 * ADR 0016, item 9): ordená-la, quando ela pode começar agora, porque é ela que muda o desfecho.
 * Quando não pode (em curso, travada pelo Salão ou por recurso, no teto desta versão), o caminho
 * para o painel da Ameaça, onde estão o custo e o motivo: o botão leva a página e o foco até ele.
 * Nunca ordena a Torre de Vigia: ela não segura ataque nenhum, e a obra dela gastaria justo a
 * madeira que falta à Paliçada. Quem quer a Torre a encontra no painel, ao lado da defesa. É o
 * botão dos itens de "Antes de partir" e o da incursão sofrida no Relatório de Retorno.
 */
export function defenseCommand(view: ViewState): LeavingItem['command'] {
  const fence = palisadeWork(view);
  if (fence.kind === 'available' && fence.upgrade.blockedReason === null) {
    const { upgrade } = fence;
    return {
      id: 'lords.build',
      arg: upgrade.building,
      label: `${isNewBuilding(upgrade) ? 'Construir' : 'Melhorar'} ${upgrade.label}`,
    };
  }
  return { id: 'lords.openPanel', arg: THREAT_SECTION, label: 'Ver a defesa' };
}

/**
 * Soldados sem Defesa ativa: o exército não guarda o feudo (GDD §10.2). É um aviso, sem prazo.
 * O botão leva à aba Exército, onde se monta ou ativa a formação. Quando há incursão à vista,
 * `raidItem` já toma a falta de Defesa ativa para si.
 */
function armyDefenseItem(view: ViewState): LeavingItem | null {
  if (!lacksDefense(view.army) || view.threat.incoming !== null) {
    return null;
  }
  const { total } = view.army;
  return {
    id: 'army-defense',
    severity: 'warning',
    text: `${formatNumber(total)} ${total === 1 ? 'soldado sem' : 'soldados sem'} Defesa ativa: nenhuma formação guarda o feudo.`,
    command: { id: 'lords.openPanel', arg: ARMY_SECTION, label: 'Ativar uma formação' },
  };
}

/** A incursão do mesmo instante da volta ainda encontra os esquadrões fora do feudo. */
const raidBeforeReturn = (view: ViewState): boolean =>
  view.army.campaign !== null &&
  view.threat.incoming !== null &&
  view.threat.incoming.inSeconds <= view.army.campaign.returnsInSeconds;

const campaignLine = (campaign: NonNullable<ViewState['army']['campaign']>): string =>
  `${campaign.text} Retorno em ${formatApprox(campaign.returnsInSeconds)}. Soldados e comandantes em campanha não defendem o feudo até retornarem.`;

/** Sem incursão antes da volta, lembra a ausência sem inventar um ataque por trás da névoa. */
function campaignItem(view: ViewState): LeavingItem | null {
  const { campaign } = view.army;
  if (campaign === null || raidBeforeReturn(view)) {
    return null;
  }
  return {
    id: 'army-campaign',
    severity: 'warning',
    text: campaignLine(campaign),
    command: { id: 'lords.openPanel', arg: ARMY_SECTION, label: 'Ver o Exército' },
  };
}

/**
 * A incursão que os vigias avistaram: chega antes de qualquer ausência, e por isso abre a lista.
 * A frase é a do servidor (o aviso e o que a Paliçada faz a este ataque), com o prazo; o botão é
 * o da defesa. Só existe para quem tem a Torre de Vigia: sem ela a visão não traz incursão
 * nenhuma, e a lista não inventa uma.
 */
function raidItem(view: ViewState): LeavingItem | null {
  const { incoming } = view.threat;
  if (incoming === null) {
    return null;
  }
  // Com soldados e sem formação ativa, a incursão chega a um exército que não guarda o feudo: o
  // botão leva a ativar uma, que é o que muda o desfecho (V4E-T4.2).
  const unguarded = lacksDefense(view.army);
  const away = raidBeforeReturn(view);
  const composition = incoming.compositionText === null ? '' : ` ${incoming.compositionText}`;
  const outpostRisk =
    incoming.outpostRiskText === undefined || incoming.outpostRiskText === ''
      ? ''
      : ` ${incoming.outpostRiskText}`;
  return {
    id: 'raid',
    severity: unguarded || away ? 'danger' : 'warning',
    text:
      `${incoming.text} Chegada em ${formatApprox(incoming.inSeconds)}.${composition} ` +
      `${incoming.defenseText}${outpostRisk}${unguarded ? ' Nenhuma formação guarda o feudo: os soldados não lutam.' : ''}` +
      (away && view.army.campaign !== null ? ` ${campaignLine(view.army.campaign)}` : ''),
    command: away
      ? { id: 'lords.openPanel', arg: ARMY_SECTION, label: 'Ver o Exército' }
      : unguarded
        ? { id: 'lords.openPanel', arg: ARMY_SECTION, label: 'Ativar uma formação' }
        : defenseCommand(view),
  };
}

/**
 * A muralha com a vida abaixo da cheia (GDD §6.3): o reparo custa pedra e ouro e leva um tempo,
 * tudo na frase do servidor; o botão abre a conferência. O reparo em curso e a muralha inteira
 * não entram. Com uma incursão à vista, é aviso; sem ela, informação. Presença de custo é o que
 * diz que há vida a refazer: o app não conta pontos de vida.
 */
function wallItem(view: ViewState): LeavingItem | null {
  const { defense } = view.threat;
  const offer = defense.wall.repairOffer;
  if (
    defense.palisadeLevel === 0 ||
    offer.repairingInSeconds !== null ||
    (offer.stone <= 0 && offer.gold <= 0)
  ) {
    return null;
  }
  return {
    id: 'wall',
    severity: view.threat.incoming === null ? 'info' : 'warning',
    text: `A muralha está danificada. ${offer.text}${offer.blockedText === null ? '' : ` ${offer.blockedText}`}`,
    command: { id: 'lords.repairWall', label: 'Reparar…' },
  };
}

/**
 * A Ameaça que pode marcar uma incursão enquanto o jogador está longe, sem nenhuma à vista ainda:
 * a chance que a próxima virada do dia dá (`raidChancePercent`), com o prazo até ela, e o que a
 * Paliçada de hoje segura (`defense.text`), nas frases e nos números do servidor; o botão é o da
 * defesa. Só com a Torre de Vigia: sem ela a visão não traz a Ameaça, e a lista não a adivinha.
 * Não aparece com a chance em zero nem com a Paliçada no teto (`defense.next` nulo): aí não há
 * obra que mude o desfecho, e nada a preparar. Sem Paliçada é alerta; com uma que segura parte
 * dos ataques, informação.
 */
function threatItem(view: ViewState): LeavingItem | null {
  const { threat } = view;
  if (
    !threat.known ||
    threat.incoming !== null ||
    threat.raidChancePercent <= 0 ||
    threat.defense.next === null
  ) {
    return null;
  }
  return {
    id: 'threat',
    severity: threat.defense.palisadeLevel === 0 ? 'warning' : 'info',
    text:
      `${threat.text} A próxima virada do dia, em ${formatApprox(threat.nextRiseInSeconds)}, ` +
      `tem ${threat.raidChancePercent}% de chance de marcar uma incursão. ${threat.defense.text}`,
    command: defenseCommand(view),
  };
}

/**
 * O soldo (GDD §9.1; IDEIA-10): com o atraso aberto, há quanto tempo e o que ele cobra a
 * seguir; com o atraso fechado e uma partida ainda por cobrar (`wage.lingering`), quem parte e
 * quando; com o ouro acabando antes de um dia, por quanto tempo ele ainda paga a equipe,
 * contando o soldo de quem está a caminho (`wage.afterArrivals`). Os prazos são os da visão
 * (`guild.wage`), em tempo real. Sem este item a lista diria que o feudo
 * está preparado com os heróis prestes a ficar sem soldo. O botão leva à Mina de Ouro: é o que
 * a frase do servidor aponta, e dispensar um herói não é sugestão que a lista faça sozinha.
 */
function wageItem(view: ViewState): LeavingItem | null {
  const { guild } = view;
  const { arrears } = guild.wage;
  // Duas saídas para o ouro que falta: a Mina, que rende devagar, e o excedente vendido no
  // Mercado, que paga já. Com excedente vendável (`surplusSellable`), o botão é a venda.
  const sale = bestSale(view);
  const sell =
    sale === null
      ? null
      : {
          text: ` Vender ${formatNumber(sale.amount)} de ${sale.label} rende ${goldText(sale.gold)} de ouro hoje.`,
          command: SELL_COMMAND('Vender excedente'),
        };
  const command = sell?.command ?? allocateTo(view, 'gold');
  if (arrears !== null) {
    const next = arrearsDeadlines(arrears, 0);
    return {
      id: 'wage',
      severity: 'danger',
      text: `${arrearsSince(arrears, 0)}${next.length === 0 ? '' : `: ${next.join(' · ').toLowerCase()}`}.${sell?.text ?? ''}`,
      command,
    };
  }
  // O atraso fechou, mas a próxima virada ainda leva um herói: a Mina já não muda isso, e o
  // botão leva à Guilda, onde está quem parte.
  const lingering = lingeringLine(guild, 0);
  if (lingering !== null) {
    return {
      id: 'wage',
      severity: 'danger',
      text: lingering,
      command: { id: 'lords.openPanel', arg: 'guild', label: 'Ver a Guilda' },
    };
  }
  // O prazo conta quem ainda vai chegar: o herói prometido que encontra o cofre vazio abre o
  // atraso sozinho, mesmo sem ninguém no feudo hoje.
  const risk = wageRisk(guild, LEAVING_HORIZON_SECONDS);
  if (risk === null) {
    return null;
  }
  return {
    id: 'wage',
    severity: urgency(risk.seconds),
    text: `${wageRiskLine(risk)}${sell?.text ?? ''}`,
    command,
  };
}

/**
 * As equipes paradas em uma encruzilhada (GDD §9.2): cada uma espera a palavra do jogador até o
 * prazo, e depois a Postura decide por ele. **Uma linha para todas**: com uma, a equipe, o
 * prazo real e o que a Postura fará, na frase do servidor; com várias, quantas são e o prazo da
 * que vence primeiro. Quem sai agora sabe o que acontece sem ele, e três encruzilhadas não
 * empurram a lenha e o soldo para fora das cinco linhas. É perigo só com o prazo perto
 * (`CROSSROADS_NEAR_SECONDS`); antes disso, alerta: a decisão vai ser tomada de um jeito ou de
 * outro, a Postura está lá para isso. O botão abre a lista dos caminhos (com várias equipes, a
 * lista pergunta antes qual).
 */
function crossroadsItem(view: ViewState): LeavingItem | null {
  const waiting = waitingExpeditions(view.guild)
    .flatMap((expedition) =>
      expedition.crossroads === null ? [] : [{ expedition, crossroads: expedition.crossroads }],
    )
    .sort((a, b) => a.crossroads.decidesInSeconds - b.crossroads.decidesInSeconds);
  const [first] = waiting;
  if (first === undefined) {
    return null;
  }
  const severity: LeavingSeverity =
    first.crossroads.decidesInSeconds < CROSSROADS_NEAR_SECONDS ? 'danger' : 'warning';
  const ends = `a espera acaba em ${formatApprox(first.crossroads.decidesInSeconds)}`;
  if (waiting.length === 1) {
    return {
      id: 'crossroads',
      severity,
      text: `A equipe de “${first.expedition.label}” espera na encruzilhada: ${ends}. ${first.crossroads.postureText}`,
      command: {
        id: 'lords.chooseExpeditionPath',
        arg: first.expedition.id,
        label: 'Escolher caminho',
      },
    };
  }
  return {
    id: 'crossroads',
    severity,
    text:
      `${waiting.length} equipes esperam na encruzilhada: a primeira espera acaba em ` +
      `${formatApprox(first.crossroads.decidesInSeconds)} (“${first.expedition.label}”). ` +
      'Sem resposta, a Postura de cada uma decide.',
    command: { id: 'lords.chooseExpeditionPath', label: 'Escolher caminho' },
  };
}

/**
 * Herói no feudo com destino que o aceita e que pode partir agora: quem recebe soldo e não sai
 * não traz nada enquanto o jogador está longe. É sugestão, como os aldeões livres. Quais
 * destinos podem partir e quem cada um aceita é o que a visão diz (`canSend`, `suggestedTeam`,
 * `eligibleHeroIds`): a lista não conta heróis nem confere o que a jornada pede. Um só item: o
 * destino da frente (o Resgate só quando é o único, porque ele já tem a vez no relatório), com
 * a equipe que a visão sugere para ele; o botão abre o envio já nesse destino, e a tela pergunta
 * a equipe e a Postura.
 */
function idleHeroesItem(view: ViewState): LeavingItem | null {
  const { guild } = view;
  const open = sendable(guild);
  const destination = open.find((entry) => !entry.rescue) ?? open[0];
  if (destination === undefined) {
    return null;
  }
  const team = destination.suggestedTeam;
  const ready = guild.heroes.filter((hero) =>
    team.length > 0 ? team.includes(hero.id) : destination.eligibleHeroIds.includes(hero.id),
  );
  if (ready.length === 0) {
    return null;
  }
  const names = joinList(ready.map((hero) => hero.name));
  return {
    id: 'expedition',
    severity: 'info',
    text:
      ready.length === 1
        ? `${names} está livre, sem jornada: ${destination.label} pode partir.`
        : `${names} estão livres, sem jornada: ${destination.label} pode partir.`,
    command: {
      id: 'lords.sendExpedition',
      arg: destination.modelId,
      label: `Enviar em ${destination.label}`,
    },
  };
}

/**
 * Os candidatos da Taverna mudam na próxima rotação (`nextRotationInSeconds`), e quem sai da lista
 * não volta com certeza: se ela cai antes do horizonte, o item lembra de olhar antes de partir.
 * Só informação, e a que a lista corta primeiro; sem Taverna, sem candidato ou sem rotação
 * marcada, nada. Os candidatos e o prazo são os da visão.
 */
function tavernItem(view: ViewState): LeavingItem | null {
  const { tavern } = view;
  const left = tavern.nextRotationInSeconds;
  // Só quem o jogador pode contratar agora (`blockedReason` vazio, na frase do servidor): com o
  // feudo no limite de heróis, lembrar que o candidato vai embora é mandar a uma ordem recusada.
  const hireable = tavern.offers.filter((offer) => offer.blockedReason === null);
  if (
    tavern.level <= 0 ||
    hireable.length === 0 ||
    left === null ||
    left >= LEAVING_HORIZON_SECONDS
  ) {
    return null;
  }
  const names = joinList(hireable.map((offer) => `${offer.name} (${offer.classLabel})`));
  return {
    id: 'tavern',
    severity: 'info',
    text: `A Taverna troca os candidatos em ${formatApprox(left)}: ${names} ${hireable.length === 1 ? 'pode sair' : 'podem sair'} da lista.`,
    command: { id: 'lords.openPanel', arg: TAVERN_SECTION, label: 'Ver a Taverna' },
  };
}

/**
 * O Mestre sem edifício não soma o bônus enquanto o jogador está longe (`bonusActive` é falso na
 * visão): é sugestão, como os aldeões livres. O botão abre a alocação, que mostra o que cada
 * edifício passaria a render. O Mestre que espera uma vaga nas casas tem a frase do servidor.
 */
function mastersItem(view: ViewState): LeavingItem | null {
  const idle = freeMasters(view);
  const [first] = idle;
  if (first === undefined) {
    return null;
  }
  const names = joinList(idle.map((master) => master.name));
  return {
    id: 'master',
    severity: 'info',
    text:
      idle.length === 1
        ? `${names} está sem edifício e não soma o bônus.`
        : `${names} estão sem edifício e não somam o bônus.`,
    command: { id: 'lords.assignMaster', arg: first.id, label: 'Alocar Mestre' },
  };
}

/** O Mestre que chegou e espera uma vaga nas casas: a frase é a do servidor. */
function mastersWaitingItem(view: ViewState): LeavingItem | null {
  const { note } = view.mastersWaiting;
  return note === null
    ? null
    : {
        id: 'masterWaiting',
        severity: 'info',
        text: note,
        command: { id: 'lords.openPanel', arg: 'fief', label: 'Ver as casas' },
      };
}

/**
 * A caravana sem escolta que chega enquanto o jogador está longe: o desfecho só existe na chegada,
 * e a frase da visão (`caravanOffer.riskText`) diz o risco de agora. Só as que chegam dentro do
 * horizonte. É informação: o botão leva às caravanas.
 */
function caravanItem(view: ViewState): LeavingItem | null {
  const exposed = view.market.caravans.filter(
    (caravan) => caravan.escortName === null && caravan.arrivesInSeconds <= LEAVING_HORIZON_SECONDS,
  );
  const [first] = exposed;
  if (first === undefined) {
    return null;
  }
  return {
    id: 'caravan',
    // Risco de verdade e uma carga que passa da metade do que a estrada leva: é perda de ouro que
    // o jogador evita com a escolta, e não pode ficar de fora do corte da lista.
    severity:
      view.market.caravanOffer.riskPercent > 0 &&
      exposed.some((caravan) => caravan.amount * 2 >= view.market.caravanOffer.maxUnits)
        ? 'warning'
        : 'info',
    text:
      exposed.length === 1
        ? `A caravana com ${first.cargoText} chega em ${formatApprox(first.arrivesInSeconds)}, sem escolta. ${view.market.caravanOffer.riskText}`
        : `${exposed.length} caravanas chegam nas próximas horas, sem escolta; a primeira em ${formatApprox(first.arrivesInSeconds)}. ${view.market.caravanOffer.riskText}`,
    command: { id: 'lords.openPanel', arg: CARAVANS_SECTION, label: 'Ver as caravanas' },
  };
}

/**
 * A forja parada: com material, sugere um lote; sem ele, avisa do ferro e da madeira pela
 * oferta (`blockedReason`), sem copiar a receita. O painel explica o preparo; o aviso não
 * envia uma ordem que a visão já recusa.
 */
function forgeItem(view: ViewState): LeavingItem | null {
  const { smithy } = view;
  if (!smithy.built || smithy.forge !== null) {
    return null;
  }
  if (smithy.offer.maxAmount <= 0) {
    const reason = smithy.offer.blockedReason;
    return reason === null
      ? null
      : {
          id: 'forge',
          severity: 'warning',
          text: `O Ferreiro está parado. ${reason}`,
          command: { id: 'lords.openPanel', arg: SMITHY_SECTION, label: 'Ver o Ferreiro' },
        };
  }
  return {
    id: 'forge',
    severity: 'info',
    text: `O Ferreiro está parado, e o estoque paga até ${formatNumber(smithy.offer.maxAmount)} ${smithy.offer.maxAmount === 1 ? 'arma' : smithy.weaponsLabel.toLowerCase()}.`,
    command: { id: 'lords.forgeWeapons', label: 'Forjar…' },
  };
}

/**
 * Um item equipado que chegou a 0 (sem bônus), com o Ferreiro livre: o botão abre a lista do
 * reparo (o item na mão do herói é travado pela visão e a frase diz para devolvê-lo ao arsenal).
 */
function wornItem(view: ViewState): LeavingItem | null {
  const { smithy } = view;
  if (!smithy.built || smithy.forge !== null) {
    return null;
  }
  const worn = smithy.repairOffer.items.filter(
    (entry) => entry.heroName !== null && entry.condition === 0,
  );
  const first = worn[0];
  if (first === undefined) {
    return null;
  }
  return {
    id: 'worn',
    severity: 'info',
    text:
      worn.length === 1
        ? `${first.label}, de ${first.heroName}, está sem bônus até o Ferreiro refazê-lo.`
        : `${worn.length} itens equipados estão sem bônus até o Ferreiro os refazer.`,
    command: { id: 'lords.repairItem', label: 'Reparar…' },
  };
}

/**
 * O ferro parado: há ferro no estoque e nada o gasta (sem Ferreiro de pé), ou o depósito já o
 * perde. O excedente vendável é o da visão (`surplusSellable`); o botão leva ao balcão do
 * Mercado, onde a venda é conferida com o total.
 */
function ironItem(view: ViewState): LeavingItem | null {
  const iron = view.resources.find((row) => row.id === 'iron');
  const sale = sellShortcut(view, 'iron');
  if (iron === undefined || sale === null || (view.smithy.built && !isWasting(iron))) {
    return null;
  }
  return {
    id: 'iron',
    severity: 'info',
    text: `${formatNumber(sale.amount)} de ${iron.label.toLowerCase()} parado no feudo: dá para vender ${formatNumber(sale.amount)} hoje, a ${sale.row.sellText} de ouro cada.`,
    command: SELL_COMMAND('Vender…'),
  };
}

/** Quem está sem ofício não produz nada enquanto o jogador está longe. */
function idleItem(view: ViewState): LeavingItem | null {
  const { free } = view.population;
  if (free <= 0) {
    return null;
  }
  return {
    id: 'idle',
    severity: 'info',
    text: `${free} ${free === 1 ? 'aldeão livre' : 'aldeões livres'}, sem ofício.`,
    command: { id: 'lords.allocateWorkers', label: 'Alocar trabalhadores' },
  };
}

/**
 * Os Votos do ano abertos no rescaldo do Cerco ou na virada para o novo ano (V5C-T4): lembra o
 * prazo ("fecha em …") e os desafios oferecidos pela visão; o botão leva ao painel dos Votos.
 */
function vowsItem(view: ViewState, elapsedSeconds = 0): LeavingItem | null {
  if (!isYearTurnVows(view) || !vowsWindowOpen(view, elapsedSeconds)) {
    return null;
  }
  const vows = vowsOf(view);
  const left = vowsSecondsLeft(view, elapsedSeconds);
  const list = vows.offer.map((vow) => `${vow.label} (${vowBonusText(vow)})`).join(', ');
  return {
    id: 'vows',
    severity: left < FULL_SOON_SECONDS ? 'warning' : 'info',
    text: `Votos do ano abertos (${vowsDeadlineText(view, elapsedSeconds)}): ${list}.`,
    command: { id: 'lords.openPanel', arg: VOWS_SECTION, label: 'Escolher Votos' },
  };
}

/**
 * Ordem de apresentação (V4H-T4.1; F-6 da v0.3): decisão entre ondas → incursão → Plano
 * ainda padrão → muralha danificada → Ameaça → comida → lenha → soldo → Defesa ativa →
 * campanha → encruzilhadas → depósitos → obras → aldeões livres → ferro excedente →
 * forja (material ou lote) → equipamento gasto → Mestres livres → Mestres à porta →
 * caravanas → heróis sem jornada → Taverna. A incursão absorve a falta de Defesa ativa.
 * beforeLeaving escolhe até cinco por gravidade, com desempate nesta ordem, e mostra os
 * escolhidos nesta mesma ordem. Mantém a política anterior da F-6, agora escrita e testada.
 * O Retorno tira daqui a próxima ação de cada perda e o que ainda espera uma decisão.
 */
export function leavingItems(view: ViewState, elapsedSeconds = 0): LeavingItem[] {
  const wave = waveDecision(view);
  const siege = view.siege;
  const siegeItem: LeavingItem | null =
    wave !== undefined
      ? {
          id: `siegeWave:${wave.id}`,
          severity: 'danger',
          text: `${waveDeadline(wave, elapsedSeconds)}. Sem nova ordem, vale ${wave.options.find((option) => option.selected)?.label ?? 'o Plano de Batalha'}.`,
          command: { id: 'lords.openPanel', arg: SIEGE_SECTION, label: 'Ver a próxima onda' },
        }
      : siege !== null &&
          siege.result === null &&
          siege.current === 0 &&
          siege.waves.some((entry) => siege.plan[entry.number] === null)
        ? {
            id: 'siege:plan',
            severity: 'warning',
            text: `${siegeSummary(view, elapsedSeconds)}. Há ondas usando a Defesa ativa como padrão; confira o Plano antes de partir.`,
            command: { id: 'lords.openPanel', arg: SIEGE_SECTION, label: 'Preparar o Plano' },
          }
        : null;
  return [
    ...(wave === undefined ? [] : [siegeItem]),
    raidItem(view),
    ...(wave === undefined ? [siegeItem] : []),
    wallItem(view),
    threatItem(view),
    foodItem(view),
    firewoodItem(view),
    wageItem(view),
    armyDefenseItem(view),
    campaignItem(view),
    crossroadsItem(view),
    vowsItem(view, elapsedSeconds),
    ...storageItems(view),
    queueItem(view),
    idleItem(view),
    ironItem(view),
    forgeItem(view),
    wornItem(view),
    mastersItem(view),
    mastersWaitingItem(view),
    caravanItem(view),
    idleHeroesItem(view),
    tavernItem(view),
  ].filter((item) => item !== null);
}

/**
 * O que preparar antes de sair, em até cinco itens, na ordem de `leavingItems`. Lista vazia: o
 * feudo está preparado para a ausência. `skip` são os assuntos que o Relatório de Retorno, logo
 * acima, já trouxe com o mesmo botão: a aba não diz duas vezes a mesma coisa. O relatório traz
 * as encruzilhadas uma a uma (`crossroads:<expedição>`), todas: com alguma lá, a linha delas
 * não se repete aqui.
 */
export function beforeLeaving(
  view: ViewState,
  skip: readonly string[] = [],
  elapsedSeconds = 0,
): LeavingItem[] {
  const crossroadsCovered = skip.some((topic) => topic.startsWith('crossroads:'));
  // A gravidade vem antes da posição no corte: ele nunca tira um alerta para manter uma
  // informação. Quem fica sai na ordem de `leavingItems`, que é a da urgência de cada assunto.
  const rank = (item: LeavingItem) => SEVERITY_ORDER.indexOf(item.severity);
  const items = leavingItems(view, elapsedSeconds).filter(
    (item) => !skip.includes(item.id) && !(item.id === 'crossroads' && crossroadsCovered),
  );
  const kept = new Set([...items].sort((a, b) => rank(a) - rank(b)).slice(0, MAX_LEAVING_ITEMS));
  return items.filter((item) => kept.has(item));
}
