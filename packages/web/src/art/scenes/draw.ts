import '../panorama/panorama.css';

import { gradients } from '../panorama/gradients';
import type { PanoramaSeason } from '../panorama/types';
import { type SceneDrawing, SceneKit } from './kit';

/** A cena em texto de SVG e a classe que lhe dá a estação e a luz. */
export type Scene = { readonly look: string; readonly body: string };

/** Uma função pura do tema e da estação: quem chama guarda o resultado e não a refaz. */
export function drawCardScene(theme: string, drawing: SceneDrawing, season: PanoramaSeason): Scene {
  const kit = new SceneKit(theme, drawing.hour, season);
  drawing.draw(kit);
  return {
    look: `pan-${season} pan-${drawing.hour}`,
    body: gradients(`scene-${theme}`) + kit.land.toString(),
  };
}
