const stops = (...list: readonly (readonly [number, string, number])[]) =>
  list
    .map(
      ([at, tint, opacity]) => `<stop offset="${at}" class="${tint}" stop-opacity="${opacity}"/>`,
    )
    .join('');

/**
 * As passagens de cor de uma cena. O prefixo torna os ids únicos na página: duas cenas à vista, cada
 * uma com a sua hora, não podem trocar de céu.
 */
export function gradients(prefix: string): string {
  const down = (id: string, body: string) =>
    `<linearGradient id="${prefix}-${id}" x1="0" y1="0" x2="0" y2="1">${body}</linearGradient>`;
  const round = (id: string, body: string) =>
    `<radialGradient id="${prefix}-${id}">${body}</radialGradient>`;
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
