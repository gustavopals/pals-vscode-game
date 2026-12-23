import type { ViewState } from '@lotg/protocol';
import { Component } from 'preact';

import { WorkSeal } from '../art/WorkSeal';
import { OBJECTIVE_DONE_ICON } from '../ui/objectives';

type Objectives = ViewState['objectives'];
type State = { objectives: Objectives; done: Objectives };

/**
 * O objetivo cumprido com o painel à vista: em vez de a linha sumir calada, a ordem dele vira um
 * bilhete lacrado, com o prêmio, até o próximo se cumprir. Quem diz que se cumpriu é a visão: estava
 * em aberto na leitura anterior e chegou cumprido nesta.
 */
export class ObjectiveCheer extends Component<{ objectives: Objectives }, State> {
  override state: State = { objectives: this.props.objectives, done: [] };

  static override getDerivedStateFromProps(
    { objectives }: { objectives: Objectives },
    before: State,
  ): State | null {
    if (objectives === before.objectives) {
      return null;
    }
    const open = new Set(
      before.objectives.filter(({ status }) => status === 'active').map(({ id }) => id),
    );
    const done = objectives.filter(({ id, status }) => status === 'completed' && open.has(id));
    return { objectives, done: done.length === 0 ? before.done : done };
  }

  override render(_: unknown, { done }: State) {
    // A região existe antes do bilhete: é o que faz o leitor de tela anunciá-lo.
    return (
      <div class="objective-cheers" role="status">
        {done.map((objective) => (
          <p key={objective.id} class="objective-cheer">
            <WorkSeal codicon={OBJECTIVE_DONE_ICON} />
            <span>
              <strong>{objective.title}</strong>
              <span class="objective-prize">Cumprido: {objective.reward}.</span>
            </span>
          </p>
        ))}
      </div>
    );
  }
}
