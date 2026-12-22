import type { Kit } from '../panorama/kit';
import type { Pen } from '../panorama/pen';
import type { SceneDrawing } from '../scenes/kit';

/**
 * O que um ano com nome desenha (v0.7, Fase B). Cada ano é um arquivo, baixado só depois que ele
 * começa: antes da virada nada do que vem está na página, nem como módulo.
 */

/** O emblema miúdo, na grade de 24 e com as peças dos ícones do jogo (`gameIcons.ts`). */
export type YearGlyph = { readonly tint: string; readonly art: string };

/** Os sinais do ano no panorama. Nenhum gasta o acaso da cena: o resto dela não muda de lugar. */
export type YearSign = {
  readonly id: string;
  /** Por cima do céu e atrás das nuvens. */
  sky?(pen: Pen, kit: Kit): void;
  /** No chão, antes das casas. */
  back?(kit: Kit): void;
  /** Por cima das casas, antes da gente e da Horda. */
  front?(kit: Kit): void;
};

export type YearArt = {
  readonly glyph: YearGlyph;
  /** O miolo do medalhão, em uma folha de 120 por 120; a borda de ouro é a mesma em todos. */
  medal(kit: Kit): void;
  readonly sign: YearSign;
};

/** As pinturas das cartas do ano, pela estação em que cada uma chega. */
export type YearCards = Readonly<Record<string, SceneDrawing>>;
