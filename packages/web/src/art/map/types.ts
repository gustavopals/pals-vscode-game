/**
 * O que a carta ilustrada precisa saber, e nada mais. Quem traduz a visão do servidor para isto é
 * `ui/mapArt.ts`. Um hexágono desconhecido só tem a posição: o tipo não deixa o desenho perguntar
 * mais nada, e é isso que impede a arte de denunciar o que a névoa esconde.
 */

export type ArtTerrain =
  'forest' | 'hills' | 'fields' | 'lake' | 'swamp' | 'ruins' | 'ironVein' | 'sanctuary';
/** O que há de notável em um lugar explorado; `landmark` é um lugar com nome, sem desenho próprio. */
export type ArtPlace = 'home' | 'camp' | 'den' | 'fortress' | 'landmark';
export type ArtPost = 'building' | 'active' | 'damaged';
/** O que o lago da sede mostra: o sinal do caderno ou, depois do final, o que ficou nele. */
export type ArtLake = 'notebook' | 'gate' | 'belfry' | 'raft';
/** O que dá para mandar fazer ali, na ordem em que interessa mostrar. */
export type ArtOrder = 'repair' | 'attack' | 'explore' | 'claim';

type Spot = { readonly q: number; readonly r: number };
export type UnknownTile = Spot & { readonly fog: 'unknown' };
export type SightedTile = Spot & { readonly fog: 'sighted'; readonly terrain: ArtTerrain };
export type PaintedTile = Spot & {
  readonly fog: 'painted';
  readonly terrain: ArtTerrain;
  readonly place: ArtPlace | null;
  /** A ameaça do lugar está de pé: há fogo no acampamento, olhos na toca. */
  readonly active: boolean;
  readonly post: ArtPost | null;
  readonly order: ArtOrder | null;
  /** Só na sede, e só depois da primeira folha do caderno do sino. */
  readonly lake?: ArtLake;
};
export type MapTile = UnknownTile | SightedTile | PaintedTile;

/** Uma equipe ou tropa na estrada entre a sede e um lugar já explorado. */
export type Journey = Spot & { readonly kind: 'heroes' | 'army'; readonly back: boolean };

export type MapArtProps = {
  tiles: readonly MapTile[];
  journeys: readonly Journey[];
  /** O nível do Salão: decide o porte da sede. */
  hall: number;
  /** As cores das bandeiras, pelo nome: o campo e o metal do brasão. */
  banner: { readonly field: string; readonly metal: string };
};
