/** Os elementos com um atributo de dados, por valor dele, na ordem da página. */
export function byData(root: ParentNode, name: string): Map<string, HTMLElement> {
  return new Map(
    [...root.querySelectorAll<HTMLElement>(`[data-${name}]`)].map((element) => [
      element.getAttribute(`data-${name}`) ?? '',
      element,
    ]),
  );
}

/** Troca o conteúdo de um item por um botão com o mesmo conteúdo: sem script, ele é só texto. */
export function asButton(item: HTMLElement, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.append(...item.childNodes);
  item.append(button);
  button.addEventListener('click', onClick);
  return button;
}

/** Pede as imagens de um trecho que ainda está escondido, para ele não aparecer em branco. */
export function fetchImages(element: HTMLElement | undefined): void {
  for (const image of element?.querySelectorAll('img') ?? []) image.loading = 'eager';
}

/** Chama `action` uma vez, quando o elemento chega perto da tela. */
export function whenNear(element: Element, action: () => void): void {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      action();
    },
    { rootMargin: '400px' },
  );
  observer.observe(element);
}
