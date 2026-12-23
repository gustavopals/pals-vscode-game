import './houses/neighbors.css';

import type { FunctionComponent } from 'preact';
import { useEffect, useState } from 'preact/hooks';

import type { HouseArt, HouseCards, HouseFace } from './houses/types';
import type { SceneSource } from './lazyScene';
import { useArt } from './mode';
import type { PanoramaSeason } from './panorama/types';
import type { Scene } from './scenes/draw';
import type { YearSign } from './years/types';

type Drawings = { art(): Promise<HouseArt>; heir(): Promise<HouseFace> };

/**
 * O que cada casa vizinha desenha (V7C-T3): baixado só depois que ela escreve. Quem herda tem arquivo
 * próprio, que só chega com a herança.
 */
const HOUSES: Readonly<Record<string, Drawings>> = {
  ford: {
    art: async () => (await import('./houses/ford')).art,
    heir: async () => (await import('./houses/fordHeir')).heir,
  },
  steps: {
    art: async () => (await import('./houses/steps')).art,
    heir: async () => (await import('./houses/stepsHeir')).heir,
  },
  silence: {
    art: async () => (await import('./houses/silence')).art,
    heir: async () => (await import('./houses/silenceHeir')).heir,
  },
  halfWall: {
    art: async () => (await import('./houses/halfWall')).art,
    heir: async () => (await import('./houses/halfWallHeir')).heir,
  },
};

type LoadCards = () => Promise<HouseCards>;

/** O arquivo das pinturas e as cartas que ele tem, pelo `scene` da visão. */
const CARD_FILES: readonly (readonly [LoadCards, readonly string[]])[] = [
  [async () => (await import('./houses/fordCards')).cards, ['fordToll', 'fordInspector', 'fordChair']],
  [async () => (await import('./houses/fordHeirCards')).cards, ['fordFirstPlank', 'fordChapter']],
  [async () => (await import('./houses/stepsCards')).cards, ['stepsDinner', 'stepsCreditors', 'stepsHerald']],
  [async () => (await import('./houses/stepsHeirCards')).cards, ['stepsNewLord', 'stepsList']],
  [async () => (await import('./houses/silenceCards')).cards, ['silenceSlate', 'silenceGuess', 'silenceNotice']],
  [async () => (await import('./houses/silenceHeirCards')).cards, ['silenceCell', 'silenceSheets']],
  [async () => (await import('./houses/halfWallCards')).cards, ['halfWallAttack', 'halfWallLaundry', 'halfWallWar']],
  [async () => (await import('./houses/halfWallHeirCards')).cards, ['halfWallStone', 'halfWallTreaty']],
  [async () => (await import('./houses/meetFordSteps')).cards, ['meetFordSteps']],
  [async () => (await import('./houses/meetFordSilence')).cards, ['meetFordSilence']],
  [async () => (await import('./houses/meetFordHalfWall')).cards, ['meetFordHalfWall']],
  [async () => (await import('./houses/meetStepsSilence')).cards, ['meetStepsSilence']],
  [async () => (await import('./houses/meetStepsHalfWall')).cards, ['meetStepsHalfWall']],
  [async () => (await import('./houses/meetSilenceHalfWall')).cards, ['meetSilenceHalfWall']],
]; // prettier-ignore

const CARDS = new Map(CARD_FILES.flatMap(([load, ids]) => ids.map((id) => [id, load] as const)));

export const hasHouseCard = (scene: string | undefined): scene is string =>
  scene !== undefined && CARDS.has(scene);

/** A pintura de uma carta de vizinho, no papel e na moldura das outras. */
export const houseCard = (scene: string, season: PanoramaSeason): SceneSource<Scene> => ({
  key: `card|${scene}|${season}`,
  async load() {
    const [{ drawCardScene }, cards] = await Promise.all([
      import('./scenes/draw'),
      CARDS.get(scene)!(),
    ]);
    const drawing = cards[scene];
    return drawing === undefined ? null : drawCardScene(scene, drawing, season);
  },
});

/** Tudo o que os rostos já baixaram, das casas e da Academia. */
export const loaded = new Map<string, unknown>();

/** Guarda o que baixou: ao voltar à aba, o desenho está no primeiro quadro. */
export async function keep<T>(key: string, load: () => Promise<T>): Promise<void> {
  if (!loaded.has(key)) {
    loaded.set(key, await load());
  }
}

/** Baixa e redesenha quem pediu quando tudo chega. `true` quando não há mais o que esperar. */
export function useLoaded(key: string, load: () => Promise<unknown>, ready: boolean): boolean {
  const [settled, setSettled] = useState<string | null>(null);
  useEffect(() => {
    if (ready) {
      return;
    }
    let gone = false;
    const done = () => gone || setSettled(key);
    // Sem rede, segue sem o desenho; a próxima montagem tenta de novo.
    load().then(done, done);
    return () => {
      gone = true;
    };
  }, [key, ready]);
  return ready || settled === key;
}

const known = (id: string): boolean => Object.hasOwn(HOUSES, id);
const signKey = (id: string) => `house|${id}`;
const loadHouse = (id: string) => keep(signKey(id), HOUSES[id]!.art);

/**
 * As casas do panorama, na ordem da visão. `undefined` enquanto baixam: a cena espera por elas, para
 * não mudar aos olhos de quem chega. A que esta versão não conhece, ou que a rede negou, fica de fora.
 */
export function useHouseSigns(ids: readonly string[]): readonly YearSign[] | undefined {
  const wanted = ids.filter(known);
  const settled = useLoaded(
    wanted.join(),
    () => Promise.allSettled(wanted.map(loadHouse)),
    wanted.every((id) => loaded.has(signKey(id))),
  );
  return settled
    ? wanted.flatMap((id) => (loaded.get(signKey(id)) as HouseArt | undefined)?.sign ?? [])
    : undefined;
}

type Bust = FunctionComponent<{ face: HouseFace; crop: boolean }>;
const BUST = 'bust';

/** Um rosto baixado sob demanda; os que têm a mesma chave vêm no mesmo arquivo. */
export type FaceSource = { key: string; load(): Promise<unknown>; face(): HouseFace | undefined };

/** "ford", "ford-aged" ou "ford-heir": a casa e a idade de quem fala por ela. */
function faceOf(id: string): FaceSource | null {
  const [house = '', age = 'elder', ...rest] = id.split('-');
  if (!known(house) || rest.length > 0 || !['elder', 'aged', 'heir'].includes(age)) {
    return null;
  }
  if (age === 'heir') {
    const key = `heir|${house}`;
    return {
      key,
      load: () => keep(key, HOUSES[house]!.heir),
      face: () => loaded.get(key) as HouseFace | undefined,
    };
  }
  return {
    key: signKey(house),
    load: () => loadHouse(house),
    face: () => (loaded.get(signKey(house)) as HouseArt | undefined)?.[age as 'elder' | 'aged'],
  };
}

export const loadBust = () =>
  keep(BUST, async () => (await import('./houses/HouseFace')).HouseBust);

/** Para os testes, que desenham sem esperar. */
export async function prepareFace(id: string): Promise<void> {
  await Promise.all([loadBust(), faceOf(id)?.load()]);
}

/**
 * O rosto de quem fala por uma casa vizinha. Decorativo: o nome e quem é estão em texto ao lado. A
 * caixa já nasce do tamanho final. Sem rosto na visão, ou com um que esta versão não conhece, não há
 * caixa: quem chama segue com o brasão. No modo discreto, nada.
 */
export function NeighborFace(props: { face: string | undefined; crop?: boolean }) {
  const source = props.face === undefined ? null : faceOf(props.face);
  return useArt() && source !== null ? (
    <FaceBox source={source} id={props.face!} crop={props.crop ?? false} />
  ) : null;
}

export function FaceBox(props: { source: FaceSource; id: string; crop: boolean }) {
  const { source, crop } = props;
  useLoaded(
    source.key,
    () => Promise.all([loadBust(), source.load()]),
    loaded.has(BUST) && loaded.has(source.key),
  );
  const Drawing = loaded.get(BUST) as Bust | undefined;
  const face = source.face();
  return (
    <span
      class={`portrait-box ${crop ? 'portrait-box-crop' : ''}`}
      data-face={props.id}
      aria-hidden="true"
    >
      {Drawing === undefined || face === undefined ? null : <Drawing face={face} crop={crop} />}
    </span>
  );
}
