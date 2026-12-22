import type { ViewState } from '@lotg/protocol';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useEffect, useState } from 'preact/hooks';

import { ArtMode } from './mode';

type Hero = ViewState['guild']['heroes'][number];

export type PortraitProps = Pick<Hero, 'look'> & {
  /** Da visão, como texto: um id que esta versão não conhece cai no desenho de reserva. */
  classId?: string | undefined;
  traitIds?: readonly string[] | undefined;
  injured?: boolean;
  /** Só o rosto, para linhas de texto; sem ele, o busto no arco. */
  crop?: boolean;
};

let drawing: FunctionComponent<PortraitProps> | null = null;

/** Baixa o desenho uma vez. Falhou (sem ligação, versão trocada), a próxima montagem tenta de novo. */
export async function loadPortraits(): Promise<void> {
  drawing ??= (await import('./PortraitArt')).PortraitArt;
}

function PortraitBox(props: PortraitProps) {
  const [, redraw] = useState(0);
  useEffect(() => {
    if (drawing !== null) {
      return;
    }
    let gone = false;
    loadPortraits().then(
      () => gone || redraw((count) => count + 1),
      () => undefined,
    );
    return () => {
      gone = true;
    };
  }, []);
  const Drawing = drawing;
  return (
    <span class={`portrait-box ${props.crop ? 'portrait-box-crop' : ''}`} aria-hidden="true">
      {Drawing === null ? null : <Drawing {...props} />}
    </span>
  );
}

/**
 * O retrato de um herói. O desenho vem em um pedaço à parte, só quando há retrato na tela; até
 * lá, a caixa já tem o tamanho final e nada pula. É decorativo: o que ele mostra está em texto ao
 * lado. No modo discreto não há nem a caixa.
 */
export function Portrait(props: PortraitProps) {
  return <ArtMode.Consumer>{(art) => (art ? <PortraitBox {...props} /> : null)}</ArtMode.Consumer>;
}

/** O que só aparece sem arte: o ícone que o retrato substitui. */
export function WithoutArt(props: { children: ComponentChildren }) {
  return <ArtMode.Consumer>{(art) => (art ? null : props.children)}</ArtMode.Consumer>;
}

/** O retrato de um herói da equipe, com o que a visão diz dele agora. */
export function HeroPortrait(props: { hero: Hero; crop?: boolean }) {
  const { hero } = props;
  return (
    <Portrait
      look={hero.look}
      classId={hero.classId}
      traitIds={hero.traitIds}
      injured={hero.injury !== null}
      crop={props.crop ?? false}
    />
  );
}
