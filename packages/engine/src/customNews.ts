import type { LessonId } from '@lotg/content';

import { emit } from './chronicle';
import { lessonOf } from './customs';
import type { GameEvent, GameState } from './types';

/** A primeira vez que um costume age, uma vez por partida; `true` quando foi esta. */
export function showCustom(
  draft: GameState,
  id: LessonId,
  atMs: number,
  events: GameEvent[],
): boolean {
  const key = `customShown:${id}`;
  if (draft.stats[key] !== undefined) return false;
  draft.stats[key] = 1;
  const lesson = lessonOf(id)!;
  emit(
    events,
    draft,
    atMs,
    'customShown',
    { lessonId: id },
    { mestre: lesson.teacher.name },
    lesson.first,
  );
  return true;
}
