import type { GameEvent, ViewState, YearPortrait } from '@lotg/protocol';

import { GameIcon } from '../art/GameIcon';
import { CrestNiche, type CrestPieces } from '../art/Crest';
import { useArt } from '../art/mode';
import { collectionFeats, lastEndedYear, yearFeats } from '../ui/feats';
import { VOW_ICON, yearEndedVowsSummary } from '../ui/vows';
import { pastYear } from '../ui/years';
import type { Actions } from './actions';
import { FeatSeals } from './FeatSeals';
import { formatNumber } from './format';
import { Icon } from './shared';
import { YearPortraits } from './YearPortraits';
import { YearHeading } from './Years';

/** O documento anual vem pronto do servidor; o seletor apenas escolhe o ano solicitado. */
export function YearChronicle(props: {
  completedYears: readonly number[];
  selected: number | null;
  loading: boolean;
  events?: readonly GameEvent[] | undefined;
  vows?: ViewState['vows'] | undefined;
  vowLabels?: ReadonlyMap<string, string> | undefined;
  crest?: CrestPieces | undefined;
  feats?: ViewState['feats'];
  /** Os quadros do ano à vista; ausentes em ano anterior à regra ou de um servidor antigo. */
  portraits?: readonly YearPortrait[] | undefined;
  years?: ViewState['years'];
  actions: Actions;
}) {
  const years =
    props.selected !== null
      ? [props.selected]
      : props.completedYears.length > 0
        ? props.completedYears
        : [
            ...new Set(
              (props.events ?? [])
                .filter((event) => event.type === 'yearEnded')
                .map((event) => Number(event.data.year ?? 1)),
            ),
          ];
  const summaries = years.flatMap((year) => {
    const summary = yearEndedVowsSummary(year, props.events, props.vows, props.vowLabels);
    return summary === null ? [] : [{ year, ...summary }];
  });
  const { crest } = props;
  const art = useArt() && crest !== undefined;
  /** O ano dos quadros: o escolhido ou, na Crônica completa, o último encerrado. */
  const shown = pastYear(props.years, props.selected ?? props.completedYears.at(-1) ?? 0);
  const featsYear = props.selected ?? lastEndedYear(props.events);
  const scoring = yearFeats(featsYear, props.events, props.feats);
  const collection = collectionFeats(featsYear, props.events, props.feats);
  return (
    <section class="year-chronicle" aria-labelledby="year-chronicle-title">
      <div class={art ? 'year-chronicle-head' : undefined}>
        {art ? <CrestNiche crest={crest} /> : null}
        <div>
          <h2 id="year-chronicle-title">
            <GameIcon id="chronicle" codicon="book" /> Crônica do Ano
          </h2>
          <p class="muted" id="year-chronicle-note">
            {props.completedYears.length === 0
              ? 'Ainda não há anos encerrados para ler. A Crônica completa continua disponível.'
              : 'Cada ano encerrado reúne as estações, o Cerco, a pontuação e os Feitos. Anos sem registro de encerramento ficam indisponíveis.'}
          </p>
          {crest === undefined ? null : <p class="muted">Brasão: {crest.description}</p>}
        </div>
      </div>
      <YearHeading year={shown} />
      <YearPortraits portraits={props.portraits} crest={crest} yearId={shown?.id} />
      {summaries.length === 0 ? null : (
        <div class="year-chronicle-legacy" data-testid="year-chronicle-legacy">
          {summaries.map((entry) => (
            <p key={entry.year} data-testid={`year-legacy-${entry.year}`}>
              <GameIcon id="vow" codicon={VOW_ICON} /> <strong>Ano {entry.year}</strong> — Votos:{' '}
              <span data-testid={`year-vows-${entry.year}`}>{entry.vowsText}</span> · Legado:{' '}
              <strong data-testid={`year-legacy-points-${entry.year}`}>
                {formatNumber(entry.legacy)} pontos
              </strong>
              {entry.score === null ? null : ` (pontuação base: ${formatNumber(entry.score)})`}.
            </p>
          ))}
        </div>
      )}
      <FeatSeals
        name="year-feats"
        title={`Feitos do Ano ${featsYear}: ${scoring.filter((feat) => feat.earned).length} de ${scoring.length}`}
        feats={scoring}
      />
      <FeatSeals
        name="year-collection"
        title={`${collection.title} · Ano ${featsYear}`}
        feats={collection.feats}
      />
      <div class="year-chronicle-controls">
        <label for="chronicle-year">Ano</label>
        <select
          id="chronicle-year"
          value={props.selected ?? ''}
          aria-describedby="year-chronicle-note"
          onChange={(event) =>
            props.actions.run(
              'lords.selectChronicleYear',
              event.currentTarget.value === '' ? null : Number(event.currentTarget.value),
            )
          }
        >
          <option value="">Crônica completa</option>
          {props.completedYears.map((year) => (
            <option key={year} value={year}>
              Ano {year}
              {pastYear(props.years, year) === null
                ? null
                : `: ${pastYear(props.years, year)!.title}`}
            </option>
          ))}
        </select>
        <button
          type="button"
          class="secondary"
          disabled={
            props.selected === null ||
            !props.completedYears.includes(props.selected) ||
            props.loading
          }
          aria-busy={props.loading}
          onClick={() => props.actions.run('lords.downloadYearChronicle', props.selected)}
        >
          <Icon name="desktop-download" /> Baixar a Crônica do Ano
        </button>
        <button
          type="button"
          class="secondary"
          disabled={props.completedYears.length === 0 || props.loading}
          onClick={() => props.actions.run('lords.copyYearResult', props.selected ?? undefined)}
        >
          <Icon name="copy" /> Copiar o resultado do ano
        </button>
      </div>
    </section>
  );
}
