import type { GameEvent, ViewState } from '@lotg/protocol';

import { COUNCIL_ICON } from '../ui/council';
import { clockDeadline, clockTime, formatApprox, formatDuration } from '../ui/format';
import { LEAVING_HORIZON_SECONDS } from '../game/beforeLeaving';
import {
  arrearsDeadlines,
  GUILD_ICON,
  HERO_ICON,
  lingeringLine,
  wageRisk,
  wageRiskLine,
} from '../ui/guild';
import { CROSSROADS_ICON, type Expedition, ITEM_ICON, REPORT_ICON } from '../ui/expeditions';
import { CARAVAN_ICON, MARKET_ICON, MASTER_ICON } from '../ui/market';
import { STORY_ICON } from '../ui/memory';
import { bandIcon } from '../ui/morale';
import { GATES_ICON, NIGHT_ICON } from '../ui/night';
import { isObjectiveCompleted, OBJECTIVE_DONE_ICON } from '../ui/objectives';
import { SMITHY_ICON } from '../ui/smithy';
import { ARMY_ICON, isCampAssaultDuplicate } from '../ui/army';
import { DEFENSE_ICON, RAID_ICON, THREAT_ICON, THREAT_UNKNOWN_ICON } from '../ui/threat';
import { waveDecision, waveDeadline } from '../ui/siege';

export type NotificationLevel = 'silent' | 'essential' | 'all';

export const MAX_NOTIFICATIONS_PER_HOUR = 3;
export const MUTE_DURATION_MS = 2 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

/**
 * O que pede atenção de verdade: a fome, o frio, a gente que vai embora (o aldeão que parte
 * com a moral baixa e o que deserta na fome longa) e as incursões (GDD §13.5): o alarme dos
 * vigias, que só chega a quem tem a Torre e ainda dá tempo de agir, e o ataque que custou algo
 * ao feudo. O soldo em atraso é da mesma família (GDD §9.1): o atraso que abre, o herói que fica
 * descontente e o que parte por falta de soldo. A moral que desce de faixa também é alarme, mas
 * isso depende do sentido da mudança: ver `moraleBandDirection`.
 */
const ALARMS: ReadonlyArray<GameEvent['type']> = [
  'famineStarted',
  'coldStarted',
  'villagerLeft',
  'villagerDeserted',
  'raidAnnounced',
  'raidSuffered',
  'outpostDamaged',
  'wageArrearsStarted',
  'heroDiscontent',
  'heroLeft',
  // O herói que ficou em cativeiro e o que não volta mais (GDD §9.1 e §10.4): a equipe perdeu alguém.
  'heroCaptured',
  'heroDied',
  'commanderDied',
  // A caravana sem escolta que foi emboscada (GDD §5.9): a carga perdeu metade, e o aviso diz
  // quanto, com a frase da Crônica. É a perda do Mercado que o jogador pode evitar da próxima
  // vez, com a escolta ou a Torre de Vigia.
  'caravanAmbushed',
  'siegeFell',
];
/**
 * O alívio de um alarme. Chega a quem recebeu o alarme, no mesmo nível, mas sem o tom de aviso:
 * quem soube que o frio entrou nas casas também fica sabendo que as lareiras voltaram a arder, e
 * quem ouviu o alarme dos vigias fica sabendo que os lobos recuaram diante da paliçada. É a
 * notícia que paga a Paliçada: chega também a quem não tem a Torre. O soldo que volta a ser
 * pago é o alívio do atraso.
 */
const RELIEFS: ReadonlyArray<GameEvent['type']> = [
  'famineEnded',
  'coldEnded',
  'raidRepelled',
  'wageArrearsEnded',
];
/**
 * O herói que passou a servir ao feudo sem uma ordem dada agora: o que uma carta do Conselho
 * prometeu (GDD §9.1). Chega no nível "Essenciais", como a carta nova, sem o tom de alarme: é a
 * recompensa de uma decisão, e o soldo dele começa a correr. Quem o jogador contrata na Taverna
 * não avisa: a ordem foi dele, e a resposta está na tela.
 */
const ARRIVALS: ReadonlyArray<GameEvent['type']> = ['heroJoined'];
/**
 * O Mestre que chegou, ou que chegou e espera uma vaga nas casas (GDD §5.4): como o herói que uma
 * carta prometeu, avisa no nível "Essenciais" e sem o tom de alarme. Quem o jogador move
 * (`masterAssigned`) não avisa por esse caminho: a ordem foi dele, e só entra em "Todas".
 */
const MASTERS: ReadonlyArray<GameEvent['type']> = ['masterArrived', 'masterWaiting'];
/** O que é do Mercado e da estrada: os avisos destes eventos levam à aba Mercado. */
const MARKET: ReadonlyArray<GameEvent['type']> = [
  'caravanArrived',
  'caravanAmbushed',
  'marketTraded',
  'marketPriceSwing',
];
/** O que é do Ferreiro: o aviso do lote pronto leva ao painel dele, na aba Feudo. */
const SMITHY: ReadonlyArray<GameEvent['type']> = ['weaponsForged', 'itemRepaired', 'itemWorn'];
/** O que é do Quartel: o aviso do lote pronto leva à aba Exército. */
const ARMY: ReadonlyArray<GameEvent['type']> = [
  'soldiersTrained',
  'trainingShortfall',
  'omenSeen',
  'battleFought',
  'campAssaulted',
  'armyReturned',
];
/** O que é da muralha e dos tiles de guerra: o aviso leva ao painel da Ameaça. */
const WALL: ReadonlyArray<GameEvent['type']> = [
  'wallDamaged',
  'wallRepaired',
  'campAppeared',
  'fortressAppeared',
];
/** O que é do mapa e dos postos avançados (Fase E e Fase F): o aviso leva à aba Mapa. */
const MAP: ReadonlyArray<GameEvent['type']> = [
  'outpostClaimed',
  'outpostDamaged',
  'outpostRepaired',
  'mapRevealed',
  'sanctuaryExplored',
];
/** O que é da equipe: os avisos destes eventos levam à aba Guilda. */
const GUILD: ReadonlyArray<GameEvent['type']> = [
  'wageArrearsStarted',
  'wageArrearsEnded',
  'heroDiscontent',
  'heroLeft',
  'heroJoined',
  'festivalEnded',
  'expeditionAtCrossroads',
  'expeditionPostureDecided',
  'expeditionReturned',
  'expeditionLost',
  'heroCaptured',
  'heroDied',
  'commanderDied',
  'commanderInjured',
  'heroLeveledUp',
  'itemFound',
  'hordeSabotaged',
  'hordeAlerted',
  'bondStirred',
  'bondEnded',
];
/** O desfecho de uma incursão: depois dele, o alarme que a anunciou já não tem o que avisar. */
const RAID_OUTCOMES: ReadonlyArray<GameEvent['type']> = [
  'raidSuffered',
  'raidRepelled',
  // Os portões estavam fechados: a incursão deu meia-volta.
  'raidTurnedAway',
];
/**
 * A virada de estação: muda a produção e os prazos do feudo inteiro, e por isso chega a todos,
 * no nível "Essenciais", mas sem o tom de alarme. O aviso de uma hora antes é `seasonAhead`.
 */
const SEASON_TURN: GameEvent['type'] = 'seasonChanged';
/**
 * A equipe que chegou a uma encruzilhada (GDD §9.2 e §13.5): espera a palavra do jogador, com
 * prazo, e sem ela a Postura decide. É um aviso essencial, como a carta nova, com o botão
 * "Escolher caminho"; também não entra no contador de novidades: enquanto espera, quem a conta
 * é o contador de decisões pendentes.
 */
const CROSSROADS: GameEvent['type'] = 'expeditionAtCrossroads';
/**
 * Uma carta nova do Conselho (GDD §13.5): espera uma decisão do jogador, com prazo. Chega no
 * nível "Essenciais", sem o tom de alarme: nada se quebrou, o feudo pede uma resposta. O aviso
 * leva o botão "Decidir", e a carta não entra no contador de novidades: enquanto espera, quem a
 * conta é o contador de decisões pendentes, que vem da visão.
 */
const DECISIONS: ReadonlyArray<GameEvent['type']> = ['cardDrawn', CROSSROADS];
const SIEGE: ReadonlyArray<GameEvent['type']> = [
  'siegeScheduled',
  'siegeWaveFought',
  'siegeWon',
  'siegeGlorious',
  'siegeFell',
  'warlordSlain',
  'reconstructionStarted',
];

export const isSiegeEvent = (event: Pick<GameEvent, 'type'>): boolean => SIEGE.includes(event.type);

/** O evento antigo não anuncia uma preparação ou decisão que já passou. */
export function siegeNotice(
  event: GameEvent,
  view: ViewState | null,
  now: number,
  timeZone?: string,
): { text: string; details: string[] } | null {
  // A Reconstrução pertence ao ano que começa, enquanto o Cerco guardado é do anterior.
  if (event.type === 'reconstructionStarted') return { text: event.text, details: [] };
  if (view?.siege === null || view === null) return null;
  if (event.data.year !== undefined && event.data.year !== view.siege.year) return null;
  const decision = waveDecision(view);
  if (event.type === 'siegeScheduled') {
    return view.siege.current > 0 || view.siege.result !== null
      ? null
      : {
          text: event.text,
          details: [
            `Cerco em ${formatDuration(view.siege.scheduledInSeconds)}, ${clockDeadline(now, now + view.siege.scheduledInSeconds * 1000, timeZone)}. Prepare o Plano de Batalha na aba Exército.`,
          ],
        };
  }
  if (event.type === 'siegeWaveFought') {
    if (decision === undefined || event.data.wave !== decision.wave - 1) return null;
    return {
      text: event.text,
      details: [
        `${waveDeadline(decision)} · ${clockDeadline(now, now + decision.expiresInSeconds * 1000, timeZone)}.`,
        `Sem nova ordem, vale ${decision.options.find((option) => option.selected)?.label ?? 'o Plano de Batalha'}.`,
      ],
    };
  }
  return { text: event.text, details: [] };
}
/**
 * O que se ouve da mata antes de qualquer ataque (GDD §8.2). O relato dos vigias: a Ameaça
 * cruzou uma marca; só chega a quem tem a Torre de Vigia, que foi erguida para isto: saber
 * antes. E os uivos do ano 1, que todo feudo ouve: um prenúncio, sem número, sem prazo e sem
 * tamanho, e o aviso não acrescenta nada à frase da Crônica. Os dois avisam no nível
 * "Essenciais", como a virada de estação, e sem o tom de alarme: nada se perdeu ainda, é hora de
 * se preparar. Não são a incursão, que tem os avisos dela.
 */
const WATCH: ReadonlyArray<GameEvent['type']> = ['threatRose', 'wolvesHowl'];
/** "Todas" acrescenta o que é bom saber, mas não pede ação imediata. */
const INFORMATIVE: ReadonlyArray<GameEvent['type']> = [
  'constructionFinished',
  // Uma planejada automática começou sem o jogador mandar: gastou recursos e ocupou uma fila.
  // É notícia como o fim de uma obra; a obra que o próprio jogador ordena não avisa.
  'constructionAutoStarted',
  // Um edifício erguido do zero (Celeiro, Armazém) sai com este tipo, no lugar do anterior.
  'buildingFounded',
  'recruitmentFinished',
  'objectiveCompleted',
  // O depósito encheu: nada se quebra, mas a produção passa a ir ao chão. Uma vez por episódio.
  'storageFilled',
  // Um ofício chegou ao máximo da experiência: boa notícia, uma vez por edifício e por ano.
  'craftMastered',
  // Um colono veio sozinho, atraído pela moral alta: boa notícia, como a chegada de um recrutado.
  'villagerArrived',
  // A mudança de faixa da moral só cai aqui quando o evento não diz o sentido; ver `wanted`.
  'moraleBandChanged',
  // O prazo de uma carta acabou e o conselho decidiu sozinho: a frase diz o que foi feito.
  'cardExpired',
  // O que uma opção escondia aconteceu: é quando o jogador descobre a consequência da escolha.
  'cardEffectApplied',
  // Uma lembrança do Conselho bateu à porta (os Ecos): sem prazo e sem decisão pendente, é só
  // notícia, em "Todas". A resposta, o rival, a Promessa e o título cumprido são registro da
  // Crônica e não avisam.
  'storyArrived',
  // O festival acabou: a moral deixa de contá-lo na próxima virada.
  'festivalEnded',
  // As expedições (GDD §9.2): a equipe que voltou (a frase diz o que trouxe; o aviso leva ao
  // relatório), a que não voltou, a Postura que decidiu no prazo, o herói que subiu de nível e
  // o item achado. Nada disso pede ação imediata: só em "Todas".
  'expeditionReturned',
  'expeditionLost',
  'expeditionPostureDecided',
  'heroLeveledUp',
  'itemFound',
  // O Mercado (GDD §5.9): a caravana que chegou inteira e o preço que andou muito. Nada disso
  // pede ação imediata: só em "Todas". A emboscada é alarme, acima. A negociação e a troca de
  // edifício do Mestre são ordens do próprio jogador: a resposta está na tela, não avisam.
  'caravanArrived',
  'marketPriceSwing',
  // O Ferreiro (GDD §6.1): o lote que ficou pronto. O envio e o cancelamento são ordens do
  // próprio jogador: a resposta está na tela, não avisam.
  'weaponsForged',
  // O Quartel (GDD §10.2): o lote que saiu do pátio. O início, o cancelamento e a dispensa são
  // ordens do próprio jogador e não avisam.
  'soldiersTrained',
  'trainingShortfall',
  // O item que voltou inteiro da bancada e o que se gastou de vez na estrada (o reparo é a
  // próxima ação): só em "Todas". O início do reparo é ordem do jogador e não avisa.
  'itemRepaired',
  'itemWorn',
  // A guerra (V4E-T4): o presságio da Horda (o que os vigias leem antes do ataque) e a batalha
  // travada não pedem ação imediata e vão a "Todas"; a muralha que a batalha marcou e a que ficou
  // inteira, o acampamento e a fortaleza que a Torre avistou, também. A incursão forte já é
  // alarme em `raidAnnounced`, acima, em "Essenciais".
  'omenSeen',
  'battleFought',
  'commanderInjured',
  'wallDamaged',
  'wallRepaired',
  'campAppeared',
  'fortressAppeared',
  // Os efeitos da sabotagem e a volta dos esquadrões têm notícia própria; o ataque só fala
  // quando o mesmo lote não trouxe o relato mais completo de `battleFought`.
  'hordeSabotaged',
  'hordeAlerted',
  'campAssaulted',
  'armyReturned',
  // Postos avançados concluídos e reparados (V5F-T3): boa notícia sem ação imediata; o dano é alarme.
  'outpostClaimed',
  'outpostRepaired',
  // Os laços (V6D-T1): a história entre dois heróis espera sem prazo, e o laço que acaba é notícia. A
  // decisão (`bondDecided`) é ordem do jogador, e o quadro da estação (`seasonPortrait`) nunca avisa.
  'bondStirred',
  'bondEnded',
  // O fechamento anual é registro, sem decisão imediata: informa só em Todas.
  'featEarned',
  'featsRemembered',
  'yearEnded',
  // A lição da Academia que terminou: o costume novo já vale. O resto dela é registro da Crônica.
  'lessonLearned',
];
/** O ícone dos dois avisos de estação: o de uma hora antes e o da virada. */
export const SEASON_ICON = 'calendar';

/** O ícone da obra pronta; com arte, o aviso traz o lacre no lugar dele (`Toasts.tsx`). */
export const WORK_ICON = 'tools';

/** O fim de uma obra: a melhoria e o edifício erguido do zero. */
export const isWorkFinished = (event: GameEvent): boolean =>
  event.type === 'constructionFinished' || event.type === 'buildingFounded';
/** O ícone próprio de um aviso; sem entrada aqui, vale o do tom (aviso ou informação). */
const ICONS: Partial<Record<GameEvent['type'], string>> = {
  featEarned: 'star-full',
  featsRemembered: 'star-full',
  lessonLearned: 'book',
  yearEnded: 'book',
  outpostClaimed: 'flag',
  outpostDamaged: 'warning',
  outpostRepaired: 'tools',
  coldStarted: 'flame',
  coldEnded: 'flame',
  // Uma conquista do feudo: a estrela a distingue de um aviso comum.
  craftMastered: 'star-full',
  // Gente que chega e gente que se vai: a perda não se confunde com a fome que a causou.
  villagerArrived: 'person-add',
  villagerLeft: 'sign-out',
  villagerDeserted: 'sign-out',
  // A estação que chega: o calendário, igual ao do aviso de uma hora antes.
  seasonChanged: SEASON_ICON,
  // Tudo o que vem do Conselho leva o ícone dele: a carta nova, a resposta, a que expirou e o
  // efeito tardio.
  cardDrawn: COUNCIL_ICON,
  cardAnswered: COUNCIL_ICON,
  cardExpired: COUNCIL_ICON,
  cardEffectApplied: COUNCIL_ICON,
  storyArrived: COUNCIL_ICON,
  // O que os vigias contam leva o olho da Ameaça, o mesmo do painel e da árvore.
  threatRose: THREAT_ICON,
  // A incursão tem o ícone dela, do alarme dos vigias ao relato do ataque; a que a paliçada
  // deteve leva o escudo da defesa.
  raidAnnounced: RAID_ICON,
  raidSuffered: RAID_ICON,
  raidRepelled: DEFENSE_ICON,
  raidTurnedAway: GATES_ICON,
  siegeTurnedAway: GATES_ICON,
  gatesClosed: GATES_ICON,
  gatesOpened: GATES_ICON,
  firstNightArrived: NIGHT_ICON,
  firstNightAnswered: NIGHT_ICON,
  wallDamaged: DEFENSE_ICON,
  wallRepaired: DEFENSE_ICON,
  omenSeen: THREAT_ICON,
  campAppeared: THREAT_ICON,
  fortressAppeared: THREAT_ICON,
  hordeSabotaged: GUILD_ICON,
  hordeAlerted: THREAT_ICON,
  campAssaulted: 'sword',
  armyReturned: ARMY_ICON,
  // O objetivo cumprido leva o visto, o mesmo da lista dos objetivos.
  constructionFinished: WORK_ICON,
  buildingFounded: WORK_ICON,
  objectiveCompleted: OBJECTIVE_DONE_ICON,
  // O soldo e a equipe levam a bússola da Guilda; quem chega e quem parte, a pessoa.
  wageArrearsStarted: GUILD_ICON,
  wageArrearsEnded: GUILD_ICON,
  heroDiscontent: HERO_ICON,
  heroLeft: 'sign-out',
  heroJoined: 'person-add',
  bondStirred: STORY_ICON,
  bondDecided: STORY_ICON,
  bondEnded: STORY_ICON,
  festivalEnded: GUILD_ICON,
  // As expedições: a encruzilhada e a Postura que decidiu levam o ícone da encruzilhada; a
  // volta, o do relatório; quem ficou para trás, o da perda; o nível novo e o item, os deles.
  expeditionAtCrossroads: CROSSROADS_ICON,
  expeditionPostureDecided: CROSSROADS_ICON,
  expeditionReturned: REPORT_ICON,
  expeditionLost: 'error',
  heroCaptured: 'lock',
  heroDied: 'error',
  commanderDied: 'error',
  commanderInjured: HERO_ICON,
  heroLeveledUp: 'star-full',
  itemFound: ITEM_ICON,
  // O Mercado e a estrada levam os ícones da aba; a emboscada, o da perda.
  caravanArrived: CARAVAN_ICON,
  caravanAmbushed: 'error',
  marketTraded: MARKET_ICON,
  marketPriceSwing: 'graph',
  masterArrived: MASTER_ICON,
  masterWaiting: 'watch',
  masterAssigned: MASTER_ICON,
  weaponsForged: SMITHY_ICON,
  soldiersTrained: ARMY_ICON,
  trainingShortfall: 'warning',
  itemRepaired: SMITHY_ICON,
  itemWorn: 'warning',
  siegeScheduled: 'shield',
  siegeWaveFought: 'shield',
  siegeWon: 'verified',
  siegeGlorious: 'star-full',
  siegeFell: 'warning',
  warlordSlain: 'verified',
  reconstructionStarted: 'tools',
};

export type PolicyInput = {
  events: GameEvent[];
  level: NotificationLevel;
  discreetMode: boolean;
  /** Instante até o qual o jogador pediu silêncio ("Silenciar 2h"); `null` sem silêncio. */
  mutedUntil: number | null;
  now: number;
  /** Instantes das notificações já exibidas. */
  history: number[];
  /**
   * A estação que vale agora (`calendar.season` da visão). Com ela, a virada para uma estação
   * que já passou não vira aviso: um salto longo com a aba ao fundo traz mais de uma virada, e
   * só a última é novidade. Sem ela, toda virada passa.
   */
  season?: string | null;
  /**
   * Os eventos que esta página não mostraria como aviso mesmo liberados: a carta e a
   * encruzilhada que o jogador já tem à vista, ou que já não esperam. Ficam de fora antes da
   * conta: não ocupam um dos três avisos da hora nem viram contador.
   */
  unshown?: (event: GameEvent) => boolean;
};

export type PolicyOutput = {
  /**
   * Eventos que viram notificação agora. Vários objetivos cumpridos no mesmo lote contam como
   * um aviso só: aqui sai o primeiro deles, e quem o mostra fala de todos. O mesmo vale para os
   * heróis que ficaram descontentes (`discontentNotice`) e para os que uma mesma expedição
   * perdeu (`lossNotice`).
   */
  show: GameEvent[];
  /**
   * Eventos que mereciam notificação, mas ficaram só como badge na árvore. Uma carta nova não
   * conta aqui: ela já é contada como decisão pendente enquanto espera.
   */
  badge: number;
  history: number[];
};

/**
 * Para que lado a moral mudou de faixa: o evento traz a moral de antes e a de agora, e basta
 * comparar as duas (o app não conhece os limites das faixas). `null` para outro evento, ou se os
 * números não vierem.
 */
export function moraleBandDirection(event: GameEvent): 'rose' | 'fell' | null {
  const { morale, previousMorale } = event.data;
  if (
    event.type !== 'moraleBandChanged' ||
    typeof morale !== 'number' ||
    typeof previousMorale !== 'number' ||
    morale === previousMorale
  ) {
    return null;
  }
  return morale > previousMorale ? 'rose' : 'fell';
}

/** O evento é um alarme: vira aviso com tom de aviso e passa na frente dos outros. */
export function isEssential(event: Pick<GameEvent, 'type' | 'data'>): boolean {
  return ALARMS.includes(event.type) || moraleBandDirection(event as GameEvent) === 'fell';
}

/**
 * O evento encerra um alarme. A moral que sobe de faixa é o alívio da que desceu: quem soube dos
 * resmungos junto ao poço também fica sabendo que eles cessaram.
 */
export function isRelief(event: Pick<GameEvent, 'type' | 'data'>): boolean {
  return RELIEFS.includes(event.type) || moraleBandDirection(event as GameEvent) === 'rose';
}

/**
 * O codicon do aviso de um evento, quando ele tem um só dele (o frio não se confunde com a
 * fome). A mudança de faixa da moral leva o ícone da faixa nova, o mesmo do cabeçalho.
 */
export function eventIcon(event: Pick<GameEvent, 'type' | 'data'>): string | undefined {
  if (event.type === 'moraleBandChanged') {
    return bandIcon(event.data.band);
  }
  if (event.type === 'wolvesHowl') {
    // Os uivos: o olho aberto de quem tem vigias, o fechado de quem não tem. O evento diz qual.
    return event.data.watched === 1 ? THREAT_ICON : THREAT_UNKNOWN_ICON;
  }
  return ICONS[event.type];
}

/** O evento é a virada de estação. */
export function isSeasonTurn(event: GameEvent): boolean {
  return event.type === SEASON_TURN;
}

/** O evento é um prenúncio: o relato dos vigias (a Ameaça cruzou uma marca) ou os uivos. */
export function isWatchReport(event: GameEvent): boolean {
  return WATCH.includes(event.type);
}

/** O evento é o alarme dos vigias: há uma incursão a caminho. */
export function isRaidAlarm(event: GameEvent): boolean {
  return event.type === 'raidAnnounced';
}

/** O evento é o desfecho de uma incursão: o ataque sofrido ou o que a paliçada deteve. */
export function isRaidOutcome(event: GameEvent): boolean {
  return RAID_OUTCOMES.includes(event.type);
}

/**
 * O que o alarme dos vigias diz além da frase da Crônica (GDD §8.2): quando o ataque chega (o
 * prazo e a hora do relógio de quem joga: o aviso fica na tela, e "em 20 min" envelhece), o que
 * ele custa a um feudo sem defesa e o que a Paliçada faz a ele. Tudo é da visão, que chega antes
 * dos eventos; sem incursão à vista nela, nada.
 */
export function raidAhead(
  view: ViewState | null,
  when?: { now: number; timeZone?: string },
): string[] {
  const incoming = view?.threat.incoming ?? null;
  if (incoming === null) {
    return [];
  }
  const clock =
    when === undefined ? null : clockTime(when.now + incoming.inSeconds * 1000, when.timeZone);
  return [
    `Chegada em ${formatDuration(incoming.inSeconds)}${clock === null ? '' : `, às ${clock}`}.`,
    incoming.costText,
    incoming.defenseText,
    ...(incoming.outpostRiskText === undefined || incoming.outpostRiskText === ''
      ? []
      : [incoming.outpostRiskText]),
  ];
}

/**
 * O que o aviso de um ataque sofrido diz além da frase da Crônica, que já conta como o bando
 * chegou, o que levou e o que o teria detido: os feridos de agora, na frase do servidor, com o
 * prazo para sararem. Sem feridos na visão, nada.
 */
export function raidAftermath(view: ViewState | null): string[] {
  const note = view?.population.injuredNote ?? null;
  return note === null ? [] : [note];
}

/** O evento é um herói que passou a servir ao feudo por promessa de uma carta. */
export function isHeroArrival(event: GameEvent): boolean {
  return ARRIVALS.includes(event.type);
}

/** O evento é um Mestre que chegou, com vaga ou à espera dela. */
export function isMasterArrival(event: GameEvent): boolean {
  return MASTERS.includes(event.type);
}

/** O evento é do Mercado ou da estrada: o aviso dele leva à aba Mercado. */
export function isMarketEvent(event: GameEvent): boolean {
  return MARKET.includes(event.type);
}

/** O evento é do Quartel: o aviso dele leva à aba Exército. */
export function isArmyEvent(event: GameEvent): boolean {
  return ARMY.includes(event.type);
}

/** O evento é da muralha ou de um tile de guerra: o aviso leva ao painel da Ameaça. */
export function isWallEvent(event: Pick<GameEvent, 'type'>): boolean {
  return WALL.includes(event.type);
}

/** O evento é do mapa ou de um posto avançado: o aviso leva à aba Mapa. */
export function isMapEvent(event: Pick<GameEvent, 'type'>): boolean {
  return MAP.includes(event.type);
}

/** O evento é do Ferreiro: o aviso dele leva ao painel do Ferreiro. */
export function isSmithyEvent(event: GameEvent): boolean {
  return SMITHY.includes(event.type);
}

/** O evento é da equipe (soldo, herói que chega ou parte): o aviso dele leva à aba Guilda. */
export function isGuildEvent(event: GameEvent): boolean {
  return GUILD.includes(event.type);
}

/**
 * O que o aviso do soldo em atraso diz além da frase da Crônica: os prazos das consequências,
 * com os números da visão (que chega antes dos eventos). A explicação inteira do servidor fica
 * na aba Guilda, aonde "Ver" leva: no aviso ela tomaria a tela. Sem atraso aberto na visão (ele
 * já fechou), nada.
 */
export function arrearsAhead(view: ViewState | null): string[] {
  const arrears = view?.guild.wage.arrears ?? null;
  if (arrears === null) {
    return [];
  }
  return arrearsDeadlines(arrears, 0).map((line) => `${line}.`);
}

/**
 * O que o aviso de um herói que chegou e o do atraso que fechou dizem além da frase da Crônica,
 * quando a boa notícia não é a história toda. O herói que chega: se o soldo dele já encontra o
 * atraso aberto, os prazos do atraso; se o ouro paga a equipe por menos do que o horizonte de
 * "Antes de partir", por quanto tempo. O atraso que fecha: se a próxima virada ainda cobra uma
 * partida (`wage.lingering`), quem parte e quando. Tudo é da visão, que chega antes dos
 * eventos; no caso comum, nada.
 */
export function wageAhead(event: GameEvent, view: ViewState | null): string[] {
  if (view === null) {
    return [];
  }
  if (event.type === 'wageArrearsEnded') {
    const lingering = lingeringLine(view.guild, 0);
    return lingering === null ? [] : [lingering];
  }
  if (event.type !== 'heroJoined') {
    return [];
  }
  if (view.guild.wage.arrears !== null) {
    return arrearsAhead(view);
  }
  const risk = wageRisk(view.guild, LEAVING_HORIZON_SECONDS);
  return risk === null ? [] : [wageRiskLine(risk)];
}

/**
 * O evento traz uma decisão à espera do jogador: uma carta nova do Conselho ou uma equipe que
 * chegou a uma encruzilhada.
 */
export function isDecision(event: GameEvent): boolean {
  return DECISIONS.includes(event.type);
}

/** O evento é a chegada de uma equipe a uma encruzilhada. */
export function isCrossroadsArrival(event: Pick<GameEvent, 'type'>): boolean {
  return event.type === CROSSROADS;
}

/** O evento fala de uma expedição que tem (ou pode ter) relatório: a volta e a perda da equipe. */
export function isExpeditionEnd(event: Pick<GameEvent, 'type'>): boolean {
  return event.type === 'expeditionReturned' || event.type === 'expeditionLost';
}

/**
 * O que o aviso da encruzilhada diz (GDD §13.5): qual expedição espera, o prazo real (e a hora
 * do relógio em que ele acaba: o aviso fica na tela, e "em 5 h" envelhece) e o que a Postura
 * faz sem resposta, na frase do servidor. Tudo é da visão, que chega antes dos eventos.
 */
export function crossroadsNotice(
  expedition: Expedition,
  when?: { now: number; timeZone?: string },
): { text: string; details: string[] } | null {
  const { crossroads } = expedition;
  if (crossroads === null) {
    return null;
  }
  const until =
    when === undefined
      ? null
      : clockDeadline(when.now, when.now + crossroads.decidesInSeconds * 1000, when.timeZone);
  return {
    text: `Encruzilhada em ${expedition.label}: ${crossroads.title}`,
    details: [
      `A equipe espera a sua palavra por ${formatApprox(crossroads.decidesInSeconds)}${until === null ? '' : `, até ${until}`}.`,
      crossroads.postureText,
    ],
  };
}

function wanted(
  event: GameEvent,
  level: NotificationLevel,
  season: string | null | undefined,
): boolean {
  if (level === 'silent') {
    return false;
  }
  if (isSeasonTurn(event)) {
    // Só a estação que está valendo é novidade.
    return season === undefined || season === null || event.data.season === season;
  }
  return (
    isEssential(event) ||
    isSiegeEvent(event) ||
    isRelief(event) ||
    isDecision(event) ||
    isWatchReport(event) ||
    isHeroArrival(event) ||
    isMasterArrival(event) ||
    (level === 'all' && INFORMATIVE.includes(event.type))
  );
}

/** O evento é um herói que ficou descontente com o soldo em atraso. */
export function isHeroDiscontent(event: Pick<GameEvent, 'type'>): boolean {
  return event.type === 'heroDiscontent';
}

/**
 * Os heróis que ficaram descontentes em um lote, ditos de uma vez: a virada do dia que cobra o
 * atraso marca todos juntos, um evento por herói. Um só sai com a frase da Crônica; vários, com
 * a contagem e uma linha para cada um, nas frases do servidor. `null` sem nenhum no lote.
 */
export function discontentNotice(batch: GameEvent[]): { text: string; details: string[] } | null {
  const [first, ...others] = batch.filter(isHeroDiscontent);
  if (first === undefined) {
    return null;
  }
  return others.length === 0
    ? { text: first.text, details: [] }
    : {
        text: `${others.length + 1} heróis ficaram descontentes.`,
        details: [first, ...others].map((event) => event.text),
      };
}

/** O evento é uma caravana emboscada. */
export function isCaravanAmbush(event: Pick<GameEvent, 'type'>): boolean {
  return event.type === 'caravanAmbushed';
}

/**
 * As caravanas emboscadas em um lote, ditas de uma vez: um salto longo com a aba ao fundo traz
 * mais de uma, e um aviso por caravana gastaria os três da hora. Uma só sai com a frase da
 * Crônica; várias, com a contagem e uma linha para cada uma, nas frases do servidor. `null`
 * sem nenhuma no lote.
 */
export function ambushNotice(batch: GameEvent[]): { text: string; details: string[] } | null {
  const [first, ...others] = batch.filter(isCaravanAmbush);
  if (first === undefined) {
    return null;
  }
  return others.length === 0
    ? { text: first.text, details: [] }
    : {
        text: `${others.length + 1} caravanas foram emboscadas.`,
        details: [first, ...others].map((event) => event.text),
      };
}

/** O evento é um herói que a equipe perdeu em uma expedição: ficou em cativeiro, ou não volta. */
export function isHeroLoss(event: Pick<GameEvent, 'type'>): boolean {
  return event.type === 'heroCaptured' || event.type === 'heroDied';
}

/** A expedição de uma perda; a perda sem expedição conhecida não se agrupa com nenhuma outra. */
const lossGroup = (event: GameEvent): string =>
  typeof event.data.expeditionId === 'string' ? event.data.expeditionId : `seq:${event.seq}`;

/**
 * Os heróis que uma mesma expedição perdeu, ditos de uma vez: um Desastre com dois ou três
 * capturados e mortos chega como um evento por herói, e um aviso por herói gastaria os três da
 * hora. `event` é a primeira perda daquela expedição no lote: sozinha, sai com a frase da
 * Crônica; com outras, com a contagem e uma linha para cada herói, nas frases do servidor.
 * `null` se `event` não é uma perda.
 */
export function lossNotice(
  event: GameEvent,
  batch: GameEvent[],
): { text: string; details: string[] } | null {
  if (!isHeroLoss(event)) {
    return null;
  }
  const group = batch.filter((entry) => isHeroLoss(entry) && lossGroup(entry) === lossGroup(event));
  return group.length <= 1
    ? { text: event.text, details: [] }
    : {
        text: `${group.length} heróis não voltaram da mesma expedição.`,
        details: group.map((entry) => entry.text),
      };
}

/**
 * Com pouco espaço: primeiro os alarmes do que se perdeu ou está para se perder (quem partiu, a
 * fome, o frio, a incursão, o atraso que abre); depois o alarme que só conta um estado (o herói
 * descontente: ele continua no feudo); depois as cartas novas, os alívios, a virada de estação,
 * o relato dos vigias e o herói que chegou; depois o resto.
 */
function rank(event: GameEvent): number {
  if (isEssential(event)) {
    return isHeroDiscontent(event) ? 1 : 0;
  }
  return isDecision(event) ||
    isRelief(event) ||
    isSeasonTurn(event) ||
    isWatchReport(event) ||
    isHeroArrival(event) ||
    isMasterArrival(event)
    ? 2
    : 3;
}

/** Quantos eventos sem aviso viram badge de novidade: as cartas novas ficam de fora. */
const badgeCount = (events: GameEvent[]) =>
  events.filter((event) => !isDecision(event) && event.type !== 'siegeWaveFought').length;

/**
 * Decide o que notificar (GDD §13.5): avisar o essencial, nunca incomodar. No máximo 3 por
 * hora; o que passa do limite, ou chega durante o silêncio de 2 horas, vira badge. No modo
 * discreto e no nível silencioso nada aparece, nem como badge.
 */
export function decideNotifications(input: PolicyInput): PolicyOutput {
  const history = input.history.filter((at) => input.now - at < HOUR_MS);
  // A incursão que o mesmo lote já conta como resolvida não tem mais o que avisar: o alarme dos
  // vigias sai de cena, e quem fala é o desfecho.
  const settled = new Set(input.events.filter(isRaidOutcome).map((event) => event.data.raidId));
  // Vários objetivos cumpridos de uma vez (o que o feudo já tinha feito conta quando o objetivo
  // aparece, e concluir um revela o seguinte) são uma notícia só: o primeiro fala por todos, e
  // os outros não gastam os avisos da hora nem entram no contador.
  const firstObjective = input.events.find(isObjectiveCompleted);
  // Os heróis que ficam descontentes na mesma virada também: um aviso por herói gastaria os
  // três da hora e esconderia quem partiu e a fome.
  const firstDiscontent = input.events.find(isHeroDiscontent);
  // E os heróis que uma mesma expedição perdeu: a primeira perda de cada expedição fala por
  // todas as dela (`lossNotice`). Continuam alarmes, na frente de tudo.
  const firstLosses = new Map<string, GameEvent>();
  for (const event of input.events) {
    if (isHeroLoss(event) && !firstLosses.has(lossGroup(event))) {
      firstLosses.set(lossGroup(event), event);
    }
  }
  // As emboscadas do mesmo lote também: a primeira fala por todas (`ambushNotice`).
  const firstAmbush = input.events.find(isCaravanAmbush);
  const candidates = input.events.filter(
    (event) =>
      wanted(event, input.level, input.season) &&
      !isCampAssaultDuplicate(event, input.events) &&
      input.unshown?.(event) !== true &&
      !(isRaidAlarm(event) && settled.has(event.data.raidId)) &&
      !(isObjectiveCompleted(event) && event !== firstObjective) &&
      !(isHeroDiscontent(event) && event !== firstDiscontent) &&
      !(isCaravanAmbush(event) && event !== firstAmbush) &&
      !(isHeroLoss(event) && firstLosses.get(lossGroup(event)) !== event),
  );
  if (input.discreetMode || candidates.length === 0) {
    return { show: [], badge: 0, history };
  }
  if (input.mutedUntil !== null && input.now < input.mutedUntil) {
    return { show: [], badge: badgeCount(candidates), history };
  }
  // Com pouco espaço, o essencial passa na frente. A ordenação é estável: dentro de cada grupo
  // vale a ordem em que as coisas aconteceram.
  const ordered = [...candidates].sort((a, b) => rank(a) - rank(b));
  // O alarme (o que tira algo do jogador) nunca é barrado pela cota gasta com outros avisos: o
  // histórico guarda só instantes, e quem está no limite de 3 por hora perderia a emboscada ou
  // a fome. Com a hora cheia, o primeiro alarme do lote ainda passa; o resto respeita a cota.
  const room = Math.max(0, MAX_NOTIFICATIONS_PER_HOUR - history.length);
  const show: GameEvent[] = [];
  const left: GameEvent[] = [];
  for (const event of ordered) {
    const limit = isEssential(event) ? Math.max(room, 1) : room;
    if (show.length < limit) {
      show.push(event);
    } else {
      left.push(event);
    }
  }
  return {
    show,
    badge: badgeCount(left),
    history: [...history, ...show.map(() => input.now)],
  };
}

/**
 * Com quanto tempo de antecedência a virada de estação é anunciada: uma hora de relógio. É
 * escolha de apresentação, não regra: o prazo (`calendar.nextSeason.secondsUntil`) já vem do
 * servidor em tempo real, em qualquer ritmo, e o app não converte nada.
 */
export const SEASON_WARNING_SECONDS = 60 * 60;

/** O aviso de que uma estação está para chegar. */
export type SeasonNotice = {
  /** O ano e a estação anunciada ("1:winter"): um aviso por virada, nunca dois. */
  key: string;
  /** Alerta quando a lenha da estação que vem não chega, ou a comida acaba nela; no resto, notícia. */
  kind: 'info' | 'warning';
  /** "Inverno à vista: chega em 1 h, às 21:40." */
  text: string;
  /** Uma frase para cada coisa que muda na virada, como o servidor as escreveu. */
  details: string[];
};

/**
 * O aviso de uma hora antes da virada (GDD §13.5), ou `null` enquanto ela está mais longe. Diz
 * o que muda com as frases de `calendar.nextSeason.changes` e, quando a estação que vem queima
 * lenha e a conta não fecha, ou quando a comida acaba nela, a conta do servidor, que é o que
 * pede uma ação. Não prevê sorteio nem promete nada: só repete o que a visão já traz.
 *
 * `when` é o instante em que a visão chegou e o fuso de quem joga: com eles o aviso diz também a
 * hora do relógio em que a estação vira. É só a soma do prazo, que já vem em tempo real, ao
 * relógio do navegador.
 */
export function seasonAhead(
  view: ViewState,
  when?: { now: number; timeZone?: string },
): SeasonNotice | null {
  const { year, nextSeason } = view.calendar;
  if (nextSeason.secondsUntil > SEASON_WARNING_SECONDS) {
    return null;
  }
  const short = nextSeason.firewood !== null && nextSeason.firewood.missing > 0;
  // A comida que acaba na estação que vem: a previsão do servidor, que atravessa a virada.
  const hungry = nextSeason.food != null && nextSeason.food.depletesInSeconds !== null;
  const clock =
    when === undefined ? null : clockTime(when.now + nextSeason.secondsUntil * 1000, when.timeZone);
  return {
    key: `${year}:${nextSeason.id}`,
    kind: short || hungry ? 'warning' : 'info',
    text:
      `${nextSeason.label} à vista: chega em ${formatDuration(nextSeason.secondsUntil)}` +
      `${clock === null ? '' : `, às ${clock}`}.`,
    details: [
      ...nextSeason.changes,
      ...(short && nextSeason.firewood ? [nextSeason.firewood.text] : []),
      ...(hungry && nextSeason.food ? [nextSeason.food.text] : []),
    ],
  };
}

/**
 * O que o aviso da virada diz além da frase da Crônica: as mesmas frases do aviso de uma hora
 * antes, guardadas de quando a estação ainda era a próxima (`remembered`). Sem elas (página
 * aberta depois da virada), a frase do que a estação de agora muda; e, se a visão já é de outra
 * estação, nada.
 */
export function seasonArrival(
  event: GameEvent,
  remembered: readonly string[] | undefined,
  view: ViewState | null,
): string[] {
  if (remembered !== undefined && remembered.length > 0) {
    return [...remembered];
  }
  return view !== null && view.calendar.season === event.data.season
    ? [view.calendar.seasonEffects]
    : [];
}

/**
 * Decide o destino de um aviso essencial que não nasce de um evento (o de uma hora antes da
 * virada), com as mesmas regras de `decideNotifications`: nada no nível silencioso e no modo
 * discreto; contador durante o silêncio de 2 horas e quando as 3 da hora já foram exibidas.
 */
export function decideNotice(input: Omit<PolicyInput, 'events' | 'season'>): {
  outcome: 'show' | 'badge' | 'skip';
  history: number[];
} {
  const history = input.history.filter((at) => input.now - at < HOUR_MS);
  if (input.level === 'silent' || input.discreetMode) {
    return { outcome: 'skip', history };
  }
  if (
    (input.mutedUntil !== null && input.now < input.mutedUntil) ||
    history.length >= MAX_NOTIFICATIONS_PER_HOUR
  ) {
    return { outcome: 'badge', history };
  }
  return { outcome: 'show', history: [...history, input.now] };
}
