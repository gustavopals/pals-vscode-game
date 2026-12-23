import { exactObject, natural, nullable, positive, type Shape } from './shape';
import type { MigrationStep, StoredState } from './step';
import { LESSON_SEASON_V53, stateV53 } from './v53';

const object = (value: unknown): value is StoredState =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

/** O lugar de cada lição, congelado aqui: a guarda não lê o conteúdo. Lição nova entra na lista. */
export const LESSON_SEASON_V54: Record<string, string> = {
  ...LESSON_SEASON_V53,
  winterRye: 'spring',
  families: 'spring',
  rammedEarth: 'spring',
  scouts: 'summer',
  company: 'summer',
  salting: 'summer',
};

const companyShape = nullable(exactObject({ hired: positive, left: natural }));
const reportCompanyShape = exactObject({ fielded: positive, lost: natural });

/** Dois costumes em vigor na mesma estação: o v53 só conhece os do outono e do inverno. */
function sharedSeat(learned: unknown): boolean {
  if (!Array.isArray(learned)) return false;
  const seats = learned
    .filter((entry) => object(entry) && entry.untilMs === null)
    .map(({ id }: { id: string }) =>
      Object.hasOwn(LESSON_SEASON_V54, id) ? LESSON_SEASON_V54[id] : id,
    );
  return new Set(seats).size !== seats.length;
}

/** Tira da cópia o que o v54 trouxe, e o resto passa pela forma do v53. */
function withoutCompany(value: StoredState): StoredState {
  const { families, company, ...academy } = value.academy as StoredState;
  void [families, company];
  const army = value.army;
  return {
    ...value,
    schemaVersion: 53,
    academy,
    army:
      object(army) && Array.isArray(army.reports)
        ? {
            ...army,
            reports: army.reports.map((report: unknown) => {
              if (!object(report)) return report;
              const { company: fielded, ...rest } = report;
              void fielded;
              return rest;
            }),
          }
        : army,
  };
}

export const stateV54: Shape = (value, path) => {
  const at = (key: string) => (path ? `${path}.${key}` : key);
  if (!object(value) || !object(value.academy)) return `${at('academy')}: Academia ausente`;
  if (value.schemaVersion !== 54) return `${at('schemaVersion')}: esperava 54`;
  const { families, company, learned } = value.academy;
  const invalid =
    natural(families, at('academy.families')) ?? companyShape(company, at('academy.company'));
  if (invalid) return invalid;
  if (object(company) && (company.left as number) > (company.hired as number)) {
    return `${at('academy.company')}: partiu mais gente do que veio`;
  }
  if (sharedSeat(learned)) return `${at('academy')}: dois costumes no mesmo lugar`;
  const reports = object(value.army) ? value.army.reports : null;
  for (const [index, report] of (Array.isArray(reports) ? reports : []).entries()) {
    if (!object(report) || !Object.hasOwn(report, 'company')) continue;
    const bad = reportCompanyShape(report.company, at(`army.reports.${index}.company`));
    if (bad) return bad;
  }
  return stateV53(withoutCompany(value), path);
};

export const v53ToV54: MigrationStep = {
  from: 53,
  shape: stateV53,
  summary: 'Prepara a conta das Famílias inteiras e o lugar da Companhia de passagem.',
  migrate: (state) => ({
    ...state,
    schemaVersion: 54,
    academy: { ...(state.academy as StoredState), families: 0, company: null },
  }),
};
