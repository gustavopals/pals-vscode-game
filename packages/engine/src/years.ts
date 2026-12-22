import {
  namedYears,
  yearRules,
  yearTexts,
  type ArtThemeId,
  type CouncilCard,
  type CouncilOption,
  type NamedYear,
} from '@lotg/content';

import { emit } from './chronicle';
import { calendarAt, yearOf } from './clock';
import { fillText } from './format';
import { seededNumber } from './secretSeed';
import type { GameEvent, GameState, YearsView } from './types';

/**
 * Os Anos com nome (v0.7, Fase B; ADR 0027). Do Ano 3 em diante, cada ano tem nome, três cartas
 * próprias e uma opção nova em quatro cartas velhas, e a carta do sorteio descansa um ano.
 *
 * Nada aqui gasta gerador: a ordem dos nomes é uma conta sobre a semente, e as cartas do ano chegam
 * em dia marcado. O sorteio do Conselho só muda do primeiro ano com nome em diante, porque só então
 * mudam as cartas que ele pode tirar. O nome do ano que vem é segredo até a virada: antes dela só o
 * sinal do outono aparece.
 */

/** A estação de cada uma das três cartas próprias, na ordem do conteúdo. */
const CARD_SEASONS = ['spring', 'summer', 'autumn'] as const;

/** O primeiro ano com nome desta partida. */
export const firstNamedYear = (state: GameState): number =>
  Math.max(yearRules.firstYear, state.rules.years);

export const namedYearOf = (id: string | null | undefined): NamedYear | null =>
  namedYears.find((entry) => entry.id === id) ?? null;

/**
 * O nome do próximo ano: o que esta casa viveu há mais tempo, e antes de todos o que nunca viveu, na
 * ordem que a semente dá. Os oito primeiros anos não repetem, e depois a ordem se repete.
 */
export function pickYear(state: GameState): string {
  const lastLived = (id: string) => state.years.lived.map((entry) => entry.id).lastIndexOf(id);
  const order = (id: string) => seededNumber(state.seed, `ano:${id}`);
  return [...namedYears].sort(
    (a, b) => lastLived(a.id) - lastLived(b.id) || order(a.id) - order(b.id),
  )[0]!.id;
}

/** O id do ano `year`: o corrente, o que já passou ou, para uma previsão, o que vem. */
function yearIdAt(state: GameState, year: number): string | null {
  const lived = state.years.lived.find((entry) => entry.year === year);
  if (lived !== undefined) return lived.id;
  return year === state.clock.year + 1 && year >= firstNamedYear(state)
    ? (state.years.next ?? pickYear(state))
    : null;
}

/** Na virada do dia: do 19º dia do outono em diante, o sinal do ano que vem, uma vez. */
export function turnYearSign(draft: GameState, atMs: number, events: GameEvent[]): void {
  const { year, dayOfYear } = calendarAt(atMs);
  if (
    draft.years.next !== null ||
    year + 1 < firstNamedYear(draft) ||
    dayOfYear < yearRules.signDay
  ) {
    return;
  }
  draft.years.next = pickYear(draft);
  // Os dados não dizem o nome: evento é público.
  emit(events, draft, atMs, 'yearSign', {}, {}, namedYearOf(draft.years.next)!.sign.chronicle);
}

/** Na virada do ano, depois de `yearStarted`: o ano ganha o nome que o sinal anunciou. */
export function nameYear(draft: GameState, atMs: number, events: GameEvent[]): void {
  const year = yearOf(atMs);
  if (year < firstNamedYear(draft)) return;
  // Sem sinal (a partida migrada depois do dia dele) ou com um nome que o conteúdo já não tem.
  const id = namedYearOf(draft.years.next)?.id ?? pickYear(draft);
  draft.years.lived.push({ id, year });
  draft.years.next = null;
  emit(events, draft, atMs, 'yearNamed', { year, yearId: id }, {}, namedYearOf(id)!.chronicle);
}

/**
 * A carta própria do ano que toma a audiência de `atMs`: a da estação, a partir do dia dela, uma vez
 * no ano. A do outono não se repete quando o nome volta: é nela que a história do ano termina.
 */
export function ownYearCard(
  state: GameState,
  atMs: number,
  seen: readonly string[],
): CouncilCard | null {
  const { year, dayOfYear, season } = calendarAt(atMs);
  const index = CARD_SEASONS.indexOf(season.id as (typeof CARD_SEASONS)[number]);
  const card = namedYearOf(yearIdAt(state, year))?.cards[index]?.card;
  if (
    card === undefined ||
    dayOfYear < yearRules.cardDays[index]! ||
    seen.includes(card.id) ||
    (index === 2 && (state.stats[`cardsDrawn:${card.id}`] ?? 0) > 0)
  ) {
    return null;
  }
  return card;
}

const twistOf = (yearId: string | null | undefined, cardId: string) =>
  namedYearOf(yearId)?.twists.find((twist) => twist.cardId === cardId) ?? null;

/** O id do ano que põe uma opção nesta carta em `atMs`, se algum põe. */
export function twistYearAt(state: GameState, cardId: string, atMs: number): string | null {
  const id = yearIdAt(state, yearOf(atMs));
  return twistOf(id, cardId) === null ? null : id;
}

/** A carta como está na mesa: com a opção do ano em que chegou, no lugar da que ela substitui. */
export function withYearOption(card: CouncilCard, yearId: string | undefined): CouncilCard {
  const twist = twistOf(yearId, card.id);
  if (twist === null) return card;
  return {
    ...card,
    options: card.options.some((option) => option.id === twist.replaces)
      ? card.options.map((option) => (option.id === twist.replaces ? twist.option : option))
      : [twist.option, ...card.options],
  };
}

/** "Só no Ano da Feira.": o selo da opção do ano. */
export function yearOptionSeal(
  cardId: string,
  option: CouncilOption,
  yearId: string | undefined,
): string | null {
  return twistOf(yearId, cardId)?.option.id === option.id
    ? fillText(yearTexts.option, { titulo: namedYearOf(yearId)!.title })
    : null;
}

export const yearCardTheme = (cardId: string): ArtThemeId | undefined =>
  namedYears.flatMap((entry) => entry.cards).find((entry) => entry.card.id === cardId)?.theme;

/** A pintura da carta própria, pelo ano e pela estação dela ("wolf-spring"): a carta já está na mesa. */
export function yearCardScene(cardId: string): string | undefined {
  for (const { id, cards } of namedYears) {
    const index = cards.findIndex(({ card }) => card.id === cardId);
    if (index >= 0) return `${id}-${CARD_SEASONS[index]!}`;
  }
  return undefined;
}

/** O que o jogador já pode saber: o nome deste ano, os que passaram e, no fim do outono, o sinal. */
export function yearsView(state: GameState): YearsView | undefined {
  const { lived, next } = state.years;
  const current = namedYearOf(lived.find((entry) => entry.year === state.clock.year)?.id);
  const sign = namedYearOf(next)?.sign.text ?? null;
  const past = lived
    .filter((entry) => entry.year < state.clock.year)
    .flatMap(({ id, year }) => {
      const named = namedYearOf(id);
      return named === null ? [] : [{ id, year, title: named.title }];
    });
  if (current === null && sign === null && past.length === 0) return undefined;
  return {
    current: current === null ? null : { id: current.id, title: current.title, text: current.text },
    sign,
    past,
  };
}
