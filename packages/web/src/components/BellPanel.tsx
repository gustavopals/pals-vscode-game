import '../art/bell.css';

import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { lazyDrawing } from '../art/drawing';
import { useArt } from '../art/mode';
import {
  BELL_ANCHOR,
  BELL_ICON,
  type BellSheetView,
  type BellView,
  endedCaption,
  LAKE_CAPTION,
  lakeSceneProps,
} from '../ui/bell';
import type { Actions } from './actions';
import { Icon } from './shared';
import { useFocusAfterAnswer } from './useFocusAfterAnswer';
import { useSceneSize } from './useSceneSize';

/** O desenho só é baixado com o caderno à vista. Sem rede, ficam os textos. */
const useDrawing = lazyDrawing(() => import('../art/BellArt'));
type Drawing = ReturnType<typeof useDrawing>;

type Shared = {
  bell: BellView;
  /** Sem ligação: dá para ler, não para escrever. */
  disabled: boolean;
  busy: ReadonlySet<string>;
  motion: boolean;
  drawing: Drawing;
  actions: Actions;
};

const noteKey = (sheet: number) => `noteBellSheet:${sheet}`;
const ORDER_KEY = 'orderBell';

/** O lago de perto, com a legenda dele. */
function LakeFigure(props: Shared & { ended: boolean }) {
  const { bell, drawing } = props;
  const [frame, size] = useSceneSize(true);
  const ending = props.ended ? bell.ending : undefined;
  return (
    <figure class="bell-figure" data-testid="bell-lake">
      <div ref={frame} class={`bell-frame bell-frame-${size}${props.motion ? '' : ' still'}`}>
        {drawing === null ? null : (
          <drawing.LakeScene {...lakeSceneProps(bell, size, props.ended)} />
        )}
      </div>
      <figcaption>{ending === undefined ? LAKE_CAPTION : endedCaption(ending)}</figcaption>
    </figure>
  );
}

const Arch = (props: { drawing: Drawing; name: string }) => (
  <div class="bell-arch">
    {props.drawing === null ? null : <props.drawing.OrderScene name={props.name} />}
  </div>
);

const byline = (sheet: BellSheetView) =>
  `Folha ${sheet.number} · Ano ${sheet.year} · ${sheet.from}`;

/** A margem da folha: a nota do senhor ou, na que acabou de chegar, o que dá para anotar. */
function Margin(props: Shared & { sheet: BellSheetView }) {
  const { sheet, disabled, busy, actions } = props;
  if (sheet.margin !== null) {
    return (
      <p class="bell-note">
        <span class="sr-only">Nota do senhor na margem: </span>
        {sheet.margin}
      </p>
    );
  }
  if (sheet.notes === undefined) {
    return null;
  }
  const sending = busy.has(noteKey(sheet.number));
  return (
    <div class="bell-notes" role="group" aria-label="O que anotar na margem" aria-busy={sending}>
      {sheet.notes.map((note) => (
        <button
          key={note.id}
          type="button"
          class="secondary"
          disabled={disabled || sending}
          onClick={() =>
            actions.run('lords.noteBellSheet', { sheet: sheet.number, noteId: note.id })
          }
        >
          <Icon name="edit" /> {note.label}
        </button>
      ))}
      <p class="muted">Sem custo e sem prazo. A folha espera o tempo que for preciso.</p>
    </div>
  );
}

function Opinions({ bell }: { bell: BellView }) {
  if (bell.opinions.length === 0) {
    return null;
  }
  return (
    <>
      <h3>O que se diz no Salão</h3>
      <ul class="bell-opinions">
        {bell.opinions.map((opinion) => (
          <li key={opinion.id} class={opinion.guessed ? 'bell-guess' : undefined}>
            <h4>{opinion.who}</h4>
            <p>{opinion.claim}</p>
            {opinion.guessed ? (
              <p class="bell-guess-mark">
                <Icon name="edit" /> o palpite do senhor
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

const Blank = ({ bell }: { bell: BellView }) =>
  bell.blank === null ? null : <p class="bell-blank">{bell.blank}</p>;

/** O livro aberto em uma folha, e o índice das que chegaram. */
function Book(props: Shared) {
  const { bell, drawing } = props;
  const [chosen, choose] = useState<number | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const turned = useRef(false);
  // Folha nova: o livro abre nela.
  useLayoutEffect(() => choose(null), [bell.sheets.length]);
  // Quem escolheu uma folha no índice é levado ao título dela, que pode estar fora da tela.
  useLayoutEffect(() => {
    if (turned.current) {
      turned.current = false;
      title.current?.focus();
    }
  }, [chosen]);
  const sheet = bell.sheets.find(({ number }) => number === chosen) ?? bell.sheets.at(-1);
  if (sheet === undefined) {
    return null;
  }
  const heading = (
    <>
      <p class="bell-eyebrow">{byline(sheet)}</p>
      <h3 ref={title} tabIndex={-1}>
        {sheet.title}
      </h3>
    </>
  );
  const words = (
    <>
      <p class="bell-text">{sheet.text}</p>
      <Margin {...props} sheet={sheet} />
    </>
  );
  const sketch = (number: number) => (
    <span class="bell-drawing">
      {drawing === null ? null : <drawing.SheetSketch sheet={number} />}
    </span>
  );
  return (
    <>
      {sheet.number === 1 ? (
        // A noite em que tudo começou enche a página.
        <article class="bell-paper bell-first" data-testid="bell-page">
          <LakeFigure {...props} ended={false} />
          <div class="bell-first-words">
            {heading}
            {words}
            <Blank bell={bell} />
          </div>
        </article>
      ) : (
        <article class="bell-book" data-testid="bell-page">
          <svg class="bell-ribbon" viewBox="0 0 28 120" aria-hidden="true" focusable="false">
            <path class="wax-1" d="M2 0H26V118L14 104L2 118Z" />
            <path class="wax-2" d="M14 0H26V118L14 104Z" />
          </svg>
          <div class="bell-page bell-page-left">
            {heading}
            {sketch(sheet.number)}
            {bell.opinions.length === 0 ? null : words}
          </div>
          <div class="bell-page bell-page-right">
            {bell.opinions.length === 0 ? words : <Opinions bell={bell} />}
            <Blank bell={bell} />
          </div>
        </article>
      )}
      {bell.sheets.length === 1 ? null : (
        <nav class="bell-index" aria-label="As folhas do caderno">
          <ol>
            {bell.sheets.map((entry) => (
              <li key={entry.number}>
                <button
                  type="button"
                  aria-current={entry === sheet ? 'page' : undefined}
                  onClick={() => {
                    turned.current = entry !== sheet;
                    choose(entry.number);
                  }}
                >
                  {sketch(entry.number)}
                  <span>
                    <b>
                      {entry.number}. {entry.title}
                    </b>
                    <small>Ano {entry.year}</small>
                    {entry.margin === null ? null : <i>{entry.margin}</i>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </>
  );
}

/** Sem arte, o caderno é uma lista: tudo o que ele diz, na ordem em que chegou. */
function PlainNotebook(props: Shared) {
  const { bell } = props;
  return (
    <>
      <ol class="bell-list">
        {bell.sheets.map((sheet) => (
          <li key={sheet.number}>
            <h3>{sheet.title}</h3>
            <p class="muted">{byline(sheet)}</p>
            <p>{sheet.text}</p>
            <Margin {...props} sheet={sheet} />
          </li>
        ))}
      </ol>
      <Opinions bell={bell} />
      <Blank bell={bell} />
    </>
  );
}

/** As ordens possíveis, com o mesmo peso, e a de esperar, sempre à mão. */
function Decision(props: Shared & { decision: NonNullable<BellView['decision']>; art: boolean }) {
  const { decision, disabled, busy, drawing, actions } = props;
  const sending = busy.has(ORDER_KEY);
  return (
    <article class="bell-paper bell-decision" data-testid="bell-decision">
      <div class="bell-decision-open">
        {props.art ? <Arch drawing={drawing} name="table" /> : null}
        <div>
          <h3>{decision.title}</h3>
          <p class="bell-text">{decision.text}</p>
        </div>
      </div>
      <ul class="bell-orders" aria-busy={sending}>
        {decision.options.map((option) => (
          <li key={option.id}>
            {props.art ? <Arch drawing={drawing} name={option.id} /> : null}
            <div>
              <button
                type="button"
                disabled={disabled || sending}
                aria-describedby={`bell-hint-${option.id}`}
                onClick={() => actions.run('lords.orderBell', option.id)}
              >
                {option.label}…
              </button>
              <p class="bell-hint" id={`bell-hint-${option.id}`}>
                {option.hint}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div class="bell-wait">
        <button
          type="button"
          class="secondary"
          aria-describedby="bell-hint-wait"
          onClick={() => actions.run('lords.waitBell')}
        >
          {decision.wait.label}
        </button>
        <p class="bell-hint" id="bell-hint-wait">
          {decision.wait.hint}
        </p>
      </div>
      <p class="muted">
        <Icon name="lock" /> A ordem é uma só e não volta atrás. O jogo pede confirmação.
      </p>
    </article>
  );
}

function Ending(props: Shared & { ending: NonNullable<BellView['ending']>; art: boolean }) {
  const { ending } = props;
  return (
    <article class="bell-paper bell-ending" data-testid="bell-ending">
      {props.art ? <LakeFigure {...props} ended /> : null}
      <div class="bell-first-words">
        <p class="bell-eyebrow">Ano {ending.year}</p>
        <h3>{ending.title}</h3>
        <p class="bell-text">{ending.text}</p>
        {ending.note === null ? null : <p class="bell-note">{ending.note}</p>}
        <dl class="bell-facts">
          <div>
            <dt>O título do senhor</dt>
            <dd>{ending.honor}</dd>
          </div>
          <div>
            <dt>O nome do lugar</dt>
            <dd>{ending.place}</dd>
          </div>
          <div>
            <dt>Quem cuida dele</dt>
            <dd>{ending.keeper}</dd>
          </div>
        </dl>
        {ending.scenes.map((scene) => (
          <section key={scene.title} class="bell-scene">
            <h4>{scene.title}</h4>
            <p>{scene.text}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

/**
 * O caderno do sino no Reino (v0.7, Fase A). Não conta as folhas que faltam, não risca opinião e não
 * diz se a ordem foi a certa: mostra só o que a visão trouxe. Sem folha nenhuma, não existe.
 */
export function BellPanel(props: {
  bell: BellView | undefined;
  /** O jogador preferiu esperar: a decisão fica recolhida até a próxima folha. */
  waiting?: boolean;
  disabled?: boolean;
  busy?: ReadonlySet<string>;
  motion?: boolean;
  actions: Actions;
}) {
  const { bell, actions } = props;
  const art = useArt();
  const drawing = useDrawing(art && bell !== undefined);
  const busy = props.busy ?? NOTHING;
  const open = bell === undefined ? [] : bell.sheets.flatMap((sheet) => sheet.notes ? [noteKey(sheet.number)] : []); // prettier-ignore
  if (bell?.decision !== undefined) {
    open.push(ORDER_KEY);
  }
  const title = useFocusAfterAnswer(
    open,
    new Set([...busy].filter((key) => key === ORDER_KEY || key.startsWith('noteBellSheet:'))),
  );
  if (bell === undefined) {
    return null;
  }
  const shared: Shared = {
    bell,
    disabled: props.disabled ?? false,
    busy,
    motion: props.motion ?? true,
    drawing,
    actions,
  };
  const { decision, order, ending } = bell;
  const notebook = art ? <Book {...shared} /> : <PlainNotebook {...shared} />;
  return (
    <section class="bell" aria-labelledby={BELL_ANCHOR} data-testid="bell">
      <h2 id={BELL_ANCHOR} ref={title} tabIndex={-1}>
        <Icon name={BELL_ICON} /> {bell.title}
      </h2>
      {ending === undefined ? null : <Ending {...shared} ending={ending} art={art} />}
      {order === undefined || order.text === null ? null : (
        <article class="bell-paper bell-ordered" data-testid="bell-ordered">
          {art ? <Arch drawing={drawing} name={order.choice} /> : null}
          <div>
            <h3>{order.label}</h3>
            <p class="bell-text">{order.text}</p>
          </div>
        </article>
      )}
      {decision === undefined ? null : props.waiting ? (
        <div class="bell-waiting">
          <p class="muted">{decision.wait.hint}</p>
          <button
            type="button"
            class="link"
            onClick={() => actions.run('lords.waitBell', { wait: false })}
          >
            {decision.title}
          </button>
        </div>
      ) : (
        <Decision {...shared} decision={decision} art={art} />
      )}
      {ending === undefined ? (
        notebook
      ) : (
        <details class="bell-again">
          <summary>Reler o caderno</summary>
          {notebook}
        </details>
      )}
    </section>
  );
}

const NOTHING: ReadonlySet<string> = new Set();
