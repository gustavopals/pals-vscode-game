import './cards.css';

import { type SceneSource, useScene, useSceneBody } from './lazyScene';
import { ArtMode } from './mode';
import type { Scene } from './scenes/draw';

type Drawn = Scene & { readonly viewBox: string };

export const miniature = (building: string): SceneSource<Drawn> => ({
  key: `mini|${building}`,
  load: async () => (await import('./scenes/miniature')).drawMiniature(building),
});

function Box(props: { building: string }) {
  const scene = useScene(miniature(props.building));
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

/** O edifício de uma obra, recortado do panorama. Enfeite: o nome e o nível estão ao lado. */
export function BuildingMiniature(props: { building: string }) {
  return (
    <ArtMode.Consumer>{(art) => (art ? <Box building={props.building} /> : null)}</ArtMode.Consumer>
  );
}
