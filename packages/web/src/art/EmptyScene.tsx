import './ornaments.css';

import { type SceneSource, useScene, useSceneBody } from './lazyScene';
import { ArtMode } from './mode';
import type { PanoramaSeason } from './panorama/types';
import type { Scene } from './scenes/draw';

export type EmptySceneId = 'heroes' | 'wagon' | 'expedition' | 'council';

/** Os quatro desenhos vêm num arquivo só, baixado quando a primeira tela vazia aparece. */
export const emptyScene = (id: EmptySceneId, season: PanoramaSeason): SceneSource<Scene> => ({
  key: `empty|${id}|${season}`,
  async load() {
    const [{ drawCardScene }, { EMPTY_SCENES }] = await Promise.all([
      import('./scenes/draw'),
      import('./scenes/empty'),
    ]);
    return drawCardScene(`empty-${id}`, EMPTY_SCENES[id], season);
  },
});

function EmptyBox(props: { id: EmptySceneId; season: PanoramaSeason }) {
  const scene = useScene(emptyScene(props.id, props.season));
  const body = useSceneBody(scene);
  return (
    <div class="art empty-scene" data-scene={props.id} aria-hidden="true">
      {scene === null ? null : (
        <div class={`pan ${scene.look}`}>
          <svg
            class="pan-sheet"
            viewBox="0 0 240 150"
            preserveAspectRatio="xMidYMid slice"
            focusable="false"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * A pequena pintura de uma tela ainda vazia. Não conta nada: a frase ao lado, do servidor, é que
 * diz a situação. A caixa nasce no tamanho final, e nada pula quando o desenho chega.
 */
export function EmptyScene(props: { id: EmptySceneId; season: PanoramaSeason }) {
  return <ArtMode.Consumer>{(art) => (art ? <EmptyBox {...props} /> : null)}</ArtMode.Consumer>;
}
