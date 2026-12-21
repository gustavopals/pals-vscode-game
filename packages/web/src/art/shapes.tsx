/**
 * Desenho em peças: cada forma diz só o tom (1 claro, 2 médio, 3 escuro) e o caminho. A cor vem de
 * `art.css`, por classe, a partir das variáveis de `theme/themes.css`: a política de conteúdo do
 * app não aceita `style` embutido, e o mesmo desenho serve em metal, em sombra e a seco.
 */
export type Tone = 1 | 2 | 3;

/** Com `width`, a forma é um traço dessa espessura; sem ela, uma área cheia. */
export type Shape = readonly [tone: Tone, d: string, width?: number];

export function Shapes(props: { shapes: readonly Shape[] }) {
  return (
    <>
      {props.shapes.map(([tone, d, width], index) =>
        width === undefined ? (
          <path key={index} class={`art-fill-${tone}`} d={d} />
        ) : (
          <path key={index} class={`art-line art-line-${tone}`} d={d} stroke-width={width} />
        ),
      )}
    </>
  );
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Um círculo como caminho, para caber em uma `Shape`. */
export function disc(x: number, y: number, r: number): string {
  return `M${round(x - r)} ${y}a${r} ${r} 0 1 0 ${round(2 * r)} 0a${r} ${r} 0 1 0 ${round(-2 * r)} 0Z`;
}

/** Um polígono girado em torno da origem e deslocado. */
export function turned(
  points: ReadonlyArray<readonly [number, number]>,
  degrees: number,
  x = 0,
  y = 0,
): string {
  const angle = (degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return `M${points
    .map(([px, py]) => `${round(x + px * cos - py * sin)} ${round(y + px * sin + py * cos)}`)
    .join('L')}Z`;
}

/** Uma estrela de cinco pontas com raio 5, para o chefe do brasão. */
export const star = (x: number, y: number) =>
  `M${x} ${y - 5}l1.5 3.3l3.6 .4l-2.7 2.4l.8 3.6l-3.2 -1.9l-3.2 1.9l.8 -3.6l-2.7 -2.4l3.6 -.4Z`;
