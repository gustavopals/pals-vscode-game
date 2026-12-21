import type { ReturnReport, ViewState } from '@lotg/protocol';

import type { Actions } from '../components/actions';
import { ColdBanner, FamineBanner, OfflineBanner } from '../components/Banners';
import { FiefPanorama, type PanoramaChoice } from '../components/FiefPanorama';
import { Header } from '../components/Header';
import { Today } from '../components/Today';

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
  busy?: ReadonlySet<string> | undefined;
  panorama?: PanoramaChoice | undefined;
  actions: Actions;
}) {
  return (
    <div class="panel">
      <FiefPanorama view={props.view} size="low" choice={props.panorama} />
      <Header view={props.view} elapsed={props.elapsed} />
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
        view={props.view}
        online={props.online}
        elapsed={props.elapsed}
        busy={props.busy}
        actions={props.actions}
      />
    </div>
  );
}
