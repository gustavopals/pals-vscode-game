import type { GameEvent, ViewState } from '@lotg/protocol';

import { formatNewGameHash, type NewGameLinkChoice } from '../app/router';
import { yearFeats } from './feats';
import { stripControl } from './format';
import { yearEndedVowsSummary } from './vows';

export type SiegeResult = 'none' | 'victory' | 'glorious' | 'fall';

/** O que o texto do resultado precisa: nomes e números prontos, todos de quem os deu (visão, evento, API). */
export type YearResultInput = {
  /** O nome do feudo, nunca o de quem governa. */
  name: string;
  year: number;
  score: number;
  siegeResult: SiegeResult;
  /** O resultado do Cerco como a Crônica do Ano o diz; `null` se não houver como lê-lo. */
  siegeLabel: string | null;
  /** Os Feitos que pontuaram; `null` quando a visão não traz o catálogo para nomeá-los. */
  feats: readonly string[] | null;
  vows: readonly string[];
  difficultyLabel: string;
  paceLabel: string;
  scenarioLabel: string | null;
  /** O código da semana, na Temporada. */
  seasonCode?: string | null;
  link: { kind: 'url'; url: string } | { kind: 'season-pending' } | { kind: 'none' };
};

/** Uma linha só: quebra e espaço repetido viram um espaço, e o texto não vira outra linha. */
const oneLine = (value: string): string => stripControl(value, true).replace(/ {2,}/g, ' ').trim();

const list = (names: readonly string[]) => names.map(oneLine).join(', ');

/**
 * O texto que o jogador cola em uma conversa: o resultado de um ano encerrado e, quando há
 * semente, o link que abre a mesma prova. Sem nome de conta nem identificador.
 */
export function buildYearResultText(input: YearResultInput): string {
  const name = oneLine(input.name);
  const lines = [
    `${name} fechou o Ano ${input.year}${
      input.seasonCode == null ? '' : ` na Temporada ${oneLine(input.seasonCode)}`
    } em Lords of the Guild.`,
    `Renome: ${input.score} pontos.`,
  ];
  if (input.siegeResult === 'fall') {
    lines.push(`Cerco: ${name} caiu no inverno e ainda está de pé.`);
  } else if (input.siegeLabel !== null) {
    lines.push(`Cerco: ${oneLine(input.siegeLabel).replace(/\.$/, '')}.`);
  }
  if (input.feats !== null) {
    lines.push(`Feitos: ${input.feats.length === 0 ? 'nenhum' : list(input.feats)}.`);
  }
  lines.push(`Votos: ${input.vows.length === 0 ? 'nenhum' : list(input.vows)}.`);
  lines.push(
    [input.difficultyLabel, input.paceLabel, input.scenarioLabel]
      .filter((part): part is string => part !== null && part !== '')
      .map(oneLine)
      .join(' · '),
  );
  if (input.link.kind === 'season-pending') {
    lines.push('A semente da Temporada sai com o ranking; por isso este texto vai sem link.');
  } else if (input.link.kind === 'url') {
    if (input.year > 1) {
      lines.push(
        'A jornada do link começa no Ano 1: ela leva à mesma terra, não ao feudo deste ano.',
      );
    }
    lines.push(`Governe a mesma terra: ${input.link.url}`);
  }
  return lines.join('\n');
}

/** O endereço absoluto que abre a criação de partida com a prova inteira preenchida. */
export function newGameUrl(base: string, seed: string, choice: NewGameLinkChoice): string {
  return `${base}${formatNewGameHash(seed, choice)}`;
}

/**
 * O resultado do Cerco, lido da Crônica do Ano que o servidor escreveu: a seção que antecede a
 * tabela "O ano em números", até o travessão. O app não guarda a frase de nenhum resultado.
 */
export function siegeLabelOf(markdown: string): string | null {
  const lines = markdown.split('\n');
  const table = lines.findIndex((line) => line.startsWith('|'));
  if (table === -1) {
    return null;
  }
  const headings = lines.flatMap((line, index) => (line.startsWith('## ') ? [index] : []));
  const statistics = headings.filter((index) => index < table).at(-1);
  const siege = headings.filter((index) => statistics !== undefined && index < statistics).at(-1);
  if (statistics === undefined || siege === undefined) {
    return null;
  }
  const body = lines.slice(siege + 1, statistics).find((line) => line.trim() !== '');
  if (body === undefined) {
    return null;
  }
  const label = (body.split(' — ')[0] ?? '').replace(/\.$/, '').trim();
  return label === '' ? null : label;
}

export type YearRecord = Pick<YearResultInput, 'year' | 'score' | 'siegeResult' | 'feats' | 'vows'>;

const SIEGE_RESULTS: readonly string[] = ['none', 'victory', 'glorious', 'fall'];

/**
 * Pontos, Cerco, Feitos que pontuaram e Votos de um ano, do evento `yearEnded` daquele ano e da
 * visão. `null` quando o evento não está à mão ou seus dados não são os esperados: nunca se
 * completa um ano com o de outro.
 */
export function yearResultFromEvents(
  year: number,
  events: readonly GameEvent[],
  feats: ViewState['feats'],
  vows: ViewState['vows'] | undefined,
  vowLabels?: ReadonlyMap<string, string>,
): YearRecord | null {
  const ended = [...events]
    .reverse()
    .find((event) => event.type === 'yearEnded' && Number(event.data.year) === year);
  if (
    ended === undefined ||
    typeof ended.data.score !== 'number' ||
    typeof ended.data.siegeResult !== 'string' ||
    !SIEGE_RESULTS.includes(ended.data.siegeResult) ||
    typeof ended.data.feats !== 'string'
  ) {
    return null;
  }
  const earned = yearFeats(year, events, feats).filter((feat) => feat.earned);
  const summary = yearEndedVowsSummary(year, events, vows, vowLabels);
  const ids =
    typeof ended.data.vows === 'string' ? ended.data.vows.split(',').filter((id) => id !== '') : [];
  const known = new Map<string, string>(vowLabels);
  for (const entry of [...(vows?.taken ?? []), ...(vows?.offer ?? [])]) {
    known.set(entry.id, entry.label);
  }
  const names = ids.map((id) => known.get(id));
  return {
    year,
    score: ended.data.score,
    siegeResult: ended.data.siegeResult as SiegeResult,
    feats: feats === undefined ? null : earned.map((feat) => feat.label),
    vows: names.every((label) => label !== undefined)
      ? (names as string[])
      : summary === null || summary.vowsText === ''
        ? []
        : [summary.vowsText],
  };
}
