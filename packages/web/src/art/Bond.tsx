import type { ViewState } from '@lotg/protocol';

import { ArtMode } from './mode';
import { HeroPortrait } from './Portrait';

type Hero = ViewState['guild']['heroes'][number];
type Kind = NonNullable<Hero['bond']>['kind'];

/** Dois anéis: enlaçados na amizade; partidos e apartados, com a faísca no meio, na rixa. */
function Rings(props: { kind: Kind }) {
  return (
    <svg
      viewBox="0 0 48 48"
      class={`bond-rings bond-rings-${props.kind}`}
      aria-hidden="true"
      focusable="false"
    >
      <circle class="bond-disc" cx="24" cy="24" r="22" />
      {props.kind === 'companions' ? (
        <>
          <path class="bond-ring" d="M10 24a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
          <path class="bond-ring bond-ring-2" d="M20 24a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
          <path class="bond-ring" d="M26.8 17.6A9 9 0 0 1 28 24" />
        </>
      ) : (
        <>
          <path class="bond-ring" d="M18 16.5A8 8 0 1 0 18 31.5" />
          <path class="bond-ring bond-ring-2" d="M30 16.5A8 8 0 1 1 30 31.5" />
          <path class="bond-spark" d="M26 11L20 25H24L21.5 37L29 21.5H25L28 11Z" />
        </>
      )}
    </svg>
  );
}

/**
 * Os dois heróis de uma história (V6D-T1), no lugar da cena da carta. Na amizade a luz de cada rosto
 * fica do lado do outro, e os dois se inclinam para o meio; na rixa, a sombra, e cada um pende para
 * fora. Quem diz qual é a história é o tema público dela: a visão não traz outro sinal, e isto é só
 * enfeite. Os nomes estão no texto.
 */
export function BondPair(props: { heroes: readonly Hero[]; theme: string }) {
  const { heroes } = props;
  const kind: Kind = props.theme === 'road' ? 'rivals' : 'companions';
  return (
    <ArtMode.Consumer>
      {(art) =>
        art && heroes.length === 2 ? (
          <div class={`art card-pair card-pair-${kind}`} aria-hidden="true">
            {heroes.map((hero) => (
              <HeroPortrait key={hero.id} hero={hero} />
            ))}
            <Rings kind={kind} />
          </div>
        ) : null
      }
    </ArtMode.Consumer>
  );
}

/** O selo da ficha: o rosto do outro, com os anéis do laço ou da rixa pendurados. */
export function BondSeal(props: { kind: Kind; hero: Hero | undefined }) {
  const { hero } = props;
  return (
    <ArtMode.Consumer>
      {(art) =>
        art ? (
          <span class="art bond-seal" aria-hidden="true">
            {hero === undefined ? null : <HeroPortrait hero={hero} crop />}
            <Rings kind={props.kind} />
          </span>
        ) : null
      }
    </ArtMode.Consumer>
  );
}
