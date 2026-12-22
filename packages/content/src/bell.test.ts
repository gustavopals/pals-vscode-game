import { describe, expect, it } from 'vitest';

import {
  BELL_TRUTHS,
  type BellTruth,
  bellEndings,
  bellMistakes,
  bellRules,
  bellSheets,
} from './bell';
import { balance } from './balance';

const firm = bellSheets.filter((sheet) => sheet.readings.length > 1);

/** Tudo o que uma partida desta verdade pode mostrar: uma lista de explicações descartadas por caso. */
function cases(truth: BellTruth): (BellTruth | undefined)[][] {
  return firm.reduce<(BellTruth | undefined)[][]>(
    (list, sheet) =>
      list.flatMap((seen) =>
        sheet.readings
          .filter((reading) => reading.discards !== truth)
          // A pista que fala da verdade só tem uma leitura possível; a outra pode mostrar as duas.
          .map((reading) => [...seen, reading.discards]),
      ),
    [[]],
  );
}
const solved = (discards: readonly unknown[]) => new Set(discards).size === 2;
const subsets = <T>(list: readonly T[], size: number): T[][] =>
  size === 0
    ? [[]]
    : list.flatMap((item, at) =>
        subsets(list.slice(at + 1), size - 1).map((rest) => [item, ...rest]),
      );

describe('a lógica do sino', () => {
  it('tem dez folhas em ordem, seis firmes, cada uma com duas leituras que descartam coisas diferentes', () => {
    expect(bellSheets.map((sheet) => sheet.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(firm.map((sheet) => sheet.number)).toEqual([2, 4, 6, 7, 9, 10]);
    for (const sheet of firm) {
      expect(sheet.readings).toHaveLength(2);
      expect(new Set(sheet.readings.map((reading) => reading.discards)).size).toBe(2);
      expect(sheet.readings.every((reading) => BELL_TRUTHS.includes(reading.discards!))).toBe(true);
    }
    for (const sheet of bellSheets.filter((one) => !firm.includes(one))) {
      expect(sheet.readings).toHaveLength(1);
      expect(sheet.readings[0]!.discards).toBeUndefined();
    }
  });

  it('nos doze casos a verdade fica de pé, a terceira pista firme basta e cinco quaisquer também', () => {
    const all = BELL_TRUTHS.flatMap((truth) => cases(truth).map((seen) => ({ truth, seen })));
    expect(all).toHaveLength(12);
    for (const { truth, seen } of all) {
      expect(seen).toHaveLength(6);
      expect(seen).not.toContain(truth);
      expect(solved(seen.slice(0, 1))).toBe(false);
      expect(solved(seen.slice(0, 3))).toBe(true);
      for (const five of subsets(seen, 5)) expect(solved(five)).toBe(true);
    }
    // A conta do desenho: duas pistas já bastam em 8 dos 12 casos, e quatro nem sempre.
    expect(all.filter(({ seen }) => solved(seen.slice(0, 2)))).toHaveLength(8);
    expect(all.some(({ seen }) => subsets(seen, 4).some((four) => !solved(four)))).toBe(true);
    // A decisão abre depois da terceira pista firme.
    expect(firm[2]!.number).toBeLessThanOrEqual(bellRules.decisionSheet);
  });

  // Cada leitura presa à frase que desmente a promessa: trocar a ordem ou o `discards` acusa aqui.
  it.each([
    [2, 0, 'works', 'nunca viu água ir a baile'],
    [2, 1, 'promise', 'Não há duas noites iguais'],
    [4, 0, 'promise', 'Está rachado'],
    [4, 1, 'theft', 'este não caiu'],
    [6, 0, 'works', 'O nó da corda também não é o dele'],
    [6, 1, 'theft', 'Não há risco de gancho'],
    [7, 0, 'works', 'quatro polegares'],
    [7, 1, 'promise', 'ao lago não chegou, nem se viu de lá'],
    [9, 0, 'promise', 'sino, nenhum'],
    [9, 1, 'theft', 'Nenhuma outra aldeia perdeu sino'],
    [10, 0, 'works', 'do alto da torre vos chamo'],
    [10, 1, 'theft', 'Coisa que cai não escolhe onde fica'],
  ] as const)('folha %i, leitura %i descarta %s', (number, index, discards, phrase) => {
    const reading = bellSheets[number - 1]!.readings[index]!;
    expect(reading.discards).toBe(discards);
    expect(reading.text).toContain(phrase);
  });
});

describe('os finais e o calendário do sino', () => {
  it('cada ordem errada tem entrada para as outras duas verdades, e só para elas', () => {
    for (const choice of BELL_TRUTHS) {
      expect(Object.keys(bellMistakes[choice].entry).sort()).toEqual(
        BELL_TRUTHS.filter((truth) => truth !== choice).sort(),
      );
      expect(bellEndings[choice].scenes).toHaveLength(2);
      expect(new Set(bellEndings[choice].yearly).size).toBe(6);
    }
    const honors = BELL_TRUTHS.flatMap((id) => [bellEndings[id].honor, bellMistakes[id].honor]);
    expect(new Set(honors).size).toBe(6);
  });

  it('o palpite da folha 3 usa as próprias verdades como opção', () => {
    expect(bellSheets[2]!.notes.map((note) => note.id)).toEqual([...BELL_TRUTHS]);
  });

  it('nenhum dia marcado cai no inverno, e a cena é do verão', () => {
    const { seasons } = balance.calendar;
    const start = (id: string) =>
      seasons
        .slice(
          0,
          seasons.findIndex((one) => one.id === id),
        )
        .reduce((n, s) => n + s.days, 0);
    for (const days of Object.values(bellRules.days)) {
      expect([...days].sort((a, b) => a - b)).toEqual([...days]);
      for (const day of days) expect(day).toBeLessThanOrEqual(start('winter'));
    }
    expect(bellRules.sceneDay).toBeGreaterThan(start('summer'));
    expect(bellRules.sceneDay).toBeLessThanOrEqual(start('autumn'));
  });
});
