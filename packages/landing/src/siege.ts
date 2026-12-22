import { byData, fetchImages, whenNear } from './dom';

/** Em que onda cada momento está: as anteriores já passaram. Os desfechos passaram por todas. */
const WAVE: Readonly<Record<string, number>> = { before: 0, sighted: 0, beasts: 1, longNight: 2 };

/**
 * O Cerco em sete momentos: um de cada vez, com os botões que levam ao seguinte. Sem script, os sete
 * aparecem em sequência, sem botões.
 */
export function siegeStage(): void {
  const stage = document.querySelector<HTMLElement>('[data-siege]');
  if (stage === null) return;
  const moments = byData(stage, 'moment');
  const waves = [...stage.querySelectorAll<HTMLElement>('.waves li')];

  /** As cenas a um toque de distância vêm antes do toque. */
  function fetchNext(moment: HTMLElement | undefined): void {
    fetchImages(moment);
    for (const name of byData(moment ?? document.createElement('div'), 'go').keys()) {
      fetchImages(moments.get(name));
    }
  }

  function show(name: string): void {
    for (const [other, moment] of moments) moment.hidden = other !== name;
    const wave = WAVE[name] ?? waves.length;
    waves.forEach((item, index) => {
      item.dataset.state = index < wave ? 'past' : index === wave ? 'next' : 'ahead';
    });
  }

  for (const moment of moments.values()) {
    const next = moment.querySelector<HTMLElement>('.moment-next');
    if (next !== null) next.hidden = false;
    for (const [name, button] of byData(moment, 'go')) {
      button.addEventListener('click', () => {
        const target = moments.get(name);
        fetchNext(target);
        show(name);
        // O botão tocado sumiu com a cena dele: o foco segue para o primeiro da cena nova.
        target?.querySelector('button')?.focus({ preventScroll: true });
      });
    }
  }
  stage.dataset.ready = '';
  show('before');
  whenNear(stage, () => fetchNext(moments.get('before')));
}
