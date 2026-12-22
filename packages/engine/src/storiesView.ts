import { storyTexts } from '@lotg/content';

import { markWords, MEMORY, type Memory } from './choiceMarks';
import { optionView } from './councilView';
import { fillText } from './format';
import { asCouncilOption, readingOf, storyOf } from './stories';
import type { GameState, StoryView } from './types';

/**
 * As histórias à espera de resposta. Fora de `pendingDecisions` de propósito: não têm prazo e não
 * cobram atenção. As marcas e o que ainda vai chegar nunca saem daqui.
 */
export function storiesView(
  state: GameState,
  timeScale: number,
  memory: Memory = MEMORY,
): StoryView[] {
  return state.council.stories.open.flatMap((entry) => {
    const story = storyOf(memory, entry.storyId);
    const reading = story === null ? null : readingOf(story, entry.markId);
    return story === null || reading === null
      ? []
      : [
          {
            instanceId: entry.instanceId,
            title: story.title,
            theme: story.theme,
            origin: storyTexts.origin.replace('{ano}', String(entry.markYear)),
            text: fillText(reading.text, markWords(state, entry.markId, true, memory)),
            options: reading.options.map((option) =>
              optionView(state, asCouncilOption(option), timeScale, undefined, story.id, memory),
            ),
          },
        ];
  });
}
