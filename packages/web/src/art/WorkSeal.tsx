import './ornaments.css';

import { ArtMode } from './mode';

/** O lacre da obra pronta: cera com o martelo do mestre de obras. O texto ao lado já diz o que é. */
export function WorkSeal(props: { codicon?: string }) {
  return (
    <ArtMode.Consumer>
      {(art) =>
        art ? (
          <svg viewBox="0 0 64 64" class="art work-seal" aria-hidden="true" focusable="false">
            <path
              class="work-wax-2"
              d="M32 3C39 2 43 7 49 8C56 10 55 17 59 22C63 28 59 34 60 40C60 48 53 49 49 54C44 60 37 57 31 60C24 63 19 57 14 54C7 51 8 44 5 38C1 31 6 27 6 20C7 12 14 13 19 8C23 4 27 4 32 3Z"
            />
            <circle class="work-wax-1" cx="31" cy="30" r="22" />
            <path
              class="work-mark"
              transform="rotate(38 31 30) translate(3.1 3) scale(0.9)"
              d="M28 23H34V52H28ZM16 12H45V24H16L13 21V15Z"
            />
          </svg>
        ) : props.codicon === undefined ? null : (
          <span class={`codicon codicon-${props.codicon}`} aria-hidden="true" />
        )
      }
    </ArtMode.Consumer>
  );
}
