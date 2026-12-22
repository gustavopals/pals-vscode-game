import type { GameEvent, ViewState } from '@lotg/protocol';

import type { Actions } from '../components/actions';
import { ColdBanner, FamineBanner, FirewoodNote, OfflineBanner } from '../components/Banners';
import { ConstructionsPanel } from '../components/ConstructionsPanel';
import { FiefPanorama, type PanoramaChoice } from '../components/FiefPanorama';
import { Founding } from '../components/Founding';
import { Header } from '../components/Header';
import { ObjectivesPanel } from '../components/ObjectivesPanel';
import { ChroniclePanel, MoralePanel, RecruitPanel } from '../components/Panels';
import { ResourcesTable } from '../components/ResourcesTable';
import { SmithyPanel } from '../components/SmithyPanel';
import { ThreatPanel } from '../components/ThreatPanel';
import { WorkersPanel } from '../components/WorkersPanel';

const NO_ORDERS: ReadonlySet<string> = new Set();

/**
 * A aba Feudo (GDD §13.3). Recebe o `ViewState` pronto e só o exibe: toda regra e toda conta
 * vêm do servidor. Sem ligação fica em modo leitura: nenhuma ordem é enviada nem guardada.
 */
export function FiefTab(props: {
  view: ViewState;
  elapsed: number;
  online: boolean;
  retryInSeconds: number | null;
  chronicle: GameEvent[];
  /** As ordens a caminho do servidor (`controller.guildOrders`). */
  busy?: ReadonlySet<string>;
  panorama?: PanoramaChoice | undefined;
  /** A cena do feudo recém-fundado (`controller.foundingScene`). */
  founding?: boolean;
  actions: Actions;
}) {
  const { view, elapsed, actions } = props;
  const disabled = !props.online;
  return (
    <div class="panel">
      <FiefPanorama view={view} size="full" choice={props.panorama} />
      {props.founding ? <Founding view={props.view} actions={props.actions} /> : null}
      <Header view={view} elapsed={elapsed} />
      <OfflineBanner
        online={props.online}
        retryInSeconds={props.retryInSeconds}
        actions={actions}
      />
      <FamineBanner famine={view.famine} notes={view.morale.notes} />
      <ColdBanner winter={view.winter} />
      <FirewoodNote view={view} />
      <div class="fief">
        <div class="column">
          <ResourcesTable view={view} disabled={disabled} actions={actions} />
          <WorkersPanel
            workers={view.workers}
            rules={view.workersRules}
            population={view.population}
            elapsed={elapsed}
            disabled={disabled}
            actions={actions}
            masters={view.masters}
            mastersWaiting={view.mastersWaiting}
          />
          <MoralePanel morale={view.morale} elapsed={elapsed} />
          <RecruitPanel
            recruitment={view.recruitment}
            population={view.population}
            elapsed={elapsed}
            disabled={disabled}
            actions={actions}
          />
        </div>
        <div class="column">
          <ConstructionsPanel
            constructions={view.constructions}
            elapsed={elapsed}
            disabled={disabled}
            actions={actions}
          />
          <SmithyPanel
            view={view}
            elapsed={elapsed}
            disabled={disabled}
            busy={props.busy ?? NO_ORDERS}
            actions={actions}
          />
          {/*
            Os objetivos antes da Ameaça (ADR 0016, item 10): no feudo recém-fundado o painel da
            Ameaça é longo e só repete obras trancadas, e quem chega procura o que fazer.
          */}
          <ObjectivesPanel view={view} online={props.online} actions={actions} />
          {/* Na coluna das obras: a saída da névoa é uma delas, a Torre de Vigia. */}
          <ThreatPanel
            view={view}
            elapsed={elapsed}
            disabled={disabled}
            busy={props.busy ?? NO_ORDERS}
            actions={actions}
          />
          <ChroniclePanel chronicle={props.chronicle} guild={view.guild} actions={actions} />
        </div>
      </div>
    </div>
  );
}
