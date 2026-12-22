import { asButton, byData } from './dom';

/**
 * A carta que se responde: as duas opções viram botões, e só a resposta escolhida aparece. Sem
 * script, as duas ficam à vista. Dá para mudar de ideia, o que o jogo não deixa.
 */
export function answerCard(): void {
  const card = document.querySelector<HTMLElement>('[data-card]');
  if (card === null) return;
  const replies = byData(card, 'reply');
  const coda = card.querySelector<HTMLElement>('.reply-coda');
  const buttons = new Map<string, HTMLButtonElement>();

  function answer(option: string | null): void {
    for (const [name, reply] of replies) reply.hidden = name !== option;
    if (coda !== null) coda.hidden = option === null;
    for (const [name, button] of buttons) {
      button.setAttribute('aria-pressed', String(name === option));
    }
  }

  for (const [option, item] of byData(card, 'option')) {
    buttons.set(
      option,
      asButton(item, () => answer(option)),
    );
  }
  card.dataset.ready = '';
  answer(null);
}
