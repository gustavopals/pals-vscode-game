import { asButton, byData } from './dom';

/**
 * O que se responde na página: a carta da primavera, a folha do sino e a briga dos vizinhos. As opções
 * viram botões, e só a resposta escolhida aparece. Sem script, todas ficam à vista. Dá para mudar de
 * ideia, o que o jogo não deixa.
 */
export function answerCards(): void {
  for (const card of document.querySelectorAll<HTMLElement>('[data-card]')) answerCard(card);
}

function answerCard(card: HTMLElement): void {
  const replies = byData(card, 'reply');
  const coda = card.querySelector<HTMLElement>('.reply-coda');
  const waiting = card.querySelector<HTMLElement>('[data-waiting]');
  const buttons = new Map<string, HTMLButtonElement>();

  function answer(option: string | null): void {
    // A folha de estilo mexe com quem ganhou e com quem perdeu a briga.
    card.dataset.answer = option ?? '';
    for (const [name, reply] of replies) reply.hidden = name !== option;
    if (coda !== null) coda.hidden = option === null;
    if (waiting !== null) waiting.hidden = option !== null;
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
