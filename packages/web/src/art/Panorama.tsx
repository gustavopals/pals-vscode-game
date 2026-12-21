import './panorama/panorama.css';

import { Component } from 'preact';

import { FALL_HEIGHT } from './panorama/nature';
import { drawScene, panoramaKey } from './panorama/scene';
import type { PanoramaProps, Scene } from './panorama/types';

/** As últimas cenas desenhadas: ir de Hoje ao Feudo e voltar não desenha nada de novo. */
const drawn = new Map<string, Scene>();
const KEPT = 4;

export function sceneOf(props: PanoramaProps): Scene {
  const key = panoramaKey(props);
  const kept = drawn.get(key);
  if (kept !== undefined) {
    return kept;
  }
  const scene = drawScene(props);
  drawn.set(key, scene);
  if (drawn.size > KEPT) {
    drawn.delete(drawn.keys().next().value!);
  }
  return scene;
}

/** O pedaço da cena que cada versão mostra; a baixa corta o céu e o primeiro plano. */
const VIEW_BOX = {
  full: `0 76 1200 ${FALL_HEIGHT.full}`,
  low: `0 104 1200 ${FALL_HEIGHT.low}`,
} as const;

const stops = (...list: readonly (readonly [number, string, number])[]) =>
  list
    .map(
      ([at, tint, opacity]) => `<stop offset="${at}" class="${tint}" stop-opacity="${opacity}"/>`,
    )
    .join('');

function gradients(size: PanoramaProps['size']): string {
  const down = (id: string, body: string) =>
    `<linearGradient id="pan-${size}-${id}" x1="0" y1="0" x2="0" y2="1">${body}</linearGradient>`;
  const round = (id: string, body: string) =>
    `<radialGradient id="pan-${size}-${id}">${body}</radialGradient>`;
  return [
    '<defs>',
    down('s', stops([0, 'st-sky1', 1], [0.6, 'st-sky2', 1], [1, 'st-sky3', 1])),
    down('r', stops([0, 'st-dread1', 0.4], [0.35, 'st-dread1', 0.3], [0.62, 'st-dread2', 0.6])),
    round('g', stops([0, 'st-orb', 0.8], [0.2, 'st-orb', 0.34], [0.5, 'st-orb', 0.1], [1, 'st-orb', 0])), // prettier-ignore
    round('f', stops([0, 'st-lamp', 0.85], [0.35, 'st-fire', 0.34], [1, 'st-fire', 0])),
    down('h', stops([0, 'st-haze', 0], [1, 'st-haze', 0.75])),
    down('w', stops([0, 'st-water1', 1], [1, 'st-water2', 1])),
    down('k', stops([0, 'st-smoke', 0], [1, 'st-smoke', 0.62])),
    down('b', stops([0, 'st-soot', 0], [1, 'st-soot', 0.8])),
    down('v', stops([0, 'st-verge', 0], [1, 'st-verge', 0.55])),
    '</defs>',
  ].join('');
}

/**
 * O panorama do feudo (roadmap da v0.6, §5.4; V6B-T2). Enfeite para quem lê com a tela: o que ele
 * mostra está em texto ao lado (`components/FiefPanorama.tsx`).
 *
 * A cena só é refeita quando a chave muda (estação, hora, situação, níveis, obras, danos), nunca no
 * tique do relógio. Cada folha é um SVG próprio: a de baixo fica parada e guardada pelo navegador,
 * e o movimento repinta só as peças que se mexem.
 */
export class Panorama extends Component<PanoramaProps> {
  override shouldComponentUpdate(next: PanoramaProps): boolean {
    return panoramaKey(next) !== panoramaKey(this.props);
  }

  override render(props: PanoramaProps) {
    const scene = sceneOf(props);
    const { size, season, hour, mood } = props;
    const sheet = (name: string, body: string, falls = false) => (
      <svg
        class={`pan-sheet pan-${name}`}
        viewBox={falls ? `0 0 1200 ${2 * FALL_HEIGHT[size]}` : VIEW_BOX[size]}
        // O que cai estica com a folha: a emenda entre as duas metades não pode aparecer.
        preserveAspectRatio={falls ? 'none' : 'xMidYMax slice'}
        focusable="false"
        dangerouslySetInnerHTML={{ __html: body }}
      />
    );
    return (
      <div class={`art pan pan-${size} pan-${season} pan-${hour} pan-${mood}`} aria-hidden="true">
        {sheet('sky', gradients(size) + scene.sky)}
        {sheet('clouds', scene.clouds)}
        {sheet('land', scene.land)}
        {sheet('live', scene.live)}
        {scene.fall === '' ? null : sheet('fall', scene.fall, true)}
      </div>
    );
  }
}
