import { type MatrixResult, measureOf } from './matrix';
import { baseline, keyOf } from './measurements';

export type Difference = { path: string[]; before: unknown; after: unknown };
export function differences(before: unknown, after: unknown, path: string[] = []): Difference[] {
  if (before === after) return [];
  if (
    before &&
    after &&
    typeof before === 'object' &&
    typeof after === 'object' &&
    Array.isArray(before) === Array.isArray(after)
  ) {
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    return [...keys].flatMap((key) =>
      differences(Reflect.get(before, key), Reflect.get(after, key), [...path, key]),
    );
  }
  return [{ path, before, after }];
}

function lookup(value: unknown, path: string[]): unknown {
  for (const key of path) {
    if (!value || typeof value !== 'object') return undefined;
    value = Reflect.get(value, key);
  }
  return value;
}

export function witness({ path, after, before }: Difference, results: MatrixResult[]) {
  const explicit = [...path, after, before].find(
    (v) => typeof v === 'string' && /^pedra-alta-\d+$/.test(v),
  );
  if (explicit) return explicit;
  const report = path[0] === 'report';
  const sampled = report || (path[0] === 'exact' && path[1] !== 'lord');
  const result = results.find((m) => m.difficulty === (report ? 'lord' : path[1]));
  if (!result) return;
  const key = path.find((p) => /^(week|year)\//.test(p));
  const field = key ? path.slice(path.indexOf(key) + 1) : [];
  const guild = ['heroes', 'firstHeroAtHour', 'arrearsHours', 'tavernAtHour'];
  const raids = ['suffered', 'repelled', 'threatFinal'];
  const milestones = ['warehouse', 'townHall4', 'watchtower', 'palisade'];
  const name = field[0] ?? '';
  if (guild.includes(name)) field.unshift('guild');
  if (raids.includes(name)) field.unshift('raids');
  if (milestones.includes(name)) field.unshift('milestones');
  if (name === 'objectivesMax' || name === 'objectivesMin')
    field.splice(0, 1, 'objectivesDone', name === 'objectivesMax' ? 'max' : 'min');
  for (const run of result.runs) {
    if (keyOf(run) !== key) continue;
    // O relatório e as medidas exatas fora de Senhor saem das três primeiras sementes.
    if (sampled && !result.seeds.slice(0, 3).includes(run.seed)) continue;
    const m = measureOf([run.summary]);
    if (lookup(path[0] === 'bands' ? baseline(m) : m, field) === after && after !== undefined)
      return run.seed;
  }
}
