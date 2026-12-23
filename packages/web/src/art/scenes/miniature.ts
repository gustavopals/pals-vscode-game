import '../panorama/panorama.css';

import { hilltop, quarry, village } from '../panorama/buildings';
import { gradients } from '../panorama/gradients';
import type { Scene } from './draw';
import { SceneKit } from './kit';

/**
 * Onde cada edifício está no panorama: o meio do recorte, a largura dele e o nível desenhado, o que
 * melhor se lê em tamanho de miniatura. A miniatura diz **qual** é o edifício; o nível está escrito
 * ao lado.
 */
export const CROPS: Readonly<Record<string, readonly [number, number, number, number]>> = {
  townHall: [604, 207, 160, 4],
  farm: [400, 322, 134, 4],
  lumberMill: [318, 309, 66, 1],
  quarry: [1064, 274, 146, 4],
  goldMine: [788, 309, 78, 3],
  housing: [752, 332, 84, 3],
  granary: [226, 312, 82, 3],
  warehouse: [852, 320, 74, 3],
  watchtower: [432, 262, 122, 2],
  palisade: [600, 258, 280, 3],
  tavern: [554, 326, 74, 1],
  guild: [702, 322, 86, 2],
  market: [712, 369, 44, 3],
  smithy: [484, 316, 74, 1],
  barracks: [522, 252, 56, 1],
  chapel: [694, 242, 94, 1],
  academy: [1068, 311, 120, 1],
};

/** O Salão muda de porte: casa de madeira, solar de pedra, castelo. O recorte acompanha cada um. */
const HALLS = [
  [602, 231, 124, 2],
  [604, 207, 160, 4],
  [602, 184, 206, 7],
] as const;

/** A faixa do Salão que o panorama desenha em cada nível (`hall`, em `panorama/buildings.ts`). */
const hallOf = (level: number) => HALLS[level <= 2 ? 0 : level <= 5 ? 1 : 2];

/** O desenho do panorama, recortado em um edifício só; `null` para o que ele não conhece. */
export function drawMiniature(
  building: string,
  level?: number,
): (Scene & { readonly viewBox: string }) | null {
  const crop = building === 'townHall' && level !== undefined ? hallOf(level) : CROPS[building];
  if (crop === undefined) {
    return null;
  }
  const [x, y, width, drawn] = crop;
  const height = width * 0.75;
  const [west, top, foot] = [x - width / 2, y - height / 2, y + height / 2];
  const kit = new SceneKit(`mini-${building}`, 'day', 'summer', { [building]: drawn });
  kit.land
    .rect(west, top, width, height, kit.url('s'))
    .oval(x, foot, width * 0.75, height * 0.17, 'p-near');
  if (building === 'quarry') {
    quarry(kit);
  } else if (['townHall', 'palisade', 'barracks', 'chapel'].includes(building)) {
    hilltop(kit);
  } else {
    village(kit);
  }
  return {
    look: 'pan-summer pan-day',
    viewBox: `${west} ${top} ${width} ${height}`,
    body: gradients(`scene-mini-${building}`) + kit.land.toString(),
  };
}
