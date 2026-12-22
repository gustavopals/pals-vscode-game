import type { ViewState } from '@lotg/protocol';
import { Component } from 'preact';

import { WorkSeal } from '../art/WorkSeal';

type Constructions = ViewState['constructions'];
type Work = NonNullable<Constructions['queues'][number]>;
type State = { queues: Constructions['queues']; done: Work | null };

const same = (a: Work, b: Work | null) =>
  b !== null && a.building === b.building && a.targetLevel === b.targetLevel;

/**
 * A obra que terminou com a aba aberta: sai da fila e, no mesmo lugar, fica o lacre dela até a
 * próxima. Quem diz que terminou é a visão: a obra não está mais em fila nenhuma **e** o edifício já
 * tem o nível dela. A obra cancelada também sai da fila, e não ganha lacre.
 */
export class FinishedWork extends Component<{ constructions: Constructions }, State> {
  override state: State = { queues: this.props.constructions.queues, done: null };

  static override getDerivedStateFromProps(
    { constructions }: { constructions: Constructions },
    { queues, done }: State,
  ): State | null {
    if (constructions.queues === queues) {
      return null;
    }
    const finished = queues.find(
      (work): work is Work =>
        work !== null &&
        !constructions.queues.some((now) => same(work, now)) &&
        (constructions.buildings ?? []).some(
          ({ id, level }) => id === work.building && level >= work.targetLevel,
        ),
    );
    return { queues: constructions.queues, done: finished ?? done };
  }

  override render(_: unknown, { done }: State) {
    return done === null ? null : (
      <li key={`${done.building}-${done.targetLevel}`} class="queue-done">
        <WorkSeal codicon="check" />
        {done.label} Nv{done.targetLevel}: obra pronta.
      </li>
    );
  }
}
