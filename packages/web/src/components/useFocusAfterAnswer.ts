import type { RefObject } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';

/**
 * A folha respondida sai da mesa com o botão que tinha o foco: ele vai ao título que recebe o `ref`
 * devolvido, sem rolar. `open` são as folhas à vista; `answering`, as que têm resposta a caminho.
 */
export function useFocusAfterAnswer(
  open: readonly string[],
  answering: ReadonlySet<string>,
): RefObject<HTMLHeadingElement | null> {
  const heading = useRef<HTMLHeadingElement>(null);
  const answered = useRef<ReadonlySet<string>>(answering);
  useLayoutEffect(() => {
    const left = [...answered.current].some((id) => !open.includes(id));
    if (left && [null, document.body].includes(document.activeElement as HTMLElement | null)) {
      heading.current?.focus({ preventScroll: true });
    }
    answered.current = new Set(
      [...answered.current, ...answering].filter((id) => open.includes(id)),
    );
  });
  return heading;
}
