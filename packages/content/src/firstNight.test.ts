import { describe, expect, it } from 'vitest';

import lotOne from '../../../docs/planejamento-v0.8/textos-v0.8-lote-1.md?raw';
import lotTwo from '../../../docs/planejamento-v0.8/textos-v0.8-lote-2.md?raw';
import {
  chronicleTemplates,
  choiceMarks,
  firstNight,
  firstNightEchoes,
  firstNightRules,
  firstNightTexts,
  gateRules,
  gateTexts,
  stories,
  type FirstNightTelling,
} from './index';
import { FirstNightTellingSchema } from './schemas';

/** O texto aprovado, com a linha quebrada do Markdown desfeita. */
const flat = (text: string) => text.replaceAll('**', '').replace(/\s+/g, ' ');
const approved = { one: flat(lotOne), two: flat(lotTwo) };
/** A frase como o documento a escreve: o feudo é Pedra Alta, e o dia muda de uma para outra. */
const said = (text: string) =>
  new RegExp(
    text
      .replace(/[.*+?^$()[\]\\|]/g, '\\$&')
      .replaceAll('{feudo}', 'Pedra Alta')
      .replaceAll('{dia}', '\\d+')
      .replaceAll('{quantidade}', '8')
      .replaceAll('{daEstacao}', '(?:da Primavera|do Verão|do Outono|do Inverno)'),
    'u',
  );

const tellings: readonly FirstNightTelling[] = [
  firstNight.stake,
  firstNight.visitor.well,
  firstNight.visitor.road,
  firstNight.light,
  firstNight.answer,
];

describe('a primeira noite', () => {
  it('diz ao pé da letra o que o autor aprovou', () => {
    const lines = [
      ...tellings.flatMap((scene) => [
        scene.title,
        scene.text,
        scene.arrival,
        ...scene.options.flatMap(({ label, hint, chronicle }) => [`${label}.`, hint, chronicle]),
      ]),
      ...Object.values(firstNight.answer.openings),
      ...Object.values(firstNightTexts.reduced),
      ...Object.values(firstNightTexts.waiting),
      ...Object.values(firstNightTexts.panorama),
      ...Object.values(firstNightTexts.errors),
      ...firstNightEchoes.flatMap((echo) => [
        echo.title,
        ...echo.readings.flatMap((reading) => [
          reading.text,
          reading.arrival,
          ...reading.options.flatMap(({ label, hint, chronicle }) => [
            `${label}.`,
            hint!,
            chronicle,
          ]),
        ]),
      ]),
    ];
    expect(lines.length).toBeGreaterThan(80);
    expect(lines.filter((line) => !said(line).test(approved.one))).toEqual([]);
  });

  it('cada cena cabe na forma: sem número, duas ou três respostas, sem prêmio', () => {
    for (const scene of tellings) {
      expect(FirstNightTellingSchema.safeParse(scene).error).toBeUndefined();
    }
    const broken = { ...firstNight.stake, options: [firstNight.stake.options[0]] };
    expect(FirstNightTellingSchema.safeParse(broken).success).toBe(false);
  });

  it('a luz abre as três entradas da resposta e as três esperas', () => {
    const ids = firstNight.light.options.map((option) => option.id);
    expect(Object.keys(firstNight.answer.openings)).toEqual(ids);
    expect(Object.keys(firstNightTexts.waiting)).toEqual(ids);
    expect(Object.keys(firstNight.visitor)).toEqual(
      firstNight.stake.options.map((option) => option.id),
    );
  });

  it('só a estaca e a resposta deixam marca, e cada marca volta em uma leitura', () => {
    const marks = choiceMarks.filter(({ cardId }) => cardId.startsWith('firstNight:'));
    expect(marks.map(({ cardId, optionId }) => `${cardId}:${optionId}`)).toEqual([
      'firstNight:stake:well',
      'firstNight:stake:road',
      'firstNight:answer:signal',
      'firstNight:answer:soup',
    ]);
    expect(
      firstNightEchoes.flatMap((echo) => echo.readings.map((reading) => reading.mark)),
    ).toEqual(marks.map(({ id }) => id));
    // Acrescentados no fim: a ordem do catálogo de Ecos não muda para quem já joga.
    expect(stories.slice(-2)).toEqual(firstNightEchoes);
    expect(firstNightEchoes.map(({ afterYears }) => afterYears)).toEqual([2, 3]);
  });

  it('os prazos são os do desenho, em tempo real', () => {
    expect(firstNightRules).toEqual({
      visitorAfterRealMs: 480_000,
      lightAfterRealMs: 1_080_000,
      answerAfterRealMs: 7_200_000,
    });
  });
});

describe('os portões fechados', () => {
  it('dizem ao pé da letra o que o autor aprovou', () => {
    const { report, ...texts } = gateTexts;
    const lines = [
      ...Object.values(texts),
      ...Object.values(report),
      chronicleTemplates.gatesClosed,
      chronicleTemplates.gatesOpened,
      chronicleTemplates.raidTurnedAway,
      chronicleTemplates.siegeTurnedAway,
    ];
    expect(lines.filter((line) => !said(line).test(approved.two))).toEqual([]);
  });

  it('valem só no Ano 1, depois de um dia real', () => {
    expect(gateRules).toEqual({ closeAfterRealMs: 86_400_000, lastYear: 1 });
  });
});
