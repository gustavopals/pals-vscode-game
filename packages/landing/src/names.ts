import { byData, fetchImages, whenNear } from './dom';

/**
 * Os anos com nome: um por vez, primeiro só o sinal do outono, com o emblema de costas; o botão vira o
 * emblema e conta o nome. Sem script, os quatro aparecem já virados.
 */
export function nameTheYears(): void {
  const stage = document.querySelector<HTMLElement>('[data-names]');
  const button = stage?.querySelector<HTMLButtonElement>('.turn');
  if (stage == null || button == null) return;
  const years = [...byData(stage, 'year').values()];
  let current = 0;

  function show(index: number, turned: boolean): void {
    current = index;
    years.forEach((year, position) => {
      const revealed = turned && position === index;
      year.hidden = position !== index;
      year.toggleAttribute('data-turned', revealed);
      // De costas, o emblema não conta o nome a quem ouve a página.
      year.querySelector('.coin-front')?.setAttribute('aria-hidden', String(!revealed));
      for (const part of year.querySelectorAll<HTMLElement>('.year-told')) part.hidden = !revealed;
      for (const part of year.querySelectorAll<HTMLElement>('.year-untold')) part.hidden = revealed;
    });
    button!.textContent = turned ? 'Esperar outro outono' : 'Virar o ano';
    // O emblema seguinte vem antes de alguém pedir.
    if (turned) fetchImages(years[(index + 1) % years.length]);
  }

  button.addEventListener('click', () => {
    if (years[current]!.hasAttribute('data-turned')) show((current + 1) % years.length, false);
    else show(current, true);
  });
  button.hidden = false;
  stage.dataset.ready = '';
  show(0, false);
  whenNear(stage, () => fetchImages(years[0]));
}
