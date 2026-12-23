import type { HouseFace } from './houses/types';
import { FaceBox, keep, loadBust, loaded, useLoaded } from './HouseArt';
import type { SceneSource } from './lazyScene';
import { useArt } from './mode';
import type { NightState } from './night/signs';
import type { PanoramaSeason } from './panorama/types';
import type { Scene } from './scenes/draw';
import type { SceneDrawing } from './scenes/kit';
import type { YearSign } from './years/types';

/**
 * O que a primeira noite e os portões desenham (v0.8). Nada disto vem antes da hora: cada pintura é
 * baixada quando a cena dela está na tela, e os sinais do panorama, quando há o que mostrar.
 */
const STAKE = () => import('./night/firstStake');
const LINE = () => import('./night/firstLine');
const MULE = () => import('./night/firstMule');
const LIGHT = () => import('./night/lightInTheWoods');
const VISIT = () => import('./night/brigidaVisit');

const CARDS: Readonly<Record<string, () => Promise<SceneDrawing>>> = {
  'night.stake': async () => (await STAKE()).open,
  'night.stake.well': async () => (await STAKE()).atTheWell,
  'night.stake.road': async () => (await STAKE()).atTheRoad,
  'night.line': async () => (await LINE()).open,
  'night.line.bench': async () => (await LINE()).bench,
  'night.line.queue': async () => (await LINE()).queue,
  'night.mule': async () => (await MULE()).open,
  'night.mule.pennant': async () => (await MULE()).pennant,
  'night.mule.mule': async () => (await MULE()).porter,
  'night.light': async () => (await LIGHT()).open,
  'night.light.send': async () => (await LIGHT()).send,
  'night.light.kindle': async () => (await LIGHT()).kindle,
  'night.light.wait': async () => (await LIGHT()).wait,
  'night.answer': async () => (await VISIT()).open,
  'night.answer.signal': async () => (await VISIT()).signal,
  'night.answer.soup': async () => (await VISIT()).soup,
  'night.echo.leaves': async () => (await import('./night/stakeLeaves')).card,
  'night.echo.notices': async () => (await import('./night/stakeNotices')).card,
  'night.echo.dark': async () => (await import('./night/lightWentOut')).card,
  'night.echo.chair': async () => (await import('./night/emptyChair')).card,
};

export const hasNightCard = (scene: string | undefined): scene is string =>
  scene !== undefined && Object.hasOwn(CARDS, scene);

export const nightCard = (scene: string, season: PanoramaSeason): SceneSource<Scene> => ({
  key: `card|${scene}|${season}`,
  async load() {
    const [{ drawCardScene }, drawing] = await Promise.all([
      import('./scenes/draw'),
      CARDS[scene]!(),
      import('./night/night.css'),
    ]);
    return drawCardScene(scene.replaceAll('.', '-'), drawing, season);
  },
});

const SIGNS = 'night|signs';
type Signs = typeof import('./night/signs');

/**
 * O sinal da noite para o panorama; `null` sem nada a mostrar, e `undefined` enquanto baixa: a cena
 * espera, para não mudar aos olhos de quem chega. Sem rede, ela vem sem ele.
 */
export function useNightSign(state: NightState | null): YearSign | null | undefined {
  const settled = useLoaded(
    state === null ? '' : SIGNS,
    () => keep(SIGNS, () => import('./night/signs')),
    state === null || loaded.has(SIGNS),
  );
  if (state === null) {
    return null;
  }
  const signs = loaded.get(SIGNS) as Signs | undefined;
  return signs?.nightSign(state) ?? (settled ? null : undefined);
}

const FACE = 'night|brigida';
const BRIGIDA = {
  key: FACE,
  load: () =>
    Promise.all([
      keep(FACE, async () => (await import('./night/brigidaFace')).face),
      import('./night/night.css'),
    ]),
  face: () => loaded.get(FACE) as HouseFace | undefined,
};

/** O rosto de Brígida. Decorativo: o nome dela está no texto ao lado. No modo discreto, nada. */
export function BrigidaFace() {
  return useArt() ? <FaceBox source={BRIGIDA} id="brigida" crop={false} /> : null;
}

/** Para os testes, que desenham sem esperar. */
export const prepareBrigida = () => Promise.all([loadBust(), BRIGIDA.load()]);
