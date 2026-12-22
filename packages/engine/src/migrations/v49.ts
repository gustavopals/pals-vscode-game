import {
  exactObject,
  listOf,
  literal,
  natural,
  nullable,
  oneOf,
  positive,
  text,
  type Shape,
} from './shape';
import type { MigrationStep, StoredState } from './step';
import { stateV48 } from './v48';

const pair: Shape = (value, path) =>
  Array.isArray(value) && value.length === 2 && value[0] !== value[1]
    ? (text(value[0], `${path}.0`) ?? text(value[1], `${path}.1`))
    : `${path}: dupla inválida`;
const bondShape = exactObject({
  heroIds: pair,
  journeys: natural,
  mood: oneOf(['warm', 'sour']),
  status: oneOf(['new', 'open', 'companions', 'rivals', 'apart']),
  names: nullable(pair),
});

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export const stateV49: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.rules) || !object(value.guild))
    return `${at('rules')}: raiz sem regras ou Guilda`;
  const { bonds: rule, ...rules } = value.rules;
  const { bonds, ...guild } = value.guild;
  if (!object(value.council) || !Array.isArray(value.council.marks))
    return `${at('council.marks')}: lista ausente`;
  const marks: unknown[] = [];
  for (const [index, mark] of value.council.marks.entries()) {
    const where = at(`council.marks.${index}`);
    if (!object(mark)) return `${where}: marca inválida`;
    const { names, ...rest } = mark;
    const invalid = listOf(text)(names, `${where}.names`);
    if (invalid) return invalid;
    marks.push(rest);
  }
  if (!Array.isArray(bonds)) return `${at('guild.bonds')}: lista ausente`;
  for (const [index, bond] of bonds.entries()) {
    const invalid = bondShape(bond, at(`guild.bonds.${index}`));
    if (invalid) return invalid;
  }
  const invalid =
    literal(49)(value.schemaVersion, at('schemaVersion')) ??
    positive(rule, at('rules.bonds')) ??
    stateV48(
      { ...value, schemaVersion: 48, rules, guild, council: { ...value.council, marks } },
      path,
    );
  if (invalid) return invalid;

  const list = bonds as { heroIds: [string, string]; status: string; names: unknown }[];
  const issued = Number((value.ids as StoredState).hero ?? 0);
  const known = (id: string) => /^hero-[1-9][0-9]*$/.test(id) && Number(id.slice(5)) <= issued;
  const formed = list.filter((bond) => bond.status === 'companions' || bond.status === 'rivals');
  const bound = formed.flatMap((bond) => bond.heroIds);
  if (
    list.some((bond) => !bond.heroIds.every(known)) ||
    new Set(list.map((bond) => [...bond.heroIds].sort().join('+'))).size !== list.length ||
    new Set(bound).size !== bound.length ||
    list.some((bond) => formed.includes(bond) !== (bond.names !== null)) ||
    list.filter((bond) => bond.status === 'open').length > 1 ||
    // Uma história aberta é entre dois heróis sem laço, e nada disso existe antes do ano da regra.
    list.some((bond) => bond.status === 'open' && bond.heroIds.some((id) => bound.includes(id))) ||
    (list.some((bond) => bond.status !== 'new') &&
      (value.clock as { year: number }).year < (rule as number))
  )
    return `${at('guild.bonds')}: laço repetido, sem herói, antes da regra ou mais de um por herói`;
  return null;
};

export const v48ToV49: MigrationStep = {
  from: 48,
  shape: stateV48,
  summary:
    'Abre os laços entre heróis, sem convivência anterior, a partir do ano seguinte, e diz de quem fala cada lembrança.',
  migrate: (state) => ({
    ...state,
    schemaVersion: 49,
    rules: {
      ...(state.rules as StoredState),
      bonds: (state.clock as { year: number }).year + 1,
    },
    guild: { ...(state.guild as StoredState), bonds: [] },
    council: {
      ...(state.council as StoredState),
      marks: ((state.council as StoredState).marks as StoredState[]).map((mark) => ({
        ...mark,
        names: [],
      })),
    },
  }),
};
