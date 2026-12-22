import type { YearPortrait } from '@lotg/protocol';

import type { CrestPieces } from '../art/Crest';
import { lazyDrawing } from '../art/drawing';
import { useArt } from '../art/mode';
import { portraitScene } from '../ui/panorama';

const useDrawing = lazyDrawing(() => import('../art/Panorama'));

/**
 * O ano em quatro quadros (V6D-T3): o feudo no fim de cada estação, com o panorama baixo. Cada quadro
 * tem a legenda do servidor, que diz o que o desenho mostra. Sem os quatro, ou no modo discreto, a
 * seção não existe. Um ano encerrado não muda: nada aqui é refeito no tique do relógio.
 */
export function YearPortraits(props: {
  portraits: readonly YearPortrait[] | undefined;
  /** O brasão de hoje, para as bandeiras; ausente na Crônica de outro feudo. */
  crest?: CrestPieces | undefined;
}) {
  const { portraits = [], crest } = props;
  const wanted = useArt() && portraits.length === 4;
  const drawing = useDrawing(wanted);
  if (!wanted) {
    return null;
  }
  return (
    <section class="year-portraits" aria-labelledby="year-portraits-title">
      <h3 id="year-portraits-title">O ano em quatro quadros</h3>
      <div class="year-portraits-wall">
        {portraits.map((portrait) => (
          <figure key={portrait.season}>
            <div class="year-portrait">
              {drawing === null ? null : <drawing.Panorama {...portraitScene(portrait, crest)} />}
            </div>
            <figcaption>
              <strong>{portrait.seasonLabel}</strong> <span class="muted">{portrait.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
