import type { ViewState } from '@lotg/protocol';

import type { NightState } from '../art/night/signs';

/**
 * A primeira noite e os portões (v0.8): da visão do servidor para a tela, sem regra nenhuma. Os textos
 * vêm prontos; aqui só se escolhe a cena à vista e o desenho dela.
 */
type FirstNight = NonNullable<ViewState['firstNight']>;
export type NightScene = FirstNight['scenes'][number];
export type NightSceneId = NightScene['id'];

export const NIGHT_ICON = 'lightbulb';
export const GATES_ICON = 'key';

/** A cena à espera de resposta: uma por vez, na ordem em que chegaram. */
export const openNightScene = ({ firstNight }: ViewState): NightScene | null =>
  firstNight?.scenes.find(({ chosen }) => chosen === null) ?? null;

/** O que a última resposta dada nesta página escreveu na Crônica. */
export type NightTold = {
  scene: NightSceneId;
  text: string;
  /** A cena que já esperava quando a resposta voltou: ela dá a vez ao desfecho; a que chega depois, não. */
  next: NightSceneId | null;
};

/** O desfecho à vista, se ainda é a vez dele. */
export const toldNight = (view: ViewState, told: NightTold | null): NightTold | null =>
  told !== null && (openNightScene(view)?.id ?? null) === told.next ? told : null;

export const nightScene = ({ firstNight }: ViewState, id: NightSceneId): NightScene | null =>
  firstNight?.scenes.find((scene) => scene.id === id) ?? null;

/** A pintura de uma cena: a de quando ela chega ou, respondida, a do que se escolheu. */
export function nightSceneArt(view: ViewState, { id, chosen }: NightScene): string {
  const place = view.firstNight?.panorama.stake === 'road' ? 'mule' : 'line';
  const base = `night.${id === 'visitor' ? place : id}`;
  return chosen === null ? base : `${base}.${chosen.id}`;
}

/**
 * Os Ecos da primeira noite. A visão não manda `scene` para eles, como manda para os da Academia: a
 * pintura é achada pelas duas respostas, que só essas quatro leituras têm (`night.test.ts` confere).
 */
const ECHOES: Readonly<Record<string, string>> = {
  'grow,plant': 'night.echo.leaves',
  'charge,read': 'night.echo.notices',
  'go,candles': 'night.echo.dark',
  'serve,follow': 'night.echo.chair',
};

export const nightEchoArt = (options: readonly { id: string }[]): string | undefined =>
  ECHOES[options.map(({ id }) => id).join()];

/** O que o panorama mostra da primeira noite e dos portões; `null` quando não há nada. */
export function nightSigns({ firstNight, gates }: ViewState): NightState | null {
  const { stake = null, visitor = null, light = null } = firstNight?.panorama ?? {};
  const closed = gates?.closed === true;
  return stake === null && light === null && !closed ? null : { stake, visitor, light, closed };
}

/** O mesmo, em frases da visão, para quem lê com a tela. */
export const nightTexts = ({ firstNight, gates }: ViewState): string[] => [
  ...(firstNight?.panorama.texts ?? []),
  ...(gates?.closed && gates.text !== null ? [gates.text] : []),
];

/**
 * É noite no panorama, seja qual for a hora do aparelho: a luz do mato espera resposta e a cena dela é a
 * que está aberta. Reduzida, ou ainda atrás de outra cena, vale o relógio de quem joga, e a luz fica.
 */
export const nightHeld = (view: ViewState, open: boolean): boolean =>
  open && view.firstNight?.panorama.night === true && openNightScene(view)?.id === 'light';
