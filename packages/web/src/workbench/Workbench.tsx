import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

import type { Controller } from '../app/controller';
import { GAME_ROUTES, type Route } from '../app/router';
import type { Actions } from '../components/actions';
import '../art/feedback.css';
import { ArtMode, frameClass } from '../art/mode';
import { PageNotice } from '../notifications/PageNotice';
import { OfflineBanner } from '../components/Banners';
import { useElapsedSeconds } from '../components/shared';
import { Welcome } from '../components/Welcome';
import { difficultyDescription } from '../game/newGame';
import type { ThemeId } from '../services/preferences';
import { AboutTab } from '../tabs/About';
import { AcademyTab } from '../tabs/Academy';
import { ArmyTab } from '../tabs/Army';
import { siegeSummary } from '../ui/siege';
import { ChronicleTab } from '../tabs/Chronicle';
import { CouncilTab } from '../tabs/Council';
import { GuildTab } from '../tabs/Guild';
import { KingdomTab } from '../tabs/Kingdom';
import { FiefTab } from '../tabs/Fief';
import { MapTab } from '../tabs/Map';
import { MarketTab } from '../tabs/Market';
import { NewsTab } from '../tabs/News';
import { SettingsTab } from '../tabs/Settings';
import { TodayTab } from '../tabs/Today';
import { keptReports } from '../ui/expeditions';
import { todayRequests } from '../ui/memory';
import { buildTree } from '../ui/treeModel';
import { type Activity, ActivityBar } from './ActivityBar';
import { EditorTabs } from './EditorTabs';
import { useScrollMemory } from './scrollMemory';
import { SideBar } from './SideBar';
import { StatusBar } from './StatusBar';
import { useOrderMark } from './useOrderMark';

/**
 * Redesenha o componente a cada mudança do controlador. A assinatura é feita com
 * `useLayoutEffect`, junto com o primeiro desenho: `useEffect` só roda depois do próximo quadro,
 * e uma mudança que chegasse nesse intervalo (a resposta de `/version`, uma tecla) não
 * redesenharia nada.
 */
export function useController(controller: Controller): void {
  const [, redraw] = useState(0);
  useLayoutEffect(() => controller.onChange(() => redraw((count) => count + 1)), [controller]);
}

function TabContent(props: {
  controller: Controller;
  route: Route;
  elapsed: number;
  theme: ThemeId;
  actions: Actions;
  browserNotificationsSupported: boolean;
}) {
  const { controller, route, actions, elapsed } = props;
  const { view, connection } = controller;
  const online = connection.kind !== 'offline';
  const retryInSeconds =
    connection.kind === 'offline' ? Math.ceil(connection.retryInMs / 1000) : null;
  const account = controller.account.state;
  const panorama = {
    open: controller.preferences.panorama,
    motion: controller.preferences.panoramaMotion,
    onToggle: (open: boolean) => void controller.setPreferences({ panorama: open }),
  };

  const [reminded, setReminded] = useState<string | null>(null);
  const year =
    route === 'today' && online && view?.offering && todayRequests(view, elapsed).offering
      ? view.offering.year
      : null;
  const reminderKey = year === null ? null : `${controller.session.gameId}:${year}`;
  useEffect(() => {
    if (year === null) {
      setReminded(null);
    } else if (controller.claimOfferingReminder(year)) {
      setReminded(reminderKey);
    }
  }, [controller, year, reminderKey]);

  switch (route) {
    case 'welcome':
      return (
        <Welcome
          account={account.kind === 'signedOut' ? null : { displayName: account.displayName }}
          busy={controller.busy}
          online={online}
          githubAvailable={controller.githubAvailable}
          options={controller.newGameOptions}
          optionsPending={controller.catalog.status === 'loading'}
          motion={panorama.motion}
          legacy={controller.accountLegacy}
          initialSeed={controller.pendingSeed}
          initialLink={controller.pendingLink}
          openSeed={controller.openSeedField}
          actions={actions}
        />
      );
    case 'settings':
      return (
        <SettingsTab
          preferences={controller.preferences}
          theme={props.theme}
          browserNotificationsSupported={props.browserNotificationsSupported}
          game={
            view === null
              ? null
              : {
                  difficultyLabel: view.settlement.difficultyLabel,
                  paceLabel: view.settlement.paceLabel,
                  seed: view.seed,
                  vigil: view.settlement.vigil,
                  siegeText: view.siege?.result === null ? siegeSummary(view, elapsed) : null,
                  difficultyAbout: difficultyDescription(
                    controller.newGameOptions,
                    view.settlement.difficulty,
                  ),
                }
          }
          ranking={
            account.kind === 'signedOut'
              ? null
              : { listed: controller.rankingListed, saving: controller.rankingSaving }
          }
          onRanking={(listed) => void controller.setRankingListed(listed)}
          onChange={(patch) => void controller.setPreferences(patch)}
          onBrowserNotifications={(enabled) => void controller.setBrowserNotifications(enabled)}
          onNewGame={() => actions.run('lords.newGame')}
          onNewGameWithSeed={(seed) => actions.run('lords.newGame', { seed })}
        />
      );
    case 'about':
      return (
        <AboutTab
          server={controller.server}
          actions={actions}
          unreadNews={controller.hasUnreadNews}
        />
      );
    case 'news':
      return <NewsTab serverVersion={controller.serverVersion} />;
    case 'kingdom':
      return (
        <KingdomTab
          feats={view?.feats}
          yearProgress={view?.yearProgress}
          year={view ?? undefined}
          promise={view?.promise}
          promiseDisabled={!online || controller.guildOrders.has('makePromise')}
          bell={view?.bell}
          bellWaiting={controller.bellWaiting}
          online={online}
          busy={controller.guildOrders}
          motion={panorama.motion}
          stats={controller.stats}
          season={{
            current: controller.currentSeason,
            ranking: controller.seasonRanking,
            chronicle: controller.seasonChronicle,
            options: controller.newGameOptions,
            now: controller.now(),
            online,
            joining: controller.joiningSeason,
            joinError: controller.seasonJoinError,
            viewingSeason: controller.activeFief === 'season',
            hasSeasonFief: controller.seasonFief !== null,
          }}
          signedIn={account.kind !== 'signedOut'}
          crest={controller.activeFief === 'season' ? undefined : view?.settlement.crest}
          actions={actions}
        />
      );
    case 'chronicle':
      return (
        <ChronicleTab
          document={controller.chronicleDocument}
          yearDocument={controller.yearChronicleDocument}
          selectedYear={controller.selectedChronicleYear}
          completedYears={controller.view?.calendar.completedYears ?? []}
          reports={keptReports(controller.view?.guild)}
          events={controller.yearEvents}
          vows={controller.view?.vows}
          vowLabels={controller.vowLabels}
          crest={view?.settlement.crest}
          feats={view?.feats}
          portraits={controller.yearPortraits}
          years={view?.years}
          actions={actions}
        />
      );
    case 'today':
    case 'fief':
    case 'council':
    case 'guild':
    case 'market':
    case 'army':
    case 'map':
    case 'academy':
      if (view === null) {
        return (
          <main class="loading">
            <OfflineBanner online={online} retryInSeconds={retryInSeconds} actions={actions} />
            <p role="status">
              {online
                ? 'Abrindo os portões do feudo…'
                : 'Ainda não há um estado guardado neste navegador.'}
            </p>
          </main>
        );
      }
      if (route === 'map') {
        return (
          <MapTab
            view={view}
            elapsed={elapsed}
            online={online}
            retryInSeconds={retryInSeconds}
            busy={controller.guildOrders}
            actions={actions}
          />
        );
      }
      if (route === 'academy') {
        return (
          <AcademyTab
            view={view}
            elapsed={elapsed}
            online={online}
            retryInSeconds={retryInSeconds}
            busy={controller.guildOrders}
            motion={panorama.motion}
            actions={actions}
          />
        );
      }
      if (route === 'council') {
        return (
          <CouncilTab
            view={view}
            elapsed={elapsed}
            online={online}
            retryInSeconds={retryInSeconds}
            answering={controller.answering}
            record={controller.councilLog}
            actions={actions}
          />
        );
      }
      if (route === 'army') {
        return (
          <ArmyTab
            view={view}
            elapsed={elapsed}
            online={online}
            retryInSeconds={retryInSeconds}
            busy={controller.guildOrders}
            motion={panorama.motion}
            gatesShutHere={controller.gatesShutHere}
            actions={actions}
          />
        );
      }
      if (route === 'market') {
        return (
          <MarketTab
            view={view}
            elapsed={elapsed}
            online={online}
            retryInSeconds={retryInSeconds}
            busy={controller.guildOrders}
            actions={actions}
          />
        );
      }
      if (route === 'guild') {
        return (
          <GuildTab
            view={view}
            elapsed={elapsed}
            online={online}
            retryInSeconds={retryInSeconds}
            busy={controller.guildOrders}
            answering={controller.answering}
            focusedReport={controller.reportInFocus}
            actions={actions}
          />
        );
      }
      return route === 'today' ? (
        <TodayTab
          showOffering={reminded !== null && reminderKey === reminded}
          view={view}
          elapsed={elapsed}
          online={online}
          retryInSeconds={retryInSeconds}
          report={controller.report}
          missed={controller.missed}
          founding={controller.foundingScene}
          yearArriving={controller.yearArriving}
          night={{
            open: controller.nightOpen,
            told: controller.nightTold,
            answering: controller.nightAnswering,
          }}
          gatesShutHere={controller.gatesShutHere}
          busy={controller.guildOrders}
          bellWaiting={controller.bellWaiting}
          panorama={panorama}
          actions={actions}
        />
      ) : (
        <FiefTab
          view={view}
          elapsed={elapsed}
          online={online}
          retryInSeconds={retryInSeconds}
          chronicle={controller.chronicle}
          founding={controller.foundingScene}
          night={{
            open: controller.nightOpen,
            told: controller.nightTold,
            answering: controller.nightAnswering,
          }}
          gatesShutHere={controller.gatesShutHere}
          busy={controller.guildOrders}
          panorama={panorama}
          actions={actions}
        />
      );
  }
}

/**
 * A bancada (GDD §13.1): barra de atividades, barra lateral com a árvore, área central em abas
 * e barra de status, nesta ordem no documento, que é também a ordem do `Tab`.
 */
export function Workbench(props: {
  controller: Controller;
  actions: Actions;
  theme: ThemeId;
  /** A janela tem menos de 720 px: a barra lateral começa recolhida e abre por cima. */
  narrow: boolean;
  /** Tela pequena, também a do celular deitado: o recado sem pressa ocupa lugar na aba. */
  small?: boolean;
  browserNotificationsSupported: boolean;
}) {
  const { controller, actions } = props;
  useController(controller);
  const [activity, setActivity] = useState<Activity>('fief');
  const [sidebarOpen, setSidebarOpen] = useState(!props.narrow);
  const elapsed = useElapsedSeconds(controller.viewReceivedAt);
  const area = useRef<HTMLDivElement>(null);
  const onScroll = useScrollMemory(
    area,
    controller.route,
    controller.gameOpening,
    controller.report,
  );
  const account = controller.account.state;
  const signedIn = account.kind !== 'signedOut';
  const accountId = account.kind === 'signedOut' ? null : account.accountId;
  const title = controller.title(elapsed);
  // As decisões à espera: sem ligação a visão é a guardada, e as cartas dela não são anunciadas.
  const decisions =
    controller.connection.kind === 'online' && controller.view !== null
      ? controller.view.pendingDecisions.length
      : 0;

  useEffect(() => {
    document.title = title;
  }, [title]);

  // A aba já está desenhada. Uma abertura em segundo plano só conta quando voltar à vista.
  useLayoutEffect(() => {
    void controller.markNewsRead();
  }, [controller, controller.route, controller.visible, controller.serverVersion, accountId]);

  const markPress = useOrderMark(controller.acceptedOrders);

  const nodes = buildTree({
    view: controller.view,
    account,
    connection: controller.connection,
    chronicle: controller.chronicle,
    unseen: controller.unseen,
    elapsedSeconds: elapsed,
    githubAvailable: controller.githubAvailable,
    unreadNews: controller.hasUnreadNews,
  });

  const run = (id: string, arg?: unknown) => {
    controller.runCommand(id, arg);
  };
  const runFromSidebar = (id: string, arg?: unknown) => {
    run(id, arg);
    // Em tela estreita a barra lateral cobre o conteúdo: sai da frente depois de navegar.
    const order = ['lords.workersIncrease', 'lords.workersDecrease'].includes(id);
    if (props.narrow && !order) {
      setSidebarOpen(false);
    }
  };

  return (
    <ArtMode.Provider value={!controller.preferences.discreetMode}>
      <div class={`workbench${frameClass(controller.preferences)}`} onClickCapture={markPress}>
        <ActivityBar
          active={activity}
          sidebarOpen={sidebarOpen}
          unseen={controller.preferences.discreetMode ? 0 : controller.unseen}
          decisions={controller.preferences.discreetMode ? 0 : decisions}
          onSelect={(next) => {
            setSidebarOpen(next === activity ? !sidebarOpen : true);
            setActivity(next);
          }}
          onCommand={run}
        />
        <SideBar
          open={sidebarOpen}
          activity={activity}
          nodes={nodes}
          signedIn={signedIn}
          readOnly={controller.connection.kind !== 'online'}
          onCommand={runFromSidebar}
        />
        <div class="editor">
          <EditorTabs
            tabs={controller.tabs}
            active={controller.route}
            hasNews={controller.report !== null}
            unreadNews={controller.hasUnreadNews}
            pendingCards={controller.view?.council.pending.length ?? 0}
            onSelect={(route) => controller.navigate(route)}
            onClose={(route) => controller.closeTab(route)}
          />
          <div
            ref={area}
            onScroll={onScroll}
            class="editor-content"
            id="tabpanel"
            role="tabpanel"
            aria-labelledby={`tab-${controller.route}`}
          >
            {props.small !== true
              ? null
              : controller.toasts
                  .filter((toast) => toast.calm === true)
                  .map((toast) => (
                    <PageNotice
                      key={toast.id}
                      toast={toast}
                      onDismiss={(id) => controller.dismissToast(id)}
                    />
                  ))}
            <TabContent
              key={GAME_ROUTES.includes(controller.route) ? controller.gameOpening : undefined}
              controller={controller}
              route={controller.route}
              elapsed={elapsed}
              theme={props.theme}
              actions={actions}
              browserNotificationsSupported={props.browserNotificationsSupported}
            />
          </div>
        </div>
        <StatusBar
          input={controller.statusInput(elapsed)}
          fief={controller.seasonFief === null ? undefined : controller.activeFief}
          switchingDisabled={controller.busy}
          muted={
            controller.preferences.mutedUntil !== null &&
            controller.now() < controller.preferences.mutedUntil
          }
          onCommand={run}
        />
      </div>
    </ArtMode.Provider>
  );
}
