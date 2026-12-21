import { d, Pen, type Point, seeded } from '../panorama/pen';

/** As tintas da carta (`map.css`): um pigmento e um tom. A luz vem sempre da direita. */
export const flat = (pigment: string) => `m-${pigment}`;
export const dark = (pigment: string) => `m-${pigment} ts`;
export const lit = (pigment: string) => `m-${pigment} tl`;

/** O acaso de um hexágono sai só da posição: nem a ordem nem a vizinhança mudam o desenho. */
export const luckOf = (q: number, r: number, salt = 0): (() => number) =>
  seeded(Math.imul(q + 17, 73856093) ^ Math.imul(r + 31, 19349663) ^ Math.imul(salt + 1, 83492791));

/** A pena presa ao centro de um hexágono: todo desenho é escrito como se o centro fosse 0,0. */
export class Brush {
  /** Metade dos hexágonos sai espelhada: a composição muda, a luz não. */
  readonly side: 1 | -1;
  constructor(
    readonly pen: Pen,
    readonly x: number,
    readonly y: number,
    readonly luck: () => number,
  ) {
    this.side = luck() < 0.5 ? -1 : 1;
  }

  /** Um número em torno de zero, até `reach` para cada lado. */
  drift(reach: number): number {
    return (this.luck() * 2 - 1) * reach;
  }

  poly(points: readonly Point[], ink: string, opacity = 1): this {
    this.pen.poly(
      points.map(([x, y]) => [x + this.x, y + this.y] as const),
      ink,
      opacity,
    );
    return this;
  }

  box(x: number, y: number, w: number, h: number, ink: string): this {
    this.pen.rect(this.x + x, this.y + y, w, h, ink);
    return this;
  }

  oval(x: number, y: number, rx: number, ry: number, ink: string, opacity = 1): this {
    this.pen.oval(this.x + x, this.y + y, rx, ry, ink, opacity);
    return this;
  }

  /** Um traço que começa em x,y; o resto do caminho é relativo. */
  line(x: number, y: number, path: string, ink: string, width = 1): this {
    this.pen.line(d`M${this.x + x} ${this.y + y}` + path, ink, width);
    return this;
  }

  /** Uma área que começa em x,y; o resto do caminho é relativo. */
  area(x: number, y: number, path: string, ink: string, opacity = 1): this {
    this.pen.area(d`M${this.x + x} ${this.y + y}` + path + 'Z', ink, opacity);
    return this;
  }

  /** A sombra no chão, caída para a esquerda. */
  cast(x: number, y: number, w: number): this {
    return this.oval(x - w * 0.18, y, w, w * 0.24, 'm-cast', 0.3);
  }
}
