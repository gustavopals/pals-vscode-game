import '../art/siege.css';

import type { ViewState } from '@lotg/protocol';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { Crest } from '../art/Crest';
import { lazyDrawing } from '../art/drawing';
import { useArt } from '../art/mode';
import type { SiegeSceneProps } from '../art/siege/types';
import { formatDuration, remainingNow } from '../ui/format';
import { panoramaHour } from '../ui/panorama';
import {
  emergencyTerms,
  planFormation,
  SIEGE_ANCHOR,
  siegeSummary,
  waveDecision,
  type Wave,
} from '../ui/siege';
import {
  lastWaveReport,
  siegeCaption,
  siegeMoment,
  siegeSceneProps,
  WING_WORDS,
  waveAftermath,
  wingRows,
} from '../ui/siegeScene';
import type { Actions } from './actions';
import { formatCountdown } from './format';
import { WallPanel } from './WallPanel';
import { VowsPanel } from './VowsPanel';
import { BattlePreview } from './WarCouncilPanel';
import { activeFormation } from '../ui/format';
import { Icon } from './shared';

function WavePlan(props: {
  view: ViewState;
  wave: Wave;
  disabled: boolean;
  busy: boolean;
  previewBusy: ReadonlySet<string>;
  actions: Actions;
}) {
  const { view, wave } = props;
  const saved = view.siege?.plan[wave] ?? null;
  const [choice, setChoice] = useState<string | null>(saved);
  useLayoutEffect(() => setChoice(saved), [saved]);
  const formation = view.army.formations.find((entry) => entry.id === choice);
  const missing = choice !== null && formation === undefined;
  const previewFormation = choice === null ? activeFormation(view.army) : formation;
  const preview = view.army.preview;
  const matching =
    preview !== null && preview.siegeWave === wave && preview.formationId === previewFormation?.id;
  const simulating =
    previewFormation != null && props.previewBusy.has(`preview:${previewFormation.id}`);
  return (
    <div class="siege-wave-plan" aria-busy={props.busy}>
      <label for={`siege-plan-${wave}`}>Formação da onda {wave}</label>
      <select
        id={`siege-plan-${wave}`}
        data-testid={`siege-plan-${wave}`}
        value={choice ?? ''}
        disabled={props.disabled || props.busy}
        onChange={(event) => setChoice(event.currentTarget.value || null)}
      >
        <option value="">{planFormation(view, null)}</option>
        {view.army.formations.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.name}
          </option>
        ))}
      </select>
      <p class={missing ? 'blocked' : 'muted'} id={`siege-plan-note-${wave}`}>
        {missing
          ? 'A formação escolhida não está mais disponível.'
          : formation?.shortfallText || planFormation(view, choice)}
      </p>
      <button
        type="button"
        class="secondary"
        disabled={props.disabled || props.busy || missing || choice === saved}
        aria-describedby={`siege-plan-note-${wave}`}
        onClick={() => props.actions.run('lords.setBattlePlan', { wave, formationId: choice })}
      >
        <Icon name="save" /> {props.busy ? 'Salvando…' : `Salvar onda ${wave}`}
      </button>
      <button
        type="button"
        class="secondary"
        disabled={props.disabled || simulating || previewFormation == null}
        onClick={() =>
          props.actions.run('lords.simulateBattle', { id: previewFormation?.id, siegeWave: wave })
        }
      >
        <Icon name="law" /> Simular onda {wave}
      </button>
      {matching ? (
        <div class="siege-preview" aria-live="polite">
          <p class="muted">
            Prévia da onda {wave} · {previewFormation?.name}
          </p>
          <BattlePreview preview={preview} stale={previewFormation?.previewStale ?? false} />
        </div>
      ) : null}
    </div>
  );
}

/** O desenho só é baixado com um Cerco marcado e a aba aberta. Sem rede, ficam os textos. */
const useDrawing = lazyDrawing(() => import('../art/SiegeArt'));

/** Abaixo desta largura a cena é outra, mais alta, e não a larga encolhida. */
const TALL_BELOW = 640;

/** A medida da caixa, e não a da janela: a barra lateral aberta também estreita a cena. */
function useSceneSize(wanted: boolean) {
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<SiegeSceneProps['size']>(() =>
    typeof window !== 'undefined' && window.innerWidth < 720 ? 'tall' : 'wide',
  );
  useLayoutEffect(() => {
    const box = frame.current;
    if (!wanted || box === null || typeof ResizeObserver === 'undefined') {
      return;
    }
    const measure = () => setSize(box.clientWidth < TALL_BELOW ? 'tall' : 'wide');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [wanted]);
  return [frame, size] as const;
}

type Drawing = ReturnType<typeof useDrawing>;

/** A cena e a legenda dela, que diz a todos o que a imagem mostra. */
function SiegeFigure(props: {
  view: ViewState;
  elapsed: number;
  motion: boolean;
  drawing: Drawing;
}) {
  const { view, elapsed, drawing } = props;
  const [frame, size] = useSceneSize(true);
  const moment = siegeMoment(view, elapsed);
  if (moment === null) {
    return null;
  }
  const hour = panoramaHour(new Date().getHours());
  return (
    <figure class="siege-figure" data-testid="siege-scene">
      <div ref={frame} class={`siege-frame siege-frame-${size}${props.motion ? '' : ' still'}`}>
        {drawing === null ? null : (
          <drawing.SiegeScene
            {...siegeSceneProps(view, moment, hour, size)}
            crest={view.warlord?.crest ?? null}
          />
        )}
      </div>
      <figcaption>{siegeCaption(view, moment, hour)}</figcaption>
    </figure>
  );
}

/** A muralha como tabela: cada ala embaixo do trecho dela na cena, com palavra, ícone e número. */
function WingTable(props: { view: ViewState }) {
  const rows = wingRows(props.view);
  if (rows.length === 0) {
    return null;
  }
  return (
    <ul class="siege-wings" aria-label="A vida da muralha, por ala" data-testid="siege-wings">
      {rows.map(({ wing, label, state, hp, maxHp, text }) => (
        <li key={wing} class={`siege-wing siege-wing-${state}`} data-wing={wing}>
          <p class="siege-wing-name">{label}</p>
          <p class="siege-wing-state">
            <Icon name={WING_WORDS[state].icon} /> {WING_WORDS[state].word}
          </p>
          <svg
            class="siege-wing-life"
            viewBox={`0 0 ${Math.max(maxHp, 1)} 8`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <rect class="siege-life-track" width={Math.max(maxHp, 1)} height="8" />
            <rect class="siege-life-left" width={hp} height="8" />
          </svg>
          <p class="siege-wing-hp">{text}</p>
        </li>
      ))}
    </ul>
  );
}

/** O relógio do título: o que está para acontecer e em quanto tempo, ou o desfecho. */
function siegeClock(view: ViewState, elapsed: number): { label: string; value: string } | null {
  const { siege } = view;
  if (siege === null) return null;
  if (siege.result !== null) return { label: 'Desfecho', value: siege.resultText ?? '' };
  const decision = waveDecision(view);
  const left =
    decision?.expiresInSeconds ?? (siege.current === 0 ? siege.scheduledInSeconds : null);
  if (left === null) return null;
  const seconds = remainingNow(left, elapsed);
  const wave = decision === undefined ? 'Primeira onda' : `A onda ${decision.wave} chega`;
  return seconds <= 0
    ? {
        label: decision === undefined ? 'Primeira onda' : `Onda ${decision.wave}`,
        value: 'Chegando',
      }
    : { label: `${wave} em`, value: formatCountdown(seconds) };
}

const ORDINALS = ['', 'primeira', 'segunda', 'terceira'];

/** O que a última onda deixou, nas frases do relatório dela, com o caminho para o relato inteiro. */
function WaveReport(props: { view: ViewState; actions: Actions }) {
  const { view, actions } = props;
  const report = lastWaveReport(view);
  if (view.siege === null || report === undefined) {
    return null;
  }
  return (
    <div class="siege-report" data-testid="siege-report">
      <h3>O que a {ORDINALS[view.siege.current]} onda deixou</h3>
      <ul>
        <li>
          <Icon name="law" /> {report.outcomeLabel}. {report.endingText}
        </li>
        {waveAftermath(report).map(({ icon, text }) => (
          <li key={text}>
            <Icon name={icon} /> {text}
          </li>
        ))}
        {view.siege.breached === true ? (
          <li>
            <Icon name="warning" /> A Horda já rompeu a defesa neste Cerco.
          </li>
        ) : null}
      </ul>
      <button
        type="button"
        class="link"
        onClick={() => actions.run('lords.openBattleReport', report.id)}
      >
        Ler o relato inteiro
      </button>
    </div>
  );
}

/** Só fatos públicos: plano, prazo real, ondas enfrentadas e resultado; nunca composição presumida. */
export function SiegePanel(props: {
  view: ViewState;
  elapsed: number;
  disabled: boolean;
  busy: ReadonlySet<string>;
  /** O movimento leve dos desenhos, das Preferências. */
  motion?: boolean;
  actions: Actions;
}) {
  const { view, elapsed, actions } = props;
  const siege = view.siege;
  const art = useArt();
  const drawing = useDrawing(art && siege !== null);
  if (siege === null) return null;
  const clock = siegeClock(view, elapsed);
  const decision = waveDecision(view);
  const ended = siege.result !== null;
  const planning = !ended && siege.current === 0;
  const late = decision !== undefined && remainingNow(decision.expiresInSeconds, elapsed) <= 0;
  const icon = siege.result === 'fall' ? 'warning' : ended ? 'verified' : 'shield';
  return (
    <section
      class={`siege-panel${siege.result === 'fall' ? ' siege-fallen' : ''}`}
      aria-labelledby={SIEGE_ANCHOR}
      data-testid="siege-panel"
    >
      {art ? (
        <SiegeFigure
          view={view}
          elapsed={elapsed}
          motion={props.motion ?? true}
          drawing={drawing}
        />
      ) : null}
      <WingTable view={view} />
      <div class="siege-heading">
        {art && view.warlord !== undefined ? <Crest crest={view.warlord.crest} /> : null}
        <div class="siege-heading-text">
          <p class="siege-eyebrow">Ano {siege.year} · Inverno</p>
          <h2 id={SIEGE_ANCHOR} tabIndex={-1}>
            Cerco do Inverno
          </h2>
          {view.warlord === undefined ? null : (
            <p>
              À frente da Horda: <strong>{view.warlord.name}</strong>
            </p>
          )}
        </div>
        {clock === null ? (
          <p class="siege-clock">
            <small>{siegeSummary(view, elapsed)}</small>
          </p>
        ) : (
          <p class="siege-clock">
            <small>{clock.label}</small> <strong>{clock.value}</strong>
          </p>
        )}
      </div>
      {decision === undefined ? null : (
        <div
          class="siege-decision"
          aria-labelledby="siege-decision-title"
          data-testid="siege-decision"
          aria-busy={props.busy.has('siege:swap') || props.busy.has('wall')}
        >
          <div>
            <h3 id="siege-decision-title">
              <Icon name="git-compare" /> {decision.title} · onda {decision.wave}
            </h3>
            <p>
              Formação marcada:{' '}
              <strong>{decision.options.find((option) => option.selected)?.label}</strong>. Sem nova
              ordem, o Plano vale.
            </p>
            <p id="siege-repair-terms" class="muted">
              {view.threat.defense.wall.repairOffer.blockedText ??
                emergencyTerms(view.threat.defense.wall.repairOffer)}
            </p>
            {late ? (
              <p class="blocked">
                <Icon name="watch" /> O prazo acabou. Aguardando o relato da onda.
              </p>
            ) : null}
          </div>
          <div class="trade-review-actions">
            <button
              type="button"
              disabled={props.disabled || late || props.busy.has('siege:swap')}
              onClick={() => actions.run('lords.swapWaveFormation', { decisionId: decision.id })}
            >
              <Icon name="git-compare" />{' '}
              {props.busy.has('siege:swap') ? 'Trocando…' : 'Trocar formação…'}
            </button>
            <button
              type="button"
              class="secondary"
              disabled={
                props.disabled ||
                late ||
                props.busy.has('wall') ||
                !view.threat.defense.wall.repairOffer.canRepair
              }
              aria-describedby="siege-repair-terms"
              onClick={() => actions.run('lords.emergencyRepair')}
            >
              <Icon name="tools" /> Reparar agora…
            </button>
          </div>
        </div>
      )}
      {ended ? (
        <div class="siege-aftermath" data-testid="siege-aftermath">
          <h3>
            <Icon name={icon} /> {siege.resultText} · Rescaldo
          </h3>
          <p>O feudo segue. Consulte a muralha, a moral e as obras para preparar o próximo ano.</p>
          {siege.aftermath == null ? null : (
            <div class="siege-aftermath-summary">
              <p>{siege.aftermath.summary}</p>
              {remainingNow(siege.aftermath.endsInSeconds, elapsed) > 0 ? (
                <p class="muted">
                  Rescaldo até o fim do inverno ·{' '}
                  {formatDuration(remainingNow(siege.aftermath.endsInSeconds, elapsed))}
                </p>
              ) : null}
              {siege.aftermath.repairText === null ||
              siege.aftermath.repairEndsInSeconds === null ||
              remainingNow(siege.aftermath.repairEndsInSeconds, elapsed) <= 0 ? null : (
                <p>
                  {siege.aftermath.repairText} ·{' '}
                  {formatDuration(remainingNow(siege.aftermath.repairEndsInSeconds, elapsed))}
                </p>
              )}
              {siege.aftermath.reconstructionText === null ||
              siege.aftermath.reconstructionEndsInSeconds === null ||
              remainingNow(siege.aftermath.reconstructionEndsInSeconds, elapsed) <= 0 ? null : (
                <p>
                  {siege.aftermath.reconstructionText} ·{' '}
                  {formatDuration(
                    remainingNow(siege.aftermath.reconstructionEndsInSeconds, elapsed),
                  )}
                </p>
              )}
            </div>
          )}
          {view.morale.effects.length === 0 ? null : (
            <details>
              <summary>Efeitos atuais na moral</summary>
              <ul>
                {view.morale.effects.map((effect, index) => (
                  <li key={index}>
                    {effect.label}: {effect.amount > 0 ? '+' : ''}
                    {effect.amount} · termina em{' '}
                    {formatDuration(remainingNow(effect.endsInSeconds, elapsed))}
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div class="trade-review-actions">
            <button
              type="button"
              class="secondary"
              onClick={() => actions.run('lords.openPanel', 'constructions')}
            >
              <Icon name="tools" /> Ver as obras
            </button>
            <button
              type="button"
              class="secondary"
              onClick={() => actions.run('lords.openPanel', 'chronicle')}
            >
              <Icon name="book" /> Ler a Crônica
            </button>
          </div>
          <VowsPanel
            view={view}
            elapsed={elapsed}
            disabled={props.disabled}
            busy={props.busy}
            actions={actions}
          />
        </div>
      ) : null}
      <WaveReport view={view} actions={actions} />
      {ended ? null : (
        <div
          class="siege-militia"
          aria-labelledby="siege-militia-title"
          aria-busy={props.busy.has('siege:militia')}
        >
          <div>
            <h3 id="siege-militia-title">
              <Icon name="organization" /> Milícia
            </h3>
            {siege.militiaOffer.termsText ? <p>{siege.militiaOffer.termsText}</p> : null}
            <p class="muted" id="siege-militia-terms">
              {siege.militiaOffer.activeCount
                ? `${siege.militiaOffer.activeCount} ${siege.militiaOffer.activeCount === 1 ? 'aldeão convocado' : 'aldeões convocados'}.`
                : siege.militiaOffer.maxCount > 0
                  ? `Até ${siege.militiaOffer.maxCount} ${siege.militiaOffer.maxCount === 1 ? 'aldeão disponível' : 'aldeões disponíveis'}.`
                  : null}{' '}
              {siege.militiaOffer.blockedReason}
              {siege.militiaOffer.untilInSeconds === null
                ? null
                : ` Embate em ${formatDuration(remainingNow(siege.militiaOffer.untilInSeconds, elapsed))}.`}
            </p>
          </div>
          <button
            type="button"
            class="secondary"
            aria-describedby="siege-militia-terms"
            disabled={
              props.disabled ||
              props.busy.has('siege:militia') ||
              !siege.militiaOffer.canCall ||
              !siege.militiaOffer.termsText ||
              siege.militiaOffer.targetId == null ||
              siege.militiaOffer.untilInSeconds === null ||
              remainingNow(siege.militiaOffer.untilInSeconds, elapsed) <= 0
            }
            onClick={() => actions.run('lords.callMilitia')}
          >
            <Icon name="organization" />{' '}
            {props.busy.has('siege:militia') ? 'Convocando…' : 'Convocar milícia…'}
          </button>
        </div>
      )}
      {decision === undefined ? (
        <WallPanel
          defense={view.threat.defense}
          elapsed={elapsed}
          disabled={props.disabled || props.busy.has('wall')}
          wingsShown
          actions={actions}
        />
      ) : null}
      {planning ? (
        <p class="hint">
          Prepare o Plano de Batalha por onda. Sem uma escolha, vale a Defesa ativa no instante da
          batalha. O plano vale também durante a sua ausência.
        </p>
      ) : null}
      <ol class="siege-waves" aria-label="O Cerco onda a onda">
        {siege.waves.map((wave) => {
          const fought = wave.number <= siege.current;
          const stopped = ended && !fought;
          const next = !ended && wave.number === siege.current + 1;
          return (
            <li
              key={wave.number}
              class={`siege-wave${next ? ' siege-wave-next' : ''}`}
              data-wave={wave.number}
              data-state={fought ? 'fought' : stopped ? 'stopped' : 'ahead'}
              aria-current={next ? 'step' : undefined}
            >
              <div class="siege-wave-head">
                {art ? (
                  <div class="siege-medal">
                    {drawing === null ? null : (
                      <drawing.WaveMedal wave={wave.number} crest={view.warlord?.crest ?? null} />
                    )}
                  </div>
                ) : null}
                <div>
                  <p class="siege-wave-status">
                    <Icon
                      name={
                        fought
                          ? 'check'
                          : stopped
                            ? 'circle-slash'
                            : next
                              ? 'watch'
                              : 'circle-outline'
                      }
                    />{' '}
                    {fought
                      ? 'Enfrentada'
                      : stopped
                        ? 'Não ocorreu'
                        : next
                          ? 'Próxima onda'
                          : 'À espera'}
                  </p>
                  <h3>
                    <span class="siege-wave-number">{wave.number}.</span> {wave.title}
                  </h3>
                  {planning ? null : (
                    <p class="muted">Plano: {planFormation(view, siege.plan[wave.number])}</p>
                  )}
                  {wave.omens.length === 0 ? null : (
                    <ul class="siege-omens">
                      {wave.omens.map((text, index) => (
                        <li key={index}>
                          <Icon name="eye" /> {text}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              {planning ? (
                <WavePlan
                  view={view}
                  wave={wave.number}
                  disabled={props.disabled || remainingNow(siege.scheduledInSeconds, elapsed) <= 0}
                  busy={props.busy.has(`siege:plan:${wave.number}`)}
                  previewBusy={props.busy}
                  actions={actions}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
