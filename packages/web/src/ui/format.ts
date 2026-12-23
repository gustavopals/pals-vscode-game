import type { ViewState } from '@lotg/protocol';

import type { Connection } from '../game/connection';

/** Número em pt-BR, com vírgula decimal e sem zeros à toa. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value);
}

/** Quanto tempo o jogador ficou fora: "5 horas", "2 dias e 3 horas". */
export function formatAway(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const days = Math.floor(hours / 24);
  const plural = (value: number, one: string, many: string) =>
    `${value} ${value === 1 ? one : many}`;
  if (days === 0) {
    return plural(Math.max(1, hours), 'hora', 'horas');
  }
  const rest = hours % 24;
  return rest === 0
    ? plural(days, 'dia', 'dias')
    : `${plural(days, 'dia', 'dias')} e ${plural(rest, 'hora', 'horas')}`;
}

/** Taxa com sinal: "+15/h", "−5/h", "0/h". */
export function formatRate(perHour: number): string {
  if (perHour === 0) {
    return '0/h';
  }
  return `${perHour > 0 ? '+' : '−'}${formatNumber(Math.abs(perHour))}/h`;
}

/**
 * Tempo restante como aparece na árvore e na barra de status: "00:42" (horas e minutos),
 * ou "2d 05h" a partir de um dia. Arredonda os minutos para cima: uma obra nunca mostra
 * 00:00 antes de terminar.
 */
export function formatRemaining(seconds: number): string {
  const minutes = Math.max(0, Math.ceil(seconds / 60));
  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  const pad = (value: number) => String(value).padStart(2, '0');
  if (days > 0) {
    return `${days}d ${pad(hours)}h`;
  }
  return `${pad(hours)}:${pad(minutes % 60)}`;
}

/**
 * Duração por extenso para custos e prazos: "40 s", "1 min 20 s", "5 min", "1 h 08 min", "8 h".
 * Abaixo de dez minutos os segundos aparecem: nos ritmos acelerados os prazos deixam de ser
 * minutos redondos, e "1 min" para uma obra de 1 min 20 s desmentiria a contagem regressiva.
 * Acima disso arredonda para cima: um prazo nunca é anunciado menor do que é.
 */
export function formatDuration(seconds: number): string {
  const total = Math.max(1, Math.ceil(seconds));
  if (total < 60) {
    return `${total} s`;
  }
  if (total < 600 && total % 60 !== 0) {
    return `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, '0')} s`;
  }
  const minutes = Math.ceil(total / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const rest = minutes % 60;
  return rest === 0
    ? `${Math.floor(minutes / 60)} h`
    : `${Math.floor(minutes / 60)} h ${String(rest).padStart(2, '0')} min`;
}

/**
 * O tempo que falta, no meio de uma frase: "10 h 24 min", "42 min" ou "2d 05h". "Cerco em 10:24" ao
 * lado de um relógio de minutos ("23:40") lia-se como dez minutos.
 */
export function formatLeft(seconds: number): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return minutes >= 24 * 60 ? formatRemaining(seconds) : formatDuration(minutes * 60);
}

/** Tempo aproximado, para o que não precisa de precisão: "37 h", "4 h", "25 min". */
export function formatApprox(seconds: number): string {
  const hours = seconds / 3600;
  if (hours >= 48) {
    return `${Math.floor(hours / 24)} dias`;
  }
  return hours >= 1 ? `${Math.floor(hours)} h` : `${Math.max(1, Math.round(seconds / 60))} min`;
}

/**
 * A hora do relógio de quem joga em que um prazo vence: "21:40". Um aviso fica na tela até ser
 * dispensado, e "em 59 min" envelhece; a hora, não. `null` se o fuso não for conhecido.
 */
export function clockTime(atMs: number, timeZone: string | undefined): string | null {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      // De 00 a 23: meia-noite e meia é "00:30", nunca "24:30".
      hourCycle: 'h23',
      ...(timeZone === undefined ? {} : { timeZone }),
    }).format(new Date(atMs));
  } catch {
    return null;
  }
}

/** O dia do calendário de um instante, no fuso de quem joga, contado em dias inteiros. */
function calendarDay(atMs: number, timeZone: string | undefined): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      ...(timeZone === undefined ? {} : { timeZone }),
    }).formatToParts(new Date(atMs));
    const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value);
    const day = Date.UTC(part('year'), part('month') - 1, part('day')) / 86_400_000;
    return Number.isFinite(day) ? day : null;
  } catch {
    return null;
  }
}

/**
 * Até quando vale um prazo que pode passar da meia-noite, no relógio de quem joga: "as 21:40"
 * (hoje) ou "amanhã às 08:20". `null` se o fuso não for conhecido ou se o prazo vai além de
 * amanhã: aí a hora sozinha enganaria.
 */
export function clockDeadline(
  nowMs: number,
  atMs: number,
  timeZone: string | undefined,
): string | null {
  const clock = clockTime(atMs, timeZone);
  const today = calendarDay(nowMs, timeZone);
  const day = calendarDay(atMs, timeZone);
  if (clock === null || today === null || day === null) {
    return null;
  }
  if (day === today) {
    return `as ${clock}`;
  }
  return day === today + 1 ? `amanhã às ${clock}` : null;
}

/** "80 madeira, 40 ouro". */
export function formatCost(cost: ReadonlyArray<{ amount: number; label: string }>): string {
  return cost
    .map((entry) => `${formatNumber(entry.amount)} ${entry.label.toLowerCase()}`)
    .join(', ');
}

/** Corta um texto longo com reticências. */
export function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

/** Segundos que faltam para um prazo, descontando o tempo desde que a visão chegou. */
export function remainingNow(secondsAtReceipt: number, elapsedSeconds: number): number {
  return Math.max(0, secondsAtReceipt - Math.max(0, Math.floor(elapsedSeconds)));
}

type ResourceRow = ViewState['resources'][number];

/**
 * Em quanto tempo um estoque acaba, ou `null` se ele não acaba. É o `depletesInSeconds` da
 * visão, com dois cuidados: esse prazo é a conta do estoque pela taxa de agora e não olha o
 * calendário. Na madeira do inverno, a lareira apaga quando a estação vira: com lenha para o
 * resto do inverno, "acaba em 4 dias" a um dia da primavera seria alarme falso, e quem olha o
 * calendário é a conta da lenha (`winter.firewood.missing`), feita pelo motor. Na comida, a
 * virada muda o que a Fazenda rende: do outro lado dela vale a previsão do motor (`foodAhead`).
 */
export function runsOutIn(view: ViewState, row: ResourceRow): number | null {
  if (row.id === 'wood' && view.winter !== null && view.winter.firewood.missing === 0) {
    return null;
  }
  const ahead = foodAhead(view, row);
  return ahead === null ? row.depletesInSeconds : ahead.depletesInSeconds;
}

/**
 * A previsão da comida da estação que vem, quando é ela que sabe o prazo. O `depletesInSeconds`
 * da linha é a conta pela taxa da estação de agora: enquanto ele cai antes da virada, vale. Sem
 * prazo (a comida cresce no outono) ou com o prazo do outro lado da virada (a Fazenda vai render
 * outra coisa), quem fez a conta atravessando a virada foi o servidor
 * (`calendar.nextSeason.food`). `null` quando vale a linha.
 */
function foodAhead(view: ViewState, row: ResourceRow): ViewState['calendar']['nextSeason']['food'] {
  const { food, secondsUntil } = view.calendar.nextSeason;
  if (row.id !== 'food' || food == null) {
    return null;
  }
  return row.depletesInSeconds === null || row.depletesInSeconds > secondsUntil ? food : null;
}

/**
 * Por que o prazo de `runsOutIn` não é o que a taxa de agora daria: a conta do servidor para a
 * estação que vem, em uma frase. `null` quando o prazo é o da linha, ou quando não há prazo.
 */
export function runsOutWhy(view: ViewState, row: ResourceRow): string | null {
  const ahead = foodAhead(view, row);
  return ahead === null || ahead.depletesInSeconds === null ? null : ahead.text;
}

/**
 * Abaixo disto, "cheio em" ganha destaque. É uma escolha de apresentação, não uma regra: é o
 * tamanho de uma ausência comum (GDD §2.3: nada exige voltar antes de 8 h), e o prazo já vem do
 * servidor em horas de relógio. Quem fica fora por menos do que isso não perde nada.
 */
export const FULL_SOON_SECONDS = 8 * 3600;

/**
 * Abaixo disto, o prazo de uma encruzilhada está **perto**: a folha ganha o sinal de aviso,
 * "Antes de partir" a trata como perigo e a barra de status a mostra mesmo com a fome, o frio
 * ou o soldo na linha. É escolha de apresentação, como `FULL_SOON_SECONDS`, e não regra: o
 * prazo já vem do servidor em tempo real. Não serve o limiar da ausência comum: o prazo inteiro
 * de uma encruzilhada é mais curto do que ela, e toda encruzilhada estaria "perto".
 */
export const CROSSROADS_NEAR_SECONDS = 60 * 60;

/** O depósito enche antes de uma ausência comum acabar: vale o destaque e a ação ao lado. */
export function fillsSoon(row: ResourceRow): boolean {
  return row.fullInSeconds !== null && row.fullInSeconds < FULL_SOON_SECONDS;
}

/** O depósito está cheio e a produção está indo ao chão. */
export function isWasting(row: ResourceRow): boolean {
  return row.full && row.wastingPerHour > 0;
}

/**
 * O limite de um recurso em poucas palavras, para a árvore (GDD §13.2): "⚠ cheio, perde 72/h",
 * "⚠ cheio em 4 h", "cheio em 37 h". O sinal acompanha o texto, nunca o substitui.
 * `null` quando não há o que dizer (sem limite, ou sem previsão de encher).
 */
export function storageAlert(row: ResourceRow): string | null {
  if (isWasting(row)) {
    return `⚠ cheio, perde ${formatNumber(row.wastingPerHour)}/h`;
  }
  if (row.full) {
    return 'cheio';
  }
  if (row.fullInSeconds === null) {
    return null;
  }
  return `${fillsSoon(row) ? '⚠ ' : ''}cheio em ${formatApprox(row.fullInSeconds)}`;
}

/**
 * O que dizer, em uma frase, de um recurso cujo depósito pede atenção; `null` para os outros.
 * Cheio, a frase é a do servidor (quanto vai ao chão por hora e o que fazer), com o que já se
 * perdeu desde a última virada do dia ao lado, para a perda ter tamanho. A menos de uma ausência
 * comum de encher, o lugar, o limite e o prazo.
 */
export function storageNotice(row: ResourceRow): string | null {
  if (row.full && row.fullNote !== null) {
    return row.wastedToday > 0
      ? `${row.fullNote} Hoje já se perderam ${formatNumber(row.wastedToday)}.`
      : row.fullNote;
  }
  if (fillsSoon(row) && row.fullInSeconds !== null && row.cap !== null) {
    const place = row.storageLabel ?? row.label;
    return `${place}: ${row.label.toLowerCase()} no limite de ${formatNumber(row.cap)} em ${formatApprox(row.fullInSeconds)}.`;
  }
  return null;
}

/**
 * De onde vem o limite, com o nome do lugar onde o recurso fica: "Despensa: 500 iniciais",
 * "Celeiro Nv2: 1.600". Os dois textos vêm do servidor; aqui só se evita dizer o nome duas vezes.
 */
export function capExplanation(row: ResourceRow): string | null {
  const { capBreakdown, storageLabel } = row;
  if (capBreakdown === null) {
    return null;
  }
  return storageLabel === null || capBreakdown.startsWith(storageLabel)
    ? capBreakdown
    : `${storageLabel}: ${capBreakdown}`;
}

type UpgradeRow = ViewState['constructions']['available'][number];

/** O edifício ainda não existe: a obra é erguê-lo, não melhorá-lo. */
export function isNewBuilding(upgrade: Pick<UpgradeRow, 'fromLevel'>): boolean {
  return upgrade.fromLevel === 0;
}

/** O nome de uma obra: "Fazenda Nv1 → Nv2" ou, para o que ainda não existe, "Construir: Celeiro". */
export function upgradeName(
  upgrade: Pick<UpgradeRow, 'label' | 'fromLevel' | 'targetLevel'>,
): string {
  return isNewBuilding(upgrade)
    ? `Construir: ${upgrade.label}`
    : `${upgrade.label} Nv${upgrade.fromLevel} → Nv${upgrade.targetLevel}`;
}

type Constructions = ViewState['constructions'];
type ActiveRow = NonNullable<Constructions['active']>;
type PlannedRow = Constructions['planned'][number];

/** As obras em curso, na ordem das filas abertas (GDD §6.3): nenhuma, uma ou duas. */
export function busyQueues(constructions: Constructions): ActiveRow[] {
  return constructions.queues.filter((queue) => queue !== null);
}

/** A obra em curso que termina primeiro; `null` com os pedreiros livres. */
export function soonestConstruction(constructions: Constructions): ActiveRow | null {
  return busyQueues(constructions).reduce<ActiveRow | null>(
    (soonest, queue) =>
      soonest === null || queue.secondsRemaining < soonest.secondsRemaining ? queue : soonest,
    null,
  );
}

/**
 * A primeira letra em maiúscula: as frases de espera do servidor vêm em minúscula e sem ponto,
 * prontas para o meio de uma linha.
 */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * O que uma obra planejada espera, como o servidor disse, com o prazo quando há um: "espera 15 de
 * ouro: em 1 h 51 min", "não cabe no Pátio: construa o Armazém". Sem espera, a obra já pode ser
 * iniciada. A frase e o prazo vêm prontos (GDD §6.3); aqui só se desconta o tempo desde a leitura.
 */
export function planWaiting(plan: Pick<PlannedRow, 'waiting'>, elapsedSeconds: number): string {
  const { waiting } = plan;
  if (waiting === null) {
    return 'pode começar agora';
  }
  return waiting.etaSeconds === null
    ? waiting.text
    : `${waiting.text}: em ${formatDuration(remainingNow(waiting.etaSeconds, elapsedSeconds))}`;
}

type RefundRow = ActiveRow['refund'][number];

/** "a", "a e b", "a, b e c". */
export function joinList(items: readonly string[]): string {
  return items.length <= 1
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

/** Como uma lista curta é escrita: "a, b, c" (árvore e diálogos) ou "a, b e c" (frases do painel). */
type ListStyle = 'commas' | 'sentence';

/**
 * O que o cancelamento de uma obra devolve, em duas partes: o que entra no estoque e o que não
 * cabe no depósito e se perderia. Cada parte é `null` quando não há nada a dizer. Os números são
 * os do servidor (GDD §5.5): o app não conhece a regra da devolução nem a dos limites.
 */
export function refundParts(
  refund: readonly RefundRow[],
  style: ListStyle = 'commas',
): { back: string | null; lost: string | null } {
  const list = (entries: ReadonlyArray<{ amount: number; label: string }>) => {
    const items = entries.map(
      (entry) => `${formatNumber(entry.amount)} ${entry.label.toLowerCase()}`,
    );
    if (items.length === 0) {
      return null;
    }
    return style === 'commas' ? items.join(', ') : joinList(items);
  };
  return {
    back: list(refund.filter((entry) => entry.amount > 0)),
    lost: list(
      refund
        .filter((entry) => entry.lost > 0)
        .map((entry) => ({ amount: entry.lost, label: entry.label })),
    ),
  };
}

/**
 * A devolução por extenso: "Cancelar devolve 30 madeira, 16 pedra. Não cabem no depósito e se
 * perderiam: 34 madeira." A abertura muda com o lugar ("Cancelar devolve", "Voltam", "Devolve").
 */
export function refundSentence(
  refund: readonly RefundRow[],
  lead: string,
  style: ListStyle = 'commas',
): string {
  const { back, lost } = refundParts(refund, style);
  const first = back === null ? 'Nada volta ao estoque.' : `${lead} ${back}.`;
  return lost === null ? first : `${first} Não cabem no depósito e se perderiam: ${lost}.`;
}

/** Em quanto tempo a lareira fica sem lenha; `null` fora do inverno, no frio ou com lenha que basta. */
export function firewoodRunsOutIn(view: ViewState): number | null {
  const wood = view.resources.find((row) => row.id === 'wood');
  return view.winter === null || wood === undefined ? null : runsOutIn(view, wood);
}

/** A formação que o feudo usa de Defesa, da visão; `null` sem nenhuma ativa. */
export const activeFormation = (
  army: ViewState['army'],
): ViewState['army']['formations'][number] | null =>
  army.formations.find((entry) => entry.isActive) ?? null;

/**
 * Há soldados e nenhuma Defesa ativa: o exército não guarda o feudo. É um aviso (nunca uma
 * decisão pendente, nem entra em `pendingDecisions`): nada vence por isso.
 */
export const lacksDefense = (army: ViewState['army']): boolean =>
  army.built && army.total > 0 && activeFormation(army) === null;

export type StatusBarInput = {
  view: ViewState | null;
  connection: Connection;
  discreetMode: boolean;
  signedIn: boolean;
  /** Segundos desde que `view` chegou do servidor, para a contagem regressiva local. */
  elapsedSeconds: number;
  /** Notificações que ficaram só como badge. */
  pending: number;
};

export type StatusBarOutput = {
  text: string;
  tooltip: string;
  /**
   * A aba a que o clique leva (um argumento de `lords.openPanel`); sem ela, vale a aba em que o
   * app abriria. `threat` é o painel da Ameaça, na aba Feudo: a página e o foco vão até ele.
   */
  target?: 'today' | 'fief' | 'council' | 'guild' | 'threat' | 'army' | 'siege';
  /** Fome, frio ou soldo em atraso: a linha ganha o destaque de aviso. */
  alarm?: boolean;
};

/** O assunto que toma a barra de status, e como ele aparece no título da aba do navegador. */
type StatusTopic = {
  /** A linha da barra, ainda sem o contador de novidades. */
  bar: StatusBarOutput;
  /** O mesmo assunto sem ícones, para o título da aba; `null` quando só há o nome do feudo. */
  title: string | null;
};

/**
 * O depósito que mais pede atenção: o que já está cheio e perde mais por hora; sem nenhum
 * perdendo, o que enche primeiro, se for antes de uma ausência comum (`FULL_SOON_SECONDS`).
 */
function mostPressingStorage(view: ViewState): ResourceRow | null {
  const wasting = view.resources.filter(isWasting);
  if (wasting.length > 0) {
    return wasting.reduce((worst, row) =>
      row.wastingPerHour > worst.wastingPerHour ? row : worst,
    );
  }
  return view.resources
    .filter(fillsSoon)
    .reduce<ResourceRow | null>(
      (soonest, row) =>
        soonest === null || (row.fullInSeconds ?? 0) < (soonest.fullInSeconds ?? 0) ? row : soonest,
      null,
    );
}

type PendingDecision = ViewState['pendingDecisions'][number];

/**
 * As cartas do Conselho à espera de resposta, na ordem da visão (do prazo mais curto ao mais
 * longo). `pendingDecisions` traz também as encruzilhadas de expedição desde o protocolo 3: o que
 * fala de carta, de audiência e da aba Conselho lê só estas.
 */
export function cardDecisions(
  view: Pick<ViewState, 'pendingDecisions'>,
): Array<Extract<PendingDecision, { kind: 'card' }>> {
  return view.pendingDecisions.filter((decision) => decision.kind === 'card');
}

/**
 * As expedições paradas em uma encruzilhada, na ordem da visão. Sem resposta, a Postura da
 * expedição decide no prazo. O que fala de equipe, de caminho e da aba Guilda lê só estas.
 */
export function crossroadsDecisions(
  view: Pick<ViewState, 'pendingDecisions'>,
): Array<Extract<PendingDecision, { kind: 'crossroads' }>> {
  return view.pendingDecisions.filter((decision) => decision.kind === 'crossroads');
}

/** "1 decisão pendente", "2 decisões pendentes". */
export function pendingDecisionsLabel(count: number): string {
  return `${count} ${count === 1 ? 'decisão pendente' : 'decisões pendentes'}`;
}

/**
 * O prazo de uma decisão, em tempo real: "expira em 14 h", "expira em 25 min". O prazo já vem do
 * servidor em horas de relógio, em qualquer ritmo; aqui só se desconta o tempo desde a leitura.
 * É o mesmo texto na aba do Conselho, na árvore, na aba Hoje e na barra de status.
 */
export function expiresIn(secondsAtReceipt: number, elapsedSeconds: number): string {
  const left = remainingNow(secondsAtReceipt, elapsedSeconds);
  return left <= 0 ? 'prazo encerrado' : `expira em ${formatApprox(left)}`;
}

/**
 * O assunto de maior prioridade do feudo (GDD §13.5; ADR 0016, item 8): incursão a caminho > fome
 * e frio > soldo em atraso > decisões pendentes > depósito cheio ou a menos de 8 h de encher > obra em andamento >
 * produção de comida. A fome e o frio têm cada um o seu ícone e o seu texto; juntos, dividem a
 * linha e a explicação traz os dois. Com duas obras em curso, aparece a que termina primeiro, e a
 * outra entra como "+1 obra".
 *
 * A incursão que os vigias avistaram passa na frente de tudo (o exemplo do GDD para esta linha é
 * "Cerco em 1d 03h"): é o único assunto com prazo curto que se resolve sozinho, no máximo a
 * antecedência que a Torre dá, e foi para vê-lo antes que o jogador a ergueu. A fome e o frio
 * duram horas e têm o aviso deles no alto das abas, que continua lá. Quando o ataque chega, a
 * linha volta ao assunto que estava. Não leva o destaque de alarme: a mesma linha anuncia o ataque
 * que a Paliçada vai segurar, e o app não sabe qual é qual; quem diz é a explicação, com o que o
 * ataque custa e o que a defesa faz a ele, nas frases do servidor.
 *
 * A fome e o frio passam na frente das decisões pendentes: o conselho traz cartas o tempo todo, e
 * quem não responde na hora tem quase sempre uma à espera; se ela tomasse a linha, o alarme da
 * fome nunca apareceria. A carta (e a encruzilhada) não se perde por isso: continua no contador
 * do título, no ícone do Feudo, na linha "Hoje" da árvore e na aba dela.
 *
 * As decisões pendentes são as cartas do Conselho e, desde a v0.3, as encruzilhadas de
 * expedição: a linha diz quantas esperam e o prazo da que vence primeiro, a explicação dá o
 * título e o prazo de cada uma, e o clique leva à aba da que vence primeiro (Conselho ou
 * Guilda). No título da aba do navegador elas
 * entram no contador, e não como assunto: "(1) Pedra Alta", ou "(1) Fome em Pedra Alta" quando
 * há fome.
 */
function statusTopic(view: ViewState, elapsedSeconds: number): StatusTopic {
  const topic = heldTopic(view, elapsedSeconds);
  return topic.bar.alarm === true || view.threat.incoming !== null
    ? withNearCrossroads(topic, view, elapsedSeconds)
    : topic;
}

/**
 * A encruzilhada ou decisão entre ondas de prazo perto (`CROSSROADS_NEAR_SECONDS`) não some atrás
 * do estado que segura a linha (a incursão, a fome, o frio, o soldo em atraso): divide a linha com ele.
 * São decisões com prazo curto que outra coisa toma pelo jogador em minutos, e um atraso de soldo que
 * dura horas as esconderia até o fim. A linha continua sendo a do estado, com o tom dele; a decisão
 * entra depois, com o ícone dela e o tempo que falta, e o clique passa a levar à aba correspondente
 * (Guilda para encruzilhada, Cerco no Exército para onda; menos na incursão, que mantém o clique para a defesa).
 * As cartas do Conselho não entram: o prazo delas é de um dia.
 */
function withNearCrossroads(
  topic: StatusTopic,
  view: ViewState,
  elapsedSeconds: number,
): StatusTopic {
  const [near] = view.pendingDecisions
    .filter((decision) => decision.kind === 'crossroads' || decision.kind === 'siegeWave')
    .map((decision) => ({
      decision,
      left: remainingNow(decision.expiresInSeconds, elapsedSeconds),
    }))
    .filter((entry) => entry.left > 0 && entry.left < CROSSROADS_NEAR_SECONDS)
    .sort((a, b) => a.left - b.left);
  if (near === undefined) {
    return topic;
  }
  const isCrossroads = near.decision.kind === 'crossroads';
  const icon = isCrossroads ? 'git-compare' : 'shield';
  const label = near.decision.kind === 'crossroads' ? 'encruzilhada' : `onda ${near.decision.wave}`;
  const where = isCrossroads
    ? 'A equipe espera na encruzilhada, na aba Guilda.'
    : 'A decisão entre ondas está na aba Exército.';
  return {
    ...topic,
    bar: {
      ...topic.bar,
      text: `${topic.bar.text} · $(${icon}) ${label}: ${formatApprox(near.left)}`,
      tooltip: `${topic.bar.tooltip} "${near.decision.title}": a espera acaba em ${formatApprox(near.left)}. ${where}`,
      // A incursão mantém o clique dela (a defesa tem prazo também); nos outros estados, a
      // escolha é o que vence primeiro, e o clique leva a ela.
      ...(topic.bar.alarm === true
        ? { target: isCrossroads ? ('guild' as const) : ('siege' as const) }
        : {}),
    },
  };
}

/** O assunto que segura a linha, sem a encruzilhada de prazo perto; ver `statusTopic`. */
function heldTopic(view: ViewState, elapsedSeconds: number): StatusTopic {
  const name = view.settlement.name;
  const { incoming } = view.threat;
  if (incoming !== null) {
    const due = `${incoming.enemyLabel} em ${formatApprox(remainingNow(incoming.inSeconds, elapsedSeconds))}`;
    return {
      bar: {
        text: `$(megaphone) ${due}`,
        tooltip: [
          `${name}: ${incoming.text}`,
          incoming.costText,
          incoming.defenseText,
          ...(incoming.outpostRiskText === undefined || incoming.outpostRiskText === ''
            ? []
            : [incoming.outpostRiskText]),
        ].join(' '),
        // O painel da Ameaça (`THREAT_SECTION`, em `ui/threat.ts`): é onde está a obra da defesa.
        target: 'threat',
      },
      title: `${due} · ${name}`,
    };
  }
  const cold = view.winter?.cold ?? null;
  if (view.famine !== null && cold !== null) {
    return {
      bar: {
        text: `$(warning) Fome e frio em ${name}`,
        tooltip: `${view.famine.text} ${cold.text}`,
        alarm: true,
      },
      title: `Fome e frio em ${name}`,
    };
  }
  if (view.famine !== null) {
    return {
      bar: { text: `$(warning) Fome em ${name}`, tooltip: view.famine.text, alarm: true },
      title: `Fome em ${name}`,
    };
  }
  if (cold !== null) {
    return {
      bar: { text: `$(flame) Frio em ${name}`, tooltip: cold.text, alarm: true },
      title: `Frio em ${name}`,
    };
  }
  // O soldo em atraso fica com a fome e o frio (GDD §9.1): tem prazo, custa heróis e não se
  // resolve sozinho. Os prazos são os da visão; a explicação é a frase do servidor.
  const { arrears } = view.guild.wage;
  if (arrears !== null) {
    const next =
      arrears.nextDepartureInSeconds !== null
        ? ` · um herói parte em ${formatApprox(remainingNow(arrears.nextDepartureInSeconds, elapsedSeconds))}`
        : arrears.discontentInSeconds !== null
          ? ` · descontentes em ${formatApprox(remainingNow(arrears.discontentInSeconds, elapsedSeconds))}`
          : '';
    return {
      bar: {
        text: `$(warning) Soldo em atraso${next}`,
        tooltip: `${name}: ${arrears.text}`,
        alarm: true,
        target: 'guild',
      },
      title: `Soldo em atraso em ${name}`,
    };
  }
  // A linha conta cartas, encruzilhadas e ondas do Cerco e leva à aba do menor prazo.
  const decisions = [...view.pendingDecisions].sort(
    (a, b) => a.expiresInSeconds - b.expiresInSeconds,
  );
  const soonest = decisions[0];
  if (soonest !== undefined) {
    const waveLeft = remainingNow(soonest.expiresInSeconds, elapsedSeconds);
    const waveDue =
      soonest.kind === 'siegeWave'
        ? waveLeft <= 0
          ? `onda ${soonest.wave} chegando`
          : `onda ${soonest.wave} em ${formatApprox(waveLeft)}`
        : null;
    const pending = pendingDecisionsLabel(decisions.length);
    const each = decisions.map(
      (decision) => `"${decision.title}" ${expiresIn(decision.expiresInSeconds, elapsedSeconds)}`,
    );
    const cards = cardDecisions(view).length;
    const crossroads = crossroadsDecisions(view).length;
    const siege = decisions.filter((decision) => decision.kind === 'siegeWave').length;
    const where = [
      ...(cards === 0
        ? []
        : [cards === 1 ? 'A carta espera na aba Conselho.' : 'As cartas esperam na aba Conselho.']),
      ...(crossroads === 0
        ? []
        : [
            crossroads === 1
              ? 'A equipe espera na encruzilhada, na aba Guilda.'
              : 'As equipes esperam na encruzilhada, na aba Guilda.',
          ]),
      ...(siege === 0 ? [] : ['A decisão entre ondas está na aba Exército.']),
    ];
    return {
      bar: {
        text: `$(${soonest.kind === 'card' ? 'law' : soonest.kind === 'siegeWave' ? 'shield' : 'git-compare'}) ${pending} · ${waveDue ?? expiresIn(soonest.expiresInSeconds, elapsedSeconds)}`,
        tooltip: `${name}: ${each.join('; ')}. ${where.join(' ')}`,
        target:
          soonest.kind === 'card' ? 'council' : soonest.kind === 'siegeWave' ? 'siege' : 'guild',
      },
      title: waveDue !== null ? `Cerco · ${waveDue} · ${name}` : null,
    };
  }
  if (view.siege !== null && view.siege.result === null) {
    if (view.siege.current > 0) {
      const text = `Cerco · ${view.siege.current} ${view.siege.current === 1 ? 'onda enfrentada' : 'ondas enfrentadas'}`;
      return {
        bar: {
          text: `$(shield) ${text}`,
          tooltip: `${name}: ${text}. Acompanhe na aba Exército.`,
          target: 'siege',
        },
        title: `${text} · ${name}`,
      };
    }
    const seconds = view.siege.scheduledInSeconds;
    const text = `Cerco em ${formatLeft(remainingNow(seconds, elapsedSeconds))}`;
    return {
      bar: {
        text: `$(shield) ${text}`,
        tooltip: `${name}: prepare o Plano de Batalha na aba Exército.`,
        target: 'siege',
      },
      title: `${text} · ${name}`,
    };
  }
  // Soldados sem Defesa ativa: um aviso, abaixo das decisões e acima do depósito. Nada vence.
  if (lacksDefense(view.army)) {
    return {
      bar: {
        text: '$(organization) Sem Defesa ativa',
        tooltip: `${name}: ${formatNumber(view.army.total)} ${view.army.total === 1 ? 'soldado' : 'soldados'} sem formação de Defesa. Ative uma na aba Exército.`,
        target: 'army',
      },
      title: null,
    };
  }
  const storage = mostPressingStorage(view);
  if (storage !== null) {
    const state = isWasting(storage)
      ? `cheio, perde ${formatNumber(storage.wastingPerHour)}/h`
      : `cheio em ${formatApprox(storage.fullInSeconds ?? 0)}`;
    // A explicação fala de todos os depósitos em alerta, não só do que tomou a linha.
    const notices = view.resources.map(storageNotice).filter((line) => line !== null);
    return {
      bar: {
        text: `$(archive) ${storage.label}: ${state}`,
        tooltip: notices.length > 0 ? notices.join(' ') : `${name}: ${storage.label} ${state}`,
        target: 'fief',
      },
      title: `${storage.label}: ${state} · ${name}`,
    };
  }
  // Com duas filas, a linha fala da obra que termina primeiro e conta as outras.
  const active = soonestConstruction(view.constructions);
  if (active !== null) {
    const others = busyQueues(view.constructions).length - 1;
    const remaining = formatRemaining(remainingNow(active.secondsRemaining, elapsedSeconds));
    const work = `${active.label} Nv${active.targetLevel} · ${remaining}`;
    return {
      bar: {
        text: `$(tools) ${work}${others > 0 ? ` · +${others} ${others === 1 ? 'obra' : 'obras'}` : ''}`,
        tooltip:
          others > 0 ? `${name}: ${others + 1} obras em andamento` : `${name}: obra em andamento`,
      },
      title: `${work} · ${name}`,
    };
  }
  const food = view.resources.find((row) => row.id === 'food');
  const rate =
    food === undefined ? '' : ` · ${formatRate(food.perHour).replace('/h', '')} comida/h`;
  return {
    bar: { text: `$(home) ${name}${rate}`, tooltip: food?.breakdown ?? name },
    title: null,
  };
}

/**
 * A linha da barra de status: uma linha, uma prioridade (GDD §13.5). Sem ligação passa na frente
 * de tudo (o estado guardado pode estar velho, e a incursão dele pode já ter passado); depois
 * vale o assunto de `statusTopic`, com o contador de novidades ao lado. No modo discreto, só um
 * contador.
 */
export function statusBar(input: StatusBarInput): StatusBarOutput {
  const { view, connection } = input;
  if (!input.signedIn || connection.kind === 'unauthenticated') {
    return { text: '$(home) Lords of the Guild', tooltip: 'Jogar agora' };
  }
  if (input.discreetMode) {
    // Só um contador: quem olha por cima do ombro não vê um jogo. É o da obra que termina
    // primeiro ou, sem obra, o da próxima virada do dia.
    const active = view === null ? null : soonestConstruction(view.constructions);
    const seconds = remainingNow(
      active?.secondsRemaining ?? view?.calendar.secondsToNextDay ?? 0,
      input.elapsedSeconds,
    );
    return {
      text: `$(circle-filled) ${formatRemaining(seconds)}`,
      tooltip: 'Lords of the Guild · modo discreto',
    };
  }
  if (connection.kind === 'offline') {
    return {
      text: '$(debug-disconnect) Sem ligação com o reino',
      tooltip: 'O mundo continua andando. Seus comandos voltam quando a ligação voltar.',
    };
  }
  if (view === null) {
    return { text: '$(home) Lords of the Guild', tooltip: 'Abrir o feudo' };
  }
  const { bar } = statusTopic(view, input.elapsedSeconds);
  const bell = input.pending > 0 ? ` · $(bell) ${input.pending}` : '';
  return { ...bar, text: `${bar.text}${bell}` };
}

export type TextPart = { icon: string } | { text: string };

/** Separa um texto com ícones no formato `$(nome)` em pedaços, para desenhar os codicons. */
export function splitIcons(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let rest = text;
  for (;;) {
    const match = /\$\(([a-z0-9-]+)\)/.exec(rest);
    if (match === null) {
      break;
    }
    const before = rest.slice(0, match.index).trim();
    if (before !== '') {
      parts.push({ text: before });
    }
    parts.push({ icon: match[1] ?? '' });
    rest = rest.slice(match.index + match[0].length);
  }
  if (rest.trim() !== '') {
    parts.push({ text: rest.trim() });
  }
  return parts;
}

/** O texto de uma linha com ícones, sem eles. */
export function stripIcons(text: string): string {
  return splitIcons(text)
    .map((part) => ('text' in part ? part.text : ''))
    .filter((part) => part !== '')
    .join(' ');
}

const APP_TITLE = 'Lords of the Guild';

/**
 * O título da aba do navegador: é o que se vê com a aba em segundo plano. Na frente, quantas
 * coisas esperam o jogador: as novidades e as decisões pendentes, somadas ("(1) Pedra Alta").
 * Depois, o mesmo assunto que toma a barra de status (fome e frio, depósito a encher, obra) e o
 * nome do feudo; a carta à espera não tira a fome nem o frio daqui: "(1) Fome em Pedra Alta". Sem
 * ligação o estado guardado pode estar velho: fica só o nome, e as decisões dele não entram no
 * contador. No modo discreto, só um contador de tempo.
 */
export function documentTitle(input: StatusBarInput): string {
  if (!input.signedIn || input.view === null) {
    return APP_TITLE;
  }
  if (input.discreetMode) {
    return stripIcons(statusBar(input).text);
  }
  const online = input.connection.kind === 'online';
  const waiting = input.pending + (online ? input.view.pendingDecisions.length : 0);
  const news = waiting > 0 ? `(${waiting}) ` : '';
  const name = input.view.settlement.name;
  const topic = online ? statusTopic(input.view, input.elapsedSeconds).title : null;
  return `${news}${topic ?? name} · ${APP_TITLE}`;
}

/**
 * O texto sem caracteres de controle, quebras de linha nem marcas de direção: o que vem de fora
 * (um link, um nome) e vai para uma linha só. `lineBreaks` os troca por espaço em vez de cortá-los.
 */
export function stripControl(value: string, lineBreaks = false): string {
  return Array.from(value)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      const control =
        code <= 0x1f ||
        (code >= 0x7f && code <= 0x9f) ||
        code === 0x2028 ||
        code === 0x2029 ||
        code === 0x200e ||
        code === 0x200f ||
        (code >= 0x202a && code <= 0x202e) ||
        (code >= 0x2066 && code <= 0x2069);
      return control ? (lineBreaks ? ' ' : '') : char;
    })
    .join('');
}
