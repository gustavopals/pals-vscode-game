import { academyEchoes, storyTexts } from '@lotg/content';

import { markWords, MEMORY, type Memory } from './choiceMarks';
import { optionView } from './councilView';
import { fillText } from './format';
import { letterOf, letterOrigin, openLetters, regardView } from './neighbors';
import { asCouncilOption, readingOf, storyOf } from './stories';
import type { GameState, StoryView } from './types';

/** As voltas de quem ensinou na Academia têm pintura própria. */
const PAINTED: ReadonlySet<string> = new Set(academyEchoes.map(({ id }) => id));

/**
 * As histórias à espera de resposta. Fora de `pendingDecisions` de propósito: não têm prazo e não
 * cobram atenção. As marcas e o que ainda vai chegar nunca saem daqui.
 */
export function storiesView(
  state: GameState,
  timeScale: number,
  memory: Memory = MEMORY,
): StoryView[] {
  const echoes = state.council.stories.open.flatMap((entry) => {
    const story = storyOf(memory, entry.storyId);
    const reading = story === null ? null : readingOf(story, entry.markId);
    return story === null || reading === null
      ? []
      : [
          {
            atMs: entry.arrivedAtMs,
            view: {
              instanceId: entry.instanceId,
              title: story.title,
              theme: story.theme,
              ...(PAINTED.has(story.id) ? { scene: story.id } : {}),
              origin: storyTexts.origin.replace('{ano}', String(entry.markYear)),
              text: fillText(reading.text, markWords(state, entry.markId, true, memory)),
              options: reading.options.map((option) =>
                optionView(state, asCouncilOption(option), timeScale, undefined, story.id, memory),
              ),
            },
          },
        ];
  });
  const letters = openLetters(state).map((entry) => {
    const { letter, houses } = letterOf(entry.id)!;
    return {
      atMs: entry.atMs,
      view: {
        instanceId: entry.instanceId,
        title: letter.title,
        theme: letter.theme,
        origin: letterOrigin(houses),
        houses: [...houses],
        scene: letter.id,
        text: letter.text,
        options: letter.options.map((option) => {
          const view = optionView(state, asCouncilOption(option), timeScale);
          const regard = regardView(option);
          return {
            ...view,
            effectsText: [view.effectsText, ...regard.map(({ text }) => text)].join('; '),
            ...(regard.length === 0 ? {} : { regard }),
          };
        }),
      },
    };
  });
  // Na ordem em que chegaram: nunca duas no mesmo instante.
  return [...echoes, ...letters].sort((a, b) => a.atMs - b.atMs).map(({ view }) => view);
}
