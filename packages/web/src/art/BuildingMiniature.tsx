import './cards.css';

import { type SceneSource, useScene, useSceneBody } from './lazyScene';
import { ArtMode } from './mode';
import type { Scene } from './scenes/draw';

type Drawn = Scene & { readonly viewBox: string };

/** Só o Salão muda com o nível; os outros têm um desenho só, guardado uma vez. */
export const miniature = (building: string, level?: number): SceneSource<Drawn> => ({
  key:
    building === 'townHall' && level !== undefined
      ? `mini|${building}|${level}`
      : `mini|${building}`,
  load: async () => (await import('./scenes/miniature')).drawMiniature(building, level),
});

function Box(props: { building: string; level: number | undefined }) {
  const scene = useScene(miniature(props.building, props.level));
  const body = useSceneBody(scene);
  return (
    <span class="art miniature" aria-hidden="true">
      {scene === null ? null : (
        <span class={`pan ${scene.look}`}>
          <svg
            class="pan-sheet"
            viewBox={scene.viewBox}
            focusable="false"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </span>
      )}
    </span>
  );
}

/**
 * O edifício de uma obra, recortado do panorama. Enfeite: o nome e o nível estão ao lado. `level` é o
 * nível de destino: é o que o custo compra.
 */
export function BuildingMiniature(props: { building: string; level?: number }) {
  return (
    <ArtMode.Consumer>
      {(art) => (art ? <Box building={props.building} level={props.level} /> : null)}
    </ArtMode.Consumer>
  );
}
