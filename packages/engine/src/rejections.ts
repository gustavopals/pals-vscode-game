import {
  firstNightTexts,
  academyTexts,
  bellTexts,
  bondTexts,
  offerings,
  postNames,
  promiseTexts,
  storyTexts,
} from '@lotg/content';
import {
  mapTexts,
  balance,
  vowTexts,
  relicTexts,
  buildings,
  campaignTexts,
  expeditionModels,
  siegeTexts,
  PRODUCTION_BUILDING_IDS,
  type ResourceAmounts,
} from '@lotg/content';

import { joinList, thousands } from './format';
import type { Rejection, RejectionCode } from './types';
import { positiveEntries } from './units';

type RejectionParams = {
  label?: string;
  /** O sujeito de `label` é plural ("As Habitações"): o verbo da recusa o acompanha. */
  plural?: boolean;
  level?: number;
  count?: number;
  missing?: ResourceAmounts;
  /** O recurso de que a recusa fala, em minúscula: "madeira". */
  resource?: string;
  /** Quanto a obra pede desse recurso e quanto o depósito guarda, em unidades. */
  amount?: number;
  capacity?: number;
  /** O que fazer para a recusa deixar de valer, sem ponto final. */
  remedy?: string;
  /** Uma frase inteira a mais, depois da recusa: o porquê de um teto que é só desta versão. */
  note?: string | undefined;
  /** A recusa fala de uma encruzilhada de expedição, e não de uma carta do Conselho. */
  crossroads?: boolean;
};

/** "40 madeira e 10 pedra". */
export function describeAmounts(amounts: ResourceAmounts): string {
  return joinList(
    positiveEntries(amounts).map(
      ([id, amount]) => `${amount} ${balance.resources[id].label.toLowerCase()}`,
    ),
  );
}

/** "está" ou "estão": o verbo das recusas cujo sujeito é um edifício. */
const is = (plural = false): string => (plural ? 'estão' : 'está');

const { nameMinLength, nameMaxLength } = balance.settlement;
const { maxPerOrder, maxQueue } = balance.recruitment;
const { townHall } = buildings;

/** "a Fazenda, a Serraria, a Pedreira e a Mina de Ouro": onde um Mestre pode trabalhar. */
const PRODUCTION_PLACES = joinList(
  PRODUCTION_BUILDING_IDS.map((id) => `${buildings[id].article} ${buildings[id].label}`),
);

/** "A segunda fila abre com o Salão do Senhor Nv4.": o que destrava a fila que falta. */
export const SECOND_QUEUE_OPENS = `A segunda fila abre com ${townHall.article} ${townHall.label} Nv${balance.construction.secondQueueTownHallLevel}.`;

// Motivos de recusa em pt-BR: chegam à interface exatamente como estão aqui.
const messages: Record<RejectionCode, (params: RejectionParams) => string> = {
  HEX_NOT_EXPLORED: () => mapTexts.hexNotExplored,
  NOT_CLAIMABLE: () => mapTexts.notClaimable,
  INVALID_OUTPOST_NAME: () => postNames.hint,
  OUTPOST_MISSING: () => postNames.missing,
  SANCTUARY_HIDDEN: () => offerings.errors.SANCTUARY_HIDDEN,
  ALTAR_CLOSED: () => offerings.errors.ALTAR_CLOSED,
  OFFERING_YEAR: () => offerings.errors.OFFERING_YEAR,
  ALREADY_OFFERED: () => offerings.errors.ALREADY_OFFERED,
  OFFERING_LATE: () => offerings.errors.OFFERING_LATE,
  BLESSING_REPEATED: () => offerings.errors.BLESSING_REPEATED,
  VIGIL_ENDED: () => offerings.errors.VIGIL_ENDED,
  INVALID_BLESSING: () => offerings.errors.INVALID_BLESSING,
  STORY_NOT_OPEN: () => storyTexts.errors.STORY_NOT_OPEN,
  FIRST_NIGHT_NOT_OPEN: () => firstNightTexts.errors.FIRST_NIGHT_NOT_OPEN,
  FIRST_NIGHT_ANSWERED: () => firstNightTexts.errors.FIRST_NIGHT_ANSWERED,
  PROMISE_YEAR: () => promiseTexts.errors.PROMISE_YEAR,
  PROMISE_CLOSED: () => promiseTexts.errors.PROMISE_CLOSED,
  ALREADY_PROMISED: () => promiseTexts.errors.ALREADY_PROMISED,
  INVALID_PROMISE: () => promiseTexts.errors.INVALID_PROMISE,
  BOND_NOT_OPEN: () => bondTexts.errors.BOND_NOT_OPEN,
  BELL_NOT_OPEN: () => bellTexts.errors.BELL_NOT_OPEN,
  BELL_NOT_READY: () => bellTexts.errors.BELL_NOT_READY,
  ACADEMY_YEAR: ({ count = 0 }) => academyTexts.errors.ACADEMY_YEAR.replace('{ano}', String(count)),
  ACADEMY_REQUIRED: () => academyTexts.errors.ACADEMY_REQUIRED,
  INVALID_LESSON: () => academyTexts.errors.INVALID_LESSON,
  LESSON_UNDERWAY: () => academyTexts.errors.LESSON_UNDERWAY,
  LESSON_NOT_UNDERWAY: () => academyTexts.errors.LESSON_NOT_UNDERWAY,
  LESSONS_SPENT: () => academyTexts.errors.LESSONS_SPENT,
  LESSON_IN_USE: () => academyTexts.errors.LESSON_IN_USE,
  LESSON_VOW: () => academyTexts.errors.LESSON_VOW,
  WINTER_POT: () => academyTexts.errors.WINTER_POT,
  COMPANY_CUSTOM: () => academyTexts.errors.COMPANY_CUSTOM,
  COMPANY_SEASON: () => academyTexts.errors.COMPANY_SEASON,
  COMPANY_SIEGE: () => academyTexts.errors.COMPANY_SIEGE,
  COMPANY_HIRED: () => academyTexts.errors.COMPANY_HIRED,
  OUTPOST_LIMIT: () => mapTexts.outpostLimit.replace('{limite}', String(balance.outposts.limit)),
  OUTPOST_NOT_DAMAGED: () => mapTexts.outpostNotDamaged,
  VOWS_CLOSED: () => vowTexts.closed,
  VOW_UNAVAILABLE: () => vowTexts.unavailable,
  CHAPEL_REQUIRED: () => relicTexts.chapelRequired,
  RELIC_NOT_FOUND: () => relicTexts.notFound,
  NO_RELIC_SLOT: () => relicTexts.noSlot,
  RELIC_ALREADY_PLACED: () => relicTexts.alreadyPlaced,
  RELIC_NOT_PLACED: () => relicTexts.notPlaced,
  SIEGE_NOT_SCHEDULED: () => siegeTexts.notScheduled,
  SIEGE_STARTED: () => siegeTexts.started,
  INVALID_WAVE: () => siegeTexts.invalidWave,
  NO_WAVE_DECISION: () => siegeTexts.noDecision,
  MILITIA_NOT_ALLOWED: () => siegeTexts.militiaNotAllowed,
  MILITIA_ACTIVE: () => siegeTexts.militiaActive,
  INVALID_MILITIA_AMOUNT: () => siegeTexts.militiaAmount,
  NO_MILITIA_SLOT: () => siegeTexts.militiaNoSlot,
  INVALID_VIGIL: () => 'Escolha uma hora de 0 a 23 e um fuso que o servidor consiga resolver.',
  UNKNOWN_COMMAND: () => 'O feudo não conhece essa ordem.',
  INVALID_BUILDING: () => 'Esse edifício não existe no feudo.',
  INVALID_WORKERS: () =>
    'Só edifícios produtivos recebem trabalhadores, em número inteiro e não negativo.',
  NOT_ENOUGH_VILLAGERS: ({ count = 0, note }) =>
    note !== undefined
      ? `${note} ${count === 1 ? 'Só 1 aldeão pode ir' : `Só ${count} aldeões podem ir`}.`
      : count === 1
        ? 'Só há 1 aldeão livre para esse ofício.'
        : `Só há ${count} aldeões livres para esse ofício.`,
  ALREADY_UPGRADING: ({ label, plural }) => `${label} já ${is(plural)} em obras.`,
  // Todas as filas abertas têm obra, e não há mais fila para abrir.
  QUEUE_BUSY: () => 'Os pedreiros já estão ocupados: não há fila de obras livre.',
  // A fila que existe está ocupada e a segunda ainda não abriu: a frase diz o que a abre.
  QUEUE_LOCKED: () => `Os pedreiros já estão ocupados com outra obra. ${SECOND_QUEUE_OPENS}`,
  // `note` é a frase do conteúdo para o teto que é só desta versão do jogo (a Torre de Vigia).
  MAX_LEVEL: ({ label, plural, note }) =>
    `${label} já ${is(plural)} no nível máximo.${note === undefined ? '' : ` ${note}`}`,
  // `label` é o edifício que falta melhorar, com artigo; quase sempre, o Salão.
  GATE_LOCKED: ({ label = `${townHall.article} ${townHall.label}`, level }) =>
    `Melhore antes ${label} para o nível ${level}.`,
  // `label` é o depósito, com artigo: "o Armazém", ou "o Pátio" antes de ele existir.
  EXCEEDS_STORAGE: ({ amount = 0, resource, label, capacity = 0, remedy }) =>
    `A obra pede ${thousands(amount)} de ${resource} e ${label} só guarda ${thousands(capacity)}: ${
      remedy ?? 'não há como juntar tanto'
    }.`,
  INSUFFICIENT_RESOURCES: ({ missing = {} }) => `Faltam ${describeAmounts(missing)}.`,
  NOT_IN_CONSTRUCTION: ({ label, plural }) => `${label} não ${is(plural)} em obras.`,
  ALREADY_PLANNED: ({ label, plural }) => `${label} já ${is(plural)} na lista de obras planejadas.`,
  NOT_PLANNED: ({ label, plural }) => `${label} não ${is(plural)} na lista de obras planejadas.`,
  // A ordem dizia um nível e a obra da vez já é outra (a tela estava atrasada, ou outra aba
  // passou na frente). `label` é o edifício com "de": "das Habitações"; `level`, o nível de agora.
  STALE_LEVEL: ({ label = 'desse edifício', level }) =>
    `Essa ordem ficou para trás: a obra ${label} agora é ${
      level === undefined ? 'a de outro nível' : `a do nível ${level}`
    }. Confira a lista e peça de novo.`,
  INVALID_QUANTITY: ({ count = maxPerOrder }) => `Recrute de 1 a ${count} aldeões por ordem.`,
  FAMINE: () => 'Ninguém se junta a um feudo com fome. Ponha comida na mesa primeiro.',
  RECRUIT_QUEUE_FULL: ({ count = 0, capacity = maxQueue }) =>
    count === 0
      ? `Já há ${capacity} aldeões a caminho. Espere algum chegar.`
      : `Só ${count === 1 ? 'cabe' : 'cabem'} mais ${count} na fila de recrutamento.`,
  HOUSING_FULL: ({ count = 0 }) =>
    count === 0
      ? 'Não há vaga nas Habitações. Melhore as Habitações ou o Salão.'
      : `Só há vaga para mais ${count} nas Habitações.`,
  INVALID_NAME: () => `O nome do feudo deve ter de ${nameMinLength} a ${nameMaxLength} caracteres.`,
  // O Conselho (GDD §7.1). A carta saiu da mesa: foi respondida (em outra aba, por exemplo).
  CARD_NOT_PENDING: () =>
    'Essa carta já saiu da mesa do conselho: a decisão sobre ela já foi tomada.',
  // O prazo acabou e o conselho aplicou a opção da dificuldade: a Crônica diz qual.
  CARD_EXPIRED: () =>
    'O prazo dessa carta acabou e o conselho decidiu sozinho. A Crônica conta o que foi feito.',
  // `label` é o título da carta, ou o da encruzilhada.
  INVALID_OPTION: ({ label, crossroads }) =>
    crossroads === true
      ? `A encruzilhada "${label}" não tem esse caminho.`
      : label === undefined
        ? 'Essa carta não tem essa opção.'
        : `A carta "${label}" não tem essa opção.`,
  // `remedy` é o que a opção exige, sem ponto: "requer o Celeiro", "requer um Guerreiro na equipe".
  OPTION_LOCKED: ({ remedy = 'falta o que ela exige', crossroads }) =>
    crossroads === true
      ? `Esse caminho está fora do alcance da equipe: ${remedy}.`
      : `Essa opção ainda está fora do alcance do feudo: ${remedy}.`,
  // Os heróis (GDD §9.1). O herói da ordem já não serve ao feudo: partiu sem soldo, ou foi
  // dispensado em outra aba.
  HERO_NOT_FOUND: () => 'Esse herói já não está a serviço do feudo.',
  // A Taverna (GDD §6.1 e §9.1). `label` é o edifício com artigo; `remedy`, o que o abre.
  TAVERN_REQUIRED: ({ label = 'a Taverna', remedy }) =>
    `Erga ${label} primeiro${remedy === undefined ? '' : `: ${remedy}`}.`,
  // O candidato saiu na troca da lista, ou já foi contratado (em outra aba, por exemplo).
  OFFER_GONE: () =>
    'Esse candidato já não está na Taverna: a lista trocou, ou ele já foi contratado.',
  // `label` é a Taverna com o nível ("Taverna Nv1"); `count`, quantos heróis ela abriga.
  HERO_LIMIT: ({ label = 'Taverna', count = 0, remedy }) =>
    `A ${label} abriga ${count === 1 ? '1 herói' : `${count} heróis`}, e o feudo já ${count === 1 ? 'o' : 'os'} tem${
      remedy === undefined ? '' : `: ${remedy}`
    }.`,
  // `label` é a estação de agora, com "em": "no Verão".
  FESTIVAL_ALREADY_HELD: ({ label }) =>
    `Um festival por estação: ${label ?? 'nesta'} o feudo já festejou.`,
  // As expedições (GDD §9.2). `label` é o nome do herói que está fora do feudo.
  // `remedy` é o que espera por ele: a dispensa, por padrão; o arsenal, em uma ordem de equipar.
  // `note` é a frase inteira, para o herói que está no feudo mas comanda a Defesa ativa.
  HERO_BUSY: ({ label = 'Esse herói', remedy = 'a dispensa espera a volta', note }) =>
    note !== undefined ? note : `${label} está fora do feudo: ${remedy}.`,
  // `label` é o edifício com artigo; `remedy`, o que o abre.
  GUILD_REQUIRED: ({ label = 'a Guilda dos Aventureiros', remedy }) =>
    `Erga ${label} primeiro${remedy === undefined ? '' : `: ${remedy}`}.`,
  // `label` é a Guilda com o nível ("Guilda dos Aventureiros Nv1"); `count`, quantas ela sustenta.
  EXPEDITION_LIMIT: ({ label = 'Guilda dos Aventureiros', count = 0, remedy }) =>
    `A ${label} sustenta ${count === 1 ? '1 expedição' : `${count} expedições`} por vez${
      remedy === undefined ? '' : `: ${remedy}`
    }.`,
  // `remedy` é o que abre o destino, sem ponto: "pede a Guilda dos Aventureiros no nível 3".
  EXPEDITION_LOCKED: ({ remedy = 'a Guilda não conhece esse caminho' }) =>
    `Esse destino ainda não está ao alcance do feudo: ${remedy}.`,
  // `label` é o nome do herói; `remedy`, o motivo: "já está em expedição", "já escolta uma
  // caravana". Vale para a expedição e para a escolta de uma caravana.
  // `note`, quando há, troca "partir" por outro verbo: "comandar", na nomeação para uma formação.
  HERO_UNAVAILABLE: ({ label = 'Esse herói', remedy = 'está fora do feudo', note }) =>
    `${label} não pode ${note ?? 'partir'} agora: ${remedy}.`,
  // `label` é o destino; `remedy`, o que falta: "vai 1 herói", "falta um Mago".
  TEAM_INVALID: ({ label, remedy = 'escolha quem vai' }) =>
    `Essa equipe não serve${label === undefined ? '' : ` para ${label}`}: ${remedy}.`,
  // A expedição já voltou, ou nunca parou em uma encruzilhada.
  EXPEDITION_NOT_WAITING: () => 'Essa expedição não espera ordem em uma encruzilhada.',
  // O prazo acabou e a Postura decidiu, ou a ordem já tinha sido dada (em outra aba, por exemplo).
  CROSSROADS_DECIDED: () =>
    'Essa encruzilhada já foi decidida, e a equipe seguiu caminho. A Crônica conta por onde.',
  // O equipamento (GDD §9.1; ADR 0018, decisão 15).
  ITEM_NOT_FOUND: ({ note }) =>
    `Esse item já não está no arsenal do feudo.${note === undefined ? '' : ` ${note}`}`,
  // `label` é o nome do herói.
  WRONG_SLOT: ({ label = 'Esse herói' }) => `${label} não leva nada nesse espaço.`,
  // `count` é o teto do arsenal.
  INVENTORY_FULL: ({ count = 0 }) =>
    `O arsenal guarda ${count} itens e está cheio: equipe outro herói com o que sobra antes de devolver mais um.`,
  // O Mercado (GDD §5.9; ADR 0018, decisão 16). `label` é o edifício com artigo; `remedy`, o
  // que o abre.
  MARKET_REQUIRED: ({ label = 'o Mercado', remedy }) =>
    `Erga ${label} primeiro${remedy === undefined ? '' : `: ${remedy}`}.`,
  // `note` é a frase inteira de quando o que está errado não é a quantidade (o recurso que o
  // Mercado não negocia, o sentido que não é compra nem venda).
  INVALID_AMOUNT: ({ note, count }) =>
    note ??
    (count === undefined
      ? 'Negocie um número inteiro de unidades, a partir de 1.'
      : `Forje um número inteiro de armas, de 1 a ${count}.`),
  // O dia de jogo virou entre a tela e a ordem: a visão que vem junto traz o preço de hoje.
  PRICE_CHANGED: () =>
    'O dia virou e o preço do Mercado mudou: confira o preço de hoje e peça de novo.',
  // `label` é o Mercado com o nível ("Mercado Nv1"); `count`, o volume do dia por recurso;
  // `amount`, o que ainda cabe hoje; `resource`, o recurso em minúscula.
  DAILY_VOLUME_EXCEEDED: ({ label = 'Mercado', count = 0, amount = 0, resource = 'recurso' }) =>
    `O ${label} negocia ${thousands(count)} de ${resource} por dia, entre compras e vendas: ${
      amount === 0
        ? 'hoje não cabe mais nada. O volume volta na virada do dia'
        : `hoje ${amount === 1 ? 'ainda cabe 1 unidade' : `ainda cabem ${thousands(amount)}`}`
    }.`,
  // `label` é o depósito, com artigo: "o Armazém"; `capacity`, o que ele guarda; `amount`, o
  // que ainda cabe. A compra que não cabe é recusada inteira.
  STORAGE_FULL: ({ label = 'o depósito', capacity = 0, amount = 0, resource = 'recurso' }) =>
    `A compra não cabe: ${label} guarda ${thousands(capacity)} de ${resource}, e ${
      amount === 0
        ? 'está cheio'
        : `só ${amount === 1 ? 'cabe mais 1 unidade' : `cabem mais ${thousands(amount)}`}`
    }.`,
  // As caravanas (GDD §5.9; ADR 0018, decisão 17). `label` é o Mercado com artigo; `level`, o
  // nível que as caravanas pedem; `count`, o nível do Mercado do feudo (0 sem ele).
  MARKET_LEVEL_REQUIRED: ({ label = 'o Mercado', level = 0, count = 0 }) =>
    `As caravanas pedem ${label} no nível ${level}: ${
      count === 0 ? 'o feudo ainda não o tem' : `o do feudo está no nível ${count}`
    }.`,
  // `label` é o Mercado com o nível ("Mercado Nv2"); `count`, quantas caravanas ele mantém na
  // estrada; `remedy`, o que mantém mais uma: "no nível 4, 2 caravanas".
  CARAVAN_LIMIT: ({ label = 'Mercado', count = 0, remedy }) =>
    `O ${label} mantém ${count === 1 ? '1 caravana' : `${count} caravanas`} na estrada por vez: espere a chegada${
      remedy === undefined ? '' : `, ou amplie o Mercado (${remedy})`
    }.`,
  MASTER_NOT_FOUND: () => 'Esse Mestre não está no feudo.',
  // `label` é o Mestre, com o tratamento: "Mestre Odo".
  MASTER_WAITING: ({ label = 'Esse Mestre' }) =>
    `${label} ainda espera uma vaga nas casas: só recebe ofício depois de entrar no feudo.`,
  // `label` é o edifício, com artigo e maiúscula ("A Pedreira"); `remedy`, quem já trabalha nele.
  BUILDING_HAS_MASTER: ({ label = 'Esse edifício', remedy = 'um Mestre' }) =>
    `${label} já tem ${remedy}: cabe um Mestre por edifício, e o bônus não soma.`,
  // `remedy` só vem quando o Salão ainda não chegou ao nível que o Ferreiro pede.
  SMITHY_REQUIRED: ({ remedy }) =>
    `Erga ${buildings.smithy.article} ${buildings.smithy.label} primeiro${remedy === undefined ? '.' : `: ${remedy}.`}`,
  FORGE_BUSY: () =>
    'A forja já está ocupada: espere o trabalho terminar (um lote de armas também pode ser cancelado).',
  NOT_FORGING: ({ note }) => note ?? 'Não há lote na forja para cancelar.',
  // `note` é o resto da frase: o Salão que o Quartel ainda espera, quando é o caso.
  BARRACKS_REQUIRED: ({ note = '' }) =>
    `Erga ${buildings.barracks.article} ${buildings.barracks.label} primeiro: é nele que se treinam soldados.${note}`,
  TRAINING_BUSY: () =>
    'O Quartel já tem um lote em treino: espere ele terminar, ou cancele para pôr outro.',
  ARMY_LIMIT: ({ count = 0, level = 0, capacity = balance.army.capPerLevel }) =>
    count === 0
      ? `O Quartel Nv${level} já está cheio: o limite é ${capacity} soldados por nível.`
      : `O Quartel Nv${level} só comporta mais ${count}: o limite é ${capacity} soldados por nível.`,
  NOT_ENOUGH_WEAPONS: ({ count = 0 }) =>
    count === 1
      ? 'Falta 1 arma: o Ferreiro a forja.'
      : `Faltam ${count} armas: o Ferreiro as forja.`,
  NOT_TRAINING: () => 'Não há lote em treino para cancelar.',
  TRAINING_CHANGED: () =>
    'O lote em treino mudou desde que você o viu: nada foi cancelado. Confira o lote de agora.',
  INVALID_UNIT: () => 'Essa unidade não existe no Quartel.',
  NOT_ENOUGH_SOLDIERS: ({ count = 0 }) =>
    count === 0
      ? 'Não há soldados dessa unidade.'
      : `Só há ${count} ${count === 1 ? 'soldado' : 'soldados'} dessa unidade.`,
  // As formações salvas (GDD §10.8; ADR 0019, decisões 8 e 9).
  FORMATION_NOT_FOUND: () => 'Essa formação não está entre as salvas.',
  FORMATIONS_CAP: ({ count = 0 }) =>
    `O feudo já guarda ${count} formações: apague uma antes de salvar outra.`,
  // `note` é o que está errado, em uma frase.
  INVALID_FORMATION: ({ note = 'A formação não serve.' }) => note,
  FORMATION_ACTIVE: () =>
    'Essa é a Defesa ativa: marque outra formação, ou nenhuma, antes de apagá-la.',
  FORMATION_IN_CAMPAIGN: () => campaignTexts.formationInCampaign,
  // A muralha (V4E-T1): o reparo pede a Paliçada erguida, alguma ala ferida e nenhum reparo em
  // curso.
  WALL_REQUIRED: () => 'Sem Paliçada não há muralha para reparar.',
  WALL_INTACT: ({ label = 'A muralha' }) => `${label} está inteira: não há o que reparar.`,
  WALL_REPAIRING: () => 'Os pedreiros já estão na muralha: espere o reparo em curso terminar.',
  // O item já está inteiro: não há o que reparar.
  ITEM_INTACT: ({ label = 'Esse item' }) =>
    `${label} está inteiro: o ferreiro não tem o que reparar.`,
  // Com `label`, é um edifício produtivo que ainda não foi erguido.
  NOT_A_PRODUCTION_BUILDING: ({ label }) =>
    label === undefined
      ? `Um Mestre só trabalha em edifício produtivo: ${PRODUCTION_PLACES}.`
      : `${label}: esse edifício ainda não foi erguido, e o Mestre não tem onde trabalhar.`,
  // A Sabotagem da Fortaleza (V4F-T1; GDD §9.5).
  ARMY_AWAY: () => campaignTexts.armyAway,
  CAMP_NOT_FOUND: () => campaignTexts.noCamp,
  NO_SOLDIERS: () => campaignTexts.noSoldiers,
  SABOTAGE_SEASON: () => 'A sabotagem da Fortaleza só pode ser feita durante o outono.',
  SABOTAGE_LIMIT: ({ count = balance.horde.sabotage.maxPerYear }) =>
    `A Fortaleza só pode ser sabotada até ${count} vezes por ano.`,
  TEAM_SIZE: ({
    count = expeditionModels.find((model) => model.id === 'sabotage')!.requires.teamMin,
  }) => `A sabotagem da Fortaleza pede uma equipe de exatamente ${count} heróis.`,
};

export function reject(code: RejectionCode, params: RejectionParams = {}): Rejection {
  return { code, message: messages[code](params) };
}
