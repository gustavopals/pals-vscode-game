import type { ViewState } from '@lotg/protocol';
import { useEffect, useRef } from 'preact/hooks';

import { CrestNiche } from '../art/Crest';
import { useArt } from '../art/mode';
import { remainingNow } from '../ui/format';
import { OBJECTIVES_SECTION } from '../ui/objectives';
import type { Actions } from './actions';
import { formatDuration } from './format';
import { Icon } from './shared';

/**
 * A primeira hora (V6C-T5): uma cena curta no alto do feudo recém-fundado, com o brasão pendurado
 * sobre o panorama e o caminho para o primeiro objetivo. Está no fluxo da página: não cobre nada nem
 * toma o foco. Sai pelo botão, com Esc ou quando o primeiro dia acaba, e não volta.
 */
export function Founding(props: {
  view: ViewState;
  elapsed?: number;
  /**
   * A cena da primeira noite logo abaixo. Com ela, a apresentação perde um parágrafo; se está aberta,
   * o "Agora não" é o dela, e a dispensa daqui a reduz junto.
   */
  scene?: 'open' | 'reduced' | undefined;
  actions: Actions;
}) {
  const { actions } = props;
  const audience = props.view.council.nextCardInSeconds;
  const { crest } = props.view.settlement;
  const art = useArt() && crest !== undefined;
  const root = useRef<HTMLElement>(null);
  const sceneOpen = useRef(false);
  sceneOpen.current = props.scene === 'open';
  const dismiss = () => {
    // Quem estava aqui dentro com o teclado volta à aba, e não ao começo da página.
    if (root.current?.contains(document.activeElement)) {
      document.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    }
    actions.run('lords.dismissFounding');
    if (sceneOpen.current) {
      actions.run('lords.showFirstNight', false);
    }
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        dismiss();
      }
    };
    // Um diálogo aberto fica com o Esc antes: ele o escuta na descida e não o deixa subir.
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <section ref={root} class="founding" aria-labelledby="founding-title" data-testid="founding">
      {art ? <CrestNiche crest={crest} /> : null}
      <div>
        {/* Vem antes do título da aba: não é um título na ordem da página, só o nome da região. */}
        <p id="founding-title">Os portões se abrem</p>
        <p>
          Há fumaça nas primeiras chaminés e lama nova no caminho. A sua bandeira subiu esta manhã,
          e a gente que veio com você espera uma palavra.
        </p>
        {props.scene === undefined ? (
          <p>O mundo anda mesmo quando você não está. Comece pequeno: o resto é história.</p>
        ) : null}
        {/* Na primeira hora nenhuma carta chega: sem o prazo, o silêncio parece defeito. */}
        {audience === null ? null : (
          <p>
            O Conselho pede audiência em{' '}
            {formatDuration(remainingNow(audience, props.elapsed ?? 0))}.
          </p>
        )}
        <p class="founding-actions">
          <button
            type="button"
            onClick={() => {
              actions.run('lords.dismissFounding');
              actions.run('lords.openPanel', OBJECTIVES_SECTION);
            }}
          >
            <Icon name="arrow-right" /> Ver por onde começar
          </button>
          {props.scene === 'open' ? null : (
            <button type="button" class="link" onClick={dismiss}>
              Agora não
            </button>
          )}
        </p>
      </div>
    </section>
  );
}
