import {
  houseRules,
  houses,
  houseTexts,
  meetings,
  type House,
  type HouseId,
  type Letter,
  type LetterOption,
  type Meeting,
} from '@lotg/content';

import { calendarAt, yearOf } from './clock';
import { crestOf } from './crest';
import { fillText } from './format';
import { seededNumber } from './secretSeed';
import type { CouncilOptionView, GameState, NeighborsView } from './types';

/**
 * As casas vizinhas (v0.7, Fase C; ADR 0028). Quatro casas que escrevem duas cartas por ano, do Ano 4
 * em diante, pela fila dos Ecos (`stories.ts`): sem prazo e uma história por estação.
 *
 * - **Nada sorteia:** a ordem das casas é uma conta sobre a semente, e o resto sai do que já chegou.
 * - **Só o calendário envelhece:** a etapa de uma casa é quantas cartas dela já vieram, e a seguinte
 *   espera os anos dela. Ausência não muda a estima de ninguém.
 * - **A estima só abre texto e escolha.** Ela não entra em recurso, moral, guerra nem ponto.
 */

/** O que uma carta gravada é hoje: de uma casa ou de um encontro. */
type Known = { letter: Letter; houses: readonly HouseId[] };

const lettersOf = ({ intro, need, succession }: House): Letter[] => [
  intro,
  need.warm,
  need.cold,
  succession.warm,
  succession.cold,
];
const CATALOG = new Map<string, Known>([
  ...houses.flatMap((house) =>
    lettersOf(house).map((letter) => [letter.id, { letter, houses: [house.id] }] as const),
  ),
  ...meetings.map(({ houses: pair, letter }) => [letter.id, { letter, houses: pair }] as const),
]);
export const letterOf = (id: string): Known | null => CATALOG.get(id) ?? null;
const houseOf = (id: HouseId): House => houses.find((house) => house.id === id)!;

type Entry = GameState['neighbors']['letters'][number];

/** As cartas à espera de resposta. A que o conteúdo deixou de ter não segura lugar. */
export const openLetters = (state: GameState): Entry[] =>
  state.neighbors.letters.filter((entry) => entry.optionId === null && letterOf(entry.id) !== null);

/** As cartas que a casa já mandou sozinha, em ordem: a etapa dela é quantas são. */
const sentBy = (state: GameState, house: HouseId): Entry[] =>
  state.neighbors.letters.filter((entry) => {
    const from = letterOf(entry.id)?.houses;
    return from?.length === 1 && from[0] === house;
  });

const regardOf = (state: GameState, house: HouseId): number => state.neighbors.regard[house] ?? 0;

export const firstLetterYear = (state: GameState): number =>
  Math.max(houseRules.firstYear, state.rules.neighbors);

/** O encontro de maior diferença de estima entre duas casas que já se apresentaram, se há algum. */
function nextMeeting(state: GameState, ready: (house: HouseId) => boolean): Meeting | null {
  const told = (meeting: Meeting) =>
    state.neighbors.letters.some((entry) => entry.id === meeting.letter.id);
  if (meetings.filter(told).length >= houseRules.maxMeetings) return null;
  const gap = ({ houses: [a, b] }: Meeting) => Math.abs(regardOf(state, a) - regardOf(state, b));
  return (
    meetings
      .filter(
        (meeting) =>
          !told(meeting) &&
          meeting.houses.every((house) => {
            const stage = sentBy(state, house).length;
            return ready(house) && (stage === 1 || stage === 2);
          }),
      )
      // A ordenação é estável: no empate vale a ordem do conteúdo.
      .sort((a, b) => gap(b) - gap(a))[0] ?? null
  );
}

/** A carta que as casas têm para mandar em `atMs`, se é dia e se alguma tem assunto. */
export function nextLetter(state: GameState, atMs: number): Letter | null {
  const { year, dayOfYear } = calendarAt(atMs);
  const { letters } = state.neighbors;
  const sentThisYear = letters.filter((entry) => yearOf(entry.atMs) === year).length;
  const day = houseRules.letterDays[sentThisYear];
  if (year < firstLetterYear(state) || day === undefined || dayOfYear < day) {
    return null;
  }
  // Quem espera resposta não escreve de novo.
  const waiting = new Set(openLetters(state).flatMap((entry) => letterOf(entry.id)!.houses));
  const ready = (house: HouseId) => !waiting.has(house);
  const inOrder = houses
    .map((house) => ({ house, sent: sentBy(state, house.id) }))
    .sort(
      (a, b) =>
        seededNumber(state.seed, `casa:${a.house.id}`) -
        seededNumber(state.seed, `casa:${b.house.id}`),
    );

  const stranger = inOrder.find(({ sent }) => sent.length === 0);
  if (stranger !== undefined) return stranger.house.intro;

  const due = inOrder
    .filter(({ house, sent }) => {
      const wait = [houseRules.yearsToNeed, houseRules.yearsToSuccession][sent.length - 1];
      return ready(house.id) && wait !== undefined && year - yearOf(sent.at(-1)!.atMs) >= wait;
    })
    .sort((a, b) => a.sent.at(-1)!.atMs - b.sent.at(-1)!.atMs)[0];
  const own =
    due === undefined
      ? null
      : (due.sent.length === 1 ? due.house.need : due.house.succession)[
          regardOf(state, due.house.id) < 0 ? 'cold' : 'warm'
        ];
  // Um encontro e uma carta de casa, um de cada vez.
  const metLast = letterOf(letters.at(-1)?.id ?? '')?.houses.length === 2;
  return metLast && own !== null ? own : (nextMeeting(state, ready)?.letter ?? own);
}

/** Guarda a resposta e o que cada casa achou dela. */
export function settleLetter(draft: GameState, instanceId: string, option: LetterOption): void {
  const { letters, regard } = draft.neighbors;
  letters.find((entry) => entry.instanceId === instanceId)!.optionId = option.id;
  for (const [house, change] of Object.entries(option.regard ?? {}) as [HouseId, number][]) {
    const next = regardOf(draft, house) + change;
    regard[house] = Math.min(houseRules.maxRegard, Math.max(-houseRules.maxRegard, next));
  }
}

/** "a Casa do Vau se agrada", "a Casa dos Cem Degraus se ofende": o que a opção muda, sempre à vista. */
export const regardView = (option: LetterOption): NonNullable<CouncilOptionView['regard']> =>
  (Object.entries(option.regard ?? {}) as [HouseId, number][]).map(([house, change]) => ({
    house,
    pleased: change > 0,
    text: fillText(change > 0 ? houseTexts.pleased : houseTexts.offended, {
      casa: houseOf(house).name,
    }),
  }));

/** "Carta da Casa do Vau.": quem escreveu. */
export function letterOrigin(from: readonly HouseId[]): string {
  const [casa, outra] = from.map((id) => houseOf(id).name);
  return outra === undefined
    ? fillText(houseTexts.origin, { casa: casa! })
    : fillText(houseTexts.originOfTwo, { casa: casa!, outra });
}

/** As casas que já escreveram, na ordem em que chegaram; nunca quantas faltam nem o que vem. */
export function neighborsView(state: GameState): NeighborsView | undefined {
  const known = houses
    .flatMap((house) => {
      const sent = sentBy(state, house.id);
      return sent.length === 0 ? [] : [{ house, sent }];
    })
    .sort((a, b) => a.sent[0]!.atMs - b.sent[0]!.atMs);
  if (known.length === 0) return undefined;
  return {
    houses: known.map(({ house, sent }) => {
      const succeeded = sent.length === 3;
      const person = succeeded ? house.heir : house.elder;
      const aged = state.clock.year - yearOf(sent[0]!.atMs) >= houseRules.agedYears;
      const last = state.neighbors.letters
        .filter((entry) => letterOf(entry.id)?.houses.includes(house.id))
        .at(-1)!;
      return {
        id: house.id,
        name: house.name,
        crest: crestOf(house.crest),
        person: person.name,
        about: !succeeded && aged ? house.elder.aged : person.about,
        face: succeeded ? `${house.id}-heir` : aged ? `${house.id}-aged` : house.id,
        ...(succeeded ? { before: { person: house.elder.name, face: `${house.id}-aged` } } : {}),
        regard: fillText(houseTexts.regard[regardOf(state, house.id) + houseRules.maxRegard]!, {
          nome: person.called ?? person.name,
        }),
        last: { title: letterOf(last.id)!.letter.title, year: yearOf(last.atMs) },
      };
    }),
  };
}
