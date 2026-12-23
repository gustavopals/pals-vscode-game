import type { HouseFace } from './houses/types';
import type { LessonArt } from './academy/types';
import type { PaneRequest, RoomRequest } from './academy/draw';
import { FaceBox, keep, loadBust, loaded, useLoaded } from './HouseArt';
import { type SceneSource, useScene, useSceneBody } from './lazyScene';
import { useArt } from './mode';
import type { PanoramaSeason } from './panorama/types';
import type { Scene } from './scenes/draw';
import type { SceneDrawing } from './scenes/kit';
import type { YearSign } from './years/types';
import { useRef } from 'preact/hooks';

/**
 * O que a Academia desenha (V7D-T3). Cada lição é um arquivo, baixado só quando a visão a traz; a que
 * esta versão não conhece fica com a rosácea e o rosto de capa.
 */
const LESSONS: Readonly<Record<string, () => Promise<LessonArt>>> = {
  ditches: async () => (await import('./academy/ditches')).art,
  decoyFires: async () => (await import('./academy/decoyFires')).art,
  cellars: async () => (await import('./academy/cellars')).art,
  commonPot: async () => (await import('./academy/commonPot')).art,
  evenings: async () => (await import('./academy/evenings')).art,
  winterRye: async () => (await import('./academy/winterRye')).art,
  families: async () => (await import('./academy/families')).art,
  rammedEarth: async () => (await import('./academy/rammedEarth')).art,
  scouts: async () => (await import('./academy/scouts')).art,
  company: async () => (await import('./academy/company')).art,
  salting: async () => (await import('./academy/salting')).art,
};

/** As pinturas da despedida, pelo `scene` da lembrança. */
const CARDS: Readonly<Record<string, () => Promise<SceneDrawing>>> = {
  spadeAtTheGate: async () => (await import('./academy/ditchesCard')).card,
  audienceOnTheHill: async () => (await import('./academy/decoyFiresCard')).card,
  oneTrapdoorMore: async () => (await import('./academy/cellarsCard')).card,
  spoonsForTwenty: async () => (await import('./academy/commonPotCard')).card,
  endOfTheStory: async () => (await import('./academy/eveningsCard')).card,
  sackWithoutName: async () => (await import('./academy/winterRyeCard')).card,
  oneGodchildLeft: async () => (await import('./academy/familiesCard')).card,
  wallInBloom: async () => (await import('./academy/rammedEarthCard')).card,
  mapThatWontFold: async () => (await import('./academy/scoutsCard')).card,
  soupOnAccount: async () => (await import('./academy/companyCard')).card,
  hamOfIron: async () => (await import('./academy/saltingCard')).card,
};

export const hasLessonCard = (scene: string | undefined): scene is string =>
  scene !== undefined && Object.hasOwn(CARDS, scene);

export const lessonCard = (scene: string, season: PanoramaSeason): SceneSource<Scene> => ({
  key: `card|${scene}|${season}`,
  async load() {
    const [{ drawCardScene }, drawing] = await Promise.all([
      import('./scenes/draw'),
      CARDS[scene]!(),
      import('./academy/academyArt.css'),
    ]);
    return drawCardScene(scene, drawing, season);
  },
});

const lessonKey = (id: string) => `lesson|${id}`;

async function lessonsOf(ids: readonly (string | null)[]): Promise<Map<string, LessonArt>> {
  const wanted = [...new Set(ids)].filter(
    (id): id is string => id !== null && Object.hasOwn(LESSONS, id),
  );
  await Promise.all(wanted.map((id) => keep(lessonKey(id), LESSONS[id]!)));
  return new Map(wanted.map((id) => [id, loaded.get(lessonKey(id)) as LessonArt]));
}

/** As lições cujo costume deixa um sinal no panorama. */
export const SIGNED_LESSONS: readonly string[] = [
  'winterRye',
  'families',
  'rammedEarth',
  'scouts',
  'company',
  'salting',
];

/**
 * Os sinais dos costumes que valem, para o panorama. `undefined` enquanto baixam: a cena espera por
 * eles, para não mudar aos olhos de quem chega. Sem rede, ela vem sem eles.
 */
export function useCustomSigns(ids: readonly string[]): readonly YearSign[] | undefined {
  const wanted = SIGNED_LESSONS.filter((id) => ids.includes(id));
  const settled = useLoaded(
    wanted.join(),
    () => Promise.allSettled(wanted.map((id) => keep(lessonKey(id), LESSONS[id]!))),
    wanted.every((id) => loaded.has(lessonKey(id))),
  );
  return settled
    ? wanted.flatMap((id) => (loaded.get(lessonKey(id)) as LessonArt | undefined)?.sign ?? [])
    : undefined;
}

const paneKey = ({ season, lit, rising, tradition }: PaneRequest) =>
  [season, lit, rising?.id, rising?.share, tradition].join();

export const roomSource = (room: RoomRequest): SceneSource<Scene> => ({
  key: `academy|${room.size}|${room.light}|${room.season}|${room.teacher}|${room.panes.map(paneKey).join('|')}`,
  async load() {
    const [{ roomScene }, lessons] = await Promise.all([
      import('./academy/draw'),
      lessonsOf([room.teacher, ...room.panes.flatMap((pane) => [pane.lit, pane.rising?.id ?? null])]),
    ]);
    return roomScene(room, lessons);
  },
}); // prettier-ignore

export const glassSource = (pane: PaneRequest): SceneSource<Scene> => ({
  key: `glass|${paneKey(pane)}`,
  async load() {
    const [{ glassScene }, lessons] = await Promise.all([
      import('./academy/draw'),
      lessonsOf([pane.lit, pane.rising?.id ?? null]),
    ]);
    return glassScene(pane, lessons);
  },
});

const ROOM_BOX = { wide: '0 0 1200 470', tall: '0 0 480 560' } as const;

/** A sala, com o vitral de quatro janelas. Enquanto a de agora baixa, fica a de antes. */
export function AcademyRoom(props: { room: RoomRequest }) {
  const { room } = props;
  const ready = useScene(roomSource(room));
  const last = useRef<{ size: RoomRequest['size']; scene: Scene } | null>(null);
  if (ready !== null) {
    last.current = { size: room.size, scene: ready };
  }
  const shown = last.current;
  const body = useSceneBody(shown?.scene ?? null);
  return shown === null ? null : (
    <div class={`art pan academy-room ${shown.scene.look}`} aria-hidden="true">
      <svg
        class="academy-sheet"
        viewBox={ROOM_BOX[shown.size]}
        focusable="false"
        dangerouslySetInnerHTML={{ __html: body }}
      />
    </div>
  );
}

/** Uma janela avulsa. Decorativa: o nome da lição está ao lado. No modo discreto, nada. */
export function LessonGlass(props: { pane: PaneRequest }) {
  return useArt() ? <GlassBox pane={props.pane} /> : null;
}

function GlassBox({ pane }: { pane: PaneRequest }) {
  const scene = useScene(glassSource(pane));
  const body = useSceneBody(scene);
  return (
    <span class="lesson-glass" data-glass={pane.lit ?? pane.rising?.id} aria-hidden="true">
      {scene === null ? null : (
        <svg
          class={`art pan ${scene.look}`}
          viewBox="0 0 120 176"
          focusable="false"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      )}
    </span>
  );
}

const BLANK = 'lesson-blank-face';

const teacherOf = (lesson: string) => {
  const key = Object.hasOwn(LESSONS, lesson) ? lessonKey(lesson) : BLANK;
  return {
    key,
    load: () =>
      key === BLANK
        ? keep(BLANK, async () => (await import('./academy/draw')).blankTeacher)
        : // As tintas da roupa vêm com o desenho.
          Promise.all([lessonsOf([lesson]), import('./academy/academyArt.css')]),
    face: () =>
      key === BLANK
        ? (loaded.get(BLANK) as HouseFace | undefined)
        : (loaded.get(key) as LessonArt | undefined)?.teacher,
  };
};

/** O rosto de quem ensina a lição, no mesmo arco dos heróis. O nome está ao lado. */
export function TeacherFace(props: { lesson: string }) {
  return useArt() ? (
    <FaceBox source={teacherOf(props.lesson)} id={`lesson-${props.lesson}`} crop={false} />
  ) : null;
}

/** Para os testes, que desenham sem esperar. */
export const prepareTeacher = (lesson: string) =>
  Promise.all([loadBust(), teacherOf(lesson).load()]);
