import type { ViewState } from '@lotg/protocol';
import { useEffect, useRef } from 'preact/hooks';

import { CardScene } from '../art/CardScene';
import { useArt } from '../art/mode';
import { BrigidaFace } from '../art/NightArt';
import {
  NIGHT_ICON,
  type NightScene,
  nightScene,
  nightSceneArt,
  type NightTold,
  openNightScene,
  toldNight,
} from '../ui/night';
import type { Actions } from './actions';
import { Icon } from './shared';
import { useSceneSize } from './useSceneSize';

export type NightChoice = {
  /** Aberta ou reduzida pelo jogador; `null` enquanto ele não escolheu. */
  open: boolean | null;
  /** A frase da Crônica da última resposta dada nesta página. */
  told: NightTold | null;
  answering: boolean;
};

/**
 * Como a cena à espera aparece: inteira ou em uma linha. Sem escolha do jogador, a caixa estreita
 * começa pela linha, para o caminho dos objetivos não descer (aceite 5 da primeira noite).
 */
export function useNightOpen(view: ViewState, night: NightChoice | undefined) {
  const waiting = openNightScene(view) !== null;
  const told = toldNight(view, night?.told ?? null) !== null;
  const [frame, size] = useSceneSize(waiting);
  const open = night?.open ?? size === 'wide';
  return [frame, told ? 'reduced' : waiting ? (open ? 'open' : 'reduced') : undefined] as const;
}

const TITLE = 'first-night-title';

function Painting(props: { view: ViewState; scene: NightScene; small?: boolean }) {
  const { view, scene } = props;
  return (
    <CardScene
      theme={scene.theme}
      season={view.calendar.season}
      scene={nightSceneArt(view, scene)}
      small={props.small ?? false}
    />
  );
}

/**
 * A primeira noite (v0.8; ADR 0031): uma cena por vez, na página e sem prazo. Não abre janela, não toma
 * o foco quando chega e não conta como pendência. Depois da resposta ficam a pintura do que se
 * escolheu e a frase que foi para a Crônica, até a cena seguinte.
 */
export function FirstNight(props: {
  view: ViewState;
  open: boolean;
  told: NightChoice['told'];
  answering: boolean;
  online: boolean;
  /** A apresentação da fundação ainda está logo acima. */
  introduced: boolean;
  actions: Actions;
}) {
  const { view, actions } = props;
  const art = useArt();
  const told = toldNight(view, props.told);
  const answered = told === null ? null : nightScene(view, told.scene);
  const scene = answered === null ? openNightScene(view) : null;
  const waiting = view.firstNight?.waiting ?? null;
  const outcome = useRef<HTMLParagraphElement>(null);
  const mine = useRef(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  // Quem respondeu pelo teclado perderia o lugar com o botão que sumiu: o foco vai à frase.
  useEffect(() => {
    if (mine.current && told !== null) {
      mine.current = false;
      if (document.activeElement === document.body) {
        outcome.current?.focus({ preventScroll: true });
      }
    }
  }, [told]);
  // E quem reduziu ou reabriu segue no botão que faz o contrário.
  useEffect(() => {
    if (moved.current) {
      moved.current = false;
      if (document.activeElement === document.body) {
        toggle.current?.focus({ preventScroll: true });
      }
    }
  }, [props.open, told]);
  const show = (open: boolean) => {
    moved.current = true;
    actions.run('lords.showFirstNight', open);
    if (!open && props.introduced) {
      actions.run('lords.dismissFounding');
    }
  };

  if (scene !== null && !props.open) {
    return (
      <section class="night night-line" aria-label={scene.title} data-testid="first-night">
        {scene.id === 'answer' && art ? (
          <BrigidaFace />
        ) : (
          <Painting view={view} scene={scene} small />
        )}
        <p>{scene.reducedText}</p>
        <button
          ref={toggle}
          type="button"
          class="secondary"
          aria-expanded={false}
          onClick={() => show(true)}
        >
          Ver a cena
        </button>
      </section>
    );
  }
  if (scene !== null) {
    return (
      <section class="night" aria-labelledby={TITLE} data-testid="first-night">
        <Painting view={view} scene={scene} />
        <div class="night-words">
          <div class="night-head">
            {scene.id === 'answer' ? <BrigidaFace /> : null}
            <p id={TITLE} class="night-title">
              {scene.title}
            </p>
          </div>
          <p class="night-text">{scene.text}</p>
        </div>
        <ul class="night-options" aria-label={`Respostas a ${scene.title}`}>
          {scene.options.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                class="secondary"
                disabled={!props.online || props.answering}
                aria-describedby={`night-${option.id}`}
                onClick={() => {
                  mine.current = true;
                  actions.run('lords.answerFirstNight', { scene: scene.id, optionId: option.id });
                }}
              >
                {option.label}
              </button>
              <div id={`night-${option.id}`}>
                <p class="night-hint">{option.hint}</p>
                {option.effectText === undefined ? null : <p>{option.effectText}</p>}
                {option.remembered === undefined ? null : (
                  <p class="night-remembered">{option.remembered}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p class="night-end">
          <button ref={toggle} type="button" class="link" onClick={() => show(false)}>
            Agora não
          </button>
        </p>
      </section>
    );
  }
  if (answered !== null && told !== null) {
    return (
      <section class="night night-told" aria-labelledby={TITLE} data-testid="first-night">
        <Painting view={view} scene={answered} />
        <div class="night-words">
          <p id={TITLE} class="night-title">
            {answered.chosen?.label ?? answered.title}
          </p>
          <p ref={outcome} class="night-text" tabIndex={-1} role="status">
            {told.text}
          </p>
          {waiting === null ? null : <p class="night-hint">{waiting}</p>}
          <p class="night-end">
            <button
              type="button"
              class="link"
              onClick={() => {
                moved.current = told.next !== null;
                actions.run('lords.showFirstNight', told.next !== null);
              }}
            >
              {told.next === null ? 'Fechar a cena' : 'Ver a cena seguinte'}
            </button>
          </p>
        </div>
      </section>
    );
  }
  return waiting === null ? null : (
    <p class="night-waiting" data-testid="first-night">
      <Icon name={NIGHT_ICON} /> {waiting}
    </p>
  );
}
