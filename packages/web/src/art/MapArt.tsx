import './map/map.css';

import { Component } from 'preact';

import { axialToPixel } from '../ui/hexmap';
import { colorsOf } from './map/places';
import { drawMap, drawTile, mapArtKey } from './map/scene';
import type { MapArtProps, MapTile } from './map/types';

/** A última carta desenhada: sair da aba Mapa e voltar não desenha nada de novo. */
let last: { key: string; markup: string } | null = null;

export function mapMarkup(props: MapArtProps): string {
  const key = mapArtKey(props);
  if (last?.key !== key) {
    last = { key, markup: drawMap(props) };
  }
  return last.markup;
}

/**
 * A carta ilustrada (roadmap da v0.6, §5.4; V6B-T3), por baixo dos hexágonos que recebem o foco e
 * o toque (`components/HexMap.tsx`). Enfeite para quem lê com a tela: nomes, estados e ordens
 * continuam nos botões e na ficha. Só é refeita quando muda o que a visão mostra.
 */
export class MapArt extends Component<MapArtProps> {
  override shouldComponentUpdate(next: MapArtProps): boolean {
    return mapArtKey(next) !== mapArtKey(this.props);
  }

  override render(props: MapArtProps) {
    return (
      <g
        class="art map-art"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: mapMarkup(props) }}
      />
    );
  }
}

type TileArtProps = { tile: MapTile; hall: number; banner: MapArtProps['banner'] };

/** Um hexágono só, para a ficha e a legenda. Também não é refeito com o relógio. */
export class TileArt extends Component<TileArtProps> {
  override shouldComponentUpdate(next: TileArtProps): boolean {
    return JSON.stringify(next) !== JSON.stringify(this.props);
  }

  override render({ tile, hall, banner }: TileArtProps) {
    const art = drawTile(tile, hall, colorsOf(banner));
    const { x, y } = axialToPixel(tile.q, tile.r);
    return (
      <svg
        class="art map-art map-tile"
        viewBox={`${x - 34} ${y - 42} 68 78`}
        aria-hidden="true"
        focusable="false"
        dangerouslySetInnerHTML={{
          __html: art.ground + art.bank + art.fog + art.clouds + art.figures + art.marks,
        }}
      />
    );
  }
}
