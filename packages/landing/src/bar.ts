import { seasonAt } from './season';

/**
 * A faixa do alto acompanha a leitura: veste a cor da estação que está sob ela e marca o nome dessa
 * estação no índice. Depois do inverno veste os três trechos seguintes, que não estão no índice. Sem
 * script, fica sempre em papel.
 */
export function followSeason(): void {
  const root = document.documentElement;
  const bar = document.querySelector<HTMLElement>('.topbar');
  const sections = [...document.querySelectorAll<HTMLElement>('main [data-season]')];
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-season-link]')];
  let queued = false;

  function update(): void {
    queued = false;
    const line = (bar?.getBoundingClientRect().bottom ?? 0) + 1;
    const season = seasonAt(
      sections.map((section) => {
        const box = section.getBoundingClientRect();
        return { season: section.dataset.season ?? '', top: box.top, bottom: box.bottom };
      }),
      line,
    );
    if (season === null) delete root.dataset.season;
    else root.dataset.season = season;
    for (const link of links) {
      if (link.dataset.seasonLink === season) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  function schedule(): void {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
}
