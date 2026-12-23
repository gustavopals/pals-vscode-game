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
import { calendarAt, DAY_MS, yearOf } from './clock';
import { missingResources, payResources } from './construction';
import { applyEffects, lowerFirst, noOutcome, outcomeData } from './council';
import { nextId } from './ids';
import { settleStoryFeat } from './longFeats';
import { letterOf, nextLetter, openLetters, settleLetter } from './neighbors';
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

/** A despedida de quem ensinou não chega com a pessoa outra vez no feudo. */
function teacherBack(state: GameState, markId: string, memory: Memory): boolean {
  const source = memory.marks.find((mark) => mark.id === markId)?.cardId ?? '';
  const { active, learned } = state.academy;
  return [active, ...learned.filter((entry) => entry.untilMs === null)].some(
    (entry) => entry !== null && source === `lesson:${entry.id}`,
  );
}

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
        !teacherBack(state, mark.id, memory) &&
        year - mark.year >= story.afterYears
      ) {
        return { story, reading, mark };
      }
    }
  }
  return null;
}

/**
 * Na virada do dia, depois do Conselho: entrega no máximo uma história, que é um Eco ou uma carta de
 * vizinho. As duas dividem a fila e o intervalo, então nunca caem na mesma estação.
 */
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
    dayOfYear < storyRules.firstDayOfYear ||
    atMs < shelf.nextAtMs ||
    shelf.open.length + openLetters(draft).length >= storyRules.maxOpen
  ) {
    return;
  }
  const next = year < draft.rules.memory ? null : nextStory(draft, year, memory);
  const letter = nextLetter(draft, atMs);
  // Com as duas prontas, alternam: a carta cede a vez se a última história já foi uma carta.
  const lastLetter = draft.neighbors.letters.at(-1);
  const letterWasLast =
    lastLetter !== undefined &&
    lastLetter.atMs + storyRules.intervalDays * DAY_MS === shelf.nextAtMs;
  if (letter !== null && (next === null || !letterWasLast)) {
    const instanceId = nextId(draft, 'story');
    draft.neighbors.letters.push({ id: letter.id, instanceId, atMs, optionId: null });
    shelf.nextAtMs = atMs + storyRules.intervalDays * DAY_MS;
    emit(
      events,
      draft,
      atMs,
      'storyArrived',
      { storyId: letter.id, instanceId, year },
      { carta: letter.title },
      letter.arrival,
    );
    return;
  }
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

/** O que está à espera sob `instanceId`: um Eco ou uma carta de vizinho, na mesma forma. */
function openSubject(draft: GameState, instanceId: unknown, memory: Memory) {
  const shelf = draft.council.stories;
  const entry = shelf.open.find((open) => open.instanceId === instanceId);
  const story = entry === undefined ? null : storyOf(memory, entry.storyId);
  const reading = entry === undefined || story === null ? null : readingOf(story, entry.markId);
  if (entry !== undefined && story !== null && reading !== null) {
    return {
      id: story.id,
      title: story.title,
      instanceId: entry.instanceId,
      year: entry.markYear,
      options: reading.options,
      words: markWords(draft, entry.markId, false, memory),
      close(option: StoryOption, nowMs: number) {
        shelf.open = shelf.open.filter((open) => open !== entry);
        recordMark(draft, story.id, option.id, nowMs, memory);
      },
    };
  }
  const sent = openLetters(draft).find((open) => open.instanceId === instanceId);
  if (sent === undefined) {
    return null;
  }
  const { letter } = letterOf(sent.id)!;
  return {
    id: letter.id,
    title: letter.title,
    instanceId: sent.instanceId,
    year: yearOf(sent.atMs),
    options: letter.options,
    words: {},
    close: (option: StoryOption) => settleLetter(draft, sent.instanceId, option),
  };
}

/** A resposta a uma história: recusa sem mexer em nada, ou paga e recebe o que estava à vista. */
export function answerStory(
  draft: GameState,
  instanceId: unknown,
  optionId: unknown,
  nowMs: number,
  events: GameEvent[],
  memory: Memory = MEMORY,
): Rejection | null {
  const subject = openSubject(draft, instanceId, memory);
  if (subject === null) {
    return reject('STORY_NOT_OPEN');
  }
  const option = subject.options.find((candidate) => candidate.id === optionId);
  if (option === undefined) {
    return reject('INVALID_OPTION', { label: subject.title });
  }
  const cost = option.cost ?? {};
  const missing = missingResources(draft, cost);
  if (missing !== null) {
    return reject('INSUFFICIENT_RESOURCES', { missing });
  }
  payResources(draft, cost);
  const outcome = noOutcome();
  for (const [resource, amount] of positiveEntries(cost)) {
    outcome.spent[resource] += amount * MILLI;
  }
  applyEffects(
    draft,
    option.effects,
    {
      card: { id: subject.id, title: subject.title } as CouncilCard,
      option: asCouncilOption(option),
      instanceId: subject.instanceId,
      hidden: false,
    },
    nowMs,
    outcome,
  );
  subject.close(option, nowMs);
  emit(
    events,
    draft,
    nowMs,
    'storyAnswered',
    {
      storyId: subject.id,
      instanceId: subject.instanceId,
      optionId: option.id,
      year: subject.year,
      ...outcomeData(outcome),
    },
    { ...subject.words, carta: subject.title, opcao: lowerFirst(option.label) },
    option.chronicle,
  );
  events.push(...outcome.events);
  settleStoryFeat(draft, nowMs, events);
  return null;
}
