import './cards.css';

import { hasLessonCard, lessonCard } from './AcademyArt';
import { hasHouseCard, houseCard } from './HouseArt';
import { type SceneSource, useScene, useSceneBody } from './lazyScene';
import { ArtMode } from './mode';
import { hasNightCard, nightCard } from './NightArt';
import type { PanoramaSeason } from './panorama/types';
import type { Scene } from './scenes/draw';
import type { SceneDrawing } from './scenes/kit';
import { hasYearCard, yearCard } from './YearArt';

/** Cada tema público da visão e a sua cena, baixada só quando uma carta dele está na tela. */
const SCENES: Readonly<Record<string, () => Promise<SceneDrawing>>> = {
  harvest: async () => (await import('./scenes/harvest')).harvest,
  works: async () => (await import('./scenes/works')).works,
  market: async () => (await import('./scenes/market')).market,
  hearth: async () => (await import('./scenes/hearth')).hearth,
  war: async () => (await import('./scenes/war')).war,
  wilds: async () => (await import('./scenes/wilds')).wilds,
  court: async () => (await import('./scenes/court')).court,
  road: async () => (await import('./scenes/road')).road,
};

export const hasScene = (theme: string | undefined): theme is string =>
  theme !== undefined && Object.hasOwn(SCENES, theme);

export const cardScene = (theme: string, season: PanoramaSeason): SceneSource<Scene> => ({
  key: `card|${theme}|${season}`,
  async load() {
    const [{ drawCardScene }, drawing] = await Promise.all([
      import('./scenes/draw'),
      SCENES[theme]!(),
    ]);
    return drawCardScene(theme, drawing, season);
  },
});

/** A pintura própria: a de uma carta do ano, a de uma carta de vizinho ou a da volta de quem ensinou. */
const hasOwnCard = (scene: string | undefined): scene is string =>
  hasYearCard(scene) || hasHouseCard(scene) || hasLessonCard(scene) || hasNightCard(scene);

function sourceOf(theme: string, season: PanoramaSeason): SceneSource<Scene> {
  if (hasYearCard(theme)) {
    return yearCard(theme, season);
  }
  if (hasHouseCard(theme)) {
    return houseCard(theme, season);
  }
  if (hasNightCard(theme)) {
    return nightCard(theme, season);
  }
  return (hasLessonCard(theme) ? lessonCard : cardScene)(theme, season);
}

function SceneBox(props: { theme: string; season: PanoramaSeason; small: boolean }) {
  const { theme, season } = props;
  const scene = useScene(sourceOf(theme, season));
  const body = useSceneBody(scene);
  return (
    <div
      class={props.small ? 'art card-scene card-scene-small' : 'art card-scene'}
      data-scene={props.theme}
      aria-hidden="true"
    >
      {scene === null ? null : (
        <div class={`pan ${scene.look}`}>
          <svg
            class="pan-sheet"
            viewBox="0 0 240 300"
            focusable="false"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * A cena de uma carta do Conselho ou de uma encruzilhada (V6B-T5), pelo tema que a visão dá. É
 * enfeite: o tema não conta nada que o texto já não conte. Sem tema, ou com um que esta versão não
 * conhece, a folha fica só com a moldura. A caixa nasce no tamanho final: nada pula quando a cena
 * chega.
 */
export function CardScene(props: {
  theme: string | undefined;
  season: PanoramaSeason | undefined;
  /** A pintura própria de uma carta do ano, de vizinho ou de quem ensinou; sem ela, ou desconhecida aqui, vale a do tema. */
  scene?: string | undefined;
  small?: boolean;
}) {
  const { season = 'summer', small = false } = props;
  const theme = hasOwnCard(props.scene) ? props.scene : props.theme;
  return (
    <ArtMode.Consumer>
      {(art) =>
        art && (hasOwnCard(theme) || hasScene(theme)) ? (
          <SceneBox theme={theme} season={season} small={small} />
        ) : null
      }
    </ArtMode.Consumer>
  );
}

/** O lacre da folha: cera, com o arco do jogo em relevo. É ele que liga a moldura (`cards.css`). */
export function CardSeal() {
  return (
    <ArtMode.Consumer>
      {(art) =>
        art ? (
          <svg viewBox="0 0 64 64" class="art card-seal" aria-hidden="true" focusable="false">
            <path
              class="wax-1"
              d="M32 3C39 2 43 7 49 8C56 10 55 17 59 22C63 28 59 34 60 40C60 48 53 49 49 54C44 60 37 57 31 60C24 63 19 57 14 54C7 51 8 44 5 38C1 31 6 27 6 20C7 12 14 13 19 8C23 4 27 4 32 3Z"
            />
            <path
              class="wax-2"
              d="M32 3C39 2 43 7 49 8C56 10 55 17 59 22C63 28 59 34 60 40C60 48 53 49 49 54C44 60 37 57 31 60C48 52 56 30 32 3ZM13 32a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z"
            />
            <circle class="wax-1" cx="31" cy="31" r="18" />
            <path class="wax-2" d="M22 44V29Q32 13 42 29V44H36V32Q32 25 28 32V44Z" />
            <path class="wax-3" d="M21 43V28Q31 12 41 28V43H35V31Q31 24 27 31V43Z" />
            <path class="wax-shine" d="M11 25Q15 13 28 9" />
          </svg>
        ) : null
      }
    </ArtMode.Consumer>
  );
}

/** A fita de marcar página, que só as lembranças têm. */
export function CardRibbon() {
  return (
    <ArtMode.Consumer>
      {(art) =>
        art ? (
          <svg viewBox="0 0 28 84" class="art card-ribbon" aria-hidden="true" focusable="false">
            <path class="wax-1" d="M2 0H26V82L14 70L2 82Z" />
            <path class="wax-2" d="M14 0H26V82L14 70ZM2 0H26V5H2Z" />
            <path class="ribbon-stitch" d="M6 8V72M22 8V72" />
          </svg>
        ) : null
      }
    </ArtMode.Consumer>
  );
}

/** Os quatro cantos do pergaminho. */
export function CardCorners() {
  return (
    <ArtMode.Consumer>
      {(art) =>
        art
          ? ['nw', 'ne', 'sw', 'se'].map((corner) => (
              <svg
                key={corner}
                viewBox="0 0 58 58"
                class={`art card-corner card-corner-${corner}`}
                aria-hidden="true"
                focusable="false"
              >
                <path
                  class="corner-line"
                  d="M6 50C6 24 24 6 50 6M6 34C12 34 16 30 15 24C14 19 8 20 9 24M34 6C34 12 30 16 24 15C19 14 20 8 24 9"
                />
                <path class="wax-1" d="M8 8Q20 8 22 22Q8 20 8 8Z" />
                <path class="wax-2" d="M8 8Q20 8 22 22Z" />
                <path
                  class="corner-leaf"
                  d="M30 14q6 -5 11 -1q-4 6 -11 1ZM14 30q-5 6 -1 11q6 -4 1 -11Z"
                />
              </svg>
            ))
          : null
      }
    </ArtMode.Consumer>
  );
}
