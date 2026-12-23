import { academyRules, academyTexts } from '@lotg/content';

import { availableUnits } from './campaign';
import { emit } from './chronicle';
import { seasonAt } from './clock';
import { amountsData, missingResources, payResources } from './construction';
import { costView } from './costView';
import { customHeld } from './customs';
import { postMax } from './formations';
import { buildDefender, type CompanyInput } from './raidArmy';
import { reject } from './rejections';
import type { CompanyView, GameEvent, GameState, Rejection, SiegeWaveNumber } from './types';

/**
 * A Companhia de passagem (ADR 0030): Espadachins de contrato, contados à parte do exército. Por
 * isso não ocupam o Quartel nem casa, não comem, não recebem soldo, não desertam, não viram aldeão
 * e não entram em incursão, campanha ou no Renome. Só lutam no Cerco. Nada aqui sorteia.
 */
const { soldiers, cost } = academyRules.company;
const texts = academyTexts.company;

/** Quem está de pé e quantos cabem em um posto; `null` sem contrato. */
export function companyInput(state: GameState): CompanyInput | null {
  const { company } = state.academy;
  return company === null || company.left === 0
    ? null
    : { count: company.left, postMax: postMax(state) };
}

/** O Cerco deste ano já teve a primeira onda, ou já não há Cerco por vir neste inverno. */
function siegeBegun(state: GameState): boolean {
  const { siege } = state;
  const current = siege?.year === state.clock.year ? siege : null;
  if (current !== null) return current.current > 0 || current.result !== null;
  return seasonAt(state.lastProcessedAt).id === 'winter';
}

export function companyBlock(state: GameState): Rejection | null {
  if (state.academy.company !== null) return reject('COMPANY_HIRED');
  if (!customHeld(state, 'company')) return reject('COMPANY_CUSTOM');
  if (seasonAt(state.lastProcessedAt).id === 'spring') return reject('COMPANY_SEASON');
  if (siegeBegun(state)) return reject('COMPANY_SIEGE');
  const missing = missingResources(state, cost);
  return missing === null ? null : reject('INSUFFICIENT_RESOURCES', { missing });
}

export function hireCompany(
  draft: GameState,
  nowMs: number,
  events: GameEvent[],
): Rejection | null {
  const blocked = companyBlock(draft);
  if (blocked !== null) return blocked;
  payResources(draft, cost);
  draft.academy.company = { hired: soldiers, left: soldiers };
  emit(events, draft, nowMs, 'companyHired', {
    soldiers,
    ...amountsData('spent', cost),
  });
  return null;
}

/** A virada do ano, depois da última onda e antes do fecho: quem sobrou vai embora. */
export function dismissCompany(draft: GameState, atMs: number, events: GameEvent[]): void {
  const { company } = draft.academy;
  if (company === null) return;
  draft.academy.company = null;
  const { hired, left } = company;
  const text = left === hired ? texts.left.all : left > 0 ? texts.left.some : texts.left.none;
  emit(
    events,
    draft,
    atMs,
    'companyLeft',
    { hired, left },
    {},
    text.replace('{total}', String(hired)),
  );
}

/** Quantos da Companhia teriam lugar na próxima onda, com o plano e a tropa de agora. */
function roomFor(state: GameState, count: number): number {
  const { army } = state;
  // O Cerco do ano passado continua no estado até o próximo ser marcado; o plano dele não vale mais.
  const siege = state.siege?.year === state.clock.year ? state.siege : null;
  const wave = ((siege?.current ?? 0) + 1) as SiegeWaveNumber;
  const id = siege?.plan[wave] ?? army.activeFormationId;
  const formation = army.formations.find((entry) => entry.id === id) ?? null;
  const { company } = buildDefender(formation, availableUnits(state), () => null, 0, {
    count,
    postMax: postMax(state),
  });
  return company.left + company.center + company.right;
}

/** Ausente sem o costume e sem contrato. */
export function companyView(state: GameState): CompanyView | undefined {
  const { company } = state.academy;
  if (company === null && !customHeld(state, 'company')) return undefined;
  const block = companyBlock(state);
  const count = company?.left ?? soldiers;
  const fits = roomFor(state, count);
  const fill = (text: string) =>
    text.replace('{total}', String(count)).replace('{cabem}', String(fits));
  // Depois da última onda ninguém mais procura lugar na formação.
  const over = state.siege?.year === state.clock.year && state.siege.result !== null;
  return {
    text: fill(company === null ? texts.offer : count === 0 ? texts.fallen : texts.camped),
    action: texts.action,
    soldiers: count,
    hired: company !== null,
    cost: costView(state, cost),
    notice:
      over || count === 0 || fits === count ? null : fill(fits === 0 ? texts.noRoom : texts.room),
    blockedCode: block?.code ?? null,
    blockedReason: block?.message ?? null,
  };
}
