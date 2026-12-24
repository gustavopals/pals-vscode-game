import type { GameEvent, ReturnReport, ReturnReportItem, ViewState } from '@lotg/protocol';
import type { ComponentChildren } from 'preact';

import { ACADEMY_ICON } from '../ui/academy';
import { BELL_ICON, BELL_SECTION } from '../ui/bell';
import { WorkSeal } from '../art/WorkSeal';
import { GameIcon } from '../art/GameIcon';
import {
  beforeLeaving,
  type LeavingItem,
  leavingItems,
  type LeavingSeverity,
} from '../game/beforeLeaving';
import {
  coveredTopics,
  currentBlocks,
  nextAhead,
  splitGates,
  topEvent,
} from '../game/returnReport';
import { cardDeadline, expiresSoon, nextAudience } from '../ui/council';
import { GATES_ICON } from '../ui/night';
import { CROSSROADS_ICON } from '../ui/expeditions';
import { hasMarket } from '../ui/market';
import {
  BOND_SECTION,
  bondStoryOf,
  isFirstDay,
  PROMISE_ICON,
  storiesOf,
  STORY_ICON,
  isLetter,
  LETTER_ICON,
  storyLine,
  todayRequests,
} from '../ui/memory';
import { CONSTRUCTIONS_SECTION, coveredByObjectives, isLearning } from '../ui/objectives';
import { moraleBurdened, moraleIcon, moraleSince } from '../ui/morale';
import { waveDeadline } from '../ui/siege';
import { hasVowOffer, isYearTurnVows } from '../ui/vows';
import type { Actions } from './actions';
import { formatAway, formatNumber, formatSigned } from './format';
import { ObjectivesPanel } from './ObjectivesPanel';
import { Icon } from './shared';
import { VowsPanel } from './VowsPanel';

/** Uma casa decimal: a soma de duas parcelas não mostra ruído de ponto flutuante. */
const tidy = (value: number) => Math.round(value * 10) / 10;

/** Uma parcela da conta: o número com sinal, ou um traço quando não houve nada. */
const part = (value: number, sign: 1 | -1) => (value === 0 ? '—' : formatSigned(sign * value));

/**
 * A moral no Relatório de Retorno (GDD §5.7): a faixa em que o feudo está e de onde ela veio.
 * Quem chegou e quem se foi está nos blocos, logo abaixo. Quando houve perda, a moral caiu ou
 * algo ainda pesa nela, o conselho do servidor (o que mais pesa e o que fazer) vem junto, com o
 * caminho para a conta inteira: nenhuma perda fica sem saída.
 */
function MoraleReport(props: { report: ReturnReport; view: ViewState; actions: Actions }) {
  const { morale, counts } = props.report;
  if (morale === undefined) {
    return null;
  }
  const lost = (counts.villagersLeft ?? 0) + (counts.villagersDeserted ?? 0) > 0;
  const fell = morale.before !== undefined && morale.value < morale.before.value;
  const { advice } = props.view.morale;
  const advise = advice !== null && (lost || fell || moraleBurdened(props.view.morale));
  return (
    <div class="morale-report">
      <p>
        <span class={fell ? 'warning' : undefined}>
          <GameIcon id={morale.band} codicon={moraleIcon(morale.band)} />
        </span>{' '}
        {moraleSince(morale)}
      </p>
      {advise ? (
        <p>
          {advice}{' '}
          <button
            type="button"
            class="link"
            onClick={() => props.actions.run('lords.openPanel', 'fief')}
          >
            Ver a moral
          </button>
        </p>
      ) : null}
    </div>
  );
}

/**
 * A urgência de um item de "Antes de partir" nunca é dita só pela cor: cada grau tem o seu
 * ícone e, para quem não vê o ícone, uma palavra antes da frase.
 */
const SEVERITY: Record<LeavingSeverity, { icon: string; word: string }> = {
  danger: { icon: 'error', word: 'Urgente' },
  warning: { icon: 'warning', word: 'Atenção' },
  info: { icon: 'info', word: 'Sugestão' },
};

/**
 * Um bloco do Relatório de Retorno (roadmap da v0.2, V2D-T4): o título com o ícone e a contagem,
 * e uma linha por item. O item que pede ação tem o desenho dos de "Antes de partir": o ícone e a
 * palavra da urgência, a frase e o botão ao lado, descrito pela frase para quem usa leitor de
 * tela (há mais de um "Decidir" na mesma lista). O que só conta uma boa notícia é uma linha de
 * texto. Sem ligação, os botões que dão ordens ficam desabilitados; o que navega continua.
 */
function ReportBlock(props: {
  id: string;
  icon: string;
  title: string;
  items: ReturnReportItem[];
  /** O que dizer quando o bloco está vazio: um bloco vazio também é notícia. */
  empty: ComponentChildren;
  online: boolean;
  actions: Actions;
}) {
  const { id, items } = props;
  return (
    <section class={`report-block report-${id}`} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>
        <Icon name={props.icon} /> {props.title}
        {items.length === 0 ? '' : ` (${items.length})`}
      </h3>
      {items.length === 0 ? (
        <p class="muted">{props.empty}</p>
      ) : (
        <ul class="report-items">
          {items.map((item, index) => {
            const { action } = item;
            if (action === undefined) {
              return (
                <li key={index} class="report-line">
                  {item.topic === 'construction' ? <WorkSeal /> : null}
                  {item.text}
                </li>
              );
            }
            // Sem urgência a dizer (a carta com prazo folgado), o ícone é o do assunto, sem a
            // palavra: "Sugestão" não é o que uma carta do conselho é.
            const severity = item.severity === undefined ? null : SEVERITY[item.severity];
            const line = `${id}-item-${index}`;
            return (
              <li key={index} class={`leaving-item leaving-${item.severity ?? 'info'}`}>
                <p id={line}>
                  <Icon name={severity?.icon ?? 'law'} />{' '}
                  {severity === null ? null : <span class="sr-only">{severity.word}: </span>}
                  {item.text}
                </p>
                <button
                  type="button"
                  class="secondary"
                  aria-describedby={line}
                  disabled={!props.online && action.command !== 'lords.openPanel'}
                  onClick={() => props.actions.run(action.command, action.arg)}
                >
                  {action.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Os itens de "Antes de partir", um por linha, com o botão que resolve ao lado. */
function LeavingList(props: { items: LeavingItem[]; online: boolean; actions: Actions }) {
  return (
    <ul class="leaving">
      {props.items.map((item) => (
        <li key={item.id} class={`leaving-item leaving-${item.severity}`}>
          <p>
            <Icon name={SEVERITY[item.severity].icon} />{' '}
            <span class="sr-only">{SEVERITY[item.severity].word}: </span>
            {item.text}
          </p>
          <button
            type="button"
            class="secondary"
            disabled={!props.online && item.command.id !== 'lords.openPanel'}
            onClick={() => props.actions.run(item.command.id, item.command.arg)}
          >
            {item.command.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * "Antes de partir" (GDD §2.3, passo 4): em até cinco linhas, o que vale resolver antes de
 * fechar a aba, cada uma com o botão que resolve. Quem escolhe os itens e escreve as frases é
 * `beforeLeaving`, só com o que o servidor mandou; aqui eles são desenhados. Sem ligação, os
 * botões que dão ordens ficam desabilitados, como no feudo; o que só navega continua valendo.
 *
 * Sem ligação a visão é a guardada, que pode ter horas: a seção diz que fala do último estado
 * conhecido, e a lista vazia não vira a garantia de que o feudo está preparado. Vazio e sem
 * ligação são estados diferentes, com frases e ícones diferentes.
 */
function BeforeLeaving(props: {
  showOffering?: boolean;
  view: ViewState;
  elapsed: number;
  online: boolean;
  busy?: ReadonlySet<string> | undefined;
  actions: Actions;
  /** Os assuntos que o Relatório de Retorno, logo acima, já trouxe com o botão que resolve. */
  skip?: readonly string[];
}) {
  const novice = isLearning(props.view);
  const skip = [...(props.skip ?? []), ...coveredByObjectives(props.view)];
  const items = beforeLeaving(props.view, skip, props.elapsed);
  // Tudo o que havia a preparar já está no relatório: a seção não diz "preparado" à toa.
  const reported = items.length === 0 && leavingItems(props.view).length > 0;
  const asks = todayRequests(props.view, props.elapsed);
  const offeringReminder =
    props.showOffering === true && asks.offering ? (props.view.offering?.reminder ?? null) : null;
  const promiseReminder = asks.promise ? (props.view.promise?.reminder ?? null) : null;
  if (novice && items.length === 0 && offeringReminder === null && promiseReminder === null) {
    // Só restava o que os objetivos, logo acima, já pedem: nem lista, nem "está preparado".
    return null;
  }
  return (
    <section aria-labelledby="leaving-title">
      <h2 id="leaving-title">Antes de partir</h2>
      {items.length > 0 ? null : reported ? (
        <p class="muted">
          <Icon name="arrow-up" /> O que há a preparar já está acima, com o botão que resolve.
        </p>
      ) : props.online ? (
        <p class="leaving-ready">
          <Icon name="pass" /> O feudo está preparado para a sua ausência.
        </p>
      ) : (
        <p class="leaving-stale">
          <Icon name="debug-disconnect" /> Sem ligação com o reino: este é o último estado conhecido
          do feudo. Nele não havia nada a preparar; confira de novo quando a ligação voltar.
        </p>
      )}
      {items.length === 0 ? null : (
        <>
          <p class="muted hint">
            {props.online
              ? 'O que vale resolver antes de sair, do mais urgente ao menos.'
              : 'Sem ligação com o reino: a lista e os prazos são os do último estado conhecido do feudo.'}
          </p>
          <LeavingList items={items} online={props.online} actions={props.actions} />
        </>
      )}
      {/* O que é só uma lembrança, sem urgência, vem depois do que o feudo pede. */}
      {promiseReminder === null ? null : (
        <div class="leaving-item leaving-info" data-testid="promise-reminder">
          <p>
            <Icon name={PROMISE_ICON} /> {promiseReminder}
          </p>
          <button
            type="button"
            class="secondary"
            disabled={!props.online || props.busy?.has('makePromise')}
            onClick={() => props.actions.run('lords.makePromise')}
          >
            Fazer a promessa…
          </button>
        </div>
      )}
      {offeringReminder === null ? null : (
        <div class="leaving-item leaving-info" data-testid="offering-reminder">
          <p>
            <Icon name="sparkle" /> {offeringReminder}
          </p>
          <button
            type="button"
            class="secondary"
            disabled={!props.online}
            onClick={() => props.actions.run('lords.makeOffering')}
          >
            Ver bênçãos
          </button>
        </div>
      )}
    </section>
  );
}

/**
 * "Decisões pendentes" (GDD §2.3, passo 2, e §13.3): uma linha por carta do Conselho à espera,
 * da que vence primeiro à que vence por último (é a ordem em que a visão as traz), com o prazo
 * em tempo real e o botão "Decidir", que leva à aba do Conselho, onde a carta se lê inteira. O
 * prazo que acaba antes de uma ausência comum ganha o sinal de aviso, com ícone e palavra.
 *
 * Sem nenhuma, a seção diz quando o conselho volta a se reunir, na frase do servidor. Sem
 * ligação, avisa que as cartas e os prazos são os do último estado conhecido.
 */
function PendingDecisions(props: {
  view: ViewState;
  elapsed: number;
  online: boolean;
  actions: Actions;
}) {
  const { view, elapsed } = props;
  const decisions = [...view.pendingDecisions].sort(
    (a, b) => Number(b.kind === 'siegeWave') - Number(a.kind === 'siegeWave'),
  );
  return (
    <section aria-labelledby="decisions-title">
      <h2 id="decisions-title">
        Decisões pendentes{decisions.length === 0 ? '' : ` (${decisions.length})`}
      </h2>
      {decisions.length === 0 ? (
        <p class="muted">
          Nenhuma por agora. {nextAudience(view.council, elapsed)}{' '}
          <button
            type="button"
            class="link"
            onClick={() => props.actions.run('lords.openPanel', 'council')}
          >
            Ver o Conselho
          </button>
        </p>
      ) : (
        <>
          {props.online ? null : (
            <p class="muted hint">
              Sem ligação com o reino: as cartas e os prazos são os do último estado conhecido do
              feudo.
            </p>
          )}
          <ul class="decisions">
            {decisions.map((decision) => {
              const soon = expiresSoon(decision, elapsed);
              // A encruzilhada de uma expedição diz o prazo e o que a Postura fará sem resposta,
              // na frase do servidor; "Escolher caminho" abre a lista das opções.
              const crossroads = decision.kind === 'crossroads';
              const siege = decision.kind === 'siegeWave';
              const posture = crossroads
                ? view.guild.expeditions.find((expedition) => expedition.id === decision.id)
                    ?.crossroads?.postureText
                : undefined;
              return (
                <li
                  key={decision.id}
                  class={soon ? 'leaving-item leaving-warning' : 'leaving-item leaving-info'}
                >
                  <p>
                    <Icon
                      name={
                        soon ? 'warning' : siege ? 'shield' : crossroads ? CROSSROADS_ICON : 'law'
                      }
                    />{' '}
                    {soon ? <span class="sr-only">Atenção: </span> : null}
                    {siege ? 'Cerco' : crossroads ? 'Guilda' : 'Conselho'}: “{decision.title}” ·{' '}
                    <span class="decision-deadline">
                      {siege ? waveDeadline(decision, elapsed) : cardDeadline(decision, elapsed)}
                    </span>
                    {posture === undefined ? null : <span class="muted">. {posture}</span>}
                  </p>
                  {siege ? (
                    <p class="muted">{decision.options.find((option) => option.selected)?.label}</p>
                  ) : null}
                  <button
                    type="button"
                    aria-label={`${siege ? 'Exército' : crossroads ? 'Escolher caminho' : 'Decidir'}: ${decision.title}`}
                    disabled={crossroads && !props.online}
                    onClick={() =>
                      siege
                        ? props.actions.run('lords.openPanel', 'siege')
                        : crossroads
                          ? props.actions.run('lords.chooseExpeditionPath', decision.id)
                          : props.actions.run('lords.openPanel', 'council')
                    }
                  >
                    {siege ? 'Exército' : crossroads ? 'Escolher caminho' : 'Decidir'}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

/**
 * A variação de estoque da ausência, parcela por parcela: antes + produção − gasto + recebido −
 * perdido = agora. Quando uma incursão levou algo, a conta ganha a parcela dela, "Levado", e
 * continua fechando; sem incursão com perdas a coluna não existe.
 */
function StockTable(props: {
  rows: ReturnReport['resources'];
  /** Houve soldo a pagar na ausência: a nota diz que ele entra no consumo do ouro. */
  wage: boolean;
  /** O Mercado está de pé: a venda no balcão e a carga da caravana saem do estoque como gasto. */
  market: boolean;
}) {
  const raided = props.rows.some((row) => (row.raided ?? 0) > 0);
  const rows = props.rows.map((row) => {
    const wasted = row.wasted ?? 0;
    // O que uma recompensa ou uma devolução perdeu por não caber: entra em
    // Recebido, que mostra o ganho inteiro, e já está no Perdido.
    const cut = row.cut ?? 0;
    // O que o feudo rendeu, já descontado o consumo: o que entrou no estoque
    // mais a produção que não coube. Assim a perda aparece como perda, e não
    // como produção que não houve; e o corte de uma recompensa, que nunca foi
    // produção, não entra aqui. O que uma incursão levou já foi somado de volta
    // por quem montou o relatório: saiu do estoque, mas foi produzido.
    const yielded = tidy((row.produced ?? row.delta) + Math.max(0, wasted - cut));
    const taken = row.raided ?? 0;
    return {
      row,
      cells: [
        { title: 'Antes', text: formatNumber(row.before) },
        {
          title: 'Produção',
          text: formatSigned(yielded),
          tone: yielded < 0 ? 'negative' : '',
        },
        { title: 'Gasto', text: part(row.spent ?? 0, -1) },
        { title: 'Recebido', text: part(tidy((row.received ?? 0) + cut), 1) },
        { title: 'Perdido', text: part(wasted, -1), tone: wasted > 0 ? 'warning' : '' },
        ...(raided
          ? [{ title: 'Levado', text: part(taken, -1), tone: taken > 0 ? 'warning' : '' }]
          : []),
        { title: 'Agora', text: formatNumber(row.after) },
      ],
    };
  });
  // No painel estreito some a coluna em que nada houve; se ainda não couber, a linha vira ficha.
  const titles = rows[0]?.cells.map((cell) => cell.title) ?? [];
  const empty = titles.map((_, index) => rows.every(({ cells }) => cells[index]?.text === '—'));
  const crowded = empty.filter((none) => !none).length > 5;
  const cellClass = (index: number, tone = '') =>
    ['num', tone, empty[index] === true ? 'report-empty' : ''].filter(Boolean).join(' ');
  return (
    <>
      <h3 id="stock-title">
        <GameIcon id="chest" codicon="package" /> O saldo dos estoques
      </h3>
      {/*
       * A variação de estoque não é produção: a conta fica aberta, parcela por parcela.
       * Antes + produção − gasto + recebido − perdido − levado = agora.
       */}
      <div class="table-box">
        <table
          class={`resources report${crowded ? ' report-crowded' : ''}`}
          role="table"
          aria-labelledby="stock-title"
        >
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">
                Recurso
              </th>
              {titles.map((title, index) => (
                <th key={title} scope="col" role="columnheader" class={cellClass(index)}>
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map(({ row, cells }) => (
              <tr key={row.id} role="row">
                <th scope="row" role="rowheader">
                  <GameIcon id={row.id} />
                  {row.label}
                </th>
                {cells.map((cell, index) => (
                  <td
                    key={cell.title}
                    role="cell"
                    class={cellClass(index, cell.tone)}
                    data-label={cell.title}
                  >
                    {cell.text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details class="report-legend">
        <summary>Como ler esta conta</summary>
        <p class="muted hint">
          Produção já desconta o que o feudo consumiu
          {props.wage
            ? ' (no ouro, o soldo dos heróis também: ele corre sozinho, não é gasto de uma ordem)'
            : ''}
          . Gasto e recebido vêm das ordens e dos acontecimentos da ausência
          {props.wage ? ': o trato de uma contratação e o custo de um festival estão em Gasto' : ''}
          .
          {props.market
            ? ' O que foi vendido no balcão do Mercado, ou seguiu na carga de uma caravana, também está em Gasto, e o ouro que rendeu, em Recebido.'
            : ''}{' '}
          Perdido é o que não coube no depósito e foi ao chão, da produção ou de uma recompensa.
          {raided ? ' Levado é o que as incursões e a Queda tiraram do estoque.' : ''}
        </p>
      </details>
    </>
  );
}

/**
 * O Relatório de Retorno (GDD §2.3, passo 1; roadmap da v0.2, V2D-T4): a ausência em uma leitura.
 * Primeiro o tempo fora e a moral; depois os três blocos, "O feudo prosperou", "O que exigiu um
 * preço" (cada perda com a próxima ação) e "Você ainda pode decidir"; por fim a conta dos
 * estoques e, para quem quer tudo, as linhas da Crônica da ausência, recolhidas.
 *
 * O que prosperou e o que custou são da ausência. O que ainda espera decisão e os botões das
 * perdas acompanham a visão de agora (`currentBlocks`): a carta respondida sai da lista.
 */
function Report(props: {
  report: ReturnReport;
  blocks: ReturnType<typeof currentBlocks>;
  view: ViewState;
  elapsed: number;
  online: boolean;
  actions: Actions;
}) {
  const { report, view, online, actions } = props;
  const { gates, blocks } = splitGates(props.blocks);
  const lines = report.highlights.length;
  return (
    <>
      <p>
        Você esteve fora por <strong>{formatAway(report.awaySeconds)}</strong>. O mundo andou{' '}
        {report.counts.daysPassed} {report.counts.daysPassed === 1 ? 'dia de jogo' : 'dias de jogo'}
        .
      </p>
      {gates.length === 0 ? null : (
        <section class="report-block report-gates" aria-labelledby="gates-title">
          <h3 id="gates-title">
            <Icon name={GATES_ICON} /> Portões fechados
          </h3>
          <ul class="report-items">
            {gates.map((line) => (
              <li key={line} class="report-line">
                {line}
              </li>
            ))}
          </ul>
        </section>
      )}
      <MoraleReport report={report} view={view} actions={actions} />
      <ReportBlock
        id="prospered"
        icon="pass"
        title="O feudo prosperou"
        items={blocks.prospered}
        empty="Nenhuma obra terminou e ninguém chegou desta vez."
        online={online}
        actions={actions}
      />
      <ReportBlock
        id="cost"
        icon="warning"
        title="O que exigiu um preço"
        items={blocks.cost}
        empty="Nada: a sua ausência não custou nada ao feudo."
        online={online}
        actions={actions}
      />
      <ReportBlock
        id="pending"
        icon="law"
        title="Você ainda pode decidir"
        items={blocks.pending}
        empty={
          <>
            Nada espera a sua decisão agora. {nextAudience(view.council, props.elapsed)}{' '}
            <button
              type="button"
              class="link"
              onClick={() => actions.run('lords.openPanel', 'council')}
            >
              Ver o Conselho
            </button>
          </>
        }
        online={online}
        actions={actions}
      />
      {online || blocks.pending.length + blocks.cost.length === 0 ? null : (
        <p class="muted hint">
          Sem ligação com o reino: as cartas, os prazos e os botões são os do último estado
          conhecido do feudo.
        </p>
      )}
      {report.resources.length === 0 ? (
        <p class="muted report-note">
          O jogo foi atualizado desde a sua última visita. Desta vez o relatório não compara os
          estoques: conta só o que aconteceu enquanto você esteve fora.
        </p>
      ) : (
        <StockTable
          rows={report.resources}
          market={hasMarket(view.market)}
          wage={
            view.guild.heroes.length > 0 ||
            [...blocks.prospered, ...blocks.cost].some(
              (item) => item.topic === 'wage' || item.topic === 'guild',
            )
          }
        />
      )}
      {lines === 0 ? null : (
        <details class="report-chronicle">
          <summary>
            A Crônica da ausência ({lines} {lines === 1 ? 'linha' : 'linhas'})
          </summary>
          <ul class="chronicle">
            {report.highlights.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>
        </details>
      )}
      <p class="report-end">
        <button type="button" class="link" onClick={() => actions.run('lords.markRead')}>
          Marcar como lido
        </button>
      </p>
    </>
  );
}

/**
 * Aba "Hoje": o Relatório de Retorno, as decisões pendentes, o que preparar antes de sair e os
 * objetivos em aberto (GDD §2.3 e §12.2). Quem volta de uma ausência lê primeiro o que aconteceu
 * e o que ainda pode decidir: com o relatório à vista, as cartas à espera estão no terceiro bloco
 * dele, e "Antes de partir" fica só com o que o relatório não trouxe. Sem relatório, as decisões
 * pendentes abrem a aba; sem nenhuma, "Antes de partir".
 *
 * Os objetivos vêm logo depois de "Antes de partir": primeiro o que o feudo pede hoje, depois o
 * que vale buscar a seguir, cada um com o botão que leva até lá. Nenhum deles obriga a nada. No
 * primeiro dia a ordem se inverte, e o relatório vazio e o Renome esperam: não houve visita antes.
 */
export function Today(props: {
  showOffering?: boolean;
  report: ReturnReport | null;
  /** O que chegou em uma ausência curta (`controller.missed`). */
  missed?: readonly GameEvent[] | undefined;
  view: ViewState;
  actions: Actions;
  /** Há ligação com o servidor; sem ela, os botões que dão ordens ficam desabilitados. */
  online?: boolean;
  /** Segundos desde que a visão chegou: os prazos das cartas descem com o relógio da página. */
  elapsed?: number;
  /** As ordens a caminho do servidor (`controller.guildOrders`). */
  busy?: ReadonlySet<string> | undefined;
  /** O jogador preferiu esperar pela próxima folha do sino. */
  bellWaiting?: boolean;
}) {
  const { report } = props;
  const online = props.online ?? true;
  const elapsed = props.elapsed ?? 0;
  const openVows = isYearTurnVows(props.view) && hasVowOffer(props.view);
  const vows = isYearTurnVows(props.view) ? (
    <VowsPanel
      view={props.view}
      elapsed={elapsed}
      disabled={!online}
      busy={props.busy}
      actions={props.actions}
    />
  ) : null;
  const blocks = report === null ? null : currentBlocks(report, props.view, elapsed);
  const covered = blocks === null ? [] : coveredTopics(blocks);
  // Quem volta com os lobos a caminho não os descobre três telas abaixo: o urgente abre a aba, e
  // "Antes de partir" fica com o resto.
  const urgent =
    report === null
      ? []
      : beforeLeaving(props.view, covered, elapsed).filter(({ severity }) => severity === 'danger');
  const leaving = (
    <BeforeLeaving
      showOffering={props.showOffering ?? false}
      view={props.view}
      elapsed={elapsed}
      online={online}
      busy={props.busy}
      actions={props.actions}
      skip={[...covered, ...urgent.map(({ id }) => id)]}
    />
  );
  const decisions = (
    <PendingDecisions view={props.view} elapsed={elapsed} online={online} actions={props.actions} />
  );
  const { yearProgress } = props.view;
  const objectives = (
    <>
      <ObjectivesPanel view={props.view} online={online} actions={props.actions} brief />
      {yearProgress && !isFirstDay(props.view) && (
        <p class="renown">
          Renome do Ano {yearProgress.year}: {yearProgress.score} até aqui.
          {yearProgress.previousScore !== null
            ? ` O ano passado fechou em ${yearProgress.previousScore}.`
            : null}{' '}
          {yearProgress.nextFeat}
        </p>
      )}
    </>
  );
  const stories = storiesOf(props.view);
  const letterFirst = stories[0] !== undefined && isLetter(stories[0]);
  // Uma lembrança não tem prazo: vem depois do que expira, sem sinal de alerta.
  const asks = todayRequests(props.view, elapsed, props.bellWaiting);
  const bond = asks.bond ? bondStoryOf(props.view) : null;
  const storyRow = (id: string, text: string, label: string, panel: string, icon = STORY_ICON) => (
    <div class="story-line" data-testid={id}>
      <p>
        <Icon name={icon} /> {text}
      </p>
      <button
        type="button"
        class="link"
        onClick={() => props.actions.run('lords.openPanel', panel)}
      >
        {label}
      </button>
    </div>
  );
  const story = (
    <>
      {asks.story
        ? letterFirst
          ? storyRow('story-line', storyLine(stories), 'Ler a carta', 'council', LETTER_ICON)
          : storyRow('story-line', storyLine(stories), 'Ouvir a lembrança', 'council')
        : null}
      {bond === null
        ? null
        : storyRow(
            'bond-line',
            `${bond.origin}: “${bond.title}”.`,
            'Ouvir a história',
            BOND_SECTION,
          )}
      {asks.academy && props.view.academy?.reminder
        ? props.view.academy.built
          ? storyRow(
              'academy-line',
              props.view.academy.reminder,
              'Ir à Academia',
              'academy',
              ACADEMY_ICON,
            )
          : storyRow(
              'academy-line',
              props.view.academy.reminder,
              'Ver as obras',
              CONSTRUCTIONS_SECTION,
              ACADEMY_ICON,
            )
        : null}
      {asks.bell && props.view.bell?.reminder
        ? storyRow(
            'bell-line',
            props.view.bell.reminder,
            'Abrir o caderno',
            BELL_SECTION,
            BELL_ICON,
          )
        : null}
    </>
  );
  const happened = report === null ? topEvent(props.missed ?? []) : null;
  const glance =
    happened === null ? null : (
      <section aria-labelledby="report-title" data-testid="short-return">
        <h2 id="report-title">Desde a sua última visita</h2>
        <p>{happened.text}</p>
        <p class="muted">{nextAhead(props.view, elapsed)}</p>
      </section>
    );
  // Uma decisão com prazo passa na frente do que preparar; a seção vazia fica no fim.
  const waiting = props.view.pendingDecisions.length > 0;
  const novice = isLearning(props.view);
  return (
    <div class="today">
      {report === null && waiting ? decisions : null}
      {urgent.length === 0 ? null : (
        <section aria-labelledby="urgent-title" data-testid="urgent">
          <h2 id="urgent-title">Não pode esperar</h2>
          <LeavingList items={urgent} online={online} actions={props.actions} />
        </section>
      )}
      {report === null && openVows ? vows : null}
      {report === null ? story : null}
      {glance}
      {report === null && novice ? objectives : null}
      {report === null ? leaving : null}
      {report === null && !novice ? objectives : null}
      {glance === null && (report !== null || !isFirstDay(props.view)) ? (
        <section aria-labelledby="report-title">
          <h2 id="report-title">Relatório de Retorno</h2>
          {report === null || blocks === null ? (
            <p class="muted">
              Nada de novo desde a sua última visita. {nextAhead(props.view, elapsed)} O relatório
              aparece quando você volta depois de quatro horas ou mais.
            </p>
          ) : (
            <Report
              report={report}
              blocks={blocks}
              view={props.view}
              elapsed={elapsed}
              online={online}
              actions={props.actions}
            />
          )}
        </section>
      ) : null}
      {report === null ? (openVows ? null : vows) : vows}
      {report === null ? null : story}
      {report === null ? null : leaving}
      {report === null ? null : objectives}
      {report === null && !waiting ? decisions : null}
      <button
        type="button"
        class="primary"
        onClick={() => props.actions.run('lords.openPanel', 'fief')}
      >
        Ir para o feudo
      </button>
    </div>
  );
}
