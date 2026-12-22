import './years/years.css';

import { useEffect, useState } from 'preact/hooks';

import { type SceneSource, useScene, useSceneBody } from './lazyScene';
import { useArt } from './mode';
import type { PanoramaSeason } from './panorama/types';
import type { Scene } from './scenes/draw';
import type { YearArt, YearCards } from './years/types';

type Drawings = {
  art(): Promise<YearArt>;
  cards(): Promise<YearCards>;
};

/** O que cada ano desenha: baixado só depois que a visão dá o nome dele, nunca com o sinal. */
const YEARS: Readonly<Record<string, Drawings>> = {
  wolf: {
    art: async () => (await import('./years/wolf')).art,
    cards: async () => (await import('./years/wolfCards')).cards,
  },
  fair: {
    art: async () => (await import('./years/fair')).art,
    cards: async () => (await import('./years/fairCards')).cards,
  },
  harvests: {
    art: async () => (await import('./years/harvests')).art,
    cards: async () => (await import('./years/harvestsCards')).cards,
  },
  river: {
    art: async () => (await import('./years/river')).art,
    cards: async () => (await import('./years/riverCards')).cards,
  },
  comet: {
    art: async () => (await import('./years/comet')).art,
    cards: async () => (await import('./years/cometCards')).cards,
  },
  pilgrims: {
    art: async () => (await import('./years/pilgrims')).art,
    cards: async () => (await import('./years/pilgrimsCards')).cards,
  },
  anvils: {
    art: async () => (await import('./years/anvils')).art,
    cards: async () => (await import('./years/anvilsCards')).cards,
  },
  weddings: {
    art: async () => (await import('./years/weddings')).art,
    cards: async () => (await import('./years/weddingsCards')).cards,
  },
};

/** O emblema por cunhar: o do sinal do outono e o de um ano que esta versão não conhece. */
const BLANK = 'blank';

const known = (id: string | undefined): id is string =>
  id !== undefined && Object.hasOwn(YEARS, id);

const loadYear = (id: string): Promise<YearArt> =>
  known(id) ? YEARS[id]!.art() : import('./years/blank').then(({ blank }) => blank);

const loaded = new Map<string, YearArt>();

/**
 * O desenho de um ano. `undefined` enquanto baixa; `null` quando não há o que esperar (nenhum foi
 * pedido, a versão não o conhece ou a rede falhou), e quem chama segue sem ele.
 */
export function useYearArt(id: string | undefined): YearArt | null | undefined {
  const [failed, setFailed] = useState<string | null>(null);
  const [, redraw] = useState(0);
  const wanted = known(id) || id === BLANK ? id : undefined;
  useEffect(() => {
    if (wanted === undefined || loaded.has(wanted)) {
      return;
    }
    let gone = false;
    loadYear(wanted).then(
      (art) => {
        loaded.set(wanted, art);
        if (!gone) {
          redraw((count) => count + 1);
        }
      },
      () => gone || setFailed(wanted),
    );
    return () => {
      gone = true;
    };
  }, [wanted]);
  if (wanted === undefined || failed === wanted) {
    return null;
  }
  return loaded.get(wanted);
}

/** O emblema de 16 px, do tamanho dos ícones do jogo. Sem `id`, o por cunhar. */
export function YearGlyph(props: { id?: string | undefined }) {
  return useArt() ? <Glyph id={known(props.id) ? props.id : BLANK} /> : null;
}

function Glyph({ id }: { id: string }) {
  const art = useYearArt(id);
  return (
    <svg
      class={`gi gi-${art?.glyph.tint ?? 'stone'}`}
      viewBox="0 0 24 24"
      data-year={id}
      focusable="false"
      aria-hidden="true"
    >
      {(art?.glyph.art.split('|') ?? []).map((piece, index) => (
        <path key={index} class={`gi-${piece[0]}`} d={piece.slice(1)} />
      ))}
    </svg>
  );
}

const medalScene = (id: string): SceneSource<Scene> => ({
  key: `year|${id}`,
  async load() {
    const [{ drawMedal }, art] = await Promise.all([import('./years/kit'), loadYear(id)]);
    return drawMedal(art.medal);
  },
});

/** O medalhão do ano. O tamanho é de quem o usa e já vale antes de o desenho chegar. */
export function YearMedal(props: { id?: string | undefined }) {
  return useArt() ? <Medal id={known(props.id) ? props.id : BLANK} /> : null;
}

function Medal({ id }: { id: string }) {
  const scene = useScene(medalScene(id));
  const body = useSceneBody(scene);
  return (
    <span class="art year-medal" data-year={id} aria-hidden="true">
      {scene === null ? null : (
        <svg
          class={`pan ${scene.look}`}
          viewBox="0 0 120 120"
          focusable="false"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      )}
    </span>
  );
}

/** "wolf-spring": o ano e a estação da carta. Só os da lista têm pintura. */
const SEASONS: readonly string[] = ['spring', 'summer', 'autumn'];

const partsOf = (scene: string): [string, string] => {
  const [year = '', season = ''] = scene.split('-');
  return [year, season];
};

export function hasYearCard(scene: string | undefined): scene is string {
  const [year, season] = partsOf(scene ?? '');
  return known(year) && SEASONS.includes(season) && scene === `${year}-${season}`;
}

/** A pintura de uma carta do ano, no papel e na moldura das outras. */
export const yearCard = (scene: string, season: PanoramaSeason): SceneSource<Scene> => ({
  key: `card|${scene}|${season}`,
  async load() {
    const [year, part] = partsOf(scene);
    const [{ drawCardScene }, cards] = await Promise.all([
      import('./scenes/draw'),
      YEARS[year]!.cards(),
    ]);
    const drawing = cards[part];
    return drawing === undefined ? null : drawCardScene(scene, drawing, season);
  },
});
