import type { StatsResponse, ViewState } from '@lotg/protocol';

import { TabBanner } from '../art/TabBanner';
import { GameIcon } from '../art/GameIcon';
import type { Loadable } from '../app/controller';
import { BellPanel } from '../components/BellPanel';
import { NeighborsPanel } from '../components/Neighbors';
import { PromisePanel } from '../components/PromisePanel';
import { YearPanel } from '../components/Years';
import { FeatSeals } from '../components/FeatSeals';
import { kingdomFeats } from '../ui/feats';
import { CrestNiche, type CrestPieces } from '../art/Crest';
import { useArt } from '../art/mode';
import type { Actions } from '../components/actions';
import { Icon } from '../components/shared';
import { SeasonCard, type SeasonCardProps } from '../components/SeasonCard';
import {
  fiefFacts,
  gapBefore,
  kingdomTiles,
  medal,
  ordinal,
  positionText,
  updatedText,
  whole,
} from '../ui/kingdom';

/** O ranking de ouro: posição, nome do feudo e ouro; a linha do jogador vem destacada e dita. */
function Ranking(props: { stats: StatsResponse }) {
  const { stats } = props;
  if (stats.ranking.length === 0) {
    return <p class="muted">Nenhum feudo no ranking ainda.</p>;
  }
  return (
    <table class="ranking" aria-label="Ranking de ouro">
      <thead>
        <tr>
          <th scope="col" class="num ranking-position">
            #
          </th>
          <th scope="col">Feudo</th>
          <th scope="col" class="num">
            Ouro
          </th>
        </tr>
      </thead>
      <tbody>
        {stats.ranking.map((entry, index) => {
          const icon = medal(entry.position);
          return [
            gapBefore(stats, index) ? (
              <tr key={`gap-${entry.position}`} class="ranking-gap" aria-hidden="true">
                <td colSpan={3}>⋯</td>
              </tr>
            ) : null,
            <tr
              key={entry.position}
              class={entry.mine ? 'ranking-mine' : undefined}
              aria-current={entry.mine ? 'true' : undefined}
            >
              <td class="num ranking-position">
                {icon === null ? null : (
                  <span class={`ranking-medal ranking-medal-${entry.position}`}>
                    <Icon name={icon} />
                  </span>
                )}
                {ordinal(entry.position)}
              </td>
              <th scope="row" class="ranking-name">
                {entry.settlementName}
                {entry.mine ? <span class="ranking-you"> (seu feudo)</span> : null}
              </th>
              <td class="num">{whole(entry.gold)}</td>
            </tr>,
          ];
        })}
      </tbody>
    </table>
  );
}

function Totals(props: { stats: StatsResponse }) {
  return (
    <ul class="kingdom-tiles" aria-label="Totais do reino">
      {kingdomTiles(props.stats.kingdom).map((tile) => (
        <li key={tile.id} class="kingdom-tile">
          <span class="kingdom-tile-label">
            <GameIcon id={tile.art} codicon={tile.icon} /> {tile.label}
          </span>
          <span class="kingdom-tile-value">{tile.value}</span>
          <span class="kingdom-tile-hint">{tile.hint}</span>
        </li>
      ))}
    </ul>
  );
}

/** O feudo do jogador pelo nome e pelo brasão, que a visão traz em peças. */
function FiefCrest(props: { name: string; crest: CrestPieces }) {
  return (
    <div class="kingdom-crest" data-testid="kingdom-crest">
      {useArt() ? <CrestNiche crest={props.crest} /> : null}
      <div>
        <p class="kingdom-fief-name">{props.name}</p>
        <p class="muted">Brasão: {props.crest.description}</p>
      </div>
    </div>
  );
}

function Mine(props: { stats: StatsResponse; crest: CrestPieces | undefined; actions: Actions }) {
  const { stats, actions } = props;
  const fief = stats.me.fief;
  return (
    <section aria-labelledby="kingdom-mine">
      <h2 id="kingdom-mine">
        <GameIcon id="fief" codicon="person" /> Minhas estatísticas
      </h2>
      <p>
        <GameIcon id="chronicle" codicon="book" /> Legado da conta ·{' '}
        <strong>{whole(stats.me.legacy)} pontos</strong>
      </p>
      <p class="kingdom-position">
        {stats.me.position === null || !stats.me.listed ? null : (
          <span class="kingdom-position-badge">{ordinal(stats.me.position)}</span>
        )}
        <span>{positionText(stats)}</span>
      </p>
      {fief === null ? null : (
        <>
          {props.crest === undefined ? (
            <p class="kingdom-fief-name">{fief.settlementName}</p>
          ) : (
            <FiefCrest name={fief.settlementName} crest={props.crest} />
          )}
          <dl class="kingdom-facts">
            {fiefFacts(fief).map((fact) => (
              <div key={fact.id} class="kingdom-fact">
                <dt>
                  <GameIcon id={fact.art} codicon={fact.icon} /> {fact.label}
                </dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <p class="muted hint">
        {stats.me.listed
          ? 'Seu feudo aparece no ranking pelo nome dele, com o ouro. '
          : 'Seu feudo não aparece no ranking; os totais do reino continuam contando com ele, sem nome. '}
        <button type="button" class="link" onClick={() => actions.run('lords.openSettings')}>
          {stats.me.listed
            ? 'Sair do ranking nas Preferências'
            : 'Voltar ao ranking nas Preferências'}
        </button>
      </p>
    </section>
  );
}

/**
 * A aba Reino (ADR 0021): os totais de todo o reino, o ranking de ouro pelo nome do feudo e as
 * estatísticas do próprio jogador, com a posição dele. O Renome vem da visão do feudo ativo.
 */
export function KingdomTab(props: {
  feats?: ViewState['feats'];
  yearProgress?: ViewState['yearProgress'];
  /** A visão, para o ano com nome, os que passaram e as casas vizinhas. */
  year?: Pick<ViewState, 'years' | 'calendar' | 'neighbors'> | undefined;
  promise?: ViewState['promise'];
  /** Sem ligação, ou com a promessa a caminho do servidor. */
  promiseDisabled?: boolean;
  /** O caderno do sino, que só existe depois da primeira folha; nunca na Temporada. */
  bell?: ViewState['bell'];
  bellWaiting?: boolean;
  online?: boolean;
  busy?: ReadonlySet<string>;
  motion?: boolean;
  stats: Loadable<StatsResponse>;
  signedIn: boolean;
  season?: Omit<SeasonCardProps, 'actions'>;
  /** O brasão do feudo pessoal; ausente com a Temporada aberta, que é outro feudo. */
  crest?: CrestPieces | undefined;
  actions: Actions;
}) {
  const { stats, actions, yearProgress } = props;
  return (
    <div class="document kingdom">
      <TabBanner id="kingdom" crest={props.crest} />
      <h1>
        <GameIcon id="kingdom" codicon="graph" /> Reino
      </h1>
      <p class="lead">Os feudos de todo o reino, lado a lado.</p>
      {props.signedIn && props.year !== undefined ? <YearPanel view={props.year} /> : null}
      {props.signedIn && props.year !== undefined ? (
        <NeighborsPanel neighbors={props.year.neighbors} />
      ) : null}
      {props.signedIn && props.feats && (
        <details class="feats-panel">
          <summary>
            Feitos: {props.feats.catalog.filter((feat) => feat.earned).length} de{' '}
            {props.feats.catalog.length}
          </summary>
          <FeatSeals
            name="kingdom-highlights"
            title="Mais perto de conquistar"
            feats={kingdomFeats(props.feats).filter((feat) =>
              props.feats!.highlights.includes(feat.id),
            )}
          />
          <FeatSeals
            name="kingdom-feats"
            title="Todos os que se conhecem"
            feats={kingdomFeats(props.feats).filter(
              (feat) => !props.feats!.highlights.includes(feat.id),
            )}
          />
        </details>
      )}
      {props.signedIn && yearProgress && (
        <details class="renown">
          <summary>
            Renome do Ano {yearProgress.year}: {yearProgress.score} até aqui
          </summary>
          <ul>
            {yearProgress.breakdown.map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>: {row.points}
              </li>
            ))}
          </ul>
          {yearProgress.record !== null && <p>Recorde da partida: {yearProgress.record}.</p>}
        </details>
      )}
      {props.signedIn ? (
        <PromisePanel
          promise={props.promise}
          disabled={props.promiseDisabled ?? false}
          actions={actions}
        />
      ) : null}
      {props.signedIn && props.bell !== undefined ? (
        <BellPanel
          bell={props.bell}
          waiting={props.bellWaiting ?? false}
          disabled={props.online === false}
          {...(props.busy === undefined ? {} : { busy: props.busy })}
          motion={props.motion ?? true}
          actions={actions}
        />
      ) : null}
      {props.signedIn && props.season !== undefined ? (
        <SeasonCard {...props.season} actions={actions} />
      ) : null}
      {!props.signedIn ? (
        <p>Entre no jogo para ver o reino e o ranking de ouro.</p>
      ) : stats.status === 'ready' ? (
        <>
          <section aria-labelledby="kingdom-totals">
            <h2 id="kingdom-totals">
              <GameIcon id="map" codicon="globe" /> O reino
            </h2>
            <Totals stats={stats.value} />
          </section>
          <section aria-labelledby="kingdom-ranking">
            <h2 id="kingdom-ranking">
              <GameIcon id="gold" codicon="star-full" /> Ranking de ouro
            </h2>
            <Ranking stats={stats.value} />
          </section>
          <Mine stats={stats.value} crest={props.crest} actions={actions} />
          <p class="muted hint kingdom-note">
            <Icon name="info" /> O ouro de cada feudo é o da última vez que ele foi atualizado, até
            1 hora atrás. {updatedText(stats.value.generatedAt)}{' '}
            <button type="button" class="link" onClick={() => actions.run('lords.refreshKingdom')}>
              Atualizar
            </button>
          </p>
        </>
      ) : stats.status === 'error' ? (
        <div class="banner banner-error" role="alert">
          <p>Não deu para consultar o reino: {stats.message}</p>
          <button
            type="button"
            class="secondary"
            onClick={() => actions.run('lords.refreshKingdom')}
          >
            Tentar de novo
          </button>
        </div>
      ) : (
        <p role="status">Consultando o reino…</p>
      )}
    </div>
  );
}
