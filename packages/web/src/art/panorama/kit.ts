import { Pen, seeded } from './pen';
import type { PanoramaProps } from './types';

/**
 * As tintas: cada função devolve a classe de um pigmento em um tom. A luz da hora, a bruma da
 * distância (`depth`, de 0 a 5) e a estação entram em `panorama.css`, por variáveis.
 */
export const plain = (pigment: string, depth = 0) => `p-${pigment}${haze(depth)}`;
export const shade = (pigment: string, depth = 0) => `p-${pigment} ts${haze(depth)}`;
export const half = (pigment: string, depth = 0) => `p-${pigment} tm${haze(depth)}`;
export const light = (pigment: string, depth = 0) => `p-${pigment} tl${haze(depth)}`;
/** O que tem luz própria (fogo, janela acesa): a hora não o escurece. */
export const glowing = (pigment: string) => `p-${pigment} tw`;
const haze = (depth: number) => (depth === 0 ? '' : ` h${depth}`);

/** Os campos de brasão que têm tinta aqui. */
const FIELDS = ['azure', 'gules', 'vert', 'sable', 'purpure'];

/** O material de uma cena: as camadas, a luz e o que muda em cada desenho. */
export class Kit {
  /** O que fica parado, e o que se mexe por cima dele. */
  readonly land = new Pen();
  readonly live = new Pen();
  readonly random = seeded(20261221);
  readonly winter: boolean;
  readonly siege: boolean;
  readonly famine: boolean;
  readonly night: boolean;
  /** De que lado vem a luz: 1 da direita, -1 da esquerda (o amanhecer). */
  readonly sun: 1 | -1;
  /** Janelas acesas, e fogos e lanternas à vista. */
  readonly windows: boolean;
  readonly torches: boolean;
  /** As cores do feudo; um nome desconhecido cai no azul e ouro. */
  readonly field: string;
  readonly metal: string;

  constructor(readonly props: PanoramaProps) {
    this.winter = props.season === 'winter';
    this.siege = props.mood === 'siege';
    this.famine = props.mood === 'famine';
    this.night = props.hour === 'night';
    this.sun = props.hour === 'dawn' ? -1 : 1;
    this.field = FIELDS.includes(props.banner.field) ? props.banner.field : 'azure';
    this.metal = props.banner.metal === 'silver' ? 'argent' : 'gold';
    this.windows = props.hour !== 'day';
    this.torches = this.siege || props.hour === 'dusk' || props.hour === 'night';
  }

  level(building: string): number {
    return this.props.levels[building] ?? 0;
  }

  url(name: string): string {
    return `url(#pan-${this.props.size}-${name})`;
  }

  /** A face esquerda e a face direita de um volume, conforme o lado da luz. */
  left(pigment: string, depth = 0): string {
    return this.sun < 0 ? light(pigment, depth) : shade(pigment, depth);
  }
  right(pigment: string, depth = 0): string {
    return this.sun < 0 ? shade(pigment, depth) : light(pigment, depth);
  }

  /** O clarão de um fogo ou de uma lanterna. */
  glow(x: number, y: number, r: number, opacity = 1): void {
    this.land.disc(x, y, r, this.url('f'), opacity);
  }

  flame(x: number, y: number, s: number): void {
    this.glow(x, y - 5 * s, 24 * s);
    this.live.moving('pan-flame', x, y, () => {
      this.live
        .area(
          p(s, 'M-4 0q-2 -8 4 -14q0 5 3 6q4 4 1 8Z'),
          glowing('fire'),
        )
        .area(p(s, 'M-1.600 0q0 -5 2.400 -8q2.600 4 1 8Z'), glowing('lamp')); // prettier-ignore
    });
  }

  smoke(x: number, y: number, s: number, dark = false, opacity = 1): void {
    this.live.moving('pan-smoke', x, y, () => {
      this.live.area(
        p(s, 'M-1.5 0C-5 -12 6 -20 1 -34C-3 -46 9 -54 12 -70C20 -52 13 -42 11 -32C14 -18 3 -12 1.5 0Z'),
        this.url(dark ? 'b' : 'k'),
        opacity,
      ); // prettier-ignore
    });
  }

  flag(x: number, y: number, pigment: string, s = 1): void {
    this.land.line(p(1, `M${r(x)} ${r(y + 2)}V${r(y - 19 * s)}`), shade('dark'), 1.3 * s);
    this.live.moving('pan-flag', x, y - 19 * s, () => {
      if (this.famine) {
        // Sem vento e sem ânimo: a bandeira cai ao longo do mastro.
        this.live.area(p(s, 'M0 0q3 6 1.500 13l2.500 -1q2 -7 0 -11Z'), plain(pigment));
        return;
      }
      this.live
        .area(p(s, 'M0 0C6 -3 10 3 18 0L15 4.600L18 9C10 12 6 6 0 9.500Z'), plain(pigment))
        .area(p(s, 'M0 3.4C6 .6 10 6 16 3L15 4.600L16 6C10 9 6 3 0 6.200Z'), plain(this.metal));
    });
  }
}

const r = (value: number) => Math.round(value * 10) / 10;

/** Um caminho relativo à origem, ampliado: os comandos em arco não são aceitos. */
export const p = (scale: number, path: string): string =>
  scale === 1 ? path : path.replace(/-?\d*\.?\d+/g, (value) => String(r(Number(value) * scale)));
