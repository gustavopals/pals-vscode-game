import { exactObject, literal, natural, nullable, oneOf, positive, type Shape } from './shape';
import type { MigrationStep, StoredState } from './step';
import { stateV46 } from './v46';

const blessing = oneOf(['seed', 'road', 'vigil']);
const offeringShape = nullable(
  exactObject({
    year: positive,
    blessingId: blessing,
    activeFromMs: natural,
    previousId: nullable(blessing),
  }),
);
const rulesShape = exactObject({ renown: positive });
const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export const stateV47: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.map) || !Array.isArray(value.map.outposts))
    return at('map.outposts') + ': lista ausente';
  const { rules, offering, ...rest } = value;
  const posts: StoredState[] = [];
  for (const [index, post] of value.map.outposts.entries()) {
    if (!object(post)) return at(`map.outposts.${index}`) + ': posto inválido';
    const { name, ...previous } = post;
    if (
      name !== null &&
      (typeof name !== 'string' ||
        !/^[\p{L}\p{N} '-]{1,24}$/u.test(name) ||
        !name.trim() ||
        name !== name.trim().normalize('NFC'))
    )
      return at(`map.outposts.${index}.name`) + ': nome inválido';
    posts.push(previous);
  }
  return (
    literal(47)(value.schemaVersion, at('schemaVersion')) ??
    rulesShape(rules, at('rules')) ??
    offeringShape(offering, at('offering')) ??
    stateV46({ ...rest, schemaVersion: 46, map: { ...value.map, outposts: posts } }, path) ??
    (object(value.stats) && Object.hasOwn(value.stats, 'renownRecord')
      ? natural(value.stats.renownRecord, at('stats.renownRecord'))
      : null)
  );
};

export const v46ToV47: MigrationStep = {
  from: 46,
  shape: stateV46,
  summary: 'Preserva o ano em curso e abre o Renome no ano seguinte.',
  migrate(state) {
    const map = state.map as StoredState;
    const stats = state.stats as StoredState;
    return {
      ...state,
      schemaVersion: 47,
      rules: { renown: (state.clock as { year: number }).year + 1 },
      offering: null,
      map: {
        ...map,
        outposts: (map.outposts as StoredState[]).map((post) => ({ ...post, name: null })),
      },
      stats: stats.yearScore === undefined ? stats : { ...stats, renownRecord: stats.yearScore },
    };
  },
};
