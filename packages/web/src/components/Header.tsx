import type { ViewState } from '@lotg/protocol';

import { TabBanner } from '../art/TabBanner';
import { GameIcon } from '../art/GameIcon';
import { Crest } from '../art/Crest';
import { useArt } from '../art/mode';
import { firewoodRunsOutIn } from '../ui/format';
import {
  moraleEffect,
  moraleExplanation,
  moraleHurts,
  moraleIcon,
  moraleNextSummary,
  moraleTitle,
  moraleTrend,
} from '../ui/morale';
import { guildLines } from '../ui/guild';
import { INJURED_ICON } from '../ui/threat';
import { formatApprox, formatCountdown, formatNumber, remaining } from './format';
import { Explained, Icon } from './shared';
import { YearName, YearPlate } from './Years';

/**
 * A lareira, só no inverno: quanto queima por hora e, quando a lenha não chega até a estação
 * virar, em quanto tempo acaba; no frio, há quanto tempo ele dura. A conta inteira (o que falta,
 * o que a Serraria repõe) fica logo abaixo, na nota da lenha ou no aviso de frio. Os prazos são
 * aproximados e não descem com o relógio local: são os mesmos números da tabela de recursos e
 * da árvore, e mudam junto com eles.
 */
function Hearth(props: { view: ViewState }) {
  const { view } = props;
  const { winter } = view;
  if (winter === null) {
    return null;
  }
  const wood = view.resources.find((row) => row.id === 'wood')?.label.toLowerCase() ?? 'lenha';
  const runsOut = firewoodRunsOutIn(view);
  return (
    <p class="hearth">
      <GameIcon id={winter.cold === null ? 'hearth' : 'winter'} codicon="flame" /> Lareira:{' '}
      {formatNumber(winter.firewoodPerHour)} de {wood} por hora
      {winter.cold !== null ? (
        <span class="warning">
          {' '}
          · sem lenha, frio há {formatApprox(winter.cold.secondsElapsed)}
        </span>
      ) : runsOut !== null ? (
        <span class="warning">
          {' '}
          · {wood} acaba em {formatApprox(runsOut)}
        </span>
      ) : null}
    </p>
  );
}

/**
 * A moral (GDD §5.7): o número e a faixa, com o ícone da faixa, o que ela faz com a produção e,
 * quando a próxima virada do dia vai mudá-la, para onde. A explicação do número é a conta dessa
 * virada, termo a termo, com o prazo e o conselho do servidor; o painel "Moral" abre a mesma
 * conta em lista. Nada é dito só pela cor: a queda tem seta e verbo.
 */
function Morale(props: { morale: ViewState['morale']; elapsed: number }) {
  const { morale } = props;
  const effect = moraleEffect(morale);
  const next = moraleNextSummary(morale);
  const falling = moraleTrend(morale) === 'falling';
  return (
    <p class="morale">
      <span class={moraleHurts(morale) ? 'warning' : undefined}>
        <GameIcon id={morale.band} codicon={moraleIcon(morale.band)} />
      </span>{' '}
      <Explained why={moraleExplanation(morale, props.elapsed)}>{moraleTitle(morale)}</Explained>
      {effect === null ? null : `: ${effect}`}
      {next === null ? null : (
        <span class={falling ? 'warning' : 'muted'}>
          {' '}
          · <Icon name={falling ? 'arrow-down' : 'arrow-up'} /> na virada do dia, {next}
        </span>
      )}
    </p>
  );
}

/**
 * Os feridos de uma incursão (GDD §8.2), ao lado da população: quantos são, com a frase do
 * servidor como explicação (não trabalham até sarar; quem tinha ofício volta a ele sozinho), e a
 * contagem regressiva do próximo a sarar. Têm ícone e palavra próprios: nada é dito só pela cor.
 */
function Injured(props: { population: ViewState['population']; elapsed: number }) {
  const { injured, injuredNote, secondsToNextRecovery } = props.population;
  if (injured <= 0) {
    return null;
  }
  const label = `Feridos ${injured}`;
  return (
    <span class="population-injured">
      {' '}
      · <GameIcon id="injured" codicon={INJURED_ICON} />{' '}
      {injuredNote === null ? label : <Explained why={injuredNote}>{label}</Explained>}
      {secondsToNextRecovery === null ? null : (
        <span class="muted">
          {' '}
          (o próximo sara em {formatCountdown(remaining(secondsToNextRecovery, props.elapsed))})
        </span>
      )}
    </span>
  );
}

/**
 * Os heróis, ao lado da população (GDD §13.3: "Heróis 3"), quando há equipe: a explicação é o
 * soldo e por quanto tempo o ouro o paga, ou o atraso, nas frases da visão. Com o soldo em
 * atraso, o ícone e a palavra dizem isso: nada é dito só pela cor.
 */
function Heroes(props: { view: ViewState; elapsed: number }) {
  const { guild } = props.view;
  if (guild.heroes.length === 0) {
    return null;
  }
  return (
    <span class="population-heroes">
      {' '}
      ·{' '}
      <Explained why={guildLines(guild, props.elapsed).join(' ')}>
        Heróis {guild.heroes.length}
      </Explained>
      {guild.wage.arrears === null ? null : (
        <span class="warning">
          {' '}
          <Icon name="warning" /> soldo em atraso
        </span>
      )}
    </span>
  );
}

/** O cabeçalho da aba Feudo: nome, calendário, o que a estação muda, população e moral. */
export function Header(props: {
  view: ViewState;
  elapsed: number;
  /** O ícone da aba, na flâmula; sem ele (Hoje e Feudo têm o panorama), não há flâmula. */
  banner?: string;
  /** Em Hoje, a placa do ano com nome no vazio à direita. */
  plate?: boolean;
}) {
  const { view, elapsed } = props;
  const { calendar, population, settlement } = view;
  const { crest } = settlement;
  const art = useArt() && crest !== undefined;
  return (
    <header class={art ? 'header header-crest' : 'header'}>
      {art ? <Crest crest={crest} /> : null}
      {props.banner === undefined ? null : <TabBanner id={props.banner} crest={crest} />}
      <div class="title-row">
        <h1>{settlement.name}</h1>
        <p class="subtitle">
          Salão Nv{settlement.townHallLevel} · {calendar.seasonLabel}, dia {calendar.dayOfSeason} do
          Ano {calendar.year}
          <YearName view={view} />
          <span class="muted">
            {' '}
            · próximo dia em {formatCountdown(remaining(calendar.secondsToNextDay, elapsed))}
          </span>
        </p>
      </div>
      {/* Abaixo da linha do título: a placa flutua à direita e não pode quebrá-la. */}
      {props.plate ? <YearPlate view={view} /> : null}
      {/* O que a estação muda fica à vista, por extenso: é o porquê das taxas e dos prazos. */}
      <p class="season muted">{calendar.seasonEffects}</p>
      {crest === undefined ? null : (
        // Com o desenho à vista, a descrição é só para o leitor de tela.
        <p class={art ? 'sr-only' : 'season muted'}>Brasão: {crest.description}</p>
      )}
      <Hearth view={view} />
      <p class="population">
        Aldeões {population.villagers} ·{' '}
        <Explained why={population.breakdown}>
          Habitação {population.housed}/{population.capacity}
        </Explained>{' '}
        · Livres {population.free}
        {population.inTraining > 0 ? ` · A caminho ${population.inTraining}` : ''}
        {population.inTraining > 0 && population.secondsToNextRecruit !== null ? (
          <span class="muted">
            {' '}
            (próximo em {formatCountdown(remaining(population.secondsToNextRecruit, elapsed))})
          </span>
        ) : null}
        <Injured population={population} elapsed={elapsed} />
        <Heroes view={view} elapsed={elapsed} />
      </p>
      <Morale morale={view.morale} elapsed={elapsed} />
    </header>
  );
}
