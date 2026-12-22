import { wallLine } from './buildings';
import { glowing, type Kit, light, plain, shade } from './kit';
import { d, type Pen } from './pen';

/*
 * Os encantos: detalhes que só aparecem na sua hora, para quem olha a cena com calma. Todos saem da
 * estação, da hora ou da visão, e nenhum conta algo que o texto não conte.
 */

const at = (pen: Pen, x: number, y: number, s: number, draw: () => void, opacity = 1) =>
  pen.group(`transform="translate(${x} ${y}) scale(${s})" opacity="${opacity}"`, draw);

/** A fase cheia, de oito: 0 é a lua nova, 2 o quarto crescente, 4 a cheia, 6 o quarto minguante. */
export const FULL_MOON = 4;

/**
 * A lua na fase do céu. A parte acesa é um meio disco fechado pela linha da sombra, uma elipse que
 * encolhe e troca de lado. A crescente acende pela esquerda, como se vê do hemisfério sul.
 */
export function moon(pen: Pen, x: number, y: number, r: number, phase: number): void {
  if (phase === FULL_MOON) {
    pen
      .disc(x, y, r, 'p-orb tw')
      .disc(x - 5, y - 3, 3, 'p-crater tw')
      .disc(x + 6, y + 5, 2.2, 'p-crater tw')
      .disc(x + 4, y - 7, 1.5, 'p-crater tw');
    return;
  }
  // O disco apagado: na lua nova é só ele, quase nada.
  pen.disc(x, y, r, 'p-orb tw', 0.14);
  if (phase === 0) {
    return;
  }
  const waxing = phase < FULL_MOON;
  const lit = waxing ? phase : 8 - phase;
  const limb = waxing ? 0 : 1;
  const bend = r * Math.abs(Math.cos((lit * Math.PI) / 4));
  const shadow = lit < 2 ? 1 - limb : limb;
  pen.area(
    d`M${x} ${y - r}A${r} ${r} 0 0 ${limb} ${x} ${y + r}A${Math.max(bend, 0.1)} ${r} 0 0 ${shadow} ${x} ${y - r}Z`,
    'p-orb tw',
  );
}

/** Em noite de lua cheia, um lobo uiva no alto da encosta. */
function wolf({ land }: Kit): void {
  at(land, 1036, 243, 0.3, () =>
    land.area(
      'M-22 0V-15Q-24 -26 -13 -27L-2 -29Q4 -35 6 -42L12 -58L15 -52L24 -61L20 -46Q20 -36 14 -28L13 0H8L6 -16L-9 -14L-13 0H-17L-15 -12L-18 0ZM-20 -20Q-34 -18 -36 -6Q-26 -8 -20 -13Z',
      shade('ink'),
    ),
  );
}

/** O inverno em paz: o guarda de neve, com o elmo de abóbora e a lança. */
function snowman({ land }: Kit): void {
  at(land, 652, 350, 0.36, () =>
    land
      .oval(2, 0, 32, 5, shade('near'), 0.8)
      .disc(0, -19, 21, light('snow'))
      .disc(0, -49, 15, light('snow'))
      .area('M4 -40A21 21 0 0 1 4 2Q20 -18 4 -40Z', shade('snow'), 0.45)
      .area('M-17 -53Q-19 -75 0 -75Q19 -75 17 -53Q8 -59 0 -55Q-8 -59 -17 -53Z', plain('fire'))
      .line('M0 -74V-57M-9 -72Q-12 -64 -11 -57M9 -72Q12 -64 11 -57', shade('red'), 2)
      .rect(-2.5, -81, 5, 7, shade('green'))
      .disc(-5, -49, 2, shade('ink'))
      .disc(5, -49, 2, shade('ink'))
      .poly([[0, -46], [-15, -42], [0, -41]], plain('fire'))
      .line('M-12 -36Q0 -30 12 -36', plain('red'), 6)
      .line('M18 -24L36 -36M32 2V-84', shade('wood'), 4)
      .poly([[27, -83], [32, -98], [37, -83]], plain('steel')),
  ); // prettier-ignore
}

/** A primavera em paz: o ninho da cegonha na chaminé de uma casa que existe desde o começo. */
function stork({ land }: Kit): void {
  at(land, 429.5, 322, 0.3, () =>
    land
      .area('M-24 0Q0 13 24 0L18 -10H-18Z', shade('dark'))
      .line('M-24 -4L24 -7M-22 1L20 -4', plain('wood'), 3)
      .line('M-4 -10V-24M5 -10V-24', plain('warpaint'), 3.5)
      .area('M-28 -26Q-14 -44 8 -40Q22 -48 22 -64L30 -64Q32 -40 14 -27Q-8 -14 -28 -26Z', light('cloth'))
      .area('M-31 -24Q-14 -34 4 -27Q-12 -17 -31 -24Z', shade('ink'))
      .disc(26, -64, 7, light('cloth'))
      .area('M31 -68L56 -61L31 -60Z', plain('fire')),
  ); // prettier-ignore
}

/** De noite, sem a Horda à porta, uma raposa atravessa a ponte. */
function fox({ land }: Kit): void {
  at(land, 916, 327, 0.36, () =>
    land
      .line('M-17 -10L-23 0M-11 -10L-8 0M12 -10L8 0M17 -10L23 0', shade('dark'), 4)
      .area('M-20 -22Q0 -28 18 -23Q24 -18 20 -9Q0 -5 -20 -9Q-25 -16 -20 -22Z', glowing('fire'))
      .area('M-19 -20Q-36 -30 -52 -18Q-40 -8 -20 -12Z', glowing('fire'))
      .area('M-42 -24Q-50 -22 -54 -17Q-47 -13 -41 -13Q-45 -18 -42 -24Z', light('cloth'))
      .area('M14 -22L18 -40L24 -32L31 -39L32 -28L44 -20Q34 -13 24 -14Z', glowing('fire'))
      .area('M28 -19L44 -20Q35 -13 26 -14Z', light('cloth')),
    0.82,
  ); // prettier-ignore
}

/**
 * As velas do Rescaldo: ardem diante da Capela enquanto ele dura, se houve mortos. Ficam no chão, ao
 * pé da muralha, porque ela pode estar de madeira, de pedra ou no chão.
 */
export function candles(kit: Kit): void {
  if (kit.props.mourning !== true || kit.level('chapel') === 0) {
    return;
  }
  kit.glow(690, 290, 30, 0.7);
  [672, 679, 686, 693, 700, 707].forEach((x, i) => {
    const y = wallLine(x) + 7 + (i % 2) * 2.4;
    const height = 5 + ((i * 2) % 3);
    kit.land.rect(x - 1.2, y - height, 2.4, height, light('cloth'));
    kit.flame(x, y - height + 0.5, 0.28);
  });
}

/** O que entra depois das casas, conforme a estação e a hora. */
export function charms(kit: Kit): void {
  const { mood, season, moon: phase = FULL_MOON } = kit.props;
  if (kit.night && mood !== 'siege') {
    fox(kit);
    if (phase === FULL_MOON) {
      wolf(kit);
    }
  }
  if (mood !== 'peace') {
    return;
  }
  if (season === 'winter') {
    snowman(kit);
  }
  if (season === 'spring' && kit.level('housing') > 0) {
    stork(kit);
  }
}
