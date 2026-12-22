import { ownerText } from './chronicleMarkdown';
import {
  balance,
  type BuildingId,
  buildings,
  scoringFeats,
  type SeasonId,
  yearChronicleTexts,
  type YearEndedData,
  YearEndedDataSchema,
} from '@lotg/content';
import {
  CHRONICLE_HIDDEN_EVENT_TYPES,
  chronicleLinkSuffix,
  isExpeditionId,
  type YearPortrait,
  YearPortraitSchema,
} from '@lotg/protocol';
import { and, eq, gt, lte, notInArray, sql } from 'drizzle-orm';

import { notFound } from '../api-error';
import type { AppContext } from '../context';
import type { Tx } from '../db/client';
import { gameEvents } from '../db/schema';
import { withGameReading } from './service';

const DAY_MS = balance.calendar.dayMs;
const DAYS_PER_YEAR = balance.calendar.seasons.reduce((sum, season) => sum + season.days, 0);
const YEAR_MS = DAYS_PER_YEAR * DAY_MS;

/** Linha de evento da Crônica para montagem do Markdown. */
export type YearChronicleRow = {
  kind: string;
  payload: {
    atMs?: number;
    text: string;
    data: Record<string, string | number>;
  };
};

/**
 * Como a nota de uma continuação cita a escolha que a trouxe (GDD §7, V2D-T4.3).
 */
const ECHO_LABELS: Record<string, string> = {
  cardAnswered: 'Sua escolha voltou',
  cardExpired: 'A decisão do conselho voltou',
};

/** Os capítulos acompanham a ordem e a duração das estações do conteúdo. */
const SEASONS = balance.calendar.seasons.reduce<
  { id: SeasonId; label: string; endOffset: number }[]
>((list, season) => {
  const start = list.at(-1)?.endOffset ?? 0;
  list.push({ id: season.id, label: season.label, endOffset: start + season.days * DAY_MS });
  return list;
}, []);

/**
 * Monta o Markdown da Crônica do Ano conforme GDD §11.4 e Apêndice E:
 * - Título com o ano e o nome do feudo
 * - Quatro seções por estação com as linhas da Crônica e notas de continuação
 * - Seção do Cerco do Inverno com o resultado narrativo
 * - Tabela de estatísticas com os totais do ano
 * - Pontuação do ano
 * - Lista dos Feitos anuais conquistados
 */
export function buildYearChronicleMarkdown(
  settlementName: string,
  year: number,
  rows: readonly YearChronicleRow[],
  yearEnded: YearEndedData,
  options: { links?: boolean; owner?: boolean } = {},
): string {
  const line = (row: YearChronicleRow) =>
    options.owner ? ownerText(row.payload, true) : row.payload.text;
  const lines: string[] = [];

  // 1. Título
  const title = yearChronicleTexts.title
    .replace('{ano}', String(year))
    .replace('{feudo}', settlementName);
  lines.push(`# ${title}`, '');

  // 2. Agrupamento por estação
  const yearStartMs = (year - 1) * YEAR_MS;
  const yearEndMs = year * YEAR_MS;

  const seasonRows = new Map<SeasonId, YearChronicleRow[]>(
    SEASONS.map((season) => [season.id, []]),
  );

  const outcomes = new Map<string, YearChronicleRow>();

  for (const row of rows) {
    if (row.kind === 'yearEnded') {
      continue;
    }
    const atMs = row.payload.atMs ?? 0;
    const data = row.payload.data;
    if (
      (row.kind === 'yearStarted' || row.kind === 'featEarned') &&
      typeof data.year === 'number' &&
      data.year !== year
    ) {
      continue;
    }
    if (atMs === yearEndMs && row.kind === 'threatTileRestored') {
      continue;
    }
    const offsetMs = atMs - yearStartMs;
    if (offsetMs < 0 || offsetMs > YEAR_MS) {
      continue;
    }

    // O instante exato do fim do ano fica na última estação, como o fecho anual.
    const season = SEASONS.find((entry) => offsetMs < entry.endOffset) ?? SEASONS.at(-1)!;
    seasonRows.get(season.id)!.push(row);
  }

  // 3. Seções por estação
  for (const season of SEASONS) {
    lines.push(`## ${season.label}`, '');
    const events = seasonRows.get(season.id)!;
    if (events.length === 0) {
      lines.push(yearChronicleTexts.emptySeason, '');
    } else {
      for (const row of events) {
        const { data } = row.payload;
        const link =
          options.links === true && isExpeditionId(data.expeditionId)
            ? chronicleLinkSuffix(data.expeditionId)
            : '';
        lines.push(`- ${line(row)}${link}`);
        if (row.kind === 'cardDrawn' && typeof data.previousInstanceId === 'string') {
          const previous = outcomes.get(data.previousInstanceId);
          const label = previous === undefined ? undefined : ECHO_LABELS[previous.kind];
          if (previous !== undefined && label !== undefined) {
            lines.push(`  - ${label}: “${line(previous)}”`);
          }
        }
        if (row.kind in ECHO_LABELS && typeof data.instanceId === 'string') {
          outcomes.set(data.instanceId, row);
        }
      }
      lines.push('');
    }
  }

  // 4. O Cerco do Inverno
  lines.push(`## ${yearChronicleTexts.siege}`, '');
  lines.push(yearChronicleTexts.siegeResults[yearEnded.siegeResult], '');

  // 5. O ano em números
  lines.push(`## ${yearChronicleTexts.statistics}`, '');
  lines.push(`| ${yearChronicleTexts.metric} | ${yearChronicleTexts.value} |`);
  lines.push('|---|---|');
  lines.push(`| ${yearChronicleTexts.metrics.populationMax} | ${yearEnded.populationMax} |`);
  lines.push(`| ${yearChronicleTexts.metrics.battles} | ${yearEnded.battles} |`);
  lines.push(`| ${yearChronicleTexts.metrics.battlesWon} | ${yearEnded.battlesWon} |`);
  lines.push(`| ${yearChronicleTexts.metrics.expeditions} | ${yearEnded.expeditions} |`);
  lines.push(`| ${yearChronicleTexts.metrics.cards} | ${yearEnded.cards} |`);
  lines.push('');

  // 6. Pontuação
  lines.push(`## ${yearChronicleTexts.score}`, '');
  lines.push(yearChronicleTexts.points.replace('{pontos}', String(yearEnded.score)), '');

  // 7. Feitos do ano
  lines.push(`## ${yearChronicleTexts.feats}`, '');
  const earnedFeatIds = yearEnded.feats
    .split(',')
    .map((s: string) => s.trim())
    .filter(Boolean);
  const earnedFeats = scoringFeats.filter((f) => earnedFeatIds.includes(f.id));
  if (earnedFeats.length === 0) {
    lines.push(yearChronicleTexts.noFeats);
  } else {
    for (const feat of earnedFeats) {
      lines.push(`- **${feat.label}**: ${feat.description}`);
    }
  }
  lines.push('');

  const collection = rows.filter(
    (row) => row.kind === 'featEarned' && row.payload.data.year === year,
  );
  if (collection.length > 0) {
    lines.push(`## ${yearChronicleTexts.collection}`, '');
    for (const row of collection) {
      lines.push(`- ${row.payload.text}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

const OUTPOST_WORDS = [
  ['active', 'ativo', 'ativos'],
  ['building', 'em obra', 'em obra'],
  ['damaged', 'danificado', 'danificados'],
] as const;

/** A legenda de um quadro: o que o desenho mostra, para quem não o vê. */
function portraitText(portrait: Pick<YearPortrait, 'levels' | 'famine' | 'outposts' | 'garrison'>) {
  const { townHall, ...others } = portrait.levels;
  const count = Object.keys(others).length;
  const posts = OUTPOST_WORDS.flatMap(([status, one, many]) => {
    const total = portrait.outposts.filter((entry) => entry === status).length;
    return total === 0 ? [] : [`${total} ${total === 1 ? one : many}`];
  });
  return [
    `${buildings.townHall.label} Nv${townHall ?? 1}` +
      (count === 0 ? '.' : ` e mais ${count} ${count === 1 ? 'edifício' : 'edifícios'}.`),
    posts.length === 0 ? '' : `Postos avançados: ${posts.join(', ')}.`,
    portrait.garrison ? 'Soldados de guarda.' : '',
    portrait.famine ? 'Faltava comida.' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Os dados de `seasonPortrait` como quadro; `null` se não tiverem a forma esperada. */
export function toYearPortrait(data: Record<string, string | number>): YearPortrait | null {
  const list = (value: unknown) =>
    String(value ?? '')
      .split(',')
      .filter(Boolean);
  const season = SEASONS.find(({ id }) => id === data.season);
  const scene = {
    levels: Object.fromEntries(
      list(data.levels)
        .map((entry) => entry.split(':'))
        .filter(([id]) => Object.hasOwn(buildings, id as BuildingId))
        .map(([id, level]) => [id!, Number(level)]),
    ),
    famine: data.famine === 1,
    outposts: list(data.outposts) as YearPortrait['outposts'],
    garrison: data.garrison === 1,
  };
  const parsed = YearPortraitSchema.safeParse({
    season: season?.id,
    seasonLabel: season?.label,
    text: portraitText(scene),
    ...scene,
  });
  return parsed.success ? parsed.data : null;
}

/** Os quatro quadros de um ano de uma partida já autorizada; `{}` quando falta algum. */
export async function readYearPortraits(
  tx: Tx,
  gameId: string,
  year: number,
): Promise<{ portraits?: YearPortrait[] }> {
  const rows = await tx
    .select({ payload: gameEvents.payload })
    .from(gameEvents)
    .where(
      and(
        eq(gameEvents.gameId, gameId),
        eq(gameEvents.kind, 'seasonPortrait'),
        sql`${gameEvents.payload} -> 'data' ->> 'year' = ${String(year)}`,
      ),
    )
    .orderBy(gameEvents.seq);
  const found = rows.map(({ payload }) => toYearPortrait(payload.data));
  const portraits = SEASONS.flatMap(({ id }) => found.find((entry) => entry?.season === id) ?? []);
  return portraits.length === SEASONS.length ? { portraits } : {};
}

/** Eventos visíveis de um ano já autorizado, entre as sequências dos dois fechos. */
export async function readYearChronicleRows(
  tx: Tx,
  gameId: string,
  endSeq: number,
  startSeq = 0,
): Promise<YearChronicleRow[]> {
  return tx
    .select({ kind: gameEvents.kind, payload: gameEvents.payload })
    .from(gameEvents)
    .where(
      and(
        eq(gameEvents.gameId, gameId),
        gt(gameEvents.seq, startSeq),
        lte(gameEvents.seq, endSeq),
        notInArray(gameEvents.kind, [...CHRONICLE_HIDDEN_EVENT_TYPES]),
      ),
    )
    .orderBy(gameEvents.seq);
}

/**
 * Lê os eventos do ano de uma partida autorizada e monta a Crônica do Ano em Markdown.
 * Lança 404 se a Crônica do ano pedido ainda não foi publicada (evento yearEnded ausente).
 */
export async function readYearChronicleMarkdown(
  ctx: AppContext,
  accountId: string,
  gameId: string,
  year: number,
  options: { links?: boolean } = {},
): Promise<string> {
  return withGameReading(ctx, accountId, gameId, async (reading, tx) => {
    const [yearEndedRow] = await tx
      .select()
      .from(gameEvents)
      .where(
        and(
          eq(gameEvents.gameId, reading.game.id),
          eq(gameEvents.kind, 'yearEnded'),
          sql`${gameEvents.payload} -> 'data' ->> 'year' = ${String(year)}`,
        ),
      );
    if (yearEndedRow === undefined) {
      throw notFound('Crônica do ano');
    }

    const yearEnded = YearEndedDataSchema.parse(yearEndedRow.payload.data);

    let startSeq = 0;
    if (year > 1) {
      const [prevYearEnded] = await tx
        .select({ seq: gameEvents.seq })
        .from(gameEvents)
        .where(
          and(
            eq(gameEvents.gameId, reading.game.id),
            eq(gameEvents.kind, 'yearEnded'),
            sql`${gameEvents.payload} -> 'data' ->> 'year' = ${String(year - 1)}`,
          ),
        );
      startSeq = prevYearEnded?.seq ?? 0;
    }

    const rows = await readYearChronicleRows(tx, reading.game.id, yearEndedRow.seq, startSeq);

    return buildYearChronicleMarkdown(reading.state.settlement.name, year, rows, yearEnded, {
      ...options,
      owner: true,
    });
  });
}
