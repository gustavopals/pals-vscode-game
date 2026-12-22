import { gradients } from '../panorama/gradients';
import { plain } from '../panorama/kit';
import { conifer, mountain } from '../panorama/nature';
import { beast, eyes, type Fighter, mob, raider, siegeTower, standard } from './horde';
import { flakes, heaven, SiegeKit } from './kit';
import type { Standard } from './types';

export type WaveNumber = 1 | 2 | 3;
export type MedalDrawing = { look: string; body: string; standard: Standard | null; fall: string };

/**
 * A estampa de cada onda, no arco ao lado do nome dela. São três, sempre iguais, tiradas do título
 * público: não mudam com os presságios, com a Torre nem com o que a Horda traz de verdade.
 */
export function drawMedal(wave: WaveNumber): MedalDrawing {
  const hour = wave === 1 ? 'dusk' : 'night';
  const kit = new SiegeKit(`wave-${wave}`, { season: 'winter', hour, mood: 'siege' }, {}, true);
  const { land } = kit;
  const look = { width: 240, height: 300, horizon: 300 };
  if (wave === 3) {
    land.rect(0, 0, 240, 300, kit.url('s'));
  } else {
    heaven(kit, look, wave === 1 ? [60, 128, 18] : [160, 84, 34]);
  }
  land.rect(0, 0, 240, 240, kit.url('r'), 0.9);
  mountain(kit, [58, 118, 92], 204, 'range', 5, 0.6);
  mountain(kit, [180, 104, 100], 204, 'range', 5, 0.6);
  land
    .rect(0, 150, 240, 56, kit.url('h'), 0.8)
    .area('M0 206Q120 192 240 204V300H0Z', plain('near'));
  let held: Standard | null = null;
  if (wave === 1) {
    mob(
      kit,
      [26, 66, 108, 150, 196, 224].map((x, i): Fighter => [
        x,
        216 + (i % 2) * 6,
        0.62,
        (i + 1) % 5,
      ]),
    );
    raider(kit, 58, 296, 1.72, 4);
    raider(kit, 184, 300, 1.9, 0);
    raider(kit, 122, 306, 2.05, 2);
  } else if (wave === 2) {
    conifer(kit, 10, 230, 3.4);
    conifer(kit, 232, 232, 3.6);
    eyes(kit, 22, 206, 1.1);
    eyes(kit, 216, 196, 1);
    beast(kit, 66, 226, 0.7, 1, false);
    beast(kit, 182, 230, 0.66, -1, true);
    beast(kit, 116, 288, 2, 1, false);
  } else {
    const sea = Array.from({ length: 26 }, (_, i): Fighter => [(i * 47) % 240, 208 + i, 0.4 + i * 0.012, i % 5]); // prettier-ignore
    mob(kit, sea);
    siegeTower(kit, 192, 252, 0.92);
    raider(kit, 40, 302, 1.7, 3);
    raider(kit, 214, 306, 1.6, 4);
    held = standard(116, 304, 1.32);
  }
  return {
    look: `pan-winter pan-${hour} pan-siege`,
    body: gradients(kit.id) + land.toString(),
    standard: held,
    fall: flakes(look, wave === 3 ? 90 : 34, 2.6, wave === 3 ? 26 : 0, true),
  };
}
