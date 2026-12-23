import type { HouseFace } from '../houses/types';
import type { PanoramaSeason } from '../panorama/types';
import type { SceneKit } from '../scenes/kit';
import type { YearSign } from '../years/types';

/**
 * O que a Academia desenha (v0.7, Fase D). Cada lição é um arquivo, baixado só quando a visão a traz:
 * o emblema dela no vitral, o rosto de quem ensina e o corpo dessa pessoa na sala.
 */

/** Um caco de vidro, com o chumbo em volta; com `width`, um filete. Cabe em 72 × 72, em volta de (0,0). */
export type Shard = readonly [path: string, glass: string, width?: number];
export type Emblem = readonly Shard[];

export type LessonArt = {
  readonly emblem: Emblem;
  readonly teacher: HouseFace;
  /** De corpo inteiro, com o pé em (x, y), como a gente das cartas. */
  figure(kit: SceneKit, x: number, y: number, s: number): void;
  /** O que o costume deixa à vista no panorama, na estação em que ele age. */
  readonly sign?: YearSign;
};

/** Uma das quatro janelas. O vidro novo sobe por cima do que já está lá. */
export type GlassPane = {
  readonly season: PanoramaSeason;
  /** O emblema do costume que vale; `null` na janela vazia. */
  readonly lit: Emblem | null;
  /** O que está sendo pintado, e quanto já subiu, de 0 a 1. */
  readonly rising: { readonly emblem: Emblem; readonly share: number } | null;
  /** Tradição: a janela ganha moldura de ouro. */
  readonly tradition: boolean;
};
