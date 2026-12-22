import {
  BELL_TRUTHS,
  type BellTruth,
  bellEndings,
  bellMistakes,
  bellRules,
  bellSheets,
  bellTexts,
  choiceMarks,
  stories,
} from '@lotg/content';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { bellReading, bellTruth } from './bell';
import { applyCommand } from './commands';
import { currentShape } from './migrations';
import { readySiege } from './siege.test-helpers';
import { createInitialState } from './state';
import { nextEventAt } from './timeline';
import { stateAtNextMoraleTurn } from './advance';
import {
  accept,
  addHero,
  AUTUMN,
  command,
  DAY,
  gameAt,
  HOUR,
  newGame,
  quietSiege,
  roomy,
  settings,
  WINTER,
  YEAR,
} from './test-helpers';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';

const envelopeOf = (index: number) => index.toString(16).padStart(48, '0');
const envelopes = Array.from({ length: 400 }, (_, index) => envelopeOf(index));
const readings = (envelope: string) => bellSheets.map((sheet) => bellReading(envelope, sheet));
const withTruth = (truth: BellTruth) => envelopes.find((one) => bellTruth(one) === truth)!;

/** Um feudo em paz no primeiro instante do dia `day` do ano `year`, com o sino por abrir. */
const at = (
  envelope: string | null,
  year = 2,
  day = 1,
  edit: (draft: GameState) => void = () => {},
) =>
  gameAt((year - 1) * YEAR + (day - 1) * DAY, (draft) => {
    draft.bell.envelope = envelope;
    roomy(draft);
    draft.settlement.resources.food = 5_000_000;
    draft.settlement.resources.wood = 5_000_000;
    quietSiege(draft);
    edit(draft);
  });
const paced = (state: GameState, timeScale: number): GameState => ({
  ...state,
  settings: { ...state.settings, timeScale },
});
const view = (state: GameState) => deriveViewState(state, state.lastProcessedAt);
const kinds = (events: GameEvent[]) =>
  events.filter((event) => event.type.startsWith('bell')).map((event) => event.type);
const openNumber = (state: GameState) =>
  state.bell.sheets.find((sheet) => sheet.note === null)?.number;
const noted = (count: number): GameState['bell']['sheets'] =>
  bellSheets.slice(0, count).map((sheet) => ({
    number: sheet.number,
    year: 2,
    note: sheet.notes[0]!.id,
    bearer: null,
  }));

/** Joga dia a dia, anota cada folha na hora em que chega e dá a ordem com `sheets` folhas. */
function solve(start: GameState, choice: BellTruth | null, sheets: number, untilMs: number) {
  let state = start;
  const events: GameEvent[] = [];
  const steps: GameState[] = [];
  const order = (next: ReturnType<typeof command>) => {
    const result = accept(state, next);
    state = result.state;
    events.push(...result.events);
  };
  while (state.lastProcessedAt < untilMs) {
    const next = advanceTo(state, Math.min(state.lastProcessedAt + DAY, untilMs));
    state = next.state;
    events.push(...next.events);
    steps.push(state);
    const number = openNumber(state);
    if (number !== undefined) {
      order(
        command('noteBellSheet', { sheet: number, noteId: bellSheets[number - 1]!.notes[0]!.id }),
      );
      steps.push(state);
    }
    if (choice !== null && state.bell.order === null && state.bell.sheets.length === sheets) {
      order(command('orderBell', { choice }));
      steps.push(state);
    }
  }
  return { state, events, steps };
}

describe('o envelope', () => {
  it('em qualquer envelope, a leitura mostrada nunca descarta a verdade e três pistas firmes bastam', () => {
    const seen = new Set<string>();
    for (const envelope of envelopes) {
      const truth = bellTruth(envelope);
      const discards = bellSheets.flatMap(
        (sheet) => sheet.readings[bellReading(envelope, sheet)]!.discards ?? [],
      );
      expect(discards).toHaveLength(6);
      expect(discards).not.toContain(truth);
      expect(new Set(discards.slice(0, 3)).size).toBe(2);
      for (let left = 0; left < 6; left += 1) {
        expect(new Set(discards.filter((_, index) => index !== left)).size).toBe(2);
      }
      seen.add(`${truth}:${readings(envelope).join('')}`);
    }
    // Os doze casos possíveis aparecem, e as três verdades têm mais ou menos a mesma parte.
    expect(seen.size).toBe(12);
    for (const truth of BELL_TRUTHS) {
      const share = envelopes.filter((one) => bellTruth(one) === truth).length;
      expect(share).toBeGreaterThan(100);
      expect(share).toBeLessThan(170);
    }
  });

  it('sem envelope o mistério não abre e as ordens recebem recusa', () => {
    const { state, events } = advanceTo(at(null), 6 * YEAR);
    expect(kinds(events)).toEqual([]);
    expect(state.bell).toEqual(at(null).bell);
    expect(view(state).bell).toBeUndefined();
    const refuse = (next: ReturnType<typeof command>) =>
      applyCommand(state, next, state.lastProcessedAt);
    expect(refuse(command('orderBell', { choice: 'works' }))).toMatchObject({
      ok: false,
      code: 'BELL_NOT_READY',
    });
    expect(refuse(command('noteBellSheet', { sheet: 1, noteId: 'a' }))).toMatchObject({
      ok: false,
      code: 'BELL_NOT_OPEN',
    });
  });

  it('antes do final, o envelope não muda sorteio, estoque nem outro evento da partida', () => {
    // Partidas inteiras, com Conselho, Horda e Cerco de verdade, em dois anos e meio sem ninguém.
    for (const seed of ['sino-a', 'sino-b']) {
      const until = 2.5 * YEAR;
      const plain = advanceTo(createInitialState(seed, settings), until);
      const secret = advanceTo(
        createInitialState(seed, { ...settings, bellEnvelope: envelopeOf(7) }),
        until,
      );
      expect(kinds(secret.events)).toEqual(['bellSheetArrived']);
      const { bell, ...rest } = secret.state;
      const { bell: none, ...same } = plain.state;
      expect(bell.sheets).toHaveLength(1);
      expect(none.sheets).toEqual([]);
      expect(rest).toEqual(same);
      expect(secret.events.filter((event) => !event.type.startsWith('bell'))).toEqual(plain.events);
    }
  });
});

describe('a chegada das folhas', () => {
  it.each([
    [3, [10, 52]],
    [1, [10, 31, 52]],
    [0.5, [10, 24, 38, 52]],
  ])('no ritmo %s, nos dias %j de cada ano a partir do segundo', (timeScale, days) => {
    const run = solve(paced(at(withTruth('works'), 1), timeScale), null, 0, 7 * YEAR);
    const arrived = run.events.filter((event) => event.type === 'bellSheetArrived');
    expect(arrived.map((event) => [event.data.sheet, event.atMs])).toEqual(
      bellSheets.map((sheet, index) => [
        sheet.number,
        (1 + Math.floor(index / days.length)) * YEAR + (days[index % days.length]! - 1) * DAY,
      ]),
    );
    expect(arrived[1]!.text).toContain('"A conta do vigia"');
    // Dez folhas e nenhuma ordem: o caderno espera sem prazo e já não promete folha em branco.
    expect(view(run.state).bell).toMatchObject({ blank: null, reminder: bellTexts.ready });
  });

  it('a partida migrada só abre no ano da regra', () => {
    const start = at(withTruth('works'), 9, 40, (draft) => (draft.rules.bell = 10));
    expect(kinds(advanceTo(start, 9 * YEAR + 9 * DAY - 1).events)).toEqual([]);
    expect(kinds(advanceTo(start, 9 * YEAR + 9 * DAY).events)).toEqual(['bellSheetArrived']);
  });

  it('quem some acha uma folha só, e as atrasadas chegam uma por virada depois de anotar', () => {
    const late = advanceTo(at(withTruth('theft')), 4 * YEAR + 20 * DAY + HOUR);
    expect(kinds(late.events)).toEqual(['bellSheetArrived']);
    expect(late.state.bell.sheets).toHaveLength(1);
    const first = accept(late.state, command('noteBellSheet', { sheet: 1, noteId: 'a' })).state;
    const sameDay = advanceTo(first, 4 * YEAR + 21 * DAY - 1);
    expect(kinds(sameDay.events)).toEqual([]);
    const nextDay = advanceTo(sameDay.state, 4 * YEAR + 21 * DAY);
    expect(kinds(nextDay.events)).toEqual(['bellSheetArrived']);
    // Anotada no próprio instante da virada: a seguinte espera a próxima, sem chegar duas vezes.
    const second = accept(nextDay.state, command('noteBellSheet', { sheet: 2, noteId: 'b' })).state;
    expect(nextEventAt(second)! > second.lastProcessedAt).toBe(true);
    expect(kinds(advanceTo(second, 4 * YEAR + 22 * DAY - 1).events)).toEqual([]);
    expect(advanceTo(second, 4 * YEAR + 22 * DAY).state.bell.sheets).toHaveLength(3);
  });

  it('a ordem errada, repetida ou de outra folha é recusada sem mexer em nada', () => {
    const state = advanceTo(at(withTruth('works')), YEAR + 9 * DAY).state;
    const before = JSON.stringify(state);
    const refuse = (payload: { sheet: number; noteId: string }) =>
      applyCommand(state, command('noteBellSheet', payload), state.lastProcessedAt);
    expect(refuse({ sheet: 2, noteId: 'a' })).toMatchObject({ code: 'BELL_NOT_OPEN' });
    expect(refuse({ sheet: 1, noteId: 'works' })).toMatchObject({ code: 'INVALID_OPTION' });
    expect(JSON.stringify(state)).toBe(before);
    const done = accept(state, command('noteBellSheet', { sheet: 1, noteId: 'b' }));
    expect(kinds(done.events)).toEqual(['bellSheetNoted']);
    expect(view(done.state).bell!.sheets[0]).toMatchObject({ margin: 'Sapo grande.' });
    expect(view(done.state).bell!.sheets[0]).not.toHaveProperty('notes');
    expect(
      applyCommand(
        done.state,
        command('noteBellSheet', { sheet: 1, noteId: 'a' }),
        done.state.lastProcessedAt,
      ),
    ).toMatchObject({ code: 'BELL_NOT_OPEN' });
  });

  it('quem mergulha é um herói livre daquele dia, e o nome fica; sem herói, desce Iria', () => {
    const start = (edit: (draft: GameState) => void) =>
      at(withTruth('promise'), 6, 1, (draft) => {
        draft.bell.sheets = noted(9);
        edit(draft);
      });
    const dive = (state: GameState) => advanceTo(state, state.lastProcessedAt + DAY).state;
    const hero = dive(
      start((draft) => {
        addHero(draft, { name: 'Edda' });
        draft.settlement.resources.gold = 5_000_000;
      }),
    );
    const text = (state: GameState) => view(state).bell!.sheets[9]!.text;
    expect(text(hero)).toMatch(/^Edda desceu/);
    const gone = { ...hero, guild: { ...hero.guild, heroes: [] } };
    expect(text(gone)).toMatch(/^Edda desceu/);
    expect(text(dive(start(() => {})))).toMatch(/^Iria, filha de Simão, desceu/);
  });

  it('o Santuário traz a folha 7 se estiver à vista; se não, um peregrino', () => {
    const from = (fog: 'unknown' | 'sighted') => {
      const start = at(withTruth('promise'), 5, 1, (draft) => {
        draft.bell.sheets = noted(6);
        draft.map.hexes['0,4']!.fog = fog;
      });
      return view(advanceTo(start, start.lastProcessedAt + DAY).state).bell!.sheets[6]!.from;
    };
    expect(from('sighted')).toBe('O altar do Santuário');
    expect(from('unknown')).toBe(bellTexts.pilgrim);
  });

  it('com folha no mesmo dia, a história do Conselho espera o dia seguinte e não se perde', () => {
    const story = stories.find((one) => one.afterYears === 1)!;
    const mark = story.readings[0]!.mark;
    expect(choiceMarks.some((one) => one.id === mark)).toBe(true);
    const run = (envelope: string | null) =>
      advanceTo(
        at(envelope, 2, 9, (draft) => {
          draft.council.marks = [{ id: mark, year: 1, names: [] }];
        }),
        YEAR + 12 * DAY,
      );
    const arrival = (result: ReturnType<typeof run>) =>
      result.events.filter((event) => event.type === 'storyArrived');
    const alone = arrival(run(null));
    const waited = run(withTruth('works'));
    expect(alone.map((event) => event.atMs)).toEqual([YEAR + 9 * DAY]);
    expect(arrival(waited).map((event) => event.atMs)).toEqual([YEAR + 10 * DAY]);
    expect(arrival(waited)[0]!.data).toEqual(alone[0]!.data);
    expect(waited.state.council.stories.told).toEqual([story.id]);
  });
});

describe('a ordem e o final', () => {
  const ready = (envelope: string, count = 7, edit: (draft: GameState) => void = () => {}) =>
    at(envelope, 5, 11, (draft) => {
      draft.bell.sheets = noted(count);
      edit(draft);
    });

  it('só abre com a folha 7 anotada', () => {
    const six = ready(withTruth('works'), 6);
    expect(view(six).bell!.decision).toBeUndefined();
    expect(
      applyCommand(six, command('orderBell', { choice: 'works' }), six.lastProcessedAt),
    ).toMatchObject({ code: 'BELL_NOT_READY' });
    const open = ready(withTruth('works'), 6);
    open.bell.sheets.push({ number: 7, year: 5, note: null, bearer: null });
    expect(view(open).bell!.decision).toBeUndefined();
    const seven = ready(withTruth('works'));
    expect(view(seven).bell!.decision!.options.map((option) => option.id)).toEqual([
      ...BELL_TRUTHS,
    ]);
    const wrong = command('orderBell', { choice: 'sapo' as BellTruth });
    expect(applyCommand(seven, wrong, seven.lastProcessedAt)).toMatchObject({
      code: 'INVALID_OPTION',
    });
    const ordered = accept(seven, command('orderBell', { choice: 'works' })).state;
    expect(
      applyCommand(ordered, command('orderBell', { choice: 'theft' }), ordered.lastProcessedAt),
    ).toMatchObject({ code: 'BELL_NOT_READY' });
  });

  it('a folha que já chegou fica no caderno depois da ordem e ainda pode ser anotada', () => {
    const start = ready(withTruth('works'));
    start.bell.sheets.push({ number: 8, year: 5, note: null, bearer: null });
    const ordered = accept(start, command('orderBell', { choice: 'works' })).state;
    expect(view(ordered).bell!.sheets).toEqual(view(start).bell!.sheets);
    expect(currentShape(ordered, '')).toBeNull();
    const note = accept(ordered, command('noteBellSheet', { sheet: 8, noteId: 'a' })).state;
    expect(currentShape(note, '')).toBeNull();
    const ended = advanceTo(ordered, ordered.bell.order!.endsAtMs).state;
    expect(ended.bell.endedYear).toBe(5);
    expect(
      accept(ended, command('noteBellSheet', { sheet: 8, noteId: 'b' })).state.bell.sheets[7]!.note,
    ).toBe('b');
    // E nenhuma folha nova chega depois da ordem.
    expect(advanceTo(note, 8 * YEAR).state.bell.sheets).toHaveLength(8);
  });

  it('nas nove combinações, o miolo é o verdadeiro e a entrada, a da ordem dada', () => {
    for (const truth of BELL_TRUTHS) {
      for (const choice of BELL_TRUTHS) {
        const start = ready(withTruth(truth));
        start.bell.sheets[2]!.note = truth;
        const ordered = accept(start, command('orderBell', { choice })).state;
        const endsAt = ordered.bell.order!.endsAtMs;
        expect(endsAt - start.lastProcessedAt).toBe(bellRules.endingDays * DAY);
        const { state, events } = advanceTo(ordered, endsAt);
        const ending = view(state).bell!.ending!;
        const right = truth === choice;
        const entry = right ? bellEndings[truth].rightEntry : bellMistakes[choice].entry[truth]!;
        expect(ending.text).toBe(`${entry} ${bellEndings[truth].body}`);
        expect(ending.honor).toBe(right ? bellEndings[truth].honor : bellMistakes[choice].honor);
        expect(ending.marks).toEqual(
          right ? [bellEndings[truth].mark] : [bellEndings[truth].mark, bellMistakes[choice].mark],
        );
        expect(ending.note).toBe(right ? null : bellTexts.guessedRight);
        // A moral é a mesma para quem acerta e para quem erra, e nada mais muda.
        const ended = events.filter((event) => event.type === 'bellEnded');
        expect(ended).toHaveLength(1);
        expect(ended[0]!.data).toEqual({ morale: 20, moraleDays: 4 });
        expect(state.settlement.moraleEffects).toEqual([
          { id: 'bell', label: bellEndings[truth].title, amount: 20, untilMs: endsAt + 4 * DAY },
        ]);
      }
    }
  });

  it('as três cenas vêm uma por ano, no verão, e uma frase por ano na Crônica do ano que fecha', () => {
    for (const truth of BELL_TRUTHS) {
      const start = accept(ready(withTruth(truth)), command('orderBell', { choice: truth })).state;
      const { state, events } = advanceTo(start, 13 * YEAR);
      const scenes = events.filter((event) => event.type === 'bellScene');
      expect(scenes.map((event) => [event.data.scene, event.atMs])).toEqual(
        [5, 6, 7].map((years, index) => [index + 1, years * YEAR + 30 * DAY]),
      );
      expect(view(state).bell!.ending!.scenes.map((scene) => scene.title)).toEqual([
        ...bellEndings[truth].scenes.map((scene) => scene.title),
        'O outro sino',
      ]);
      const years = events.filter((event) => event.type === 'bellYear');
      // O final foi no ano 5: a primeira frase é do ano 6, e a sétima repete a primeira.
      expect(years.map((event) => event.data.year)).toEqual([6, 7, 8, 9, 10, 11, 12, 13]);
      expect(years.map((event) => event.text)).toEqual([
        ...bellEndings[truth].yearly,
        ...bellEndings[truth].yearly.slice(0, 2),
      ]);
      for (const event of years) {
        const closing = events.find(
          (one) => one.type === 'yearEnded' && one.data.year === event.data.year,
        )!;
        expect(event.atMs).toBe(closing.atMs);
        expect(events.indexOf(event)).toBeLessThan(events.indexOf(closing));
      }
    }
  });

  it('o final na virada do ano pertence ao ano que começa', () => {
    const start = at(withTruth('promise'), 5, 75, (draft) => (draft.bell.sheets = noted(7)));
    const ordered = accept(
      advanceTo(start, start.lastProcessedAt + HOUR).state,
      command('orderBell', { choice: 'works' }),
    ).state;
    expect(ordered.bell.order!.endsAtMs).toBe(5 * YEAR);
    const { state, events } = advanceTo(ordered, 6 * YEAR + 30 * DAY);
    const types = events.filter((event) => event.atMs === 5 * YEAR).map((event) => event.type);
    expect(types.indexOf('bellEnded')).toBeGreaterThan(types.indexOf('yearStarted'));
    expect(types).not.toContain('bellYear');
    expect(state.bell).toMatchObject({ endedYear: 6, scenes: 1 });
    expect(events.filter((event) => event.type === 'bellYear').map((e) => e.data.year)).toEqual([]);
    expect(kinds(advanceTo(state, 7 * YEAR).events)).toEqual(['bellYear']);
  });

  it('o final no inverno, com o Cerco em curso, chega e não mexe no Cerco', () => {
    const war = (envelope: string | null) => {
      const state = readySiege();
      state.bell = {
        envelope,
        sheets: envelope === null ? [] : noted(7),
        order: envelope === null ? null : { choice: 'works', endsAtMs: WINTER + 9 * DAY },
        endedYear: null,
        scenes: 0,
      };
      return advanceTo(state, YEAR - 1);
    };
    const [plain, secret] = [war(null), war(withTruth('theft'))];
    expect(kinds(secret.events)).toEqual(['bellEnded']);
    const siege = (events: GameEvent[]) => events.filter((event) => event.type.startsWith('siege'));
    expect(siege(plain.events).length).toBeGreaterThan(0);
    expect(siege(secret.events).map((event) => event.type)).toEqual(
      siege(plain.events).map((event) => event.type),
    );
  });
});

describe('a névoa do sino', () => {
  // Um passo em cada três: a visão inteira de cada dia de vários anos custa caro.
  /** Tudo o que sai para o jogador, sem o envelope: é o que duas partidas têm de ter igual. */
  const shown = (run: ReturnType<typeof solve>) =>
    JSON.stringify([
      run.events,
      run.steps
        .filter((_, index) => index % 3 === 0 || index > run.steps.length - 4)
        .map((state) => [
          view(state),
          nextEventAt(state),
          view(stateAtNextMoraleTurn(state)).morale,
        ]),
    ]);
  /** O estado sem o segredo: nada derivado dele pode ficar gravado antes do final. */
  const bare = (state: GameState) => ({ ...state, bell: { ...state.bell, envelope: null } });

  const pairs = (sheets: number) => {
    const prefix = (envelope: string) => readings(envelope).slice(0, sheets).join('');
    const found: [string, string][] = [];
    for (const left of envelopes.slice(0, 40)) {
      const right = envelopes.find(
        (one) => prefix(one) === prefix(left) && bellTruth(one) !== bellTruth(left),
      );
      if (right !== undefined) found.push([left, right]);
    }
    return found;
  };

  it('até a primeira pista firme, qualquer envelope dá a mesma partida', () => {
    const until = YEAR + 30 * DAY - 1;
    const runs = BELL_TRUTHS.map((truth) => solve(at(withTruth(truth)), null, 0, until));
    expect(runs[0]!.state.bell.sheets).toHaveLength(1);
    expect(new Set(runs.map(shown)).size).toBe(1);
  });

  it('com as mesmas leituras à vista, verdades diferentes dão visão, eventos e recusas iguais', () => {
    // Folhas 1 a 5 têm duas pistas firmes: ainda há verdades diferentes com as mesmas leituras.
    const found = pairs(5);
    expect(found.length).toBeGreaterThan(5);
    for (const [left, right] of found.slice(0, 4)) {
      const until = 2 * YEAR + 40 * DAY;
      const [a, b] = [left, right].map((envelope) => solve(at(envelope), null, 0, until));
      expect(a!.state.bell.sheets).toHaveLength(5);
      expect(shown(a!)).toBe(shown(b!));
      expect(bare(a!.state)).toEqual(bare(b!.state));
      for (const next of [
        command('orderBell', { choice: 'works' }),
        command('noteBellSheet', { sheet: 6, noteId: 'a' }),
        command('noteBellSheet', { sheet: 1, noteId: 'a' }),
      ]) {
        const refusal = (state: GameState) => {
          const result = applyCommand(state, next, state.lastProcessedAt);
          return result.ok ? null : JSON.stringify(result);
        };
        expect(refusal(a!.state)).not.toBeNull();
        expect(refusal(a!.state)).toBe(refusal(b!.state));
      }
    }
  });

  it('a leitura de folha que não chegou não aparece em lugar nenhum', () => {
    // Mesma verdade e mesmas nove primeiras folhas; só a décima difere.
    const pair = envelopes.flatMap((left) =>
      envelopes
        .filter(
          (right) =>
            bellTruth(left) === bellTruth(right) &&
            readings(left).slice(0, 9).join() === readings(right).slice(0, 9).join() &&
            readings(left)[9] !== readings(right)[9],
        )
        .map((right) => [left, right]),
    )[0]!;
    const until = 4 * YEAR + 5 * DAY;
    const [a, b] = pair.map((envelope) => solve(at(envelope), null, 0, until));
    expect(a!.state.bell.sheets).toHaveLength(9);
    expect(shown(a!)).toBe(shown(b!));
  });

  it('durante a espera do final, a ordem certa e a errada são indistinguíveis', () => {
    for (const choice of BELL_TRUTHS) {
      // Só as folhas falam da verdade; com as mesmas leituras forçadas, a espera tem de ser igual.
      const runs = BELL_TRUTHS.map((truth) => {
        const start = at(withTruth(truth), 5, 11, (draft) => (draft.bell.sheets = noted(7)));
        const ordered = accept(start, command('orderBell', { choice }));
        const wait = solve(ordered.state, null, 0, ordered.state.bell.order!.endsAtMs - 1);
        const hide = (state: GameState) => {
          const { bell, ...rest } = view(state);
          return [rest, { ...bell, sheets: null }];
        };
        return JSON.stringify([
          ordered.events,
          wait.events,
          wait.steps.map(hide),
          bare(wait.state),
        ]);
      });
      expect(new Set(runs).size).toBe(1);
      expect(runs[0]).not.toMatch(/bellEnded|"ending"/);
    }
  });

  it('nem a visão nem os eventos levam o envelope, o que falta ou o tipo da pista', () => {
    for (const truth of BELL_TRUTHS) {
      const envelope = withTruth(truth);
      const run = solve(at(envelope), BELL_TRUTHS[0], 8, 9 * YEAR);
      const everything = shown(run);
      expect(everything).not.toContain(envelope);
      const own = JSON.stringify([
        run.steps.map((state) => view(state).bell),
        run.events.filter((event) => event.type.startsWith('bell')),
      ]);
      expect(own).not.toMatch(/discards|envelope|firme?\b|truth|falsa|reading/i);
      for (const event of run.events) {
        if (event.type === 'bellSheetArrived') expect(Object.keys(event.data)).toEqual(['sheet']);
      }
      // O final, a cena e a frase do ano só existem depois de `bellEnded`.
      const order = kinds(run.events);
      expect(order.indexOf('bellYear')).toBeGreaterThan(order.indexOf('bellEnded'));
      expect(order.indexOf('bellScene')).toBeGreaterThan(order.indexOf('bellEnded'));
    }
  });
});

describe('dividir o avanço não muda o sino', () => {
  type Plan = { atMs: number; run: (state: GameState) => ReturnType<typeof command> | null };

  /** As mesmas ordens nos mesmos instantes, com paradas a mais no caminho. */
  function play(start: GameState, plans: Plan[], stops: number[], end: number) {
    let state = start;
    const events: GameEvent[] = [];
    const moments = [...new Set([...plans.map((plan) => plan.atMs), ...stops, end])]
      .filter((moment) => moment > start.lastProcessedAt && moment <= end)
      .sort((left, right) => left - right);
    for (const moment of moments) {
      const step = advanceTo(state, moment);
      state = step.state;
      events.push(...step.events);
      for (const plan of plans.filter(({ atMs }) => atMs === moment)) {
        const next = plan.run(state);
        const result = next === null ? null : applyCommand(state, next, moment);
        if (result?.ok) {
          state = result.state;
          events.push(...result.events);
        }
      }
    }
    return { state, events };
  }
  const uuid = (index: number) => `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`;

  it.each([0.5, 1, 3])(
    'no ritmo %s, com ordens em instantes quaisquer',
    (timeScale) => {
      fc.assert(
        fc.property(
          fc.constantFrom(...BELL_TRUTHS),
          fc.array(fc.integer({ min: 1, max: 5 * YEAR }), { minLength: 8, maxLength: 14 }),
          fc.array(fc.integer({ min: 1, max: 5 * YEAR }), { maxLength: 6 }),
          fc.array(fc.integer({ min: 0, max: 5 * 84 }), { maxLength: 6 }),
          (truth, notes, stops, turns) => {
            // Já com cinco folhas, para o plano alcançar a decisão, o final e as cenas.
            const start = paced(
              at(withTruth(truth), 3, 1, (draft) => (draft.bell.sheets = noted(5))),
              timeScale,
            );
            const from = start.lastProcessedAt;
            const plans: Plan[] = notes.map((offset, index) => ({
              atMs: from + offset,
              run: (state) => {
                const number = openNumber(state);
                if (number !== undefined) {
                  const noteId = bellSheets[number - 1]!.notes[0]!.id;
                  return {
                    commandId: uuid(index),
                    type: 'noteBellSheet',
                    payload: { sheet: number, noteId },
                  };
                }
                return { commandId: uuid(index), type: 'orderBell', payload: { choice: 'theft' } };
              },
            }));
            const end = from + 5 * YEAR + 1234;
            const whole = play(start, plans, [], end);
            const split = play(
              start,
              plans,
              [...stops.map((stop) => from + stop), ...turns.map((turn) => from + turn * DAY)],
              end,
            );
            expect(split.state).toEqual(whole.state);
            expect(split.events).toEqual(whole.events);
            expect(currentShape(whole.state, '')).toBeNull();
          },
        ),
        { numRuns: 12 },
      );
    },
    120_000,
  );

  it('uma semana de partida nova com envelope: de uma vez ou aos pedaços', () => {
    const start = createInitialState('sino-dividido', { ...settings, bellEnvelope: envelopeOf(3) });
    const end = YEAR + AUTUMN + 77;
    const whole = advanceTo(start, end);
    let state = start;
    const events: GameEvent[] = [];
    for (let moment = 7_654_321; moment < end; moment += 7_654_321) {
      const step = advanceTo(state, moment);
      state = step.state;
      events.push(...step.events);
    }
    const last = advanceTo(state, end);
    expect(last.state).toEqual(whole.state);
    expect([...events, ...last.events]).toEqual(whole.events);
    expect(whole.state.bell.sheets).toHaveLength(1);
    expect(newGame().bell.envelope).toBeNull();
  });
});
