/**
 * A pena do panorama: junta formas em texto de SVG. Quem desenha diz só a classe de cor (um pigmento
 * e um tom, ver `panorama.css`), nunca uma cor. Formas vizinhas de mesma classe viram um caminho só:
 * o feudo grande tem milhares de peças e poucas centenas de elementos.
 *
 * Tudo aqui é número e texto fixo do próprio desenho; nada da visão entra no SVG como texto.
 */

export type Point = readonly [number, number];

const round = (value: number) => String(Math.round(value * 10) / 10);

/** Um caminho escrito à mão, com os números arredondados a uma casa. */
export const d = (text: TemplateStringsArray, ...values: number[]): string =>
  text.reduce((path, piece, index) => path + round(values[index - 1] ?? 0) + piece);

const paint = (ink: string) => (ink.startsWith('url(') ? `fill="${ink}"` : `class="${ink}"`);

export class Pen {
  protected readonly marks: string[] = [];
  private key = '';
  private open = '';

  protected flush(): void {
    if (this.open !== '') {
      this.marks.push(`<path ${this.key} d="${this.open}"/>`);
      this.open = '';
      this.key = '';
    }
  }

  protected add(key: string, path: string): void {
    if (key !== this.key) {
      this.flush();
      this.key = key;
    }
    this.open += path;
  }

  /** Uma área livre. Não se junta às vizinhas: o sentido do traçado abriria buracos. */
  area(path: string, ink: string, opacity = 1): this {
    this.flush();
    this.add(paint(ink) + fade(opacity), path);
    this.flush();
    return this;
  }

  /** Um polígono, sempre no mesmo sentido, para se juntar aos vizinhos sem abrir buracos. */
  poly(points: readonly Point[], ink: string, opacity = 1): this {
    const turn = points.reduce((sum, [x, y], index) => {
      const [nextX, nextY] = points[(index + 1) % points.length]!;
      return sum + x * nextY - nextX * y;
    }, 0);
    const ordered = turn < 0 ? [...points].reverse() : points;
    this.add(
      paint(ink) + fade(opacity),
      `M${ordered.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`,
    );
    return this;
  }

  rect(x: number, y: number, width: number, height: number, ink: string, opacity = 1): this {
    this.add(paint(ink) + fade(opacity), d`M${x} ${y}h${width}v${height}h${-width}Z`);
    return this;
  }

  oval(x: number, y: number, rx: number, ry: number, ink: string, opacity = 1): this {
    this.add(
      paint(ink) + fade(opacity),
      d`M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`,
    );
    return this;
  }

  disc(x: number, y: number, r: number, ink: string, opacity = 1): this {
    return this.oval(x, y, r, r, ink, opacity);
  }

  line(path: string, ink: string, width = 1, opacity = 1): this {
    this.add(`class="${ink} ln" stroke-width="${round(width)}"${fade(opacity)}`, path);
    return this;
  }

  /** Um grupo; com `move`, a classe do movimento e o ponto em que a peça se prende. */
  group(attributes: string, draw: () => void): this {
    this.flush();
    this.marks.push(`<g ${attributes}>`);
    draw();
    this.flush();
    this.marks.push('</g>');
    return this;
  }

  moving(motion: string, x: number, y: number, draw: () => void): this {
    return this.group(d`transform="translate(${x} ${y})"`, () => {
      this.group(`class="${motion}"`, draw);
    });
  }

  /** Um desenho já pronto, na ordem em que entra. */
  insert(markup: string): this {
    this.flush();
    this.marks.push(markup);
    return this;
  }

  toString(): string {
    this.flush();
    return this.marks.join('');
  }
}

/**
 * Uma multidão em poucas peças: tudo o que tem a mesma tinta vira um caminho só, na ordem em que a
 * tinta apareceu. Serve para figuras pequenas e iguais; a ordem entre vizinhas se perde.
 */
export class Batch extends Pen {
  private readonly inks = new Map<string, string>();

  protected override flush(): void {}

  protected override add(key: string, path: string): void {
    this.inks.set(key, (this.inks.get(key) ?? '') + path);
  }

  override toString(): string {
    return [...this.inks].map(([key, path]) => `<path ${key} d="${path}"/>`).join('');
  }
}

const fade = (opacity: number) => (opacity === 1 ? '' : ` opacity="${opacity}"`);

/** Acaso com semente: a mesma cena sai sempre igual. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
