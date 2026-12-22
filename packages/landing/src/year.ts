import { asButton, byData, fetchImages } from './dom';

/** O panorama da abertura: cada estação da tira mostra o mesmo feudo naquela época. */
export function yearView(): void {
  const year = document.querySelector<HTMLElement>('.year');
  if (year === null) return;
  const views = byData(year, 'view');
  const buttons = new Map<string, HTMLButtonElement>();

  function show(season: string): void {
    for (const [name, view] of views) view.hidden = name !== season;
    for (const [name, button] of buttons) {
      button.setAttribute('aria-pressed', String(name === season));
    }
  }

  for (const [season, item] of byData(year, 'pick')) {
    const button = asButton(item, () => show(season));
    const fetch = () => fetchImages(views.get(season));
    button.addEventListener('pointerenter', fetch, { once: true });
    button.addEventListener('focus', fetch, { once: true });
    buttons.set(season, button);
  }
  year.dataset.ready = '';
  show([...views].find(([, view]) => !view.hidden)?.[0] ?? 'summer');
}
