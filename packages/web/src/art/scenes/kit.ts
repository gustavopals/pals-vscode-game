import { Kit } from '../panorama/kit';
import type { PanoramaHour, PanoramaSeason } from '../panorama/types';

/** Uma cena: a hora que lhe dá o clima e o desenho, do fundo para a frente. */
export type SceneDrawing = {
  readonly hour: PanoramaHour;
  draw(kit: SceneKit): void;
};

/** O tamanho do papel de toda cena. O arco da moldura corta os dois cantos de cima. */
export const SCENE = { width: 240, height: 300 } as const;

/**
 * O material do panorama (tintas, casas, árvores, fogo) em uma folha só: a cena da carta não se
 * mexe, e o fogo entra na ordem em que é desenhado.
 */
export class SceneKit extends Kit {
  override readonly live = this.land;

  constructor(
    readonly theme: string,
    hour: PanoramaHour,
    season: PanoramaSeason,
    levels: Readonly<Record<string, number>> = {},
  ) {
    super({
      season,
      hour,
      mood: 'peace',
      levels,
      works: [],
      wall: { left: 'whole', center: 'whole', right: 'whole' },
      outposts: [],
      garrison: false,
      banner: { field: 'azure', metal: 'gold' },
      size: 'full',
    });
  }

  override url(name: string): string {
    return `url(#scene-${this.theme}-${name})`;
  }

  /** O céu da hora, com o sol ou a lua. */
  sky(x: number, y: number, r: number): void {
    this.land
      .rect(0, 0, SCENE.width, SCENE.height, this.url('s'))
      .disc(x, y, r * 6, this.url('g'))
      .disc(x, y, r, 'p-orb tw');
  }
}
