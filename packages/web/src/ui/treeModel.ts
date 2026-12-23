import { ACADEMY_ICON, academyTreeLine, windowLine } from './academy';
import type { GameEvent, ViewState } from '@lotg/protocol';

import type { AccountState } from '../account/accountService';
import { beforeLeaving, LEAVING_HORIZON_SECONDS } from '../game/beforeLeaving';
import type { Connection } from '../game/connection';
import {
  COUNCIL_ICON,
  councilSummary,
  deadlineAlert,
  nextAudience,
  pendingDecisionsLabel,
} from './council';
import { BOND_SECTION, bondStoryOf, isLetter, LETTER_ICON, storiesOf, STORY_ICON } from './memory';
import {
  busyQueues,
  capExplanation,
  capitalize,
  fillsSoon,
  firewoodRunsOutIn,
  formatApprox,
  formatCost,
  formatDuration,
  formatNumber,
  formatRate,
  formatRemaining,
  isNewBuilding,
  isWasting,
  planWaiting,
  refundSentence,
  remainingNow,
  runsOutIn,
  runsOutWhy,
  storageAlert,
  truncate,
  upgradeName,
} from './format';
import {
  CROSSROADS_ICON,
  EXPEDITION_ICON,
  EXPEDITION_NODE,
  expeditionLines,
  expeditionProgress,
  EXPEDITIONS_SECTION,
  sendable,
} from './expeditions';
import {
  arrivalLine,
  festivalCost,
  GUILD_ICON,
  guildLines,
  ARRIVING_NODE,
  guildTreeLine,
  wageAlert,
  HERO_ICON,
  HERO_NODE,
  OFFER_NODE,
  offerPrice,
  offerTerms,
  sheetLine,
  TAVERN_ICON,
  TAVERN_SECTION,
  tavernTreeLine,
  traitLines,
  wageOf,
} from './guild';
import {
  CARAVAN_ICON,
  CARAVAN_NODE,
  caravanTreeLine,
  hasMarket,
  MARKET_ICON,
  MARKET_SECTION,
  marketLines,
  marketTreeLine,
  MASTER_ICON,
  MASTER_NODE,
  PRICE_NODE,
  remainingLine,
  TRENDS,
} from './market';
import { moraleIcon, moraleLines, moraleTreeLine } from './morale';
import {
  activeObjectives,
  completedObjectives,
  coveredByObjectives,
  isLearning,
  noActiveObjectives,
  OBJECTIVE_DONE_ICON,
  OBJECTIVE_ICON,
  objectiveAction,
  objectiveLines,
  objectivesSummary,
  objectiveTreeLine,
} from './objectives';
import { ARMY_ICON, ARMY_NODE, ARMY_SECTION, armyTreeLine } from './army';
import {
  MAP_ICON,
  mapTreeLine,
  mapTreeTooltip,
  OUTPOST_NODE,
  OUTPOST_STATUS_ICONS,
  outpostSheetLine,
  outpostsOf,
  outpostTreeDescription,
} from './hexmap';
import {
  CHAPEL_NODE,
  chapelLines,
  chapelTreeLine,
  RELIC_ICON,
  RELIC_NODE,
  relicEffectiveLine,
  RELICS_SECTION,
  relicsOf,
  relicTreeLine,
} from './relics';
import { planFormation, SIEGE_SECTION, siegeSummary, waveDecision } from './siege';
import { SMITHY_ICON, SMITHY_NODE, SMITHY_SECTION, smithyTreeLine } from './smithy';
import { threatIcon, threatLines, threatRowWork, threatTreeLine, workTerms } from './threat';
import { employed, experienceSummary, injuredCount, nextWorkerGain } from './workers';

/** Um item da árvore lateral, como dado: `workbench/Tree.tsx` só o desenha. */
export type TreeNode = {
  id: string;
  label: string;
  description?: string;
  /** Selo editorial curto, sempre em palavras. */
  badge?: string;
  tooltip?: string;
  /** Nome de um codicon. */
  icon?: string;
  /** O ícone do jogo que toma o lugar do codicon, pelo identificador da visão (`art/GameIcon.tsx`). */
  art?: string;
  /** O ícone do jogo no vão da seta de uma linha sem filhos: não ocupa largura nem altura. */
  mark?: string;
  contextValue?: string;
  command?: { id: string; args?: unknown[] };
  /**
   * O que o botão de uma ordem da linha custa ou rende, por id do comando: acompanha o nome do
   * botão na dica dele, para o custo estar à vista antes do clique.
   */
  actionHints?: Record<string, string>;
  /**
   * O nome do botão de uma ordem, por id do comando, quando ele não sai do rótulo da linha: o
   * botão da linha "Ameaça" ergue a Torre de Vigia, e é isso que ele diz.
   */
  actionLabels?: Record<string, string>;
  /**
   * O botão da linha, quando a ordem não sai do tipo dela (`contextValue`): cada objetivo leva o
   * comando que o cumpre, com o argumento, o nome por extenso e a palavra curta do botão.
   */
  action?: { command: string; arg?: string; label: string; text: string };
  children?: TreeNode[];
  expanded?: boolean;
};

export type TreeInput = {
  view: ViewState | null;
  account: AccountState;
  connection: Connection;
  /** Últimas linhas da Crônica, da mais antiga para a mais nova. */
  chronicle: GameEvent[];
  /** Novidades ainda não vistas (Relatório de Retorno e notificações que viraram badge). */
  unseen: number;
  elapsedSeconds: number;
  /** O servidor tem o vínculo GitHub ligado. Sem isto, "Vincular ao GitHub" não aparece. */
  githubAvailable?: boolean;
  unreadNews?: boolean;
};

const DESCRIPTION_MAX = 60;

type ResourceRow = ViewState['resources'][number];

/** "655/1.000" para o que tem limite, "318" para o ouro. */
const stockOverCap = (row: ResourceRow) =>
  row.cap === null
    ? formatNumber(row.stock)
    : `${formatNumber(row.stock)}/${formatNumber(row.cap)}`;

/**
 * O que a linha de um recurso diz depois do nome (GDD §13.2). Em regra, o estoque sobre o limite
 * e a taxa: "412/1.600 (+29/h)". Com o depósito cheio e perdendo produção, ou a menos de uma
 * ausência de encher, o alerta toma o lugar da taxa, para caber na barra lateral: "655/1.000 ⚠
 * cheio em 6 h". A previsão distante fica na tabela do painel; a árvore só fala do que é urgente.
 */
function resourceLine(view: ViewState, row: ResourceRow): string {
  if (isWasting(row) || fillsSoon(row)) {
    return `${stockOverCap(row)} ${storageAlert(row) ?? ''}`;
  }
  const runsOut = runsOutIn(view, row);
  return (
    `${stockOverCap(row)} (${formatRate(row.perHour)})` +
    (runsOut === null ? '' : ` · acaba em ${formatApprox(runsOut)}`) +
    (row.full ? ' · cheio' : '')
  );
}

/**
 * Os recursos. O depósito que pede atenção repete o alerta na linha "Recursos", que assim
 * continua dizendo o que importa com o grupo recolhido: "madeira ⚠ cheio em 4 h".
 */
function resourcesNode(view: ViewState): TreeNode {
  const alerts = view.resources
    .filter((row) => isWasting(row) || fillsSoon(row))
    .map((row) => `${row.label.toLowerCase()} ${storageAlert(row) ?? ''}`);
  return {
    id: 'resources',
    label: 'Recursos',
    ...(alerts.length > 0 ? { description: alerts.join(' · ') } : {}),
    icon: 'package',
    art: 'chest',
    expanded: true,
    children: view.resources.map((row) => ({
      id: `resource:${row.id}`,
      mark: row.id,
      label: row.label,
      description: resourceLine(view, row),
      // A conta da taxa, de onde vem o limite e, se houver, o que o servidor diz do depósito e
      // do prazo que só vence depois da virada de estação.
      tooltip: [row.breakdown, capExplanation(row), row.fullNote, runsOutWhy(view, row)]
        .filter((line) => line !== null)
        .join('\n'),
      command: { id: 'lords.openPanel', args: ['fief'] },
    })),
  };
}

/**
 * A moral (GDD §5.7): o número e a faixa, com o ícone da faixa, e para onde a próxima virada do
 * dia a leva. A explicação é a do servidor: o que ela faz agora, a conta da virada, o conselho e
 * o que as viradas fazem com o povo.
 */
function moraleNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { morale } = view;
  return {
    id: 'morale',
    label: 'Moral',
    description: moraleTreeLine(morale),
    tooltip: [...moraleLines(morale, elapsedSeconds), ...morale.notes].join('\n'),
    icon: moraleIcon(morale.band),
    art: morale.band,
    command: { id: 'lords.openPanel', args: ['fief'] },
  };
}

/**
 * A Ameaça (GDD §8.2 e §13.2): "46 · Covil de Lobos" para quem tem a Torre de Vigia; sem ela,
 * "desconhecida", porque o número nem chega do servidor. A explicação é a do painel, frase a
 * frase. O clique só navega, e o foco fica na árvore, como nas outras linhas: quem anda por ela
 * com as setas não é levado embora. Quando uma das duas obras da Ameaça pode começar agora, a
 * linha ganha o botão que a ordena, com o custo na dica: sem a Torre, a Torre (a saída da névoa
 * fica ao lado dela); com ela, a Paliçada, que é o que muda o desfecho do próximo ataque.
 */
function threatNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { threat } = view;
  const work = threatRowWork(view);
  return {
    id: 'threat',
    label: 'Ameaça',
    description: threatTreeLine(view, elapsedSeconds),
    tooltip: threatLines(view, elapsedSeconds).join('\n'),
    icon: threatIcon(threat),
    art: threat.known ? 'threat' : 'fog',
    ...(work === null
      ? {}
      : {
          contextValue: isNewBuilding(work) ? 'lords.threatBuild' : 'lords.threatUpgrade',
          // "Construir: Paliçada" para o que ainda não existe; "Melhorar: Paliçada Nv1 → Nv2".
          actionLabels: {
            'lords.build': isNewBuilding(work)
              ? upgradeName(work)
              : `Melhorar: ${upgradeName(work)}`,
          },
          actionHints: { 'lords.build': workTerms(work) },
        }),
    command: { id: 'lords.openPanel', args: ['fief'] },
  };
}

/**
 * A lareira, só no inverno: quanto queima por hora e em quanto tempo a lenha acaba; no frio, há
 * quanto tempo ele dura. A explicação é a conta da lenha (ou a do frio), como veio do servidor.
 */
function hearthNode(view: ViewState): TreeNode[] {
  const { winter } = view;
  if (winter === null) {
    return [];
  }
  const wood = view.resources.find((row) => row.id === 'wood')?.label.toLowerCase() ?? 'lenha';
  const runsOut = firewoodRunsOutIn(view);
  return [
    {
      id: 'hearth',
      label: 'Lareira',
      description:
        winter.cold !== null
          ? `sem lenha · frio há ${formatApprox(winter.cold.secondsElapsed)}`
          : `${formatNumber(winter.firewoodPerHour)}/h de ${wood}` +
            (runsOut === null ? '' : ` · acaba em ${formatApprox(runsOut)}`),
      tooltip: winter.cold?.text ?? winter.firewood.text,
      icon: 'flame',
      art: winter.cold === null ? 'hearth' : 'winter',
      command: { id: 'lords.openPanel', args: ['fief'] },
    },
  ];
}

/**
 * Os trabalhadores (GDD §5.3 e §5.4). Cada edifício diz quantos trabalham e quanto rendem, quem
 * ainda se adapta e, se o ofício está se perdendo, isso também. A explicação traz a conta da
 * taxa, a experiência com o seu porquê e o que um trabalhador a mais rende: o custo da troca fica
 * à vista antes do "+", que o repete na própria dica.
 */
function workersNode(view: ViewState): TreeNode {
  const { villagers, free, injured, injuredNote } = view.population;
  const rules = view.workersRules;
  return {
    id: 'workers',
    label: 'Trabalhadores',
    // Os feridos de uma incursão não trabalham nem estão livres: têm a sua parcela, por extenso.
    description:
      `${employed(view.population)}/${villagers} alocados · ${free} ${free === 1 ? 'livre' : 'livres'}` +
      (injured > 0 ? ` · ${injuredCount(injured)}` : ''),
    tooltip: [
      ...(injuredNote === null ? [] : [injuredNote]),
      rules.adaptationText,
      rules.removalText,
      rules.experienceText,
    ].join('\n'),
    icon: 'organization',
    art: 'population',
    expanded: true,
    children: view.workers.map((row) => {
      const gain = nextWorkerGain(row, rules);
      return {
        id: `worker:${row.building}`,
        mark: row.building,
        label: `${row.label} Nv${row.level}`,
        description: [
          `${row.assigned} · ${formatNumber(row.grossPerHour)}/h`,
          row.adapting > 0 ? `${row.adapting} em adaptação` : null,
          row.injured > 0 ? injuredCount(row.injured) : null,
          row.experienceTrend === 'falling' ? '⚠ o ofício se perde' : null,
        ]
          .filter((part) => part !== null)
          .join(' · '),
        tooltip: [
          row.breakdown,
          `${experienceSummary(row, rules)}. ${row.experienceNote}`,
          `+1 aqui: ${gain}. ${rules.adaptationText}`,
        ].join('\n'),
        contextValue: 'lords.worker',
        command: { id: 'lords.openPanel', args: ['fief'] },
        actionHints: { 'lords.workersIncrease': gain },
      };
    }),
  };
}

/**
 * As construções (GDD §6.3): uma linha por obra em curso (até duas, com a segunda fila aberta),
 * as planejadas na ordem da lista, com o que cada uma espera, e as obras que podem ser ordenadas.
 */
function constructionsNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { constructions } = view;
  const { available, planned, queuesUnlocked, queuesNote } = constructions;
  const busy = busyQueues(constructions);
  const left = (seconds: number) => formatRemaining(remainingNow(seconds, elapsedSeconds));
  const children: TreeNode[] = [];
  for (const active of busy) {
    const remaining = left(active.secondsRemaining);
    children.push({
      // O edifício vai no id: com duas obras em curso, "Cancelar" sabe de qual linha veio.
      id: `active:${active.building}`,
      label: `${active.label} → Nv${active.targetLevel}`,
      description: remaining,
      tooltip: `Em obras. Termina em ${remaining}. ${refundSentence(active.refund, 'Cancelar devolve')}`,
      icon: 'tools',
      art: 'workers',
      mark: active.building,
      contextValue: 'lords.activeConstruction',
      command: { id: 'lords.openPanel', args: ['fief'] },
    });
  }
  if (planned.length > 0) {
    // As planejadas têm o seu grupo, na ordem da lista (é a ordem em que as automáticas são
    // tentadas). A barra lateral é estreita: o nome vai curto, e a marca vem por extenso antes
    // da espera, para nada ser dito só pelo ícone.
    const automatic = planned.filter((plan) => plan.autoStart).length;
    const manual = planned.length - automatic;
    children.push({
      id: 'planned',
      label: 'Planejadas',
      description: [
        ...(automatic > 0 ? [automatic === 1 ? '1 automática' : `${automatic} automáticas`] : []),
        ...(manual > 0 ? [manual === 1 ? '1 manual' : `${manual} manuais`] : []),
      ].join(', '),
      tooltip:
        'As automáticas começam sozinhas, na ordem da lista, quando houver recursos e fila livre.',
      icon: 'checklist',
      expanded: true,
      children: planned.map((plan) => {
        const waiting = planWaiting(plan, elapsedSeconds);
        return {
          id: `planned:${plan.building}`,
          mark: plan.building,
          // "Serraria → Nv3", como a obra em curso; o que ainda não existe é "Construir: Celeiro".
          label: isNewBuilding(plan) ? upgradeName(plan) : `${plan.label} → Nv${plan.targetLevel}`,
          description: `${plan.autoStart ? 'automática' : 'manual'} · ${waiting}`,
          tooltip: [
            plan.autoStart
              ? 'Planejada, com início automático: os pedreiros começam sozinhos quando puderem.'
              : 'Planejada: espera a sua ordem para começar.',
            `${upgradeName(plan)} · ${formatCost(plan.cost)} · ${formatDuration(plan.durationSeconds)}`,
            `${capitalize(waiting)}.`,
          ].join('\n'),
          icon: plan.autoStart ? 'play-circle' : 'bookmark',
          contextValue: plan.autoStart ? 'lords.plannedAuto' : 'lords.plannedManual',
          // O clique só navega: a marca muda no botão da linha.
          command: { id: 'lords.openPanel', args: ['fief'] },
        };
      }),
    });
  }
  for (const upgrade of available) {
    const terms = `${formatCost(upgrade.cost)} · ${formatDuration(upgrade.durationSeconds)}`;
    children.push({
      id: `construction:${upgrade.building}`,
      mark: upgrade.building,
      label: upgradeName(upgrade),
      description: truncate(terms, DESCRIPTION_MAX),
      // O custo e o prazo, o que a obra muda, por que o prazo é esse nesta estação e, se houver,
      // o que impede a obra.
      tooltip: [terms, upgrade.effect, upgrade.durationNote, upgrade.blockedReason]
        .filter((line) => line !== null)
        .join('\n'),
      icon: upgrade.blockedReason === null ? 'check' : 'lock',
      // O clique só navega: começar a obra é uma ação explícita, no botão do item.
      contextValue:
        upgrade.blockedReason !== null
          ? 'lords.blockedUpgrade'
          : isNewBuilding(upgrade)
            ? 'lords.newBuilding'
            : 'lords.upgrade',
      command: { id: 'lords.openPanel', args: ['fief'] },
    });
  }
  // Com o grupo recolhido, a linha ainda diz o que importa: as obras em curso, a fila que sobra
  // e quantas planejadas esperam.
  const free = queuesUnlocked - busy.length;
  const summary = [
    busy.length === 0
      ? 'nenhuma obra em andamento'
      : busy.map((active) => `${active.label} · ${left(active.secondsRemaining)}`).join(', '),
    ...(busy.length > 0 && free > 0 ? [free === 1 ? '1 fila livre' : `${free} filas livres`] : []),
    ...(planned.length > 0
      ? [planned.length === 1 ? '1 planejada' : `${planned.length} planejadas`]
      : []),
  ];
  return {
    id: 'constructions',
    label: 'Construções',
    description: summary.join(' · '),
    // O que abre a segunda fila, enquanto ela está fechada: a frase é a do servidor.
    ...(queuesNote === null ? {} : { tooltip: queuesNote }),
    icon: 'tools',
    art: 'workers',
    children,
  };
}

/**
 * O Conselho (GDD §13.2): "1 carta pendente (expira em 14 h)" e uma linha por carta à espera,
 * com o prazo de cada uma. A explicação da linha é a regra em uma frase e quando vem a próxima
 * audiência, nas frases do servidor; a de cada carta, a situação e o que o conselho faz sozinho.
 * O clique leva à aba do Conselho, onde a carta se lê inteira; a resposta sai do botão da linha.
 */
function councilNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { council } = view;
  return {
    id: 'council',
    label: 'Conselho',
    description: councilSummary(view, elapsedSeconds),
    tooltip: [council.rulesText, nextAudience(council, elapsedSeconds)].join('\n'),
    icon: COUNCIL_ICON,
    art: 'council',
    expanded: true,
    command: { id: 'lords.openPanel', args: ['council'] },
    children: [
      ...council.pending.map((card) => ({
        // A ocorrência vai no id: "Decidir" sabe de qual linha veio.
        id: `card:${card.instanceId}`,
        label: card.title,
        description: deadlineAlert(card, elapsedSeconds),
        tooltip: [card.text, card.expiryNote].join('\n'),
        icon: 'mail',
        contextValue: 'lords.card',
        command: { id: 'lords.openPanel', args: ['council'] },
      })),
      // As lembranças não têm prazo nem cobram resposta: uma linha discreta, depois das cartas.
      ...storiesOf(view).map((story) => ({
        id: `story:${story.instanceId}`,
        label: story.title,
        description: isLetter(story) ? 'carta de vizinho' : 'lembrança',
        tooltip: [story.origin, story.text].join('\n'),
        icon: isLetter(story) ? LETTER_ICON : STORY_ICON,
        command: { id: 'lords.openPanel', args: ['council'] },
      })),
    ],
  };
}

/**
 * A Guilda (GDD §13.2: "Guilda · 3 heróis · 1 expedição na encruzilhada"): a equipe, quem está
 * a caminho, as expedições (primeiro as que esperam na encruzilhada) e, com o soldo em atraso,
 * o alerta por extenso. Uma linha por expedição fora do feudo, com onde ela está e o botão
 * "Escolher" quando espera a palavra do jogador. Uma linha por herói, com a classe, o nível e o soldo, e o botão
 * "Dispensar" (que confirma); uma por herói prometido, com o prazo; e, com a Taverna de pé, a
 * linha dela com os candidatos, cada um com o preço e o botão "Contratar". O clique leva à aba
 * Guilda; as ordens saem dos botões. Sem herói e sem Taverna o grupo é uma linha só, e a
 * explicação dela é a frase do servidor que diz como o primeiro herói chega.
 */
function guildNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { guild, tavern } = view;
  const open = { id: 'lords.openPanel', args: ['guild'] };
  const story = bondStoryOf(view);
  const children: TreeNode[] = [
    // Como as lembranças do Conselho: sem prazo, uma linha discreta que só leva à folha.
    ...(story === null
      ? []
      : [
          {
            id: `bond:${story.instanceId}`,
            label: story.title,
            description: 'história',
            tooltip: [`${story.origin}.`, story.text].join('\n'),
            icon: STORY_ICON,
            command: { id: 'lords.openPanel', args: [BOND_SECTION] },
          },
        ]),
    ...guild.heroes.map((hero): TreeNode => ({
      id: `${HERO_NODE}${hero.id}`,
      label: hero.name,
      description:
        `${hero.classLabel} Nv${hero.level} · ${wageOf(hero.wagePerHour)}` +
        (hero.discontent ? ' · ⚠ descontente' : ''),
      tooltip: [
        sheetLine(hero),
        ...traitLines(hero.traits),
        hero.powerBreakdown,
        ...(hero.bond === undefined ? [] : [`${hero.bond.label}. ${hero.bond.text}`]),
      ].join('\n'),
      icon: HERO_ICON,
      art: hero.classId ?? 'hero',
      command: open,
      // O botão "Dispensar" só existe em quem a visão diz que pode ser dispensado agora.
      ...(hero.canDismiss
        ? { contextValue: 'lords.hero', actionHints: { 'lords.dismissHero': 'pede confirmação' } }
        : {}),
    })),
    // O id é do herói (o nome: um prometido não se repete), não da posição na lista: quando o
    // primeiro chega, a linha do segundo continua sendo a dele, com o foco e a seleção.
    ...guild.arriving.map((arriving): TreeNode => ({
      id: `${ARRIVING_NODE}${arriving.name}`,
      label: arriving.name,
      description: `${arriving.classLabel} · ${arrivalLine(arriving, elapsedSeconds)}`,
      tooltip: [...traitLines(arriving.traits), arriving.blockedReason]
        .filter((line) => line !== null)
        .join('\n'),
      icon: 'watch',
      command: open,
    })),
    // Uma linha por expedição fora do feudo: onde está e quanto falta. A que espera na
    // encruzilhada leva o botão "Escolher", que abre a lista das opções; o clique só navega.
    ...guild.expeditions.map((expedition): TreeNode => ({
      id: `${EXPEDITION_NODE}${expedition.id}`,
      label: expedition.label,
      description:
        (expedition.crossroads === null ? '' : '● ') +
        expeditionProgress(expedition, elapsedSeconds),
      tooltip: expeditionLines(expedition, elapsedSeconds).join('\n'),
      icon: expedition.crossroads === null ? EXPEDITION_ICON : CROSSROADS_ICON,
      art: expedition.crossroads === null ? 'expedition' : 'crossroads',
      command: { id: 'lords.openPanel', args: [EXPEDITIONS_SECTION] },
      ...(expedition.crossroads === null
        ? {}
        : {
            contextValue: 'lords.crossroads',
            actionHints: { 'lords.chooseExpeditionPath': expedition.crossroads.postureText },
          }),
    })),
  ];
  // Há para onde mandar alguém agora: a linha "Guilda" ganha o botão "Enviar", que pergunta o
  // destino, a equipe e a Postura.
  const canSendNow = sendable(guild).length > 0;
  if (tavern.level > 0) {
    const { festival } = tavern;
    children.push({
      id: 'tavern',
      label: 'Taverna',
      description: tavernTreeLine(tavern, elapsedSeconds),
      tooltip: [tavern.text, festival.effectText, festival.blockedReason]
        .filter((line) => line !== null)
        .join('\n'),
      icon: TAVERN_ICON,
      art: 'tavern',
      expanded: true,
      command: { id: 'lords.openPanel', args: [TAVERN_SECTION] },
      // O festival só ganha botão quando pode ser dado; o custo vai na dica, e a ordem confirma.
      ...(festival.available
        ? {
            contextValue: 'lords.tavern',
            actionHints: { 'lords.holdFestival': festivalCost(tavern) },
          }
        : {}),
      children: tavern.offers.map((offer): TreeNode => ({
        id: `${OFFER_NODE}${offer.offerId}`,
        label: offer.name,
        description: `${offer.classLabel} · ${offerPrice(offer)}`,
        tooltip: [
          sheetLine(offer),
          ...traitLines(offer.traits),
          offerTerms(offer),
          offer.blockedReason,
        ]
          .filter((line) => line !== null)
          .join('\n'),
        icon: offer.blockedReason === null ? HERO_ICON : 'lock',
        ...(offer.blockedReason === null ? { art: offer.classId ?? 'hero' } : {}),
        // Bloqueada, a linha não ganha botão: o motivo está na explicação e na aba.
        contextValue: offer.blockedReason === null ? 'lords.offer' : 'lords.blockedOffer',
        command: { id: 'lords.openPanel', args: [TAVERN_SECTION] },
        actionHints: { 'lords.hireHero': offerTerms(offer) },
      })),
    });
  }
  const relics = relicsOf(view);
  if (relics.slots > 0 || relics.items.length > 0) {
    children.push({
      id: CHAPEL_NODE,
      label: 'Capela',
      description: chapelTreeLine(relics),
      tooltip: chapelLines(view, elapsedSeconds).join('\n'),
      icon: RELIC_ICON,
      art: 'chapel',
      expanded: true,
      command: { id: 'lords.openPanel', args: [RELICS_SECTION] },
      children: relics.items.map((item): TreeNode => {
        const effective = relicEffectiveLine(item, elapsedSeconds);
        return {
          id: `${RELIC_NODE}${item.relicId}`,
          art: 'relic',
          label: item.label,
          description: relicTreeLine(item, elapsedSeconds),
          tooltip: [item.effectText, effective, item.placed ? null : item.blockedReason]
            .filter((line) => line !== null)
            .join('\n'),
          icon: item.active
            ? 'star-full'
            : item.placed
              ? 'watch'
              : item.canPlace
                ? RELIC_ICON
                : 'lock',
          command: { id: 'lords.openPanel', args: [RELICS_SECTION] },
          contextValue: item.canRemove
            ? 'lords.relicPlaced'
            : item.canPlace
              ? 'lords.relicAvailable'
              : 'lords.relicBlocked',
          ...(item.canRemove
            ? { actionHints: { 'lords.removeRelic': effective ?? item.effectText } }
            : item.canPlace
              ? { actionHints: { 'lords.placeRelic': item.effectText } }
              : {}),
        };
      }),
    });
  }
  return {
    id: 'guild',
    label: 'Guilda',
    description: guildTreeLine(guild, LEAVING_HORIZON_SECONDS, elapsedSeconds),
    tooltip: guildLines(guild, elapsedSeconds).join('\n'),
    // O alerta não vai só pelo ícone: a linha o diz por extenso.
    icon:
      wageAlert(guild, LEAVING_HORIZON_SECONDS, elapsedSeconds) === null ? GUILD_ICON : 'warning',
    ...(wageAlert(guild, LEAVING_HORIZON_SECONDS, elapsedSeconds) === null ? { art: 'guild' } : {}),
    expanded: true,
    command: open,
    ...(canSendNow ? { contextValue: 'lords.guild' } : {}),
    children,
  };
}

/**
 * O Mercado (GDD §13.2: "Mercado · comida 1,3 ▲ · madeira 1,1 ▼"): o preço de compra de cada
 * recurso com a marca da tendência, e uma linha por recurso com os dois preços e o que ainda
 * cabe hoje. As caravanas na estrada vêm como linhas ("Caravana a Porto do Rio · 240 de madeira ·
 * chega em 52 min"). O clique só navega; as ordens saem dos botões da linha: "Negociar" e, com
 * lugar na estrada, "Caravana". Sem o Mercado, a linha diz que ele não foi erguido, e a
 * explicação é a frase do servidor.
 */
function marketNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { market } = view;
  const open = { id: 'lords.openPanel', args: [MARKET_SECTION] };
  const built = hasMarket(market);
  return {
    id: 'market',
    label: 'Mercado',
    description: marketTreeLine(market),
    tooltip: marketLines(market, elapsedSeconds).join('\n'),
    icon: MARKET_ICON,
    art: 'market',
    expanded: true,
    command: open,
    ...(built
      ? {
          contextValue: market.caravanOffer.available ? 'lords.marketCaravan' : 'lords.market',
          // O risco da estrada fica à vista antes do clique em "Caravana".
          ...(market.caravanOffer.available
            ? { actionHints: { 'lords.sendCaravan': market.caravanOffer.riskText } }
            : {}),
        }
      : {}),
    children: [
      ...market.prices.map((row): TreeNode => ({
        id: `${PRICE_NODE}${row.resource}`,
        art: row.resource,
        label: row.label,
        description: `compra ${row.buyText} · venda ${row.sellText} · ${TRENDS[row.trend].word}`,
        tooltip: [row.breakdown, remainingLine(row)].join('\n'),
        icon: TRENDS[row.trend].icon,
        command: open,
      })),
      ...market.caravans.map((caravan): TreeNode => ({
        id: `${CARAVAN_NODE}${caravan.id}`,
        label: `Caravana a ${caravan.destination}`,
        description: caravanTreeLine(caravan, elapsedSeconds),
        tooltip: caravan.text,
        icon: CARAVAN_ICON,
        art: 'caravan',
        command: open,
      })),
    ],
  };
}

/**
 * O Ferreiro (GDD §6.1): o nível e as armas forjadas, ou o lote em curso com quando termina. O
 * clique só navega ao painel; as ordens saem dos botões da linha: "Forjar" sem lote e, com lote,
 * "Cancelar" (com o que devolve na dica). Sem o edifício, a linha diz que ele não foi erguido, e a
 * explicação é a frase do servidor.
 */
function smithyNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { smithy } = view;
  return {
    id: SMITHY_NODE,
    label: 'Ferreiro',
    description: smithyTreeLine(smithy, elapsedSeconds),
    tooltip: [smithy.text, smithy.forge?.refundText].filter((line) => line != null).join('\n'),
    icon: SMITHY_ICON,
    art: 'smithy',
    command: { id: 'lords.openPanel', args: [SMITHY_SECTION] },
    ...(smithy.built
      ? {
          // Com um reparo na fila a linha não tem botão: ele não se cancela (a dica diz por quê).
          contextValue:
            smithy.forge === null
              ? smithy.repairOffer.items.length === 0
                ? 'lords.smithy'
                : 'lords.smithyWorn'
              : smithy.forge.cancelable
                ? 'lords.smithyForging'
                : 'lords.smithyRepairing',
          actionHints:
            smithy.forge === null
              ? { 'lords.forgeWeapons': smithy.offer.costText }
              : smithy.forge.cancelable
                ? { 'lords.cancelForge': smithy.forge.refundText }
                : {},
        }
      : {}),
  };
}

/**
 * O Quartel e o exército (GDD §10.2): o nível, os soldados e o lote em treino com quando termina.
 * O clique só navega à aba Exército; as ordens saem dos botões da linha: "Treinar" sem lote, com
 * lote "Cancelar" (com o que devolve na dica) e, havendo soldados, "Dispensar". Sem o Quartel, a
 * linha diz que ele não foi erguido, e a explicação é a frase do servidor.
 */
function armyNode(view: ViewState, elapsedSeconds: number): TreeNode {
  const { army } = view;
  const training = army.training !== null;
  const soldiers = army.total > 0;
  return {
    id: ARMY_NODE,
    label: 'Exército',
    description: [armyTreeLine(army, elapsedSeconds), siegeSummary(view, elapsedSeconds)]
      .filter((line) => line !== null)
      .join(' · '),
    tooltip: [army.text, army.training?.cancelRefundText].filter((line) => line != null).join('\n'),
    icon: ARMY_ICON,
    art: 'army',
    command: { id: 'lords.openPanel', args: [ARMY_SECTION] },
    ...(view.siege === null
      ? {}
      : {
          expanded: true,
          children: [
            {
              id: 'siege',
              label: 'Cerco do Inverno',
              description: siegeSummary(view, elapsedSeconds) ?? '',
              icon: 'shield',
              art: 'siege',
              command: { id: 'lords.openPanel', args: [SIEGE_SECTION] },
              ...(waveDecision(view) === undefined
                ? {}
                : {
                    action: {
                      command: 'lords.swapWaveFormation',
                      label: 'Trocar formação entre ondas',
                      text: 'Trocar',
                    },
                  }),
              children: view.siege.waves.map((wave) => ({
                id: `siege:wave:${wave.number}`,
                label: `${wave.number} · ${wave.title}`,
                description: planFormation(view, view.siege!.plan[wave.number]),
                icon: wave.number <= view.siege!.current ? 'check' : 'shield',
                command: { id: 'lords.openPanel', args: [SIEGE_SECTION] },
              })),
            },
          ],
        }),
    ...(army.built
      ? {
          contextValue: `lords.army${training ? 'Training' : ''}${soldiers ? 'Soldiers' : ''}`,
          actionHints:
            army.training === null
              ? {}
              : { 'lords.cancelTraining': army.training.cancelRefundText },
        }
      : {}),
  };
}

/**
 * O mapa hexagonal (V5E-T3, V5F-T3, GDD §8.1): resumo do que já foi explorado e avistado e uma
 * linha por posto avançado do feudo, com o estado (em obra com prazo, ativo ou danificado).
 * O clique abre a aba Mapa; o posto danificado com reparo liberado traz o botão "Reparar".
 */
function mapNode(view: ViewState, elapsedSeconds = 0): TreeNode {
  const outposts = outpostsOf(view.map);
  const open = { id: 'lords.openPanel', args: ['map'] };
  return {
    id: 'map',
    label: 'Mapa',
    description: mapTreeLine(view.map),
    tooltip: mapTreeTooltip(view.map),
    icon: MAP_ICON,
    art: 'map',
    command: open,
    ...(outposts.length === 0
      ? {}
      : {
          expanded: true,
          children: outposts.map(({ hex, outpost, canRepair }): TreeNode => ({
            id: `${OUTPOST_NODE}${outpost.id}`,
            mark: hex.terrain,
            label: `${hex.label} (${hex.q}, ${hex.r})`,
            description: outpostTreeDescription(outpost, elapsedSeconds),
            tooltip: [
              outpostSheetLine(outpost, elapsedSeconds),
              `${hex.terrainLabel} (${hex.q}, ${hex.r})`,
              outpost.detail ?? hex.detail,
              ...(typeof outpost.repairBlockedReason === 'string' &&
              outpost.repairBlockedReason !== ''
                ? [outpost.repairBlockedReason]
                : []),
            ].join('\n'),
            icon: OUTPOST_STATUS_ICONS[outpost.status],
            command: open,
            ...(canRepair
              ? {
                  action: {
                    command: 'lords.repairOutpost',
                    arg: outpost.id,
                    label: `Reparar posto: ${hex.label} (${hex.q}, ${hex.r})`,
                    text: 'Reparar',
                  },
                }
              : {}),
          })),
        }),
  };
}

/** A Academia (v0.7, Fase D), só a partir do ano em que ela abre: a lição em curso ou os costumes. */
function academyNode({ academy }: ViewState, elapsedSeconds = 0): TreeNode[] {
  return academy === undefined
    ? []
    : [
        {
          id: 'academy',
          label: 'Academia',
          description: academyTreeLine(academy, elapsedSeconds),
          tooltip: [academy.text, ...academy.windows.map(windowLine)].join('\n'),
          icon: ACADEMY_ICON,
          art: 'academy',
          command: { id: 'lords.openPanel', args: ['academy'] },
        },
      ];
}

/**
 * Os Mestres (GDD §5.4): quem trabalha onde e com que bônus (na frase do servidor), quem ainda se
 * adapta e quem espera uma vaga nas casas. O botão "Mover" de cada linha abre a lista dos
 * edifícios com o que cada um renderia. Sem Mestre nenhum, a árvore nem fala deles.
 */
function mastersNode(view: ViewState): TreeNode[] {
  const { masters, mastersWaiting } = view;
  if (masters.length === 0 && mastersWaiting.count === 0) {
    return [];
  }
  const open = { id: 'lords.openPanel', args: ['fief'] };
  const bonusOf = (masterId: string) =>
    view.workers.find((row) => row.master?.id === masterId)?.master?.bonusText ?? null;
  return [
    {
      id: 'masters',
      label: 'Mestres',
      description:
        `${masters.length}` +
        (mastersWaiting.count > 0 ? ` · ${mastersWaiting.count} à espera de vaga` : ''),
      tooltip: [view.workersRules.masterText, mastersWaiting.note]
        .filter((line) => line !== null)
        .join('\n'),
      icon: MASTER_ICON,
      art: 'master',
      expanded: true,
      command: open,
      children: [
        ...masters.map((master): TreeNode => ({
          id: `${MASTER_NODE}${master.id}`,
          label: master.name,
          description: `${master.buildingLabel}${bonusOf(master.id) === null ? '' : ` · ${bonusOf(master.id)}`}`,
          tooltip: [master.originText, bonusOf(master.id)]
            .filter((line) => line !== null)
            .join('\n'),
          icon: MASTER_ICON,
          art: 'master',
          contextValue: 'lords.master',
          // O que o Mestre soma e o que a adaptação custa, antes do clique em "Mover".
          actionHints: { 'lords.assignMaster': view.workersRules.masterText },
          command: open,
        })),
        ...mastersWaiting.names.map((name): TreeNode => ({
          id: `masterWaiting:${name}`,
          label: name,
          description: 'espera uma vaga nas casas',
          tooltip: mastersWaiting.note ?? '',
          icon: 'watch',
          command: open,
        })),
      ],
    },
  ];
}

/**
 * Os Objetivos do Senhor (GDD §12.2): "3 em aberto · 4 cumpridos" e uma linha por objetivo em
 * aberto, com o progresso e a recompensa. A explicação de cada linha é o porquê, a recompensa e o
 * que falta agora, nas frases do servidor. O clique só navega; o botão da linha é o comando que
 * leva a cumprir o objetivo (alocar, construir, recrutar, decidir, planejar), com o custo da obra
 * na dica. Os cumpridos não ganham linha, só a contagem e os títulos na explicação do grupo: a
 * barra lateral é estreita, e a lista inteira está no painel.
 */
function objectivesNode(view: ViewState): TreeNode {
  const active = activeObjectives(view);
  const done = completedObjectives(view);
  return {
    id: 'objectives',
    label: 'Objetivos',
    description: objectivesSummary(view),
    tooltip: [
      ...(active.length === 0 ? [noActiveObjectives(view)] : []),
      ...(done.length === 0
        ? []
        : [`Cumpridos: ${done.map((objective) => objective.title).join('; ')}.`]),
    ].join('\n'),
    icon: active.length === 0 ? OBJECTIVE_DONE_ICON : OBJECTIVE_ICON,
    art: 'objective',
    expanded: true,
    command: { id: 'lords.openPanel', args: ['fief'] },
    children: active.map((objective) => {
      const action = objectiveAction(view, objective);
      return {
        id: `objective:${objective.id}`,
        label: objective.title,
        description: objectiveTreeLine(objective),
        tooltip: objectiveLines(view, objective).join('\n'),
        icon: OBJECTIVE_ICON,
        // O clique só navega: a ordem sai do botão da linha.
        command: { id: 'lords.openPanel', args: ['fief'] },
        ...(action === null
          ? {}
          : {
              action: {
                command: action.command,
                ...(action.arg === undefined ? {} : { arg: action.arg }),
                label: `${action.label}: ${objective.title}`,
                text: action.text,
              },
              ...(action.terms === undefined
                ? {}
                : { actionHints: { [action.command]: action.terms } }),
            }),
      };
    }),
  };
}

function chronicleNode(chronicle: GameEvent[]): TreeNode {
  const last = chronicle.slice(-5).reverse();
  return {
    id: 'chronicle',
    label: 'Crônica',
    description:
      last[0] === undefined ? 'nada a contar ainda' : truncate(last[0].text, DESCRIPTION_MAX),
    icon: 'book',
    art: 'chronicle',
    children: last.map((event) => ({
      id: `chronicle:${event.seq}`,
      label: truncate(event.text, 90),
      tooltip: event.text,
      command: { id: 'lords.openChronicle' },
    })),
  };
}

function accountNode(
  account: AccountState,
  githubAvailable: boolean,
  unreadNews: boolean,
): TreeNode {
  if (account.kind === 'signedOut') {
    return {
      id: 'account',
      label: 'Conta',
      description: 'ninguém governa neste navegador',
      icon: 'account',
    };
  }
  const action = (id: string, label: string, command: string, icon: string): TreeNode => ({
    id: `account:${id}`,
    label,
    icon,
    command: { id: command },
  });
  const loginName = account.loginName ?? null;
  const children: TreeNode[] = [
    action(
      'login',
      loginName === null ? 'Guardar meu feudo: nome e senha' : 'Trocar nome ou senha',
      'lords.setLogin',
      'shield',
    ),
  ];
  if (account.kind === 'anonymous' && githubAvailable) {
    children.push(action('github', 'Vincular ao GitHub', 'lords.linkGithub', 'github'));
  }
  children.push(
    action(
      'code',
      account.hasRecoveryCode ? 'Trocar o Código do Reino' : 'Gerar Código do Reino',
      'lords.generateRecoveryCode',
      'key',
    ),
    action('kingdom', 'Reino: estatísticas e ranking', 'lords.openKingdom', 'graph'),
    action('privacy', 'Privacidade', 'lords.privacy', 'lock'),
    {
      ...action('news', 'Novidades', 'lords.openNews', 'megaphone'),
      ...(unreadNews ? { badge: 'novo' } : {}),
    },
    action('about', 'Sobre', 'lords.about', 'info'),
    action('signOutOthers', 'Sair dos outros aparelhos…', 'lords.signOutOthers', 'device-mobile'),
    action('signOut', 'Sair desta máquina', 'lords.signOut', 'sign-out'),
    action('delete', 'Excluir conta…', 'lords.deleteAccount', 'trash'),
  );
  return {
    id: 'account',
    label: `Conta: ${account.displayName}`,
    description:
      loginName !== null
        ? `entra como ${loginName}`
        : account.kind === 'linked'
          ? 'GitHub'
          : account.hasRecoveryCode
            ? 'com Código do Reino'
            : 'só neste navegador',
    icon: 'account',
    children,
  };
}

/**
 * A árvore lateral da v0.1 (GDD §13.2). Com a conta fora, devolve uma lista vazia: a barra
 * lateral mostra então um convite para "Jogar agora".
 */
export function buildTree(input: TreeInput): TreeNode[] {
  const { view, account } = input;
  if (account.kind === 'signedOut') {
    return [];
  }
  const settings: TreeNode = {
    id: 'settings',
    label: 'Configurações',
    icon: 'gear',
    command: { id: 'lords.openSettings' },
  };
  if (view === null) {
    return [
      {
        id: 'today',
        label: account.gameId === null ? 'Fundar um feudo' : 'Abrir o feudo',
        description: input.connection.kind === 'offline' ? 'sem ligação com o reino' : '',
        icon: 'home',
        command: { id: 'lords.openPanel' },
      },
      accountNode(account, input.githubAvailable ?? true, input.unreadNews ?? false),
      settings,
    ];
  }
  const { calendar, settlement } = view;
  const cold = view.winter?.cold ?? null;
  const { arrears } = view.guild.wage;
  const { incoming } = view.threat;
  const offline = input.connection.kind === 'offline';
  // O que "Antes de partir" tem a dizer, para quem está em outra aba: quantos itens e, se algum
  // é mais que sugestão, o sinal de alerta. O clique leva à aba Hoje, onde estão os botões.
  const leaving = beforeLeaving(view, coveredByObjectives(view), input.elapsedSeconds);
  // Na primeira hora o caminho são os objetivos: "pronto para a ausência" seria cedo demais.
  const learning = leaving.length === 0 && !offline && isLearning(view);
  const pressing = leaving.some((item) => item.severity !== 'info');
  // As decisões pendentes passam na frente (GDD §13.2: "● 2 decisões"), com as novidades ao lado.
  // Sem ligação a visão é a guardada, e a carta dela pode já ter saído da mesa: não é anunciada.
  const waiting = [
    // As cartas do Conselho e as encruzilhadas de expedição, somadas.
    ...(view.pendingDecisions.length > 0 && !offline
      ? [pendingDecisionsLabel(view.pendingDecisions.length)]
      : []),
    ...(input.unseen > 0
      ? [`${input.unseen} ${input.unseen === 1 ? 'novidade' : 'novidades'}`]
      : []),
  ];
  return [
    {
      id: 'today',
      label: `Hoje em ${settlement.name}`,
      description:
        waiting.length > 0
          ? `● ${waiting.join(' · ')}`
          : offline
            ? 'sem ligação com o reino'
            : learning
              ? 'comece pelos objetivos'
              : leaving.length === 0
                ? 'pronto para a ausência'
                : `${pressing ? '⚠ ' : ''}${leaving.length} a preparar`,
      // Sem ligação a visão é a guardada: a explicação diz isso, e não garante nada.
      tooltip:
        leaving.length === 0
          ? offline
            ? 'Sem ligação com o reino: este é o último estado conhecido do feudo. Nele não havia nada a preparar.'
            : learning
              ? 'Os objetivos em aberto dizem por onde começar.'
              : 'O feudo está preparado para a sua ausência.'
          : [
              offline
                ? 'Antes de partir, pelo último estado conhecido (sem ligação com o reino):'
                : 'Antes de partir:',
              ...leaving.map((item) => item.text),
            ].join('\n'),
      icon: offline ? 'debug-disconnect' : 'home',
      ...(offline ? {} : { art: 'today' }),
      command: { id: 'lords.openPanel', args: ['today'] },
    },
    {
      id: 'fief',
      label: `Feudo: ${settlement.name}`,
      // A fome, o frio e a incursão que os vigias avistaram aparecem por extenso: nada é dito
      // só pela cor, e a linha continua dizendo o que importa com o feudo recolhido.
      description:
        `${calendar.seasonLabel}, dia ${calendar.dayOfSeason}` +
        (view.famine ? ' · fome' : '') +
        (cold ? ' · frio' : '') +
        (arrears ? ' · soldo em atraso' : '') +
        (incoming ? ' · incursão a caminho' : ''),
      tooltip: [
        calendar.seasonEffects,
        view.famine?.text,
        cold?.text,
        arrears?.text,
        incoming?.text,
      ]
        .filter((line) => line !== undefined && line !== null)
        .join('\n'),
      icon: view.famine ? 'warning' : cold ? 'flame' : 'shield',
      art: view.famine ? 'famine' : cold ? 'winter' : 'fief',
      expanded: true,
      command: { id: 'lords.openPanel', args: ['fief'] },
      children: [
        resourcesNode(view),
        workersNode(view),
        constructionsNode(view, input.elapsedSeconds),
        councilNode(view, input.elapsedSeconds),
        guildNode(view, input.elapsedSeconds),
        marketNode(view, input.elapsedSeconds),
        smithyNode(view, input.elapsedSeconds),
        armyNode(view, input.elapsedSeconds),
        mapNode(view, input.elapsedSeconds),
        ...academyNode(view, input.elapsedSeconds),
        ...mastersNode(view),
        moraleNode(view, input.elapsedSeconds),
        threatNode(view, input.elapsedSeconds),
        ...hearthNode(view),
        objectivesNode(view),
      ],
    },
    chronicleNode(input.chronicle),
    accountNode(account, input.githubAvailable ?? true, input.unreadNews ?? false),
    settings,
  ];
}
