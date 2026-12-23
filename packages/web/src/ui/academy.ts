import type { ViewState } from '@lotg/protocol';

import type { PaneRequest, RoomRequest } from '../art/academy/draw';
import { formatApprox } from './format';
import { panoramaHour } from './panorama';

/** A Academia (v0.7, Fase D), como a visão a conta. Antes do ano em que ela abre, não existe. */
export type AcademyView = NonNullable<ViewState['academy']>;
export type AcademyWindow = AcademyView['windows'][number];
export type LessonOption = AcademyView['options'][number];
export type ActiveLesson = NonNullable<AcademyView['active']>;
export type GalleryEntry = AcademyView['gallery'][number];

export const ACADEMY_ICON = 'mortar-board';

export type CompanyContract = NonNullable<AcademyView['company']>;
/** A lição da Companhia de passagem, que é também o nome do rosto dela. */
export const COMPANY = 'company';

/** O nome e o preço da Companhia, de onde a visão os traz: o contrato pode durar mais que o costume. */
export function companyLesson(academy: AcademyView): { label: string; price: string | null } {
  const lesson = [
    ...academy.windows.map(({ custom }) => custom),
    academy.active,
    ...academy.options,
  ].find((entry) => entry?.id === COMPANY);
  const { label = 'Companhia', price = null } = lesson ?? {};
  return { label, price };
}

/** Em quantos degraus o vidro novo sobe: a sala não é refeita a cada segundo. */
const STEPS = 12;

const leftOf = ({ endsInSeconds }: ActiveLesson, elapsed: number) =>
  Math.max(0, endsInSeconds - Math.floor(Math.max(0, elapsed)));

/** Quanto da lição já foi dado, de 0 a 1. */
export const lessonShare = (active: ActiveLesson, elapsed: number): number =>
  active.totalSeconds <= 0 ? 1 : Math.min(1, Math.max(0, 1 - leftOf(active, elapsed) / active.totalSeconds)); // prettier-ignore

const glassShare = (active: ActiveLesson, elapsed: number) =>
  Math.max(1, Math.floor(lessonShare(active, elapsed) * STEPS)) / STEPS;

/** Uma janela do vitral, com o costume que vale e o que está sendo pintado. */
export function paneOf(
  entry: AcademyWindow,
  active: ActiveLesson | null,
  elapsed: number,
): PaneRequest {
  const { season, custom } = entry;
  return {
    season,
    lit: custom?.id ?? null,
    rising:
      active?.season === season ? { id: active.id, share: glassShare(active, elapsed) } : null,
    tradition: custom?.tradition ?? false,
  };
}

/** A janela já acesa de uma lição, para o cartão e a galeria. */
export const litPane = ({ id, season }: Pick<LessonOption, 'id' | 'season'>): PaneRequest => ({
  season,
  lit: id,
  rising: null,
  tradition: false,
});

export function roomOf(
  academy: AcademyView,
  season: ViewState['calendar']['season'],
  hour: number,
  size: RoomRequest['size'],
  elapsed: number,
): RoomRequest {
  return {
    size,
    // Dentro de casa, sem o sol alto, a luz é a da vela.
    light: panoramaHour(hour) === 'day' ? 'day' : 'candle',
    season,
    panes: academy.windows.map((entry) => paneOf(entry, academy.active, elapsed)),
    teacher: academy.active?.id ?? null,
  };
}

/** O estado da janela em uma palavra, com o ícone que o acompanha: a cor nunca fala sozinha. */
export function windowState({ custom }: AcademyWindow): { icon: string; label: string } {
  if (custom === null) {
    return { icon: 'circle-large-outline', label: 'Vazia' };
  }
  return custom.tradition
    ? { icon: 'star-full', label: 'Tradição' }
    : { icon: 'check', label: 'Costume' };
}

/** O motivo que trava todas as lições de uma vez vai no alto, e não em cada cartão. */
export function sharedBlock(options: readonly LessonOption[]): string | null {
  const [first] = options;
  return options.length > 1 &&
    first !== undefined &&
    first.blockedReason !== null &&
    first.blockedCode !== 'INSUFFICIENT_RESOURCES' &&
    options.every((option) => option.blockedReason === first.blockedReason)
    ? first.blockedReason
    : null;
}

/** Quem quer ensinar, pela janela em que a lição ficaria, na ordem do vitral. */
export const lessonsByWindow = ({ windows, options }: AcademyView) =>
  windows
    .map(({ season, label }) => ({
      season,
      label,
      options: options.filter((option) => option.season === season),
    }))
    .filter((group) => group.options.length > 0);

export const lessonsLeftLine = (left: number): string =>
  left === 0
    ? 'Neste ano não cabe mais nenhuma lição.'
    : left === 1
      ? 'Ainda cabe uma lição neste ano.'
      : `Ainda cabem ${left} lições neste ano.`;

/** A galeria por ano, do mais novo para o mais velho. */
export function galleryByYear(
  gallery: readonly GalleryEntry[],
): { year: number; entries: GalleryEntry[] }[] {
  const years = [...new Set(gallery.map(({ toYear }) => toYear))].sort((a, b) => b - a);
  return years.map((year) => ({
    year,
    entries: gallery.filter(({ toYear }) => toYear === year),
  }));
}

/**
 * Os costumes que agem hoje, para o panorama. O aviso da visão diz que o costume está parado, menos na
 * Salga, em que ele só conta que outra coisa já conserva a comida.
 */
export const customsAtWork = (view: ViewState): { id: string; label: string }[] =>
  (view.academy?.windows ?? []).flatMap(({ custom }) =>
    custom !== null && (custom.notice === null || (custom.id as string) === 'salting')
      ? [{ id: custom.id, label: custom.label }]
      : [],
  );

export const spanOf = ({ fromYear, toYear }: GalleryEntry): string =>
  fromYear === toYear ? `Ano ${fromYear}` : `Do Ano ${fromYear} ao Ano ${toYear}`;

/** Uma linha por janela, para a árvore. */
export const windowLine = ({ label, text, custom }: AcademyWindow): string =>
  custom === null ? `${label}: ${text}` : `${label}: ${custom.label}. ${text}`;

export function academyTreeLine(academy: AcademyView, elapsed: number): string {
  const { active, built, windows } = academy;
  if (!built) {
    return 'por construir';
  }
  if (active !== null) {
    return `${active.label} · ${formatApprox(leftOf(active, elapsed))}`;
  }
  const lit = windows.filter(({ custom }) => custom !== null).length;
  return lit === 0 ? 'nenhum costume' : lit === 1 ? '1 costume' : `${lit} costumes`;
}
