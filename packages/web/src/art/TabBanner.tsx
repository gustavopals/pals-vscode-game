import './ornaments.css';

import type { ViewState } from '@lotg/protocol';

import { GameIcon } from './GameIcon';
import { ArtMode } from './mode';

/**
 * A flâmula que pende do alto de cada aba, nas cores do feudo e com o ícone do lugar. É enfeite: o
 * nome da aba está na própria aba. Em janela estreita ela sai, porque ali o texto usa a linha toda.
 */
export function TabBanner(props: {
  id: string;
  crest?: ViewState['settlement']['crest'] | undefined;
}) {
  return (
    <ArtMode.Consumer>
      {(art) =>
        art ? (
          <div
            class={`tab-banner crest-field-${props.crest?.colors.field ?? 'azure'}`}
            aria-hidden="true"
          >
            <svg viewBox="0 0 48 78" class="art" focusable="false">
              <path class="banner-shade" d="M5 0H45V76L25 63L5 76Z" />
              <path class="banner-cloth" d="M4 0H44V73L24 60L4 73Z" />
              <path class="banner-fold" d="M36 0H44V73L36 68Z" />
              <path class="banner-trim" d="M8 0V65.500L24 55L40 65.500V0" />
              <circle class="banner-disc" cx="24" cy="29" r="15.500" />
            </svg>
            <GameIcon id={props.id} />
          </div>
        ) : null
      }
    </ArtMode.Consumer>
  );
}
