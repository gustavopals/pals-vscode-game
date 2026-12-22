import { useEffect, useState } from 'preact/hooks';

import type { Toast } from '../app/controller';
import { WorkSeal } from '../art/WorkSeal';
import { Icon } from '../components/shared';
import { WORK_ICON } from './policy';

/** Um aviso sem botões some sozinho depois deste tempo. */
export const TOAST_TIMEOUT_MS = 8000;

/**
 * O aviso de um acontecimento do feudo tem botão, mas não espera para sempre: o que ele conta já
 * está em Hoje e na Crônica. O tempo só corre com a página à vista.
 */
export const NOTICE_TIMEOUT_MS = 45_000;

/** Conta um acontecimento do feudo; a resposta a uma ordem (recusa, erro) nunca é um destes. */
const isNotice = (toast: Toast) => toast.game === true && toast.actions.length > 0;

/** Quanto o aviso fica à vista; `null` para o que espera o jogador. */
export const toastTimeout = (toast: Toast): number | null =>
  isNotice(toast) ? NOTICE_TIMEOUT_MS : toast.sticky ? null : TOAST_TIMEOUT_MS;

/**
 * O aviso que ocupa a tela estreita, onde só cabe um: primeiro o que responde ao jogador (a
 * recusa, o erro com "Tentar de novo"), depois o que o feudo conta, por fim o que não tem pressa.
 * Entre iguais, o mais novo.
 */
export function frontToast(toasts: readonly Toast[]): Toast | undefined {
  const rank = (toast: Toast) =>
    !toast.sticky ? 3 : toast.kind === 'error' ? 2 : isNotice(toast) ? 1 : 0;
  return toasts.reduce<Toast | undefined>(
    (front, toast) => (front === undefined || rank(toast) >= rank(front) ? toast : front),
    undefined,
  );
}

const ICONS: Record<Toast['kind'], string> = { info: 'info', warning: 'warning', error: 'error' };

function ToastItem(props: { toast: Toast; onDismiss: (id: number) => void }) {
  const { toast } = props;
  // Quem está lendo (mouse em cima, foco dentro) não perde o aviso no meio da frase.
  const [reading, setReading] = useState(false);
  useEffect(() => {
    const timeout = toastTimeout(toast);
    if (timeout === null || reading) {
      return;
    }
    const start = () => setTimeout(() => props.onDismiss(toast.id), timeout);
    if (!isNotice(toast)) {
      const timer = start();
      return () => clearTimeout(timer);
    }
    // Um acontecimento contado com a página escondida espera o jogador voltar.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      clearTimeout(timer);
      timer = document.hidden ? undefined : start();
    };
    run();
    document.addEventListener('visibilitychange', run);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', run);
    };
  }, [toast.id, toast.sticky, reading]);
  return (
    <div
      class={`toast toast-${toast.kind}`}
      onMouseEnter={() => setReading(true)}
      onMouseLeave={() => setReading(false)}
      onFocusIn={() => setReading(true)}
      onFocusOut={() => setReading(false)}
      // Um erro interrompe o leitor de tela; o resto espera a vez.
      role={toast.kind === 'error' ? 'alert' : 'status'}
    >
      {toast.icon === WORK_ICON ? (
        <WorkSeal codicon={WORK_ICON} />
      ) : (
        <Icon name={toast.icon ?? ICONS[toast.kind]} />
      )}
      <span>{toast.text}</span>
      <button
        type="button"
        class="toast-close"
        aria-label="Dispensar aviso"
        title="Dispensar"
        onClick={() => props.onDismiss(toast.id)}
      >
        <Icon name="close" />
      </button>
      {/* O que detalha o aviso, uma frase por linha: o que muda na virada de estação. */}
      {toast.details !== undefined && toast.details.length > 0 ? (
        <ul class="toast-details">
          {toast.details.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
      {toast.actions.length > 0 ? (
        <div class="toast-actions">
          {toast.actions.map((action) => (
            <button
              key={action.label}
              type="button"
              class="secondary"
              onClick={() => {
                props.onDismiss(toast.id);
                void action.run();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Os avisos no canto inferior direito, do mais antigo para o mais novo. Na tela estreita, um por
 * vez, com a conta dos que esperam: quatro caixas cobririam o jogo.
 */
export function Toasts(props: {
  toasts: Toast[];
  narrow?: boolean;
  /** As classes de acabamento (`frameClass`); sem elas, o aviso entra parado. */
  frame?: string;
  onDismiss: (id: number) => void;
}) {
  const { toasts, onDismiss } = props;
  const front = props.narrow ? frontToast(toasts) : undefined;
  const shown = front === undefined ? toasts : [front];
  const waiting = toasts.length - shown.length;
  return (
    <div class={`toasts${props.frame ?? ''}`} role="region" aria-label="Avisos">
      {shown.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
      {waiting === 0 ? null : (
        <div class="toasts-more">
          <span role="status">{waiting === 1 ? 'mais 1 aviso' : `mais ${waiting} avisos`}</span>
          <button
            type="button"
            class="link"
            onClick={() => toasts.forEach((toast) => onDismiss(toast.id))}
          >
            Dispensar todos
          </button>
        </div>
      )}
    </div>
  );
}
