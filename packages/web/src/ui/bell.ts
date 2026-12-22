import type { ViewState } from '@lotg/protocol';

import { BELL_MARKS, type BellMark, type LakeSceneProps, type LakeSigns } from '../art/bell/types';

/**
 * O caderno do sino na tela (v0.7, Fase A). Todo texto de jogo vem da visão. Daqui não sai conta
 * nenhuma de folhas, nem indício de que uma folha tenha outro texto ou de que a ordem foi a certa: o
 * que a visão não diz, a tela não insinua.
 */

export type BellView = NonNullable<ViewState['bell']>;
export type BellSheetView = BellView['sheets'][number];

export const BELL_ICON = 'notebook';
/** A âncora do caderno na aba Reino, e o argumento de `lords.openPanel` que leva a ele. */
export const BELL_ANCHOR = 'bell-title';
export const BELL_SECTION = 'bell';

/** A folha que espera uma nota na margem. */
export const openBellSheet = (bell: BellView | undefined): BellSheetView | null =>
  bell?.sheets.find((sheet) => sheet.notes !== undefined) ?? null;

/** Um nome de marca que este app ainda não conhece fica sem desenho. */
export const bellMarks = (bell: BellView): BellMark[] =>
  BELL_MARKS.filter((name) => bell.ending?.marks.includes(name) === true);

export const lakeSceneProps = (
  bell: BellView,
  size: LakeSceneProps['size'],
  ended: boolean,
): LakeSceneProps => ({ size, marks: ended ? bellMarks(bell) : [] });

/** Os sinais do lago visto de longe: só o que o caderno já contou. */
export function lakeSigns(bell: BellView | undefined): LakeSigns | undefined {
  if (bell === undefined) {
    return undefined;
  }
  const arrived = (number: number) => bell.sheets.some((sheet) => sheet.number === number);
  return {
    rings: bell.ending === undefined,
    islet: arrived(5),
    boat: arrived(6),
    marks: bellMarks(bell),
  };
}

const LEFT_BEHIND = 'Na margem ficou também o que a ordem do senhor deixou.';

/** A legenda da noite do lago, para todos. */
export const LAKE_CAPTION =
  'O lago à noite, sem vento. O vigia ergue a lanterna no cais; na água parada abrem-se argolas, e embaixo delas há o vulto de um sino.';

/** A legenda do lago depois do final, com os nomes que a visão deu. */
export function endedCaption(ending: NonNullable<BellView['ending']>): string {
  return [
    `O lago hoje. O lugar chama-se ${ending.place}, e quem cuida dele é ${ending.keeper}.`,
    ...(ending.marks.length > 1 ? [LEFT_BEHIND] : []),
  ].join(' ');
}

/** O mesmo que os sinais do panorama mostram, em frases, para quem não vê a cena. */
export function lakeText(bell: BellView | undefined, winter: boolean): string {
  const signs = lakeSigns(bell);
  if (bell === undefined || signs === undefined) {
    return '';
  }
  if (bell.ending !== undefined) {
    return `No lago: ${bell.ending.place}.${bell.ending.marks.length > 1 ? ` ${LEFT_BEHIND}` : ''}`;
  }
  if (winter) {
    return 'O lago está gelado, e o vigia continua lá com a lanterna.';
  }
  return [
    'No lago, argolas na água sem vento e a lanterna do vigia.',
    signs.islet ? 'Há uma vaca na ilhota.' : '',
    signs.boat ? 'Há um barco solto.' : '',
  ]
    .filter((sentence) => sentence !== '')
    .join(' ');
}
