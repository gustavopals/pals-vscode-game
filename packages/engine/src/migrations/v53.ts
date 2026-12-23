import {
  exactObject,
  listOf,
  literal,
  natural,
  nullable,
  positive,
  text,
  type Shape,
} from './shape';
import type { MigrationStep, StoredState } from './step';
import { stateV52 } from './v52';

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/** O lugar de cada lição, congelado aqui: a guarda não lê o conteúdo. Lição nova entra na lista. */
export const LESSON_SEASON_V53: Record<string, string> = {
  ditches: 'autumn',
  decoyFires: 'autumn',
  cellars: 'autumn',
  commonPot: 'winter',
  evenings: 'winter',
};

const academyShape = exactObject({
  active: nullable(
    exactObject({
      id: text,
      year: positive,
      startedAtMs: natural,
      endsAtMs: natural,
      paid: natural,
    }),
  ),
  learned: listOf(
    exactObject({ id: text, year: positive, sinceMs: natural, untilMs: nullable(natural) }),
  ),
  evenings: nullable(listOf(text)),
});

type Academy = {
  active: { startedAtMs: number; endsAtMs: number } | null;
  learned: { id: string; sinceMs: number; untilMs: number | null }[];
  evenings: string[] | null;
};

/** O que uma Academia de pé não pode dizer: datas ao contrário ou dois costumes no mesmo lugar. */
function wrong({ active, learned, evenings }: Academy, now: number, level: number): string | null {
  const held = learned
    .filter((entry) => entry.untilMs === null)
    .map(({ id }) => (Object.hasOwn(LESSON_SEASON_V53, id) ? LESSON_SEASON_V53[id] : id));
  if (level === 0 && (active !== null || learned.length > 0)) return 'lição sem a Academia';
  if (active !== null && (active.startedAtMs > now || active.endsAtMs <= active.startedAtMs)) {
    return 'lição em curso com datas ao contrário';
  }
  if (new Set(held).size !== held.length) return 'dois costumes no mesmo lugar';
  if (evenings !== null && new Set(evenings).size !== evenings.length) return 'serão repetido';
  return learned.some(
    ({ sinceMs, untilMs }, index) =>
      sinceMs > now ||
      (untilMs !== null && (untilMs <= sinceMs || untilMs > now)) ||
      (index > 0 && sinceMs <= learned[index - 1]!.sinceMs),
  )
    ? 'lições fora de ordem'
    : null;
}

/** A Academia sai da cópia: a obra dela passa pela forma das outras, como a da Capela no v43. */
function withoutAcademy(value: StoredState): StoredState {
  const copy = JSON.parse(JSON.stringify(value)) as StoredState;
  const settlement = copy.settlement as StoredState;
  delete copy.academy;
  delete (copy.rules as StoredState).academy;
  delete (settlement.buildings as StoredState).academy;
  for (const list of [settlement.constructionQueues, settlement.planned]) {
    if (!Array.isArray(list)) continue;
    for (const entry of list) {
      if (object(entry) && entry.building === 'academy') entry.building = 'tavern';
    }
  }
  // O relato de uma onda que as valas seguraram leva a marca delas.
  const reports = object(copy.army) ? copy.army.reports : null;
  for (const report of Array.isArray(reports) ? reports : []) {
    if (object(report) && report.ditches === true) delete report.ditches;
  }
  // O plano que a Horda fez sob as fogueiras falsas também leva a sua.
  const plan = object(copy.horde) ? copy.horde.wavePlan : null;
  if (object(plan) && plan.decoy === true) delete plan.decoy;
  return { ...copy, schemaVersion: 52 };
}

export const stateV53: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.rules)) return `${at('rules')}: raiz sem regras`;
  if (!object(value.settlement) || !object(value.settlement.buildings)) {
    return `${at('settlement.buildings')}: edifícios ausentes`;
  }
  const level = value.settlement.buildings.academy;
  if (level !== 0 && level !== 1) return `${at('settlement.buildings.academy')}: esperava 0 ou 1`;
  const invalid =
    literal(53)(value.schemaVersion, at('schemaVersion')) ??
    positive(value.rules.academy, at('rules.academy')) ??
    academyShape(value.academy, at('academy')) ??
    stateV52(withoutAcademy(value), path);
  if (invalid) return invalid;
  const problem = wrong(
    value.academy as unknown as Academy,
    value.lastProcessedAt as number,
    level,
  );
  return problem === null ? null : `${at('academy')}: ${problem}`;
};

/** O primeiro ano da Academia quando este passo foi escrito; o passo não lê o conteúdo. */
const FIRST_YEAR_V53 = 2;

export const v52ToV53: MigrationStep = {
  from: 52,
  shape: stateV52,
  summary: 'Prepara o lugar da Academia, que abre no ano seguinte, e a conta das Promessas.',
  migrate: (state) => {
    const settlement = state.settlement as StoredState;
    const stats = state.stats as Record<string, number>;
    const promise = state.promise as { fulfilledAtMs: number | null } | null;
    const { year } = state.clock as { year: number };
    return {
      ...state,
      schemaVersion: 53,
      rules: { ...(state.rules as StoredState), academy: Math.max(FIRST_YEAR_V53, year + 1) },
      academy: { active: null, learned: [], evenings: null },
      settlement: {
        ...settlement,
        buildings: { ...(settlement.buildings as StoredState), academy: 0 },
      },
      // A única Promessa que o estado guarda é a corrente: cumprida, já conta.
      stats:
        promise === null || promise.fulfilledAtMs === null ? stats : { ...stats, promisesKept: 1 },
    };
  },
};
