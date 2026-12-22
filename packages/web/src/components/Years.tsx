import type { ViewState } from '@lotg/protocol';
import { useEffect, useRef } from 'preact/hooks';

import { useArt } from '../art/mode';
import { YearGlyph, YearMedal } from '../art/YearArt';
import { currentYear, type NamedYear, pastYears, YEAR_SECTION } from '../ui/years';
import type { Actions } from './actions';
import { Explained, Icon } from './shared';

/** O nome do ano ao lado do número dele, com a frase como explicação. */
export function YearName(props: { view: ViewState }) {
  const year = currentYear(props.view);
  if (year === null) {
    return null;
  }
  return (
    <span class="year-name" data-testid="year-name">
      {' '}
      · <YearGlyph id={year.id} /> <Explained why={year.text ?? ''}>{year.title}</Explained>
    </span>
  );
}

/**
 * A placa do ano em Hoje, no vazio à direita do cabeçalho largo. Repete para os olhos o que o nome
 * e a explicação dele já dizem: o leitor de tela não a ouve de novo.
 */
export function YearPlate(props: { view: ViewState }) {
  const year = currentYear(props.view);
  if (!useArt() || year === null) {
    return null;
  }
  return (
    <div class="year-plate" aria-hidden="true">
      <YearMedal id={year.id} />
      <span>
        <strong>{year.title}</strong>
        <span class="muted">{year.text}</span>
      </span>
    </div>
  );
}

/**
 * O sinal do ano que vem, só enquanto o outono o mostra. O emblema é sempre o mesmo: o que muda de
 * um ano para outro é a frase do servidor, e mais nada.
 */
export function YearSign(props: { view: Pick<ViewState, 'years'> }) {
  const sign = props.view.years?.sign ?? null;
  return sign === null ? null : (
    <p class="year-sign" data-testid="year-sign">
      <YearGlyph /> {sign}
    </p>
  );
}

const RAYS = Array.from({ length: 14 }, (_, i) => {
  const at = (turn: number) =>
    `${(100 + 100 * Math.cos(turn)).toFixed(1)} ${(100 + 100 * Math.sin(turn)).toFixed(1)}`;
  // Meio passo fora do eixo: o nome fica no vão entre dois raios.
  const turn = ((i + 0.5) * Math.PI) / 7;
  return `M100 100L${at(turn - 0.1)}L${at(turn + 0.1)}Z`;
}).join('');

/**
 * A chegada de um ano com nome, uma vez por ano e por navegador, no alto de Hoje. Fica no fluxo da
 * página: não cobre nada nem toma o foco. Sai pelo botão ou com Esc.
 */
export function YearArrival(props: { view: ViewState; actions: Actions }) {
  const { actions } = props;
  const art = useArt();
  const year = currentYear(props.view);
  const root = useRef<HTMLElement>(null);
  const dismiss = () => {
    // Quem estava aqui dentro com o teclado volta à aba, e não ao começo da página.
    if (root.current?.contains(document.activeElement)) {
      document.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    }
    actions.run('lords.dismissYear');
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        dismiss();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  if (year === null) {
    return null;
  }
  return (
    <section
      ref={root}
      class="year-arrival"
      aria-labelledby="year-arrival-title"
      data-testid="year-arrival"
    >
      {art ? (
        <div class="year-stage">
          <svg class="art year-rays" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <path d={RAYS} />
          </svg>
          <YearMedal id={year.id} />
        </div>
      ) : null}
      <div class="year-words">
        <p class="year-kicker muted">Começa o Ano {year.year}</p>
        {/* Vem antes do título da aba: é o nome da região, não um título na ordem da página. */}
        <p id="year-arrival-title" class="year-title">
          {year.title}
        </p>
        <p>{year.text}</p>
        <p class="year-arrival-actions">
          <button type="button" onClick={dismiss}>
            <Icon name="check" /> Que venha
          </button>
          <button
            type="button"
            class="link"
            onClick={() => {
              actions.run('lords.dismissYear');
              actions.run('lords.openPanel', YEAR_SECTION);
            }}
          >
            Ver no Reino
          </button>
        </p>
      </div>
    </section>
  );
}

/** O ano na aba Reino: o de agora, o sinal do próximo e os que já passaram. */
export function YearPanel(props: { view: Pick<ViewState, 'years' | 'calendar'> }) {
  const { years } = props.view;
  const year = currentYear(props.view);
  const past = pastYears(years);
  if (year === null && (years?.sign ?? null) === null && past.length === 0) {
    return null;
  }
  return (
    <section
      class="year-panel"
      id={YEAR_SECTION}
      aria-labelledby="kingdom-year-title"
      tabIndex={-1}
    >
      {year === null ? (
        <h2 id="kingdom-year-title">Os anos do feudo</h2>
      ) : (
        <div class="year-now">
          <YearMedal id={year.id} />
          <div>
            <h2 id="kingdom-year-title">
              Ano {year.year}: {year.title}
            </h2>
            <p>{year.text}</p>
          </div>
        </div>
      )}
      <YearSign view={props.view} />
      {past.length === 0 ? null : (
        <>
          <h3 class="year-past-title">Os anos que passaram</h3>
          <ul class="year-past">
            {past.map((entry) => (
              <li key={entry.year}>
                <YearMedal id={entry.id} />
                <span>
                  {entry.title}
                  <span class="muted">Ano {entry.year}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** O nome e o emblema do ano à vista na Crônica do Ano. */
export function YearHeading(props: { year: NamedYear | null }) {
  const { year } = props;
  return year === null ? null : (
    <div class="year-chronicle-year" data-testid="year-chronicle-name">
      <YearMedal id={year.id} />
      <p>
        <strong>{year.title}</strong>
        <span class="muted">Ano {year.year}</span>
      </p>
    </div>
  );
}
