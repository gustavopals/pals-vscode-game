import type { ViewState } from '@lotg/protocol';

import { AcademyPanel } from '../components/AcademyPanel';
import type { Actions } from '../components/actions';
import { OfflineBanner } from '../components/Banners';
import { Header } from '../components/Header';
import { Icon } from '../components/shared';

/**
 * A aba Academia (V7D-T3): existe a partir do ano em que a casa abre. Sem ligação fica em modo
 * leitura, como as outras.
 */
export function AcademyTab(props: {
  view: ViewState;
  elapsed: number;
  online: boolean;
  retryInSeconds: number | null;
  /** As ordens a caminho do servidor (`controller.guildOrders`). */
  busy: ReadonlySet<string>;
  /** As chamas da sala se mexem. */
  motion: boolean;
  actions: Actions;
}) {
  const { view, elapsed, actions } = props;
  return (
    <div class="panel">
      <Header view={view} elapsed={elapsed} />
      <OfflineBanner
        online={props.online}
        retryInSeconds={props.retryInSeconds}
        actions={actions}
      />
      {props.online ? null : (
        <p class="council-stale">
          <Icon name="debug-disconnect" /> Sem ligação com o reino: a Academia é a do último estado
          conhecido do feudo. Dá para ler; para pedir uma lição, é preciso a ligação.
        </p>
      )}
      {view.academy === undefined ? null : (
        <AcademyPanel
          academy={view.academy}
          season={view.calendar.season}
          elapsed={elapsed}
          disabled={!props.online}
          busy={props.busy}
          motion={props.motion}
          actions={actions}
        />
      )}
    </div>
  );
}
