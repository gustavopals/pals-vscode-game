import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { GameIcon } from '../art/GameIcon';
import { CLOSABLE_ROUTES, ROUTE_ICONS, ROUTE_LABELS, type Route } from '../app/router';
import { Icon } from '../components/shared';
import { pendingCards } from '../ui/council';

/** O respiro entre a aba ativa e a ponta da faixa: é onde a borda se esmaece. */
const EDGE = 28;

/** Traz a aba ativa para dentro da faixa e diz de que lado há mais abas. */
function useStrip(active: Route, marks: string) {
  const strip = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState('');
  const measure = () => {
    const list = strip.current;
    if (list !== null) {
      const left = list.scrollLeft > 1;
      const right = list.scrollLeft + list.clientWidth < list.scrollWidth - 1;
      setMore(`${left ? ' more-left' : ''}${right ? ' more-right' : ''}`);
    }
  };
  useLayoutEffect(() => {
    const list = strip.current;
    const tab = list?.querySelector('.editor-tab-active');
    if (list === null || tab === null || tab === undefined) {
      return;
    }
    const reveal = () => {
      const [box, own] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
      if (own.left < box.left + EDGE) {
        list.scrollLeft += own.left - box.left - EDGE;
      } else if (own.right > box.right - EDGE) {
        list.scrollLeft += own.right - box.right + EDGE;
      }
      measure();
    };
    reveal();
    // A janela que muda de largura, ou a letra que chega depois, tiraria a aba de vista outra vez.
    const watcher = new ResizeObserver(reveal);
    watcher.observe(list);
    return () => watcher.disconnect();
  }, [active, marks]);
  return { strip, more, measure };
}

/** As abas da área central. `Tab` chega à aba ativa; as setas trocam de aba. */
export function EditorTabs(props: {
  tabs: Route[];
  active: Route;
  /** Há um Relatório de Retorno por ler: a aba Hoje ganha um ponto. */
  hasNews: boolean;
  /** Há uma crônica de versão publicada por ler. */
  unreadNews?: boolean;
  /**
   * Cartas à espera de resposta: a aba do Conselho ganha o número, dito por extenso a quem não
   * o vê.
   */
  pendingCards?: number;
  onSelect: (route: Route) => void;
  onClose: (route: Route) => void;
}) {
  const { tabs, active } = props;
  const cards = props.pendingCards ?? 0;
  const { strip, more, measure } = useStrip(
    active,
    // O que muda a largura da faixa: as abas e as marcas delas.
    [tabs.length, cards, props.hasNews, props.unreadNews].join(),
  );
  const onKeyDown = (event: KeyboardEvent) => {
    const index = tabs.indexOf(active);
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    let next: Route | undefined;
    if (move !== undefined) {
      next = tabs[(index + move + tabs.length) % tabs.length];
    } else if (event.key === 'Home') {
      next = tabs[0];
    } else if (event.key === 'End') {
      next = tabs[tabs.length - 1];
    }
    if (next !== undefined) {
      event.preventDefault();
      props.onSelect(next);
      const list = (event.currentTarget as HTMLElement).closest('[role="tablist"]');
      // O foco acompanha a aba escolhida, depois que ela for redesenhada.
      queueMicrotask(() => list?.querySelector<HTMLElement>(`#tab-${next}`)?.focus());
    }
  };
  return (
    <div
      ref={strip}
      class={`editor-tabs${more}`}
      role="tablist"
      aria-label="Abas"
      onScroll={measure}
    >
      {tabs.map((route) => {
        const selected = route === active;
        return (
          <div key={route} class={selected ? 'editor-tab editor-tab-active' : 'editor-tab'}>
            <button
              type="button"
              role="tab"
              id={`tab-${route}`}
              aria-selected={selected}
              aria-controls="tabpanel"
              tabIndex={selected ? 0 : -1}
              onClick={() => props.onSelect(route)}
              onKeyDown={onKeyDown}
            >
              {/* Preferências e Sobre são do editor; as outras abas são do jogo. */}
              {route === 'settings' || route === 'about' ? (
                <Icon name={ROUTE_ICONS[route]} />
              ) : (
                <GameIcon id={route} codicon={ROUTE_ICONS[route]} />
              )}
              {ROUTE_LABELS[route]}
              {route === 'news' && props.unreadNews ? <span class="chip">novo</span> : null}
              {route === 'today' && props.hasNews ? (
                <span class="dot" role="img" aria-label="há novidades" />
              ) : null}
              {route === 'council' && cards > 0 ? (
                <span class="tab-count" role="img" aria-label={pendingCards(cards)}>
                  {cards}
                </span>
              ) : null}
            </button>
            {CLOSABLE_ROUTES.includes(route) ? (
              <button
                type="button"
                class="tab-close"
                aria-label={`Fechar a aba ${ROUTE_LABELS[route]}`}
                title="Fechar"
                tabIndex={selected ? 0 : -1}
                onClick={() => props.onClose(route)}
              >
                <Icon name="close" />
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
