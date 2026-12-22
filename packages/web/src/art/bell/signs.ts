import type { Kit } from '../panorama/kit';
import { light } from '../panorama/kit';
import { d } from '../panorama/pen';
import { boat, islet, lantern, mark, person } from './marks';
import type { BellMark, LakeSigns } from './types';

/** Onde cada marca fica no lago do panorama: x, y do pé e a escala. */
const SEATS: Record<BellMark, readonly [number, number, number]> = {
  gate: [903, 274, 0.25],
  belfry: [812, 285, 0.29],
  raft: [810, 264, 0.24],
  ducks: [768, 289, 0.24],
  silentTower: [762, 289, 0.25],
  receipts: [764, 291, 0.27],
};

/**
 * Os sinais do lago visto do feudo. Só entram as peças que já chegaram, e antes do final elas são as
 * mesmas em toda partida. No inverno o lago é gelo: ele não faz argolas nem leva barco.
 */
export function lakeSigns(kit: Kit, signs: LakeSigns): void {
  const { live, winter } = kit;
  // O que está na água cobre o reflexo da lua, que é da folha de cima.
  const water = Object.create(kit, { land: { value: live } }) as Kit;
  if (signs.islet) {
    islet(water, 858, 252, 0.22);
  }
  if (signs.boat && !winter) {
    boat(water, signs.marks.includes('raft') ? 868 : 846, 272, 0.28);
  }
  if (signs.rings) {
    if (!winter) {
      [5, 11, 18, 26].forEach((r, i) => {
        live.group(`class="pan-glint g${i % 3}"`, () =>
          live.line(
            d`M${806 - r} 260a${r} ${r * 0.2} 0 1 0 ${2 * r} 0a${r} ${r * 0.2} 0 1 0 ${-2 * r} 0`,
            'p-orb tw',
            1.4 - i * 0.2,
            Math.round((0.95 - i * 0.17) * 100) / 100,
          ),
        );
      });
    }
    person(kit, 780, 287, 0.3, 'wine');
    lantern(kit, 786, 278, 0.34);
  }
  if (signs.marks.includes('gate')) {
    // O caminho de pedras, da comporta até a ilhota.
    for (let i = 0; i < 5; i++) {
      live.oval(883 - i * 3, 268 - i * 2.6, 2.4 - i * 0.2, 1, light('rock'));
    }
  }
  if (signs.marks.includes('raft')) {
    live.line('M793 263Q775 270 758 270M828 263Q870 268 930 247', light('straw'), 0.9);
  }
  for (const name of signs.marks) {
    mark(name === 'gate' || name === 'raft' ? water : kit, name, ...SEATS[name]);
  }
}

export const lakeSignsKey = (signs: LakeSigns | undefined): string =>
  signs === undefined ? '' : `${signs.rings} ${signs.islet} ${signs.boat} ${signs.marks.join(' ')}`;
