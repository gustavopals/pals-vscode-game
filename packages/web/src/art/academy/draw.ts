import '../panorama/panorama.css';
import './academyArt.css';

import { gradients } from '../panorama/gradients';
import type { PanoramaSeason } from '../panorama/types';
import type { Scene } from '../scenes/draw';
import { SceneKit } from '../scenes/kit';
import { blankEmblem, blankTeacher } from './blank';
import { framedLancet } from './glass';
import { drawRoom, type RoomSize } from './room';
import type { GlassPane, LessonArt } from './types';

/** Uma janela pedida pela tela: a lição pelo identificador, e não pelo desenho. */
export type PaneRequest = {
  season: PanoramaSeason;
  lit: string | null;
  rising: { id: string; share: number } | null;
  tradition: boolean;
};

export type RoomRequest = {
  size: RoomSize;
  light: 'day' | 'candle';
  season: PanoramaSeason;
  panes: readonly PaneRequest[];
  teacher: string | null;
};

type Lessons = ReadonlyMap<string, LessonArt>;

const paneOf = (lessons: Lessons, { season, lit, rising, tradition }: PaneRequest): GlassPane => {
  const emblem = (id: string) => lessons.get(id)?.emblem ?? blankEmblem;
  return {
    season,
    lit: lit === null ? null : emblem(lit),
    rising: rising === null ? null : { emblem: emblem(rising.id), share: rising.share },
    tradition,
  };
};

/** A sala inteira. Quem ensina uma lição que esta versão não conhece fica fora do quadro. */
export function roomScene(room: RoomRequest, lessons: Lessons): Scene {
  return {
    look: `pan-${room.season} pan-${room.light === 'day' ? 'day' : 'dusk'}`,
    body:
      gradients('scene-room') +
      drawRoom({
        ...room,
        panes: room.panes.map((pane) => paneOf(lessons, pane)),
        teacher: room.teacher === null ? null : (lessons.get(room.teacher) ?? null),
      }),
  };
}

/** Uma janela avulsa, na pedra. */
export function glassScene(pane: PaneRequest, lessons: Lessons): Scene {
  const kit = new SceneKit('glass', 'day', 'summer');
  framedLancet(kit, 'glass', paneOf(lessons, pane));
  return { look: 'pan-summer pan-day', body: kit.land.toString() };
}

export { blankTeacher };
