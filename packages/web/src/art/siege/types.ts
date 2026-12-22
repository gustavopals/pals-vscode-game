import type { PanoramaHour, PanoramaSeason, WingState } from '../panorama/types';

/**
 * O que a cena do Cerco precisa saber, e nada mais. Quem traduz a visão para isto é
 * `ui/siegeScene.ts`. Nenhum campo fala da Horda: as figuras de cada momento são fixas, e a cena
 * não tem como contar uma composição.
 */
export type SiegeMoment =
  /** O campo vazio, com o Cerco marcado. */
  | 'before'
  /** Menos de uma hora: a primeira onda à vista. */
  | 'sighted'
  /** Entre a primeira e a segunda onda. */
  | 'beasts'
  /** Entre a segunda e a terceira. */
  | 'longNight'
  /** A vitória: o rival vai embora, ou caiu. */
  | 'victory'
  | 'slain'
  | 'fall';

export type Wings = Readonly<Record<'left' | 'center' | 'right', WingState>>;

export type SiegeSceneProps = {
  moment: SiegeMoment;
  hour: PanoramaHour;
  season: PanoramaSeason;
  /** Sem Paliçada, de madeira ou de pedra. */
  wall: 'none' | 'wood' | 'stone';
  wings: Wings;
  /** O nível do Salão, que dá o porte do castelo. */
  hall: number;
  /** Há soldados no feudo: aparecem de guarda. A quantidade é enfeite. */
  garrison: boolean;
  banner: { field: string; metal: string };
  size: 'wide' | 'tall';
};

/** O estandarte do rival, à parte: o brasão dele é o do jogo, posto por quem monta a cena. */
export type Standard = {
  at: string;
  fallen: boolean;
  pole: string;
  cloth: string;
  /** O que passa por cima dele: a neve sobre o pano caído. */
  cover: string;
};

/** Onde o brasão fica no pano do estandarte. */
export const CREST_SEAT = 'translate(-23 -127) scale(.46)';

/** As folhas de uma cena, do fundo para a frente. */
export type SiegeDrawing = {
  /** As classes da luz, da estação e da situação. */
  look: string;
  viewBox: string;
  back: string;
  backLive: string;
  front: string;
  frontLive: string;
  standard: Standard;
  /** O que cai do céu, com o dobro da altura da cena; vazio fora do inverno. */
  fall: string;
};
