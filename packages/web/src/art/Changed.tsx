import './feedback.css';

import { Component, type ComponentChildren } from 'preact';

type State = { value: number; turn: number; rose: boolean };

/**
 * Um número da visão que, ao mudar, acende de leve por um instante (`feedback.css`). Na primeira vez
 * que aparece ele fica quieto: só a mudança que chega com a tela aberta é novidade.
 */
export class Changed extends Component<{ value: number; children?: ComponentChildren }, State> {
  override state: State = { value: this.props.value, turn: 0, rose: false };

  static override getDerivedStateFromProps(props: { value: number }, state: State): State | null {
    return props.value === state.value
      ? null
      : { value: props.value, turn: state.turn + 1, rose: props.value > state.value };
  }

  override render(props: { value: number; children?: ComponentChildren }, { turn, rose }: State) {
    return turn === 0 ? (
      <>{props.children}</>
    ) : (
      // A chave nova refaz o trecho, e a animação recomeça a cada mudança.
      <span key={turn} class={rose ? 'changed changed-up' : 'changed changed-down'}>
        {props.children}
      </span>
    );
  }
}
