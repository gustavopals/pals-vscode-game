import type { ViewState } from '@lotg/protocol';

import { useArt } from '../art/mode';
import { WarBanner } from '../art/WarBanner';

/**
 * Quem conduz a Horda (V6C-T3): nome, brasão e o que houve entre os dois, tudo da visão. É história,
 * não previsão: nada daqui diz o que vem nas ondas, e por isso não há número, prazo nem botão.
 */
export function WarlordPanel(props: { warlord: ViewState['warlord'] }) {
  const { warlord } = props;
  const art = useArt();
  if (warlord === undefined) {
    return null;
  }
  return (
    <section
      class={warlord.slain ? 'warlord warlord-slain' : 'warlord'}
      aria-labelledby="warlord-title"
    >
      {art ? <WarBanner crest={warlord.crest} fallen={warlord.slain} /> : null}
      <div>
        <p class="warlord-kicker">{warlord.slain ? 'Estandarte tombado' : 'À frente da Horda'}</p>
        <h2 id="warlord-title">{warlord.name}</h2>
        <p class="warlord-text">{warlord.text}</p>
        <p class="muted">Brasão: {warlord.crest.description}</p>
      </div>
    </section>
  );
}
