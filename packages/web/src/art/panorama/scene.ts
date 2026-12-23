import { lakeSigns, lakeSignsKey } from '../bell/signs';
import { hilltop, outpost, quarry, village } from './buildings';
import { candles, charms, FULL_MOON } from './charms';
import { daily, horde, hunger } from './folk';
import { Kit } from './kit';
import {
  clouds,
  distance,
  falling,
  groves,
  middleGround,
  OUTPOST_SITES,
  sky,
  valley,
  verge,
} from './nature';
import type { PanoramaProps, Scene } from './types';

/**
 * A cena inteira, do fundo para a frente: uma função pura das props. Custa alguns milissegundos e
 * milhares de peças, e por isso só é chamada quando a chave muda (`panoramaKey`).
 */
export function drawScene(props: PanoramaProps): Scene {
  const kit = new Kit(props);
  const back = { sky: sky(kit), clouds: clouds(kit) };
  distance(kit);
  props.outposts.slice(0, OUTPOST_SITES.length).forEach((state, index) => {
    outpost(kit, OUTPOST_SITES[index]!, state);
  });
  props.neighbors?.forEach((house) => house.back?.(kit));
  middleGround(kit);
  quarry(kit);
  hilltop(kit);
  candles(kit);
  valley(kit);
  if (props.lake !== undefined) {
    lakeSigns(kit, props.lake);
  }
  props.year?.back?.(kit);
  props.night?.back?.(kit);
  village(kit);
  groves(kit);
  charms(kit);
  props.customs?.forEach((custom) => custom.front?.(kit));
  props.night?.front?.(kit);
  props.year?.front?.(kit);
  if (props.mood === 'siege') {
    // A versão baixa corta mais em cima: a Horda sobe para continuar à vista.
    const rise = `transform="translate(0 ${props.size === 'low' ? -24 : 0})"`;
    kit.land.group(rise, () => kit.live.group(rise, () => horde(kit)));
  } else if (props.mood === 'famine') {
    hunger(kit);
  } else {
    daily(kit);
  }
  // A versão baixa corta antes do primeiro plano: ele nem é desenhado.
  if (props.size === 'full') {
    verge(kit);
  }
  return { ...back, land: kit.land.toString(), live: kit.live.toString(), fall: falling(kit) };
}

/** Os edifícios que a cena sabe desenhar. */
export const DRAWN_BUILDINGS = [
  'townHall', 'farm', 'lumberMill', 'quarry', 'goldMine', 'housing', 'granary', 'warehouse',
  'watchtower', 'palisade', 'tavern', 'guild', 'market', 'smithy', 'barracks', 'chapel',
  'academy',
] as const; // prettier-ignore

/**
 * Tudo o que muda o desenho, em texto. Nada que ande com o relógio entra aqui: o prazo de uma obra
 * não é prop da cena, só o edifício que está em obra.
 */
export const panoramaKey = (props: PanoramaProps): string =>
  [
    props.size,
    props.season,
    props.hour,
    props.mood,
    // A lua só muda a cena de noite: de dia, a virada da fase não a refaz.
    props.hour === 'night' ? (props.moon ?? FULL_MOON) : '',
    props.mourning === true,
    lakeSignsKey(props.lake),
    props.year?.id ?? '',
    (props.neighbors ?? []).map(({ id }) => id).join(),
    (props.customs ?? []).map(({ id }) => id).join(),
    props.company === true,
    props.night?.id ?? '',
    DRAWN_BUILDINGS.map((id) => props.levels[id] ?? 0).join(),
    [...props.works].sort().join(),
    `${props.wall.left} ${props.wall.center} ${props.wall.right}`,
    props.outposts.join(),
    props.garrison,
    `${props.banner.field} ${props.banner.metal}`,
  ].join('|');
