import type { ViewState } from '@lotg/protocol';
import { useEffect, useState } from 'preact/hooks';

import { useArt } from '../art/mode';
import { panoramaDetails, panoramaHeadline, panoramaHour, panoramaProps } from '../ui/panorama';
import { Icon } from './shared';

/** A escolha guardada do jogador e como mudá-la. */
export type PanoramaChoice = {
  open: boolean;
  motion: boolean;
  onToggle(open: boolean): void;
};

type PanoramaModule = typeof import('../art/Panorama');
/** O desenho já baixado: ao voltar para a aba, a cena aparece no primeiro quadro. */
let loaded: PanoramaModule | null = null;

/** Baixa o desenho só quando ele vai aparecer. Sem rede, fica o texto e o jogo segue. */
function useDrawing(wanted: boolean): PanoramaModule | null {
  const [drawing, setDrawing] = useState(loaded);
  useEffect(() => {
    if (!wanted || drawing !== null) {
      return;
    }
    let mounted = true;
    import('../art/Panorama').then(
      (module) => {
        loaded = module;
        if (mounted) {
          setDrawing(module);
        }
      },
      () => undefined,
    );
    return () => {
      mounted = false;
    };
  }, [wanted, drawing]);
  return drawing;
}

/**
 * O panorama no alto do Feudo e, baixo, em Hoje. A cena é enfeite: o que ela mostra está sempre em
 * texto para o leitor de tela. Recolhido ou no modo discreto, o desenho nem é baixado.
 */
export function FiefPanorama(props: {
  view: ViewState;
  size: 'full' | 'low';
  choice: PanoramaChoice | undefined;
}) {
  const { view, size, choice } = props;
  const art = useArt();
  const open = art && choice !== undefined && choice.open;
  const drawing = useDrawing(open);
  if (choice === undefined) {
    return null;
  }
  const text = (
    <p class="sr-only">
      {panoramaHeadline(view)} {panoramaDetails(view)}
    </p>
  );
  if (!art) {
    return text;
  }
  const scene = panoramaProps(view, panoramaHour(new Date().getHours()), size);
  return (
    <div
      class={`panorama panorama-${open ? size : 'closed'}${choice.motion ? '' : ' still'}`}
      data-testid="panorama"
    >
      {open && drawing !== null ? <drawing.Panorama {...scene} /> : null}
      {text}
      <button
        type="button"
        class="secondary panorama-toggle"
        aria-expanded={open}
        title={open ? 'Recolher o panorama' : undefined}
        onClick={() => choice.onToggle(!open)}
      >
        <Icon name={open ? 'chevron-up' : 'chevron-down'} />{' '}
        <span class={open ? 'sr-only' : undefined}>Panorama do feudo</span>
      </button>
    </div>
  );
}
