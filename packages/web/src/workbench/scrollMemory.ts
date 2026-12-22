import type { RefObject } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';

import { GAME_ROUTES, type Route } from '../app/router';

/**
 * Onde o jogador parou em cada aba. Todas dividem a mesma área que rola: sem isto, a aba nova
 * herdaria a rolagem da anterior e abriria no meio.
 */
export class ScrollMemory {
  private readonly tops = new Map<Route, number>();
  private route: Route;
  private opening: number;
  private report: unknown;

  constructor(route: Route, opening: number, report: unknown) {
    this.route = route;
    this.opening = opening;
    this.report = report;
  }

  /** O jogador rolou a aba aberta. */
  scrolled(top: number): void {
    this.tops.set(this.route, top);
  }

  /**
   * O que está aberto agora. Devolve onde a área deve ficar, ou `null` se nada mudou: a aba nova
   * abre no alto; a já visitada, onde ficou. Outra partida ou outro relatório começam do alto.
   */
  moveTo(route: Route, opening: number, report: unknown): number | null {
    const changed = route !== this.route;
    const anotherGame = opening !== this.opening;
    if (anotherGame) {
      GAME_ROUTES.forEach((game) => this.tops.delete(game));
    }
    if (report !== this.report && report !== null) {
      this.tops.delete('today');
    }
    this.route = route;
    this.opening = opening;
    this.report = report;
    return changed || (anotherGame && GAME_ROUTES.includes(route))
      ? (this.tops.get(route) ?? 0)
      : null;
  }
}

/** Liga a memória à área da aba. Quem leva a uma seção (`reveal`) rola depois, e prevalece. */
export function useScrollMemory(
  area: RefObject<HTMLElement | null>,
  route: Route,
  opening: number,
  report: unknown,
): () => void {
  const memory = useRef<ScrollMemory | null>(null);
  memory.current ??= new ScrollMemory(route, opening, report);
  useLayoutEffect(() => {
    const top = memory.current?.moveTo(route, opening, report) ?? null;
    if (top !== null) {
      area.current?.scrollTo(0, top);
    }
  }, [route, opening, report]);
  return () => {
    if (area.current !== null) {
      memory.current?.scrolled(area.current.scrollTop);
    }
  };
}
