import type { ViewState } from '@lotg/protocol';

import { useCustomSigns } from '../art/AcademyArt';
import { lazyDrawing } from '../art/drawing';
import { useArt } from '../art/mode';
import { useHouseSigns } from '../art/HouseArt';
import { useNightSign } from '../art/NightArt';
import { useYearArt } from '../art/YearArt';
import {
  moonPhase,
  panoramaDetails,
  panoramaHeadline,
  panoramaHour,
  panoramaProps,
} from '../ui/panorama';
import { customsAtWork } from '../ui/academy';
import { BELL_SECTION } from '../ui/bell';
import { nightHeld, nightSigns } from '../ui/night';
import type { Actions } from './actions';
import { Icon } from './shared';

/** A escolha guardada do jogador e como mudá-la. */
export type PanoramaChoice = {
  open: boolean;
  motion: boolean;
  onToggle(open: boolean): void;
};

/** O desenho só é baixado quando vai aparecer. Sem rede, fica o texto e o jogo segue. */
const useDrawing = lazyDrawing(() => import('../art/Panorama'));

/**
 * O panorama no alto do Feudo e, baixo, em Hoje. A cena é enfeite: o que ela mostra está sempre em
 * texto para o leitor de tela. Recolhido ou no modo discreto, o desenho nem é baixado.
 */
export function FiefPanorama(props: {
  view: ViewState;
  size: 'full' | 'low';
  choice: PanoramaChoice | undefined;
  actions?: Actions;
  /** A Companhia está contratada: as barracas dela aparecem fora da muralha. */
  company?: boolean;
  /** A cena da primeira noite está aberta, e não em uma linha (`useNightOpen`). */
  nightOpen?: boolean;
}) {
  const { view, size, choice, company = false } = props;
  const art = useArt();
  const open = art && choice !== undefined && choice.open;
  const drawing = useDrawing(open);
  // A cena espera os sinais do ano: desenhada antes, ela mudaria aos olhos de quem chega.
  const year = useYearArt(open ? view.years?.current?.id : undefined);
  const houses = useHouseSigns(open ? (view.neighbors?.houses ?? []).map(({ id }) => id) : []);
  // O desenho das barracas vem com o da lição, e o contrato pode durar mais do que o costume.
  const customs = useCustomSigns(
    open ? [...customsAtWork(view).map(({ id }) => id), ...(company ? ['company'] : [])] : [],
  );
  const night = useNightSign(open ? nightSigns(view) : null);
  if (choice === undefined) {
    return null;
  }
  const text = (
    <p class="sr-only">
      {panoramaHeadline(view)} {panoramaDetails(view, company)}
    </p>
  );
  if (!art) {
    return text;
  }
  const now = new Date();
  const scene = panoramaProps(
    view,
    nightHeld(view, props.nightOpen ?? false) ? 'night' : panoramaHour(now.getHours()),
    size,
    moonPhase(now.getTime()),
    year?.sign,
    houses,
    customs,
    company,
    night,
  );
  return (
    <div
      class={`panorama panorama-${open ? size : 'closed'}${choice.motion ? '' : ' still'}`}
      data-testid="panorama"
    >
      {open &&
      drawing !== null &&
      year !== undefined &&
      houses !== undefined &&
      customs !== undefined &&
      night !== undefined ? (
        <drawing.Panorama {...scene} />
      ) : null}
      {text}
      {open && view.bell !== undefined && props.actions !== undefined ? (
        // O caderno também abre pelo lago: a área da água é um botão.
        <button
          type="button"
          class="panorama-lake"
          title={view.bell.title}
          aria-label={`${view.bell.title}, no lago`}
          onClick={() => props.actions?.run('lords.openPanel', BELL_SECTION)}
        />
      ) : null}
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
