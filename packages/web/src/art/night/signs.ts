import { glowing, half, type Kit, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import type { YearSign } from '../years/types';
import { at } from '../years/kit';
import { mule, stake, well } from './nightCast';

/** O que a primeira noite e os portões deixam no panorama. Quem traduz a visão é `ui/night.ts`. */
export type NightState = {
  /** Onde a estaca foi batida. */
  stake: 'well' | 'road' | null;
  /** O que a visita deixou ao lado dela. */
  visitor: string | null;
  /** A luz do mato: acesa sem dono, ou a de quem mora lá. */
  light: 'unknown' | 'brigida' | null;
  /** Os portões estão com a tranca passada. */
  closed: boolean;
};

export const nightKey = ({ stake: place, visitor, light: lamp, closed }: NightState): string =>
  [place, visitor, lamp, closed].join();

/** Uma pessoa miúda, do porte da gente do caminho. */
function person(kit: Kit, x: number, y: number, robe: string, hat: string): void {
  kit.land
    .area(`M${x - 3} ${y}l.9 -9q2.100 -1.900 4.200 0l.9 9Z`, plain(robe))
    .area(`M${x + 0.4} ${y}v-10q1.200 .100 1.700 1l.9 9Z`, half(robe))
    .disc(x, y - 11.6, 2.3, plain('skin'))
    .area(`M${x - 2.8} ${y - 11.6}q2.800 -5.400 5.600 0Z`, plain(hat));
}

/** A luz no mato, à esquerda do feudo: um grupo de pinheiros, a chama e, com dona, a casa e os cortiços. */
function lampInTheWoods(kit: Kit, owner: boolean): void {
  const { land } = kit;
  const [x, y] = [392, 282];
  const dark = kit.torches;
  for (const [dx, dy, s] of [[-24, -8, 0.8], [-10, -11, 0.95], [8, -11, 0.85], [22, -7, 0.75]] as const) conifer(kit, x + dx, y + dy, s, 1);
  kit.glow(x, y - 4, dark ? 34 : 15, dark ? 1 : 0.8);
  if (owner) {
    land
      .area(`M${x - 9} ${y + 3}v-9l9 -7l9 7v9Z`, half('wood')).area(`M${x - 11.500} ${y - 5}l11.500 -9l11.500 9l-2 1.600l-9.500 -7.400l-9.500 7.400Z`, plain(kit.winter ? 'snowroof' : 'thatch'))
      .rect(x - 3, y - 6, 6, 5.6, glowing('lamp')).line(`M${x} ${y - 6}v5.600M${x - 3} ${y - 3.2}h6`, shade('dark'), 0.8);
    for (const dx of [-17, 15]) land.area(`M${x + dx - 3.4} ${y + 5}q-.6 -7 3.400 -7.400q4 .4 3.400 7.400Z`, plain('straw')).line(`M${x + dx - 3.4} ${y + 2.4}h6.800M${x + dx - 2.800} ${y}h5.600`, shade('straw'), 0.7);
  } else {
    land.area(`M${x} ${y - 10}q4 5.400 0 10q-4 -4.600 0 -10Z`, glowing('fire')).area(`M${x} ${y - 6.6}q2.200 3.200 0 5.600q-2.200 -2.400 0 -5.600Z`, glowing('lamp'));
  }
  if (dark) kit.glow(x, y - 4, 11);
  for (const [dx, dy, s] of [[-31, 6, 0.95], [32, 5, 0.85]] as const) conifer(kit, x + dx, y + dy, s, 0);
} // prettier-ignore

/** A estaca, no lugar escolhido, e o que a visita deixou. */
function firstStake(kit: Kit, place: 'well' | 'road', visitor: string | null): void {
  const { land } = kit;
  if (place === 'well') {
    at(kit, 652, 322, 0.3, () => well(kit));
    at(kit, 671, 327, 0.34, () => stake(kit));
    if (visitor === 'bench') {
      land.rect(676, 324, 20, 2.4, light('log')).rect(676, 326, 20, 1, half('log')).line('M678.500 327v5M693.500 327v5', shade('wood'), 1.6);
      person(kit, 686, 326, 'wine', 'gold');
      land.rect(683, 324.5, 6, 6, plain('wine'));
    } else if (visitor === 'queue') {
      // Otília e o segundo, de braços cruzados, e os outros atrás.
      [['wine', 'gold'], ['green', 'barn'], ['blue', 'ink'], ['purple', 'thatch']].forEach(([robe, hat], i) => person(kit, 681 + i * 7.6, 332 - i * 0.6, robe!, hat!));
    }
    return;
  }
  at(kit, 598, 336, 0.34, () => stake(kit, visitor === null ? 62 : null));
  if (visitor === 'pennant') {
    land.line('M599 312V290', half('wood'), 1.4).area('M599.600 290Q605 288 609 290.500T617 293Q611 295 608 296T599.600 297.600Z', plain('blue')).area('M599.600 295.600Q605 296 609 294T617 293Q611 295 608 296T599.600 297.600Z', plain('gold'));
    at(kit, 574, 341, 0.29, () => mule(kit, -24));
  } else if (visitor === 'mule') {
    at(kit, 574, 341, 0.29, () => mule(kit, 0));
  }
} // prettier-ignore

/** A tranca passada e o vigia que fica com a chave. */
function closedGates(kit: Kit): void {
  const { land } = kit;
  const level = kit.level('palisade');
  if (level >= 3) {
    land
      .area('M590.500 301.500v-17.500q9.500 -10.500 19 0v17.500Z', plain('log')).area('M600 279.300q5 .4 9.500 4.700v17.500H600Z', half('log'))
      .line('M600 279.500v22M595 282v19.500M605 282v19.500', shade('dark'), 0.9)
      .line('M591 288h18M591 298h18', shade('steel'), 1.4);
  } else {
    // Sem porta de pedra, a cancela: dois mourões e as tábuas.
    land.rect(581, 279, 4, 24, half('wood')).rect(615, 279, 4, 24, half('wood')).rect(585, 284, 30, 18, plain('log')).line('M591 284v18M597 284v18M603 284v18M609 284v18', shade('log'), 0.9).line('M585 301.500L615 284.500', half('wood'), 2);
  }
  // A tranca, de ponta a ponta.
  land.rect(585, 291, 30, 4, light('log')).rect(585, 294, 30, 1.2, shade('log'));
  // O vigia, na frente, à luz da lanterna dele, com a chave no ombro.
  land.oval(613, 316, 9, 1.8, shade('ink'), 0.35);
  if (kit.torches) {
    kit.glow(616, 304, 30);
  }
  land.group('class="by-candle"', () => {
    at(kit, 613, 316, 1.35, () => person(kit, 0, 0, 'blue', 'steel'));
    land
      .line('M618 309L627 291', plain('gold'), 2.8)
      .line('M620.500 304l4.400 2M622.400 300.200l4 1.800', plain('gold'), 2.4)
      .disc(628.4, 288, 4.8, plain('gold'))
      .disc(628.4, 288, 2, shade('ink'))
      .disc(618, 309, 2, plain('skin'));
  });
  if (kit.torches) {
    kit.flame(583, 280, 0.45);
  }
} // prettier-ignore

/** O sinal inteiro, com a chave dele. Não gasta o acaso da cena: o resto fica no mesmo lugar. */
export const nightSign = (state: NightState): YearSign => ({
  id: nightKey(state),
  back(kit) {
    if (state.light !== null) {
      lampInTheWoods(kit, state.light === 'brigida');
    }
  },
  front(kit) {
    if (state.stake !== null) {
      firstStake(kit, state.stake, state.visitor);
    }
    if (state.closed && !kit.siege) {
      closedGates(kit);
    }
  },
});
