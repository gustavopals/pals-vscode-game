import { useEffect, useRef } from 'preact/hooks';

/** Quanto dura a confirmação no botão; a mesma medida de `art/feedback.css`. */
const MARK_MS = 400;

/**
 * O botão que mandou a ordem acende quando o servidor a aceita. É só o eco do que já aconteceu: nada
 * espera por ele, e o botão que saiu da tela com a ordem não volta por causa disso.
 */
export function useOrderMark(accepted: number): (event: Event) => void {
  const pressed = useRef<HTMLButtonElement | null>(null);
  const seen = useRef(accepted);
  useEffect(() => {
    const button = pressed.current;
    if (accepted === seen.current) {
      return;
    }
    seen.current = accepted;
    pressed.current = null;
    if (button === null || !button.isConnected) {
      return;
    }
    button.classList.add('order-ok');
    const timer = setTimeout(() => button.classList.remove('order-ok'), MARK_MS);
    return () => {
      clearTimeout(timer);
      button.classList.remove('order-ok');
    };
  }, [accepted]);
  return (event) => {
    const button = (event.target as Element).closest('button');
    if (button?.closest('.editor-content')) {
      pressed.current = button;
    }
  };
}
