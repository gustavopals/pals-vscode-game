import type { ComponentChildren } from 'preact';

import { lazyDrawing } from '../art/drawing';
import { useArt } from '../art/mode';
import { gateScene, panoramaHour } from '../ui/panorama';

/** O mesmo desenho do Feudo: quem funda já o tem baixado quando a aba abre. */
const useDrawing = lazyDrawing(() => import('../art/Panorama'));

/**
 * O feudo visto da estrada, na luz da hora de quem chega: abre as boas-vindas e a entrada de quem
 * volta. Enfeite, sem texto próprio; no modo discreto nada é desenhado nem baixado.
 */
export function GateScene(props: {
  size: 'full' | 'low';
  motion: boolean;
  children?: ComponentChildren;
}) {
  const art = useArt();
  const drawing = useDrawing(art);
  if (!art) {
    return null;
  }
  const scene = gateScene(panoramaHour(new Date().getHours()), props.size);
  return (
    <div
      class={`panorama gate gate-${props.size}${props.motion ? '' : ' still'}`}
      aria-hidden="true"
      data-testid="gate"
    >
      {drawing === null ? null : <drawing.Panorama {...scene} />}
      {props.children}
    </div>
  );
}
