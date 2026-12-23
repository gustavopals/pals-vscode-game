import { warlords } from '@lotg/content';

import { recordMark } from './choiceMarks';
import { emit } from './chronicle';
import { CREST_COUNT, crestAt, scramble } from './crest';
import { hashText } from './hash';
import type { GameEvent, GameState, WarlordView } from './types';
import { yearStat } from './yearStats';

/**
 * O Senhor da Guerra (v0.6, Fase C): **só história**. Nada daqui entra na Horda, nas ondas, nos
 * presságios nem na batalha, e nada daqui é lido por elas (`siege.test`: os números não mudam).
 *
 * O nome e o brasão são uma conta sobre a fundação do feudo e a geração, como o rosto dos heróis:
 * sem sorteio e sem a semente, que na Temporada é secreta (D-27). Há sempre alguém à frente da
 * Horda, esteja ou não nas ondas deste ano: o nome não é um presságio.
 */

type Bond = keyof typeof warlords.speech;

const at = (state: GameState, topic: string, count: number) =>
  scramble(
    hashText(`rival:${state.settings.realOriginMs}:${state.horde.warlord.generation}:${topic}`),
  ) % count;

export function warlordName(state: GameState): string {
  const { names, epithets } = warlords;
  return `${names[at(state, 'nome', names.length)]!} ${epithets[at(state, 'alcunha', epithets.length)]!}`;
}

/** O que houve entre os dois até agora. */
function bondOf(state: GameState): Bond {
  const { last, generation } = state.horde.warlord;
  return last?.result ?? (generation === 1 ? 'first' : 'successor');
}

const known = (state: GameState, year: number) => year >= state.rules.memory;

/** A fala que acompanha a marcação do Cerco. */
export function warlordSpeaks(draft: GameState, year: number, atMs: number, events: GameEvent[]) {
  if (!known(draft, year)) {
    return;
  }
  const lines = warlords.speech[bondOf(draft)];
  emit(
    events,
    draft,
    atMs,
    'warlordSpoke',
    { year, generation: draft.horde.warlord.generation },
    { rival: warlordName(draft), fala: lines[at(draft, `fala:${year}`, lines.length)]! },
  );
}

/** O rival que caiu neste Cerco devendo a Queda do ano anterior; antes de ele esquecê-la. */
export function avengedRival(state: GameState): string | null {
  const { siege, horde } = state;
  const { last } = horde.warlord;
  return siege !== null &&
    last?.result === 'fall' &&
    last.year === siege.year - 1 &&
    yearStat(state, 'warlordsSlain') > 0
    ? warlordName(state)
    : null;
}

/** O fim do Cerco: o rival lembra do desfecho, ou caiu nele. */
export function recordWarlordSiege(draft: GameState, atMs: number): void {
  const { siege, horde } = draft;
  if (siege === null || siege.result === null || !known(draft, siege.year)) {
    return;
  }
  horde.warlord.encounters += 1;
  horde.warlord.last = { year: siege.year, result: siege.result };
  const slain = yearStat(draft, 'warlordsSlain') > 0;
  if (slain) {
    horde.warlord.slainYear = siege.year;
  }
  recordMark(draft, 'siege', slain ? 'slain' : siege.result, atMs, undefined, [warlordName(draft)]);
}

/** Na virada do ano, quem caiu ganha sucessor. */
export function turnWarlordYear(draft: GameState, atMs: number, events: GameEvent[]): void {
  const { warlord } = draft.horde;
  if (warlord.slainYear === null) {
    return;
  }
  draft.horde.warlord = {
    generation: warlord.generation + 1,
    sinceYear: draft.clock.year,
    encounters: 0,
    last: null,
    slainYear: null,
  };
  emit(
    events,
    draft,
    atMs,
    'warlordRose',
    { year: draft.clock.year, generation: draft.horde.warlord.generation },
    { rival: warlordName(draft) },
  );
}

/** Ausente até o ano em que a regra vale. */
export function warlordView(state: GameState): WarlordView | undefined {
  const { year } = state.clock;
  if (!known(state, year)) {
    return undefined;
  }
  const { last, slainYear } = state.horde.warlord;
  const name = warlordName(state);
  const bond = slainYear === null ? bondOf(state) : 'slain';
  return {
    name,
    slain: slainYear !== null,
    crest: crestAt(at(state, 'brasao', CREST_COUNT)),
    text: warlords.status[bond]
      .replace('{rival}', name)
      .replace('{feudo}', state.settlement.name)
      .replace('{ano}', String(slainYear ?? last?.year ?? '')),
  };
}
