import {
  bondMoments,
  bondRules,
  bondTexts,
  type BondKind,
  type BondOption,
  type Ratio,
} from '@lotg/content';

import { recordMark } from './choiceMarks';
import { emit } from './chronicle';
import { missingResources, payResources } from './construction';
import { reject } from './rejections';
import type { GameEvent, GameState, Hero, HeroBond, Rejection } from './types';

/**
 * Laços e rixas (v0.6, Fase D). A convivência é contada quando uma expedição chega ao fim do
 * caminho, para cada dupla que voltou. Na terceira, a história nasce e o senhor decide, sem prazo.
 * Nada aqui sorteia, e uma ausência nunca desfaz um laço.
 *
 * O efeito só vale com os dois na mesma equipe: companheiros têm mais poder, rivais aprendem mais.
 */

export const bondId = (bond: Pick<HeroBond, 'heroIds'>): string => bond.heroIds.join('+');

const isFormed = (bond: HeroBond): boolean =>
  bond.status === 'companions' || bond.status === 'rivals';

/** O laço que o herói tem, se tem. */
export function bondOf(state: GameState, heroId: string): HeroBond | null {
  return state.guild.bonds.find((bond) => isFormed(bond) && bond.heroIds.includes(heroId)) ?? null;
}

/** O fator de `kind` para um herói desta equipe: só com o par ao lado. */
function pairFactor(
  state: GameState,
  team: readonly Pick<Hero, 'id'>[],
  heroId: string,
  kind: BondKind,
  ratio: Ratio,
): Ratio {
  const bond = bondOf(state, heroId);
  return bond?.status === kind && bond.heroIds.every((id) => team.some((hero) => hero.id === id))
    ? ratio
    : { num: 1, den: 1 };
}

export const bondPower = (state: GameState, team: readonly Pick<Hero, 'id'>[], heroId: string) =>
  pairFactor(state, team, heroId, 'companions', bondRules.companionsPower);

export function bondXp(
  state: GameState,
  team: readonly Pick<Hero, 'id'>[],
  heroId: string,
  xp: number,
): number {
  const { num, den } = pairFactor(state, team, heroId, 'rivals', bondRules.rivalsXp);
  return Math.floor((xp * num) / den);
}

/** Uma jornada completa: conta a convivência de cada dupla e lembra como a última correu. */
export function recordJourney(draft: GameState, team: readonly Hero[], sour: boolean): void {
  const { heroes, bonds } = draft.guild;
  // A dupla é sempre a mesma, na ordem da lista do feudo, e não na da ordem de envio.
  const ids = heroes.filter((hero) => team.includes(hero)).map((hero) => hero.id);
  for (const [index, first] of ids.entries()) {
    for (const second of ids.slice(index + 1)) {
      const known = bonds.find(
        (bond) => bond.heroIds.includes(first) && bond.heroIds.includes(second),
      );
      const bond: HeroBond = known ?? {
        heroIds: [first, second],
        journeys: 0,
        mood: 'warm',
        status: 'new',
        names: null,
      };
      if (known === undefined) {
        bonds.push(bond);
      }
      if (bond.status === 'new') {
        bond.journeys = Math.min(bond.journeys + 1, bondRules.journeys);
        bond.mood = sour ? 'sour' : 'warm';
      }
    }
  }
}

const heroName = (state: GameState, heroId: string): string | undefined =>
  state.guild.heroes.find((hero) => hero.id === heroId)?.name;

/**
 * Ao fim de todo instante e de toda ordem: o que ficou sem um dos dois acaba, e a próxima história
 * nasce, uma de cada vez, entre dois heróis sem laço.
 */
export function settleBonds(draft: GameState, atMs: number, events: GameEvent[]): void {
  const { guild } = draft;
  const present = (id: string) => guild.heroes.some((hero) => hero.id === id);
  const gone = guild.bonds.filter((bond) => !bond.heroIds.every(present));
  if (gone.length > 0) {
    guild.bonds = guild.bonds.filter((bond) => !gone.includes(bond));
    for (const bond of gone) {
      const left = bond.heroIds.find(present);
      if (left === undefined || !isFormed(bond)) continue;
      const kind = bond.status as BondKind;
      const other = bond.heroIds.find((id) => id !== left)!;
      emit(
        events,
        draft,
        atMs,
        'bondEnded',
        { bondId: bondId(bond), kind, heroId: left },
        // Quem partiu já não está na lista: o nome vem guardado com o laço.
        {
          heroi: heroName(draft, left) ?? '',
          heroi2: bond.names?.[bond.heroIds.indexOf(other)] ?? '',
        },
        bondTexts[kind].ended,
      );
    }
  }
  if (draft.clock.year < draft.rules.bonds || guild.bonds.some((bond) => bond.status === 'open')) {
    return;
  }
  const next = guild.bonds.find(
    (bond) =>
      bond.status === 'new' &&
      bond.journeys >= bondRules.journeys &&
      bond.heroIds.every((id) => bondOf(draft, id) === null),
  );
  if (next === undefined) {
    return;
  }
  next.status = 'open';
  emit(
    events,
    draft,
    atMs,
    'bondStirred',
    { bondId: bondId(next), mood: next.mood },
    {
      heroi: heroName(draft, next.heroIds[0]) ?? '',
      heroi2: heroName(draft, next.heroIds[1]) ?? '',
    },
    bondMoments[next.mood].arrival,
  );
}

export function answerBond(
  draft: GameState,
  id: unknown,
  optionId: unknown,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  const bond = draft.guild.bonds.find((entry) => entry.status === 'open' && bondId(entry) === id);
  if (bond === undefined) {
    return reject('BOND_NOT_OPEN');
  }
  const moment = bondMoments[bond.mood];
  const option: BondOption | undefined = moment.options.find((entry) => entry.id === optionId);
  if (option === undefined) {
    return reject('INVALID_OPTION', { label: moment.title });
  }
  const cost = option.cost ?? {};
  const missing = missingResources(draft, cost);
  if (missing !== null) {
    return reject('INSUFFICIENT_RESOURCES', { missing });
  }
  payResources(draft, cost);
  const names = bond.heroIds.map((heroId) => heroName(draft, heroId) ?? '') as [string, string];
  bond.status = option.result ?? 'apart';
  recordMark(draft, `bond:${bond.mood}`, option.id, nowMs, undefined, names);
  if (option.result !== null) {
    bond.names = names;
  }
  emit(
    events,
    draft,
    nowMs,
    'bondDecided',
    { bondId: bondId(bond), optionId: option.id, kind: bond.status },
    { heroi: names[0], heroi2: names[1] },
    option.chronicle,
  );
  return null;
}
