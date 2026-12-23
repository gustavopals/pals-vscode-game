import '../art/academy.css';

import type { ViewState } from '@lotg/protocol';
import { useState } from 'preact/hooks';

import { AcademyRoom, LessonGlass, TeacherFace } from '../art/AcademyArt';
import { CardSeal } from '../art/CardScene';
import { GameIcon } from '../art/GameIcon';
import { useArt } from '../art/mode';
import {
  type AcademyView,
  type AcademyWindow,
  type ActiveLesson,
  COMPANY,
  type CompanyContract,
  companyLesson,
  galleryByYear,
  type LessonOption,
  lessonsByWindow,
  lessonShare,
  lessonsLeftLine,
  litPane,
  paneOf,
  roomOf,
  sharedBlock,
  spanOf,
  windowState,
} from '../ui/academy';
import { ARMY_SECTION } from '../ui/army';
import { CONSTRUCTIONS_SECTION } from '../ui/objectives';
import type { Actions } from './actions';
import { Cost } from './ConstructionsPanel';
import { formatApprox, formatCountdown, formatDuration, formatNumber, remaining } from './format';
import { Icon } from './shared';
import { useFocusAfterAnswer } from './useFocusAfterAnswer';
import { useSceneSize } from './useSceneSize';

export const ACADEMY_ANCHOR = 'academy-title';

type Season = ViewState['calendar']['season'];

type Shared = {
  academy: AcademyView;
  elapsed: number;
  /** Sem ligação, ou com uma ordem a caminho: dá para ler, não para pedir. */
  disabled: boolean;
  actions: Actions;
};

/** A sala, com o vitral. A caixa nasce no tamanho final: nada pula quando o desenho chega. */
function Room(props: Shared & { season: Season; motion: boolean }) {
  const [frame, size] = useSceneSize(true);
  const room = roomOf(props.academy, props.season, new Date().getHours(), size, props.elapsed);
  return (
    <div
      ref={frame}
      class={`academy-frame academy-frame-${size}${props.motion ? '' : ' still'}`}
      data-testid="academy-room"
    >
      <AcademyRoom room={room} />
    </div>
  );
}

/** O que muda e o que se paga por isso, sempre os dois juntos. */
const Terms = (props: { effect: string; price: string }) => (
  <dl class="lesson-terms">
    <div>
      <dt>O que muda</dt>
      <dd>{props.effect}</dd>
    </div>
    <div class="lesson-price">
      <dt>O preço</dt>
      <dd>{props.price}</dd>
    </div>
  </dl>
);

/** A legenda de uma janela: a estação, o costume e o estado dela, em texto. */
function WindowLegend(props: { entry: AcademyWindow; active: ActiveLesson | null }) {
  const { entry, active } = props;
  const { custom } = entry;
  const state = windowState(entry);
  return (
    <li
      class={custom === null ? 'academy-window' : 'academy-window academy-window-lit'}
      data-season={entry.season}
    >
      <h3>
        <GameIcon id={entry.season} /> {entry.label}
      </h3>
      <p class="academy-window-state">
        <Icon name={state.icon} /> {state.label}
      </p>
      {active?.season === entry.season ? (
        <p class="academy-window-rising">
          <Icon name="edit" /> Vidro novo a caminho: {active.label}
        </p>
      ) : null}
      {custom === null ? (
        <p class="muted">{entry.text}</p>
      ) : (
        <>
          <p class="academy-window-custom">{custom.label}</p>
          <p class="muted">{entry.text}</p>
          <Terms effect={custom.effect} price={custom.price} />
          {custom.notice === null ? null : (
            <p class="lesson-notice">
              <Icon name="info" /> {custom.notice}
            </p>
          )}
        </>
      )}
    </li>
  );
}

const Replaces = (props: { text: string | null }) =>
  props.text === null ? null : (
    <p class="lesson-replaces">
      <Icon name="arrow-swap" /> {props.text}
    </p>
  );

const Teacher = (props: { teacher: LessonOption['teacher'] }) => (
  <p class="lesson-teacher">
    <strong>{props.teacher.name}.</strong> {props.teacher.about}
  </p>
);

/** A lição em curso, no papel: quem ensina, o vidro subindo e quanto falta. */
function Underway(props: Shared & { active: ActiveLesson }) {
  const { academy, active, elapsed } = props;
  const left = remaining(active.endsInSeconds, elapsed);
  const share = lessonShare(active, elapsed);
  const pane = academy.windows.find(({ season }) => season === active.season);
  return (
    <article class="lesson lesson-underway" data-testid="lesson-underway" data-lesson={active.id}>
      <div class="lesson-art">
        <TeacherFace lesson={active.id} />
        {pane === undefined ? null : <LessonGlass pane={paneOf(pane, active, elapsed)} />}
      </div>
      <div class="lesson-words">
        <p class="lesson-eyebrow">Lição em curso · {pane?.label}</p>
        <h3>{active.label}</h3>
        <Teacher teacher={active.teacher} />
        <p class="lesson-progress">
          <progress max={100} value={Math.floor(share * 100)} aria-label={`Lição ${active.label}`} />
          <span role="timer">
            {left > 0 ? `Termina em ${formatCountdown(left)}` : 'Terminando…'}
          </span>
        </p>
        <Terms effect={active.effect} price={active.price} />
        <Replaces text={active.replaces} />
        <div class="lesson-foot">
          <button
            type="button"
            class="secondary"
            disabled={props.disabled}
            aria-describedby="lesson-refund"
            onClick={() => props.actions.run('lords.cancelLesson')}
          >
            Interromper a lição…
          </button>
          <span class="muted" id="lesson-refund">
            Voltam {formatNumber(active.refundGold)} de ouro e a vez deste ano.
          </span>
        </div>
      </div>
    </article>
  );
} // prettier-ignore

/**
 * O contrato da Companhia de passagem, no papel da lição em curso: a oferta com o custo e o botão, ou,
 * depois de assinado, o lacre e o estado dela. O motivo que o trava e o lugar na Frente vêm da visão.
 */
function Contract(props: Shared & { company: CompanyContract; sending: boolean }) {
  const { academy, company, actions } = props;
  const { hired, blockedReason, notice } = company;
  const step = hired ? 'camped' : 'offer';
  const title = useFocusAfterAnswer([step], new Set(props.sending ? [step] : []));
  return (
    <article
      class={`lesson lesson-underway company-contract${hired ? ' company-signed' : ''}`}
      data-testid="company-contract"
      aria-labelledby="company-contract-title"
      aria-busy={props.sending}
    >
      <div class="lesson-art">
        <TeacherFace lesson={COMPANY} />
      </div>
      <div class="lesson-words">
        <p class="lesson-eyebrow">{hired ? 'Contrato assinado' : 'Contrato'}</p>
        <h3 id="company-contract-title" ref={title} tabIndex={-1}>
          {companyLesson(academy).label}
        </h3>
        <p class="company-text">{company.text}</p>
        {notice === null ? null : (
          <div class="company-room">
            <p>
              <Icon name="info" /> {notice}
            </p>
            <button
              type="button"
              class="link"
              onClick={() => actions.run('lords.openPanel', ARMY_SECTION)}
            >
              Ver as formações
            </button>
          </div>
        )}
        {hired ? null : (
          <>
            <p class="lesson-cost">
              <Cost cost={company.cost} />
            </p>
            <div class="lesson-foot">
              <button
                type="button"
                disabled={props.disabled || props.sending || blockedReason !== null}
                aria-describedby={blockedReason === null ? undefined : 'company-reason'}
                onClick={() => actions.run('lords.hireCompany')}
              >
                {company.action}…
              </button>
              {blockedReason === null ? null : (
                <span class="blocked" id="company-reason">
                  {blockedReason}
                </span>
              )}
            </div>
          </>
        )}
      </div>
      {hired ? <CardSeal /> : null}
    </article>
  );
}

function LessonCard(props: Shared & { option: LessonOption; shared: boolean }) {
  const { option } = props;
  const reasonId = `lesson-reason-${option.id}`;
  const reason = props.shared ? null : option.blockedReason;
  return (
    <li class="lesson" data-lesson={option.id}>
      <div class="lesson-art">
        <TeacherFace lesson={option.id} />
        <LessonGlass pane={litPane(option)} />
      </div>
      <div class="lesson-words">
        {option.known ? <p class="lesson-eyebrow">Já foi costume aqui</p> : null}
        <h3>{option.label}</h3>
        <Teacher teacher={option.teacher} />
        <q class="lesson-saying">{option.saying}</q>
        <Terms effect={option.effect} price={option.price} />
        <Replaces text={option.replaces} />
        {option.notice === null ? null : (
          <p class="lesson-notice">
            <Icon name="info" /> {option.notice}
          </p>
        )}
        <p class="lesson-cost">
          <Cost cost={option.cost} />
          <span>
            <Icon name="clock" /> {formatDuration(option.durationSeconds)}
          </span>
        </p>
        <div class="lesson-foot">
          <button
            type="button"
            disabled={props.disabled || option.blockedReason !== null}
            aria-describedby={reason === null ? undefined : reasonId}
            onClick={() => props.actions.run('lords.startLesson', option.id)}
          >
            Aprender {option.label}…
          </button>
          {reason === null ? null : (
            <span class="blocked" id={reasonId}>
              {reason}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

/**
 * As lições, juntas pela janela em que ficariam. No painel largo todas se abrem; no estreito, doze
 * cartões seriam uma rolagem sem fim: abre-se a janela da estação, e as outras dizem o que guardam.
 */
function LessonsByWindow(props: Shared & { season: Season; shared: boolean }) {
  const [frame, size] = useSceneSize(true);
  // A estação de quando a lista abriu: a virada não fecha o que se está lendo.
  const [today] = useState(props.season);
  const groups = lessonsByWindow(props.academy);
  const first = (groups.find(({ season }) => season === today) ?? groups[0])?.season;
  return (
    <div ref={frame} class="lesson-windows">
      {groups.map(({ season, label, options }) => (
        <details
          key={season}
          class="lesson-window"
          data-season={season}
          open={size === 'wide' || season === first}
        >
          <summary>
            <GameIcon id={season} />
            <span class="lesson-window-name">{label}</span>{' '}
            <span class="lesson-window-list">{options.map((one) => one.label).join(' · ')}</span>
          </summary>
          <ul class="lessons">
            {options.map((option) => (
              <LessonCard key={option.id} {...props} option={option} />
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

function Lessons(props: Shared & { season: Season }) {
  const { academy } = props;
  const { options } = academy;
  const block = sharedBlock(options);
  if (options.length === 0) {
    return null;
  }
  const list = <LessonsByWindow {...props} shared={block !== null} />;
  return academy.active === null ? (
    <section aria-labelledby="academy-lessons">
      <h2 id="academy-lessons">Quem quer ensinar</h2>
      <p class="muted">
        {/* Com a vez gasta, a frase do servidor já diz o porquê e até quando. */}
        {block ?? lessonsLeftLine(academy.lessonsLeft)}
      </p>
      {list}
    </section>
  ) : (
    <details class="academy-others">
      <summary>As outras lições</summary>
      {list}
    </details>
  );
}

/** Os vitrais que já saíram da janela, por ano. */
function Gallery({ academy }: { academy: AcademyView }) {
  return academy.gallery.length === 0 ? null : (
    <section aria-labelledby="academy-gallery" data-testid="academy-gallery">
      <h2 id="academy-gallery">Os vitrais da casa</h2>
      <p class="muted">O que o feudo já fez daquele jeito, e deixou de fazer.</p>
      <ol class="academy-gallery">
        {galleryByYear(academy.gallery).map(({ year, entries }) => (
          <li key={year}>
            <h3>Ano {year}</h3>
            <ul>
              {entries.map((entry) => (
                <li key={`${entry.id}-${entry.fromYear}`} data-lesson={entry.id}>
                  <LessonGlass pane={litPane(entry)} />
                  <strong>{entry.label}</strong>
                  <span>{entry.teacher}</span>
                  <span class="muted">{spanOf(entry)}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * A Academia (V7D-T3): o vitral de quatro janelas, a lição em curso ou quem quer ensinar, e os vitrais
 * que já saíram. Só exibe a visão: custo, prazo, tradição e recusa vêm prontos. No modo discreto, as
 * janelas são quatro linhas, com as mesmas palavras.
 */
export function AcademyPanel(props: {
  academy: AcademyView;
  season: Season;
  elapsed: number;
  disabled: boolean;
  busy: ReadonlySet<string>;
  motion: boolean;
  actions: Actions;
}) {
  const { academy } = props;
  const art = useArt();
  const table = academy.active?.id ?? 'choose';
  const sending = props.busy.has('lesson');
  const title = useFocusAfterAnswer([table], new Set(sending ? [table] : []));
  const shared: Shared = {
    academy,
    elapsed: props.elapsed,
    disabled: props.disabled || sending,
    actions: props.actions,
  };
  return (
    <section
      class="academy"
      aria-labelledby={ACADEMY_ANCHOR}
      aria-busy={sending}
      data-testid="academy"
    >
      <h2 id={ACADEMY_ANCHOR} ref={title} tabIndex={-1}>
        Academia
      </h2>
      <p class="academy-intro">
        {academy.text}
        {academy.active === null
          ? null
          : ` Termina em ${formatApprox(remaining(academy.active.endsInSeconds, props.elapsed))}.`}
      </p>
      {academy.built ? (
        <>
          {art ? <Room {...shared} season={props.season} motion={props.motion} /> : null}
          <ul class={art ? 'academy-windows' : 'academy-windows academy-windows-plain'}>
            {academy.windows.map((entry) => (
              <WindowLegend key={entry.season} entry={entry} active={academy.active} />
            ))}
          </ul>
          {academy.company === undefined ? null : (
            <Contract
              {...shared}
              disabled={props.disabled}
              company={academy.company}
              sending={props.busy.has('company')}
            />
          )}
          {academy.active === null ? null : <Underway {...shared} active={academy.active} />}
          <Lessons {...shared} season={props.season} />
        </>
      ) : (
        <>
          {art ? (
            // As janelas que a casa terá, ainda sem vidro pintado.
            <div class="academy-plan" aria-hidden="true">
              {academy.windows.map((entry) => (
                <LessonGlass key={entry.season} pane={paneOf(entry, null, 0)} />
              ))}
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => props.actions.run('lords.openPanel', CONSTRUCTIONS_SECTION)}
          >
            Ver as obras do feudo
          </button>
        </>
      )}
      <Gallery academy={academy} />
    </section>
  );
}
