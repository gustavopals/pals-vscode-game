import {
  BELL_TRUTHS,
  bellDecision,
  bellEndings,
  bellLastScene,
  bellMistakes,
  bellOpinions,
  bellSheets,
  bellTexts,
} from '@lotg/content';

import { bellReading, bellTruth, canDecideBell, openSheet } from './bell';
import { fillText } from './format';
import type { BellView, GameState } from './types';

/** A folha 3 traz as opiniões, e a nota dela é o palpite do senhor. */
const DEBATE = 3;

/**
 * O caderno do sino. Só traz o que já chegou: nem quantas folhas faltam, nem que tipo de pista é cada
 * uma, nem se a ordem dada foi a certa antes de o final chegar.
 */
export function bellView(state: GameState): BellView | undefined {
  const { envelope, sheets, order, endedYear, scenes } = state.bell;
  if (envelope === null || sheets.length === 0) {
    return undefined;
  }
  const open = openSheet(state);
  const read = sheets.flatMap((entry) => {
    const sheet = bellSheets.find((candidate) => candidate.number === entry.number);
    if (sheet === undefined) return [];
    const note = sheet.notes.find((candidate) => candidate.id === entry.note);
    return [
      {
        number: sheet.number,
        title: sheet.title,
        from: sheet.number === 7 && entry.bearer === null ? bellTexts.pilgrim : sheet.from,
        theme: sheet.theme,
        text: fillText(sheet.readings[bellReading(envelope, sheet)]!.text, {
          heroi: entry.bearer ?? bellTexts.nobody,
        }),
        year: entry.year,
        margin: note?.margin ?? null,
        ...(entry === open ? { notes: sheet.notes.map(({ id, label }) => ({ id, label })) } : {}),
      },
    ];
  });
  const guess = sheets.find((entry) => entry.number === DEBATE)?.note ?? null;
  const ended = order !== null && endedYear !== null;
  const truth = ended ? bellTruth(envelope) : null;
  return {
    title: bellTexts.notebook,
    sheets: read,
    opinions: sheets.some((entry) => entry.number === DEBATE)
      ? BELL_TRUTHS.map((id) => ({ id, ...bellOpinions[id], guessed: id === guess }))
      : [],
    blank: order === null && sheets.length < bellSheets.length ? bellTexts.blank : null,
    ...(canDecideBell(state)
      ? {
          decision: {
            title: bellDecision.title,
            text: bellDecision.text,
            options: BELL_TRUTHS.map((id) => ({ id, ...bellDecision.options[id] })),
            wait: {
              label: bellDecision.wait.label,
              hint:
                sheets.length < bellSheets.length
                  ? bellDecision.wait.hint
                  : bellDecision.wait.fullHint,
            },
          },
        }
      : {}),
    ...(order === null
      ? {}
      : {
          order: {
            choice: order.choice,
            label: bellDecision.options[order.choice].label,
            text: ended ? null : bellTexts.ordered,
          },
        }),
    ...(truth === null || order === null
      ? {}
      : { ending: endingView(truth, order.choice, guess, scenes, endedYear!) }),
    reminder: open !== null ? bellTexts.reminder : canDecideBell(state) ? bellTexts.ready : null,
  };
}

function endingView(
  truth: (typeof BELL_TRUTHS)[number],
  choice: (typeof BELL_TRUTHS)[number],
  guess: string | null,
  scenes: number,
  year: number,
): NonNullable<BellView['ending']> {
  const ending = bellEndings[truth];
  const right = truth === choice;
  const mistake = bellMistakes[choice];
  return {
    title: ending.title,
    text: `${right ? ending.rightEntry : (mistake.entry[truth] ?? '')} ${ending.body}`,
    year,
    honor: right ? ending.honor : mistake.honor,
    place: ending.place,
    keeper: ending.keeper,
    marks: right ? [ending.mark] : [ending.mark, mistake.mark],
    note: !right && guess === truth ? bellTexts.guessedRight : null,
    scenes: [...ending.scenes, bellLastScene].slice(0, scenes).map(({ title, text }) => ({
      title,
      text,
    })),
  };
}
