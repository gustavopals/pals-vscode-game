import type { GameEvent, ViewState } from '@lotg/protocol';

import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import type { Actions } from '../components/actions';
import {
  ColdBanner,
  FamineBanner,
  FirewoodNote,
  GatesNote,
  OfflineBanner,
} from '../components/Banners';
import { ConstructionsPanel } from '../components/ConstructionsPanel';
import { FiefPanorama, type PanoramaChoice } from '../components/FiefPanorama';
import { Founding } from '../components/Founding';
import { type NightChoice, useNightOpen } from '../components/FirstNight';
import { Header } from '../components/Header';
import { ObjectivesPanel } from '../components/ObjectivesPanel';
import { ChroniclePanel, MoralePanel, RecruitPanel } from '../components/Panels';
import { ResourcesTable } from '../components/ResourcesTable';
import { SmithyPanel } from '../components/SmithyPanel';
import { ThreatPanel } from '../components/ThreatPanel';
import { WorkersPanel } from '../components/WorkersPanel';
import { activeObjectives } from '../ui/objectives';

const NO_ORDERS: ReadonlySet<string> = new Set();

/** O último desenho: quem volta à aba já a encontra na ordem certa, sem a rolagem dar um salto. */
let lastStacked = false;

/** Se as duas colunas do feudo viraram uma: quem decide é a largura do painel, no CSS. */
function useStacked() {
  const columns = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(lastStacked);
  useLayoutEffect(() => {
    const grid = columns.current;
    if (grid === null) {
      return;
    }
    const measure = () => {
      const [first, second] = [...grid.children];
      lastStacked =
        first instanceof HTMLElement &&
        second instanceof HTMLElement &&
        first.offsetLeft === second.offsetLeft;
      setStacked(lastStacked);
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(grid);
    return () => watcher.disconnect();
  }, []);
  return { columns, stacked };
}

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
  /** A cena da primeira noite, que se lê em Hoje: aberta, ela faz noite também aqui. */
  night?: NightChoice;
  gatesShutHere?: boolean;
  actions: Actions;
}) {
  const { view, elapsed, actions } = props;
  const disabled = !props.online;
  const { columns, stacked } = useStacked();
  const [frame, scene] = useNightOpen(view, props.night);
  const objectives = <ObjectivesPanel view={view} online={props.online} actions={actions} />;
  // Em uma coluna, o que fazer ficaria no fim de seis telas: sobe para logo depois dos estoques,
  // no próprio documento, para o foco seguir a vista. Em duas, abrem a coluna das obras: no fim dela,
  // depois de quinze edifícios, quem chegava pelo botão da fundação via metade da tela vazia.
  const open = activeObjectives(view).length > 0;
  const early = stacked && open;
  return (
    <div class="panel" ref={frame}>
      <FiefPanorama
        view={view}
        size="full"
        choice={props.panorama}
        company={view.academy?.company?.hired === true}
        nightOpen={scene === 'open'}
        actions={actions}
      />
      {props.founding ? <Founding view={view} elapsed={elapsed} actions={actions} /> : null}
      <Header view={view} elapsed={elapsed} />
      <GatesNote gates={view.gates} shutHere={props.gatesShutHere ?? false} />
      <OfflineBanner
        online={props.online}
        retryInSeconds={props.retryInSeconds}
        actions={actions}
      />
      <FamineBanner famine={view.famine} notes={view.morale.notes} />
      <ColdBanner winter={view.winter} />
      <FirewoodNote view={view} />
      <div class="fief" ref={columns}>
        <div class="column">
          <ResourcesTable view={view} disabled={disabled} actions={actions} />
          {early ? objectives : null}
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
          {open && !stacked ? objectives : null}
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
          {/* Sem nenhum em aberto, os cumpridos esperam aqui, antes da Ameaça (ADR 0016, item 10). */}
          {open ? null : objectives}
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
