import { firstNight, firstNightTexts, storyTexts } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { advanceTo } from './advance';
import { applyCommand } from './commands';
import { currentShape } from './migrations';
import { createInitialState } from './state';
import { accept, command, DAY, HOUR, MINUTE, refuse, settings, YEAR } from './test-helpers';
import { nextEventAt } from './timeline';
import type { GameEvent, GameState } from './types';
import { deriveViewState } from './view';

const start = (timeScale = 1, on = true, seed = 'primeira-noite') =>
  createInitialState(seed, { ...settings, timeScale, firstNight: on });
const answer = (state: GameState, scene: string, optionId: string) =>
  accept(state, command('answerFirstNight', { scene, optionId }));
const told = (events: readonly GameEvent[]) =>
  events.filter(({ type }) => type === 'firstNightArrived' || type === 'firstNightAnswered');
const see = (state: GameState) => deriveViewState(state, state.lastProcessedAt).firstNight;
const ids = (state: GameState) => state.firstNight!.scenes.map(({ id }) => id);

describe('a chegada das cenas', () => {
  it.each([0.5, 1, 3])('os prazos são de tempo real no ritmo %s', (timeScale) => {
    const real = (minutes: number) => minutes * MINUTE * timeScale;
    const three = advanceTo(start(timeScale), real(3)).state;
    expect(ids(three)).toEqual(['stake']);
    const staked = answer(three, 'stake', 'road').state;
    expect(ids(advanceTo(staked, real(11) - 1).state)).toEqual(['stake']);
    expect(ids(advanceTo(staked, real(11)).state)).toEqual(['stake', 'visitor']);
    const lit = advanceTo(staked, real(18)).state;
    expect(ids(lit)).toEqual(['stake', 'visitor', 'light']);
    const sent = answer(lit, 'light', 'send').state;
    expect(ids(advanceTo(sent, real(138) - 1).state)).toHaveLength(3);
    const met = advanceTo(sent, real(138)).state;
    expect(ids(met)).toEqual(['stake', 'visitor', 'light', 'answer']);
    expect(currentShape(met, '')).toBeNull();
  });

  it('a linha da estaca sai uma vez, com o primeiro passo do tempo ou com a resposta', () => {
    const later = advanceTo(start(), MINUTE);
    expect(told(later.events)).toMatchObject([
      { type: 'firstNightArrived', atMs: 0, data: { scene: 'stake' } },
    ]);
    expect(told(later.events)[0]!.text).toContain('Avisou que era a última vez que pedia.');
    expect(told(advanceTo(later.state, 2 * MINUTE).events)).toEqual([]);
    const atOnce = answer(start(), 'stake', 'well');
    expect(told(atOnce.events).map(({ type }) => type)).toEqual([
      'firstNightArrived',
      'firstNightAnswered',
    ]);
    expect(told(advanceTo(atOnce.state, MINUTE).events)).toEqual([]);
  });

  it('avançar de uma vez ou em pedaços dá o mesmo, com o corte entre a resposta e a cena', () => {
    const lit = answer(
      advanceTo(answer(start(3), 'stake', 'well').state, HOUR).state,
      'light',
      'wait',
    );
    const whole = advanceTo(lit.state, 10 * HOUR);
    let state = lit.state;
    const events: GameEvent[] = [];
    for (const atMs of [HOUR + 1, 6 * HOUR, 7 * HOUR - 1, 7 * HOUR, 7 * HOUR + 1, 10 * HOUR]) {
      const step = advanceTo(state, atMs);
      state = step.state;
      events.push(...step.events);
    }
    expect(state).toEqual(whole.state);
    expect(events).toEqual(whole.events);
    expect(ids(state)).toContain('answer');
    expect(nextEventAt(state)).toBeGreaterThan(state.lastProcessedAt);
  });
});

describe('com e sem a regra', () => {
  /** As mesmas ordens de jogo; só uma das partidas responde às cenas. */
  const play = (on: boolean) => {
    let state = start(3, on);
    const events: GameEvent[] = [];
    const step = (result: { state: GameState; events: GameEvent[] }) => {
      state = result.state;
      events.push(...result.events);
    };
    if (on) step(answer(state, 'stake', 'road'));
    step(accept(state, command('startConstruction', { building: 'housing' })));
    step(accept(state, command('recruitVillagers', { quantity: 1 })));
    step(advanceTo(state, HOUR));
    if (on) step(answer(state, 'visitor', 'pennant'));
    if (on) step(answer(state, 'light', 'kindle'));
    step(advanceTo(state, 8 * HOUR));
    if (on) step(answer(state, 'answer', 'signal'));
    step(advanceTo(state, YEAR));
    return { state, events };
  };

  it('o Ano 1 é o mesmo: só mudam as cenas, as marcas e as linhas delas', () => {
    const plain = play(false);
    const lived = play(true);
    expect(lived.state.council.marks.map(({ id }) => id)).toEqual(
      expect.arrayContaining(['stakeAtTheRoad', 'brigidaSignal']),
    );
    const own = ['stakeAtTheRoad', 'brigidaSignal'];
    expect({
      ...lived.state,
      firstNight: null,
      council: {
        ...lived.state.council,
        marks: lived.state.council.marks.filter(({ id }) => !own.includes(id)),
      },
    }).toEqual(plain.state);
    expect(lived.events.filter((event) => !told([event]).length)).toEqual(plain.events);
    expect(told(lived.events)).toHaveLength(8);
  });

  it('quem nunca responde fecha três anos com a estaca e a luz abertas, e nada mais', () => {
    const { state } = advanceTo(start(), 3 * YEAR);
    expect(state.firstNight!.scenes).toEqual([
      { id: 'stake', arrivedAtMs: 0, optionId: null, answeredAtMs: null },
      { id: 'light', arrivedAtMs: 18 * MINUTE, optionId: null, answeredAtMs: null },
    ]);
    expect(currentShape(state, '')).toBeNull();
    // E ainda dá para responder: nada expira.
    expect(answer(state, 'stake', 'well').state.firstNight!.scenes[0]!.optionId).toBe('well');
  });
});

describe('a resposta', () => {
  it('recusa o que não chegou, o que já foi dito e a opção que não existe', () => {
    const say = (state: GameState, scene: string, optionId: string) =>
      refuse(state, command('answerFirstNight', { scene, optionId }));
    expect(say(start(1, false), 'stake', 'well').code).toBe('FIRST_NIGHT_NOT_OPEN');
    expect(say(start(), 'light', 'send')).toMatchObject({
      code: 'FIRST_NIGHT_NOT_OPEN',
      message: 'Isso ainda não aconteceu.',
    });
    expect(say(start(), 'nada', 'well').code).toBe('FIRST_NIGHT_NOT_OPEN');
    expect(say(start(), 'stake', 'bench').code).toBe('INVALID_OPTION');
    const { state } = answer(start(), 'stake', 'well');
    expect(say(state, 'stake', 'road')).toMatchObject({
      code: 'FIRST_NIGHT_ANSWERED',
      message: 'Essa resposta já foi dada.',
    });
    // Na estaca do poço não há mula.
    const visited = advanceTo(state, 8 * MINUTE).state;
    expect(say(visited, 'visitor', 'mule').code).toBe('INVALID_OPTION');
  });

  it('não conta como carta, não mexe em recurso, moral nem ponto e não sorteia', () => {
    const before = advanceTo(start(), HOUR).state;
    const result = applyCommand(
      before,
      command('answerFirstNight', { scene: 'light', optionId: 'send' }),
      HOUR,
    );
    if (!result.ok) throw new Error(result.message);
    expect({ ...result.state, firstNight: before.firstNight }).toEqual(before);
  });

  it.each([
    ['well', 'signal', 'A primeira estaca do feudo, aquela junto ao poço', 'Esta noite a luz'],
    ['road', 'soup', 'A primeira estaca do feudo, aquela à beira da estrada', 'Brígida nunca'],
  ])('a estaca (%s) volta no Ano 3 e a luz (%s), no Ano 4', (stake, light, third, fourth) => {
    let state = answer(start(), 'stake', stake).state;
    state = answer(advanceTo(state, HOUR).state, 'light', 'wait').state;
    state = answer(advanceTo(state, 4 * HOUR).state, 'answer', light).state;
    // Responde a toda história que chega, com a primeira opção que o feudo pode pagar.
    const heard: Array<{ year: number; text: string }> = [];
    for (let atMs = YEAR; atMs < 4 * YEAR; atMs += 6 * DAY) {
      state = advanceTo(state, atMs).state;
      const { council, calendar } = deriveViewState(state, atMs);
      for (const { instanceId, text, options } of council.stories ?? []) {
        heard.push({ year: calendar.year, text });
        for (const { id } of options) {
          const tried = applyCommand(
            state,
            command('answerStory', { instanceId, optionId: id }),
            atMs,
          );
          if (!tried.ok) continue;
          state = tried.state;
          break;
        }
      }
    }
    expect(heard.find(({ text }) => text.startsWith(third))?.year).toBe(3);
    expect(heard.find(({ text }) => text.startsWith(fourth))?.year).toBe(4);
  });
});

describe('a visão', () => {
  it('mostra o que chegou, sem dizer que outra cena virá', () => {
    expect(see(start(1, false))).toBeUndefined();
    const first = see(start())!;
    expect(first).toEqual({
      scenes: [
        {
          id: 'stake',
          title: firstNight.stake.title,
          theme: 'works',
          text: firstNight.stake.text,
          reducedText: firstNightTexts.reduced.stake,
          chosen: null,
          options: firstNight.stake.options.map(({ id, label, hint }) => ({
            id,
            label,
            hint,
            remembered: storyTexts.remembered,
          })),
        },
      ],
      waiting: null,
      panorama: { stake: null, visitor: null, light: null, night: false, texts: [] },
    });
    // Névoa: quem respondeu e quem vai receber a visita daqui a pouco veem só o que já houve.
    const staked = answer(start(), 'stake', 'well').state;
    expect(see(staked)!.scenes).toHaveLength(1);
    expect(see(staked)!.scenes[0]).toMatchObject({ options: [], chosen: { id: 'well' } });
    expect(JSON.stringify(see(staked))).not.toMatch(/Otília|luz|mato|Brígida/);
  });

  it('a luz faz noite até a resposta, espera por ela e fica com nome', () => {
    const lit = advanceTo(answer(start(), 'stake', 'road').state, HOUR).state;
    expect(see(lit)!.scenes[1]!.title).toBe(firstNight.visitor.road.title);
    expect(see(lit)!.scenes[1]!.options[0]).not.toHaveProperty('remembered');
    expect(see(lit)!.scenes[2]!.options[0]!.effectText).toBe('Muda como a resposta chega.');
    expect(see(lit)!.panorama).toEqual({
      stake: 'road',
      visitor: null,
      light: 'unknown',
      night: true,
      texts: ['Uma estaca à beira da estrada.', 'Uma luz acesa no mato.'],
    });
    const sent = answer(lit, 'light', 'kindle').state;
    expect(see(sent)).toMatchObject({
      waiting: 'As duas luzes olham uma para a outra.',
      panorama: { night: false, light: 'unknown' },
    });
    expect(JSON.stringify(see(sent))).not.toContain('Brígida');
    const met = advanceTo(sent, 3 * HOUR).state;
    expect(see(met)).toMatchObject({
      waiting: null,
      panorama: { light: 'brigida', texts: [expect.anything(), 'A luz de Brígida, no mato.'] },
    });
    expect(see(met)!.scenes[3]!.text).toMatch(/^A luz do mato atravessou o campo .* Chama-se/);
  });
});
