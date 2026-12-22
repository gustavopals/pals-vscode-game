import { byData } from './dom';

/** O que a página diz de cada um que se acha. */
const FOUND: Readonly<Record<string, string>> = {
  cat: 'O gato. Ele já sabia que você estava aí.',
  fox: 'A raposa. Atravessa a ponte nas noites de paz e nunca pagou pedágio.',
  snowman: 'O guarda de neve. Elmo, lança e nenhuma queixa do soldo.',
};

const ALL =
  'Os três! Está completa a guarnição secreta de Pedra Alta. Não a mande contra a Horda: um derrete, uma foge e o outro dorme.';

/** O que falta depois de cada achado. */
export function tally(found: number, total: number): string {
  const missing = total - found;
  if (missing === 0) return ALL;
  return missing === 1 ? 'Falta um.' : `Faltam ${missing}.`;
}

/** Os três escondidos nas capturas: um botão invisível sobre cada um. */
export function hideAndSeek(): void {
  const lines = byData(document, 'found');
  const spots = byData(document, 'spot');
  const found = new Set<string>();
  for (const [name, spot] of spots) {
    spot.hidden = false;
    spot.addEventListener('click', () => {
      if (found.has(name)) return;
      found.add(name);
      spot.setAttribute('aria-pressed', 'true');
      const line = lines.get(name);
      if (line !== undefined) line.textContent = `${FOUND[name]} ${tally(found.size, spots.size)}`;
    });
  }
}
