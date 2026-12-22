import {
  storyRules,
  type CouncilCard,
  type CouncilOption,
  type Story,
  type StoryOption,
  type StoryReading,
} from '@lotg/content';

import { markWords, MEMORY, type Memory, recordMark } from './choiceMarks';
import { emit } from './chronicle';
import { calendarAt, DAY_MS } from './clock';
import { missingResources, payResources } from './construction';
import { applyEffects, lowerFirst, noOutcome, outcomeData } from './council';
import { nextId } from './ids';
import { reject } from './rejections';
import type { CouncilMark, GameEvent, GameState, Rejection } from './types';
import { MILLI, positiveEntries } from './units';

/**
 * Os Ecos (v0.6, Fase C): cartas de história que citam uma escolha antiga. As regras que não
 * sorteiam nada, e nada aqui sorteia: a história é a primeira que a memória pede, na ordem das
 * escolhas e, para a mesma escolha, na do conteúdo.
 *
 * - **Marca:** a escolha de `choiceMarks` fica com o ano em que aconteceu, seja do senhor ou do
 *   conselho quando o prazo acaba.
 * - **Chegada:** só na virada do dia, a partir de `rules.memory`, com lugar na fila e um intervalo
 *   entre duas. Quem não cabe espera e não se perde: a memória continua lá.
 * - **Resposta:** sem prazo, e cada história acontece uma vez por partida.
 *
 * Os catálogos vêm por parâmetro para o teste jogar com histórias de mentira, como no Conselho.
 */

export const storyOf = (memory: Memory, storyId: string): Story | null =>
  memory.stories.find((story) => story.id === storyId) ?? null;

export const readingOf = (story: Story, markId: string): StoryReading | null =>
  story.readings.find((reading) => reading.mark === markId) ?? null;

/** A próxima história que a memória pede em `year`: a escolha mais antiga primeiro. */
function nextStory(
  state: GameState,
  year: number,
  memory: Memory,
): { story: Story; reading: StoryReading; mark: CouncilMark } | null {
  const { marks, stories: shelf } = state.council;
  for (const mark of marks) {
    for (const story of memory.stories) {
      const reading = readingOf(story, mark.id);
      if (
        reading !== null &&
        !shelf.told.includes(story.id) &&
        year - mark.year >= story.afterYears
      ) {
        return { story, reading, mark };
      }
    }
  }
  return null;
}

/** Na virada do dia, depois do Conselho: entrega no máximo uma história. */
export function turnStories(
  draft: GameState,
  atMs: number,
  events: GameEvent[],
  memory: Memory = MEMORY,
): void {
  const shelf = draft.council.stories;
  const { year, dayOfYear } = calendarAt(atMs);
  // A história que o conteúdo deixou de ter sai calada e não segura o lugar.
  shelf.open = shelf.open.filter((entry) => {
    const story = storyOf(memory, entry.storyId);
    return story !== null && readingOf(story, entry.markId) !== null;
  });
  if (
    year < draft.rules.memory ||
    dayOfYear < storyRules.firstDayOfYear ||
    atMs < shelf.nextAtMs ||
    shelf.open.length >= storyRules.maxOpen
  ) {
    return;
  }
  const next = nextStory(draft, year, memory);
  if (next === null) {
    return;
  }
  const { story, reading, mark } = next;
  const instanceId = nextId(draft, 'story');
  shelf.open.push({
    instanceId,
    storyId: story.id,
    markId: mark.id,
    markYear: mark.year,
    arrivedAtMs: atMs,
  });
  shelf.told.push(story.id);
  shelf.nextAtMs = atMs + storyRules.intervalDays * DAY_MS;
  emit(
    events,
    draft,
    atMs,
    'storyArrived',
    { storyId: story.id, instanceId, year: mark.year },
    { ...markWords(draft, mark.id, false, memory), carta: story.title },
    reading.arrival,
  );
}

/** A opção de uma história com a forma da de uma carta, para usar as mesmas contas e frases. */
export const asCouncilOption = (option: StoryOption): CouncilOption => option;

/** A resposta a uma história: recusa sem mexer em nada, ou paga e recebe o que estava à vista. */
export function answerStory(
  draft: GameState,
  instanceId: unknown,
  optionId: unknown,
  nowMs: number,
  events: GameEvent[],
  memory: Memory = MEMORY,
): Rejection | null {
  const shelf = draft.council.stories;
  const entry = shelf.open.find((open) => open.instanceId === instanceId);
  const story = entry === undefined ? null : storyOf(memory, entry.storyId);
  const reading = entry === undefined || story === null ? null : readingOf(story, entry.markId);
  if (entry === undefined || story === null || reading === null) {
    return reject('STORY_NOT_OPEN');
  }
  const option = reading.options.find((candidate) => candidate.id === optionId);
  if (option === undefined) {
    return reject('INVALID_OPTION', { label: story.title });
  }
  const cost = option.cost ?? {};
  const missing = missingResources(draft, cost);
  if (missing !== null) {
    return reject('INSUFFICIENT_RESOURCES', { missing });
  }
  payResources(draft, cost);
  shelf.open = shelf.open.filter((open) => open !== entry);
  const outcome = noOutcome();
  for (const [resource, amount] of positiveEntries(cost)) {
    outcome.spent[resource] += amount * MILLI;
  }
  applyEffects(
    draft,
    option.effects,
    {
      card: { id: story.id, title: story.title } as CouncilCard,
      option: asCouncilOption(option),
      instanceId: entry.instanceId,
      hidden: false,
    },
    nowMs,
    outcome,
  );
  recordMark(draft, story.id, option.id, nowMs, memory);
  emit(
    events,
    draft,
    nowMs,
    'storyAnswered',
    {
      storyId: story.id,
      instanceId: entry.instanceId,
      optionId: option.id,
      year: entry.markYear,
      ...outcomeData(outcome),
    },
    {
      ...markWords(draft, entry.markId, false, memory),
      carta: story.title,
      opcao: lowerFirst(option.label),
    },
    option.chronicle,
  );
  events.push(...outcome.events);
  return null;
}
