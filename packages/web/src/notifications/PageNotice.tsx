import type { Toast } from '../app/controller';
import { Icon } from '../components/shared';

/**
 * O recado sem pressa (`Toast.calm`) na tela pequena: ocupa lugar no alto da aba e rola com ela, em
 * vez de ficar por cima do que se toca. Sai por um dos botões, e nenhum deles deixa o teclado sem
 * lugar: o foco passa à aba aberta antes de o recado sumir, e é para lá que um diálogo o devolve.
 */
export function PageNotice(props: { toast: Toast; onDismiss: (id: number) => void }) {
  const { toast } = props;
  // O que se recomenda é o único botão cheio, e vem primeiro; o resto é link, para caber em uma linha.
  const actions = [...toast.actions].sort((a, b) => Number(b.main ?? 0) - Number(a.main ?? 0));
  return (
    <section class="page-notice" aria-label="Lembrete">
      <Icon name={toast.icon ?? 'info'} />
      <p role="status">{toast.text}</p>
      <div class="page-notice-actions">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            class={action.main === true ? undefined : 'link'}
            onClick={() => {
              document
                .querySelector<HTMLElement>('.editor-tabs [role="tab"][aria-selected="true"]')
                ?.focus({ preventScroll: true });
              props.onDismiss(toast.id);
              void action.run();
            }}
          >
            {action.label}
          </button>
        ))}
      </div>
    </section>
  );
}
