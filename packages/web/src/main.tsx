import '@vscode/codicons/dist/codicon.css';
import './theme/themes.css';
import './styles.css';
import './art/art.css';
import './art/portrait.css';
import './workbench/workbench.css';

import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';

import { controllerActions } from './app/actions';
import { Controller } from './app/controller';
import { DialogHost } from './app/DialogHost';
import { DialogService } from './app/dialogs';
import { formatHash, formatNewGameHash, type ParsedHash, parseHashTarget } from './app/router';
import { browserNotifier, type NotificationApi } from './notifications/browserNotifications';
import { frameClass } from './art/mode';
import { Toasts } from './notifications/Toasts';
import { isPaletteShortcut, openPalette } from './palette/CommandPalette';
import { bindCommands, createCommands } from './palette/commands';
import { browserStore, browserTokenStore, openStorage } from './services/browserStore';
import { deviceLabel } from './services/device';
import { type LockManagerLike, refreshLock, storageSettle } from './services/sessionLock';
import { watchOtherTabs } from './services/tabSync';
import { watchPage } from './services/visibility';
import { applyTheme, resolveTheme, systemTheme } from './theme/theme';
import { useController, Workbench } from './workbench/Workbench';

const NARROW = '(max-width: 720px)';
/** Também o celular deitado, que é largo e baixo. */
const SMALL = '(max-width: 720px), (max-height: 500px)';

const { storage, persistent } = openStorage(() => window.localStorage);
const locks = (navigator as { locks?: LockManagerLike }).locks;
const store = browserStore(storage);
const notificationApi = (window as { Notification?: NotificationApi }).Notification;
const notifier = browserNotifier(notificationApi);
const dialogs = new DialogService();

const controller = new Controller({
  // O app é servido pela mesma origem da API (ADR 0008): `/v1` é um caminho relativo.
  baseUrl: '',
  store,
  tokenStore: browserTokenStore(storage),
  fetch: (input, init) => window.fetch(input, init),
  refreshLock: refreshLock(
    locks,
    storageSettle(window, {
      setTimeout: (callback, ms) => window.setTimeout(callback, ms),
      clearTimeout: (handle: number) => window.clearTimeout(handle),
    }),
  ),
  persistentStorage: persistent,
  validateResponses: import.meta.env.DEV,
  // Sem a Web Locks API, um atraso aleatório reduz a chance de duas abas renovarem juntas.
  ...(locks === undefined ? { refreshJitterMs: 250 } : {}),
  deviceLabel: deviceLabel(navigator.userAgent),
  notifier,
  log: (message) => console.warn(message),
});

const currentTheme = () =>
  resolveTheme(
    controller.preferences.theme,
    systemTheme((query) => window.matchMedia(query)),
  );

const commands = createCommands(controller, dialogs, {
  download: (filename, content) => {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
  copy: (text) =>
    // Sem contexto seguro não há `navigator.clipboard`: o texto vai para um campo selecionável.
    navigator.clipboard?.writeText(text) ?? Promise.reject(new Error('sem área de transferência')),
  pageUrl: () => `${window.location.origin}${window.location.pathname}`,
  reload: () => window.location.reload(),
  sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
  currentTheme,
  openPalette: () => void showPalette(),
  reveal: (elementId) => {
    // A aba pedida só é desenhada depois deste comando: a seção existe no quadro seguinte.
    requestAnimationFrame(() => {
      const section = document.getElementById(elementId);
      if (section === null) {
        return;
      }
      revealBelowHeader(section);
      section.focus({ preventScroll: true });
    });
  },
});
bindCommands(controller, commands);

/**
 * Leva o título de uma seção ao alto da área da aba, logo abaixo do cabeçalho preso do feudo
 * (quando ele está preso). O que vem depois do título (o aviso da incursão, a obra da defesa)
 * fica à vista, em vez de cair na metade de baixo da tela, que é onde ficam os avisos do canto.
 * Uma seção perto do fim da aba sobe o quanto a rolagem deixa.
 */
function revealBelowHeader(section: HTMLElement): void {
  section.scrollIntoView({ block: 'start' });
  const scroller = section.closest('.editor-content');
  const header = scroller?.querySelector('.header');
  if (
    scroller === null ||
    scroller === undefined ||
    !(header instanceof HTMLElement) ||
    getComputedStyle(header).position !== 'sticky'
  ) {
    return;
  }
  // Um respiro de 8 px entre o cabeçalho e o título.
  const covered = header.getBoundingClientRect().bottom + 8 - section.getBoundingClientRect().top;
  if (covered > 0) {
    scroller.scrollBy({ top: -covered });
  }
}

async function showPalette(): Promise<void> {
  if (dialogs.current !== null) {
    // Já há um diálogo à vista: a paleta não se empilha sobre ele.
    return;
  }
  try {
    await openPalette(dialogs, commands);
  } catch (error) {
    controller.toast({
      kind: 'error',
      text: error instanceof Error ? error.message : String(error),
    });
  }
}

const actions = controllerActions(controller);

function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

function App() {
  useController(controller);
  const narrow = useMedia(NARROW);
  const small = useMedia(SMALL);
  const theme = currentTheme();

  return (
    <>
      {/* `key`: ao cruzar os 720 px a bancada recomeça com a barra lateral no estado certo. */}
      <Workbench
        key={narrow ? 'narrow' : 'wide'}
        controller={controller}
        actions={actions}
        theme={theme}
        narrow={narrow}
        small={small}
        browserNotificationsSupported={notifier.supported}
      />
      <Toasts
        frame={frameClass(controller.preferences)}
        // No modo discreto o controlador não gera avisos do jogo; o que resta aqui é resposta a
        // uma ação do próprio jogador (recusa, erro), e isso ele precisa ver.
        // Na tela pequena, o recado sem pressa está no alto da aba (`PageNotice`).
        toasts={small ? controller.toasts.filter((toast) => !toast.calm) : controller.toasts}
        narrow={narrow}
        onDismiss={(id) => controller.dismissToast(id)}
      />
      <DialogHost
        dialogs={dialogs}
        art={!controller.preferences.discreetMode}
        motion={controller.preferences.panoramaMotion}
        // Sem contexto seguro não há `navigator.clipboard`: o botão só não muda para "Copiado".
        copy={(text) =>
          navigator.clipboard?.writeText(text) ??
          Promise.reject(new Error('sem área de transferência'))
        }
      />
    </>
  );
}

// --- O que liga o controlador ao navegador ----------------------------------------

/** O que o endereço `#/nova` trouxe além da semente. */
const linkOf = (target: Extract<ParsedHash, { kind: 'newGame' }>) => ({
  pace: target.pace,
  difficulty: target.difficulty,
  scenario: target.scenario,
  warnings: target.warnings,
});

const syncTheme = () => applyTheme(document.documentElement, currentTheme());
/**
 * Põe a aba atual no endereço. Uma navegação do jogador cria uma entrada no histórico; uma
 * correção (endereço sem aba, aba que não existe, "voltar" para uma aba que redireciona)
 * substitui a entrada, ou o botão "voltar" ficaria preso refazendo o mesmo redirecionamento.
 */
let correcting = true;
const syncHash = () => {
  const hash =
    controller.route === 'welcome' &&
    (controller.pendingSeed !== null || controller.pendingLink !== null)
      ? formatNewGameHash(controller.pendingSeed, controller.pendingLink ?? {})
      : formatHash(controller.route);
  if (window.location.hash === hash) {
    return;
  }
  if (correcting) {
    window.history.replaceState(null, '', hash);
  } else {
    window.location.hash = hash;
  }
};

syncTheme();
controller.onChange(syncTheme);
for (const query of ['(prefers-color-scheme: light)', '(prefers-contrast: more)']) {
  window.matchMedia(query).addEventListener('change', syncTheme);
}

window.addEventListener('hashchange', () => {
  // O endereço mudou por fora (voltar, avançar, digitado): o que o app ajustar a partir daqui
  // é correção, não navegação nova.
  correcting = true;
  const target = parseHashTarget(window.location.hash);
  if (target?.kind === 'newGame') {
    if (controller.hasGame) {
      syncHash();
      correcting = false;
      controller.runCommand('lords.newGame', {
        seed: target.seed,
        askSeed: true,
        link: linkOf(target),
      });
      return;
    }
    controller.setPendingSeed(target.seed, true, linkOf(target));
    controller.navigate('welcome');
  } else if (target !== null && target.route !== controller.route) {
    controller.navigate(target.route);
  }
  syncHash();
  correcting = false;
});

window.addEventListener('keydown', (event) => {
  if (isPaletteShortcut(event)) {
    // F1 abriria a ajuda do navegador; Ctrl+K, a barra de busca.
    event.preventDefault();
    void showPalette();
  }
});

watchPage(
  { document, window },
  {
    onVisibility: (visible) => controller.setVisible(visible),
    onOnline: () => controller.handleOnline(),
  },
);
watchOtherTabs(window, (change) => controller.handleTabChange(change));

// A conta e o estado guardados são lidos antes do primeiro desenho: quem recarrega a página
// vê o feudo de imediato, sem passar pelas boas-vindas (cujo campo roubaria o foco).
const initialTarget = parseHashTarget(window.location.hash);
const started = controller.start(
  initialTarget?.kind === 'route' ? initialTarget.route : null,
  initialTarget?.kind === 'newGame'
    ? { seed: initialTarget.seed, link: linkOf(initialTarget) }
    : undefined,
);

const root = document.getElementById('root');
if (root !== null) {
  render(<App />, root);
}

void started.then(() => {
  syncHash();
  correcting = false;
  // Só depois da primeira abertura as mudanças de aba passam a mexer no endereço.
  controller.onChange(syncHash);
  if (initialTarget?.kind === 'newGame' && controller.hasGame) {
    controller.runCommand('lords.newGame', {
      seed: initialTarget.seed,
      askSeed: true,
      link: linkOf(initialTarget),
    });
  }
});
