import { useLayoutEffect, useRef, useState } from 'preact/hooks';

/** Abaixo desta largura a cena é outra, mais alta, e não a larga encolhida. */
const TALL_BELOW = 640;

/** A medida da caixa, e não a da janela: a barra lateral aberta também estreita a cena. */
export function useSceneSize(wanted: boolean) {
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<'wide' | 'tall'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 720 ? 'tall' : 'wide',
  );
  useLayoutEffect(() => {
    const box = frame.current;
    if (!wanted || box === null || typeof ResizeObserver === 'undefined') {
      return;
    }
    const measure = () => setSize(box.clientWidth < TALL_BELOW ? 'tall' : 'wide');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [wanted]);
  return [frame, size] as const;
}
