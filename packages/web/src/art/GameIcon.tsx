import './gameIcon.css';

import type { VNode } from 'preact';

import { GAME_ICONS, type GameIconId } from './gameIcons';
import { ArtMode } from './mode';

const known = (id: string): id is GameIconId => Object.hasOwn(GAME_ICONS, id);

/** As peças de cada desenho são sempre as mesmas: feitas uma vez, valem para todas as linhas. */
const bodies = new Map<GameIconId, VNode>();

function bodyOf(id: GameIconId): VNode {
  let body = bodies.get(id);
  if (body === undefined) {
    const { art, turn } = GAME_ICONS[id];
    body = (
      <g transform={turn === 0 ? undefined : `rotate(${turn} 12 12)`}>
        {art.split('|').map((piece, index) => (
          <path key={index} class={`gi-${piece[0]}`} d={piece.slice(1)} />
        ))}
      </g>
    );
    bodies.set(id, body);
  }
  return body;
}

/**
 * Um ícone do jogo, pelo identificador que a visão traz (`food`, `smithy`, `archer`, `winter`…).
 * O que esta versão não conhece ganha o escudo de reserva. É decoração: quem fala é o texto ao
 * lado; onde não houver texto, `label` dá o nome.
 *
 * No modo discreto não há desenho: vale o codicon do lugar (`codicon`), ou nada, se ali não havia.
 */
export function GameIcon(props: { id: string; codicon?: string | undefined; label?: string }) {
  const { label } = props;
  const spoken =
    label === undefined
      ? ({ 'aria-hidden': 'true' } as const)
      : ({ role: 'img', 'aria-label': label } as const);
  return (
    <ArtMode.Consumer>
      {(art) => {
        if (!art) {
          return props.codicon === undefined ? null : (
            <span class={`codicon codicon-${props.codicon}`} {...spoken} />
          );
        }
        const id = known(props.id) ? props.id : 'reserve';
        return (
          <svg
            class={`gi gi-${GAME_ICONS[id].tint}`}
            viewBox="0 0 24 24"
            data-icon={props.id}
            focusable="false"
            {...spoken}
          >
            {bodyOf(id)}
          </svg>
        );
      }}
    </ArtMode.Consumer>
  );
}
