import { useEffect, useState } from 'preact/hooks';

/**
 * Um desenho baixado sob demanda. O hook devolvido só o pede quando ele vai aparecer e o guarda:
 * ao voltar para a aba, a arte está no primeiro quadro. Sem rede, devolve `null` e a tela segue
 * com o que mostra sem ela.
 */
export function lazyDrawing<Module>(
  load: () => Promise<Module>,
): (wanted: boolean) => Module | null {
  let loaded: Module | null = null;
  return (wanted) => {
    const [drawing, setDrawing] = useState<Module | null>(loaded);
    useEffect(() => {
      if (!wanted || drawing !== null) {
        return;
      }
      let mounted = true;
      load().then(
        (module) => {
          loaded = module;
          if (mounted) {
            setDrawing(() => module);
          }
        },
        () => undefined,
      );
      return () => {
        mounted = false;
      };
    }, [wanted, drawing]);
    return drawing;
  };
}
