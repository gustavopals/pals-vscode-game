import type { GameEvent, ReturnReport, ViewState } from '@lotg/protocol';

import type { Actions } from '../components/actions';
import { ColdBanner, FamineBanner, GatesBanner, OfflineBanner } from '../components/Banners';
import { FiefPanorama, type PanoramaChoice } from '../components/FiefPanorama';
import { Founding } from '../components/Founding';
import { FirstNight, type NightChoice, useNightOpen } from '../components/FirstNight';
import { Header } from '../components/Header';
import { Today } from '../components/Today';
import { YearArrival, YearSign } from '../components/Years';

/**
 * A aba Hoje: o Relatório de Retorno, as decisões pendentes, "Antes de partir" e os objetivos em
 * aberto (GDD §2.3 e §12.2).
 */
export function TodayTab(props: {
  showOffering?: boolean;
  view: ViewState;
  elapsed: number;
  online: boolean;
  retryInSeconds: number | null;
  report: ReturnReport | null;
  missed?: readonly GameEvent[];
  busy?: ReadonlySet<string> | undefined;
  bellWaiting?: boolean;
  panorama?: PanoramaChoice | undefined;
  /** A cena do feudo recém-fundado (`controller.foundingScene`). */
  founding?: boolean;
  /** A chegada de um ano com nome (`controller.yearArriving`). */
  yearArriving?: boolean;
  /** O que o jogador fez da cena da primeira noite neste navegador (`controller.nightOpen`). */
  night?: NightChoice;
  gatesShutHere?: boolean;
  actions: Actions;
}) {
  const [frame, scene] = useNightOpen(props.view, props.night);
  return (
    <div class="panel" ref={frame}>
      <FiefPanorama
        view={props.view}
        size="low"
        choice={props.panorama}
        company={props.view.academy?.company?.hired === true}
        nightOpen={scene === 'open'}
        actions={props.actions}
      />
      {props.founding ? (
        <Founding view={props.view} elapsed={props.elapsed} scene={scene} actions={props.actions} />
      ) : null}
      <FirstNight
        view={props.view}
        open={scene === 'open'}
        told={props.night?.told ?? null}
        answering={props.night?.answering ?? false}
        online={props.online}
        introduced={props.founding ?? false}
        actions={props.actions}
      />
      {props.yearArriving ? <YearArrival view={props.view} actions={props.actions} /> : null}
      <Header view={props.view} elapsed={props.elapsed} plate />
      <YearSign view={props.view} />
      <GatesBanner gates={props.view.gates} shutHere={props.gatesShutHere ?? false} />
      <OfflineBanner
        online={props.online}
        retryInSeconds={props.retryInSeconds}
        actions={props.actions}
      />
      <FamineBanner famine={props.view.famine} notes={props.view.morale.notes} />
      <ColdBanner winter={props.view.winter} />
      <Today
        showOffering={props.showOffering ?? false}
        report={props.report}
        missed={props.missed}
        view={props.view}
        online={props.online}
        elapsed={props.elapsed}
        busy={props.busy}
        bellWaiting={props.bellWaiting ?? false}
        actions={props.actions}
      />
    </div>
  );
}
