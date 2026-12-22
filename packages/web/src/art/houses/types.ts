import type { FacePieces, Mark, Mood } from '../portraitFace';
import type { SceneDrawing } from '../scenes/kit';
import type { YearSign } from '../years/types';

/**
 * O que uma casa vizinha desenha (v0.7, Fase C). Cada casa tem o seu arquivo, baixado só depois que
 * ela se apresenta; quem herda tem outro, que só chega com a herança.
 */

/** Um rosto de vizinho: as peças dos retratos de herói, com roupa e chapéu próprios. */
export type HouseFace = {
  readonly pieces: FacePieces & { readonly hairColor: string };
  readonly mood: Mood;
  /** O tecido do fundo e a cor da roupa: uma classe `house-*` de `houses.css`. */
  readonly tint: string;
  readonly motif: string;
  /** Por trás da cabeça e dos ombros. */
  readonly behind: readonly Mark[];
  readonly clothes: readonly Mark[];
  /** Sobre o rosto, antes do cabelo: rugas, óculos, olhos fechados. */
  readonly over?: readonly Mark[];
  /** Por cima do cabelo: coroa, elmo, véu. */
  readonly cover?: readonly Mark[];
  /** À frente de tudo: o que a pessoa traz nas mãos. */
  readonly front?: readonly Mark[];
  /** Quanto a cabeça já pende: só de quem envelheceu. */
  readonly stoop?: number;
};

export type HouseArt = {
  readonly elder: HouseFace;
  readonly aged: HouseFace;
  /** A casa, miúda, no horizonte do panorama. */
  readonly sign: YearSign;
};

/** As pinturas de carta, pelo identificador que a visão manda em `scene`. */
export type HouseCards = Readonly<Record<string, SceneDrawing>>;
