import { half, light, plain, shade } from '../panorama/kit';
import { conifer, leafy } from '../panorama/nature';
import type { SceneDrawing, SceneKit } from '../scenes/kit';
import { cloud, figure, outdoors } from '../years/cast';
import { at } from '../years/kit';
import { crossedArms, mule, otilia, stake } from './nightCast';

function roadside(kit: SceneKit): void {
  const { land } = kit;
  kit.sky(58, 86, 17);
  cloud(kit, 158, 54, 1);
  cloud(kit, 92, 96, 0.55, 0.7);
  outdoors(kit, 196);
  for (const [x, y, s] of [[4, 180, 1.5], [22, 184, 1.1], [228, 174, 1.5], [212, 178, 1]] as const) conifer(kit, x, y, s, 2);
  leafy(kit, 190, 206, 1.4, 1);
  land
    .area('M0 246Q60 226 130 232T240 214V252Q180 262 120 268T0 290Z', plain('road')).area('M0 282Q80 262 140 264T240 246V252Q180 262 120 268T0 290Z', shade('road'), 0.35)
    .line('M12 262Q80 244 150 246M168 238Q210 234 236 226', shade('road'), 1.8, 0.45);
  for (let i = 0; i < 16; i++) land.line(`M${(i * 47) % 240} ${288 + ((i * 7) % 12)}q1 -6 ${(i % 3) - 1} -${8 + (i % 4)}`, i % 2 ? plain('verge') : half('verge'), 1.8);
} // prettier-ignore

/** A mula já comeu a bandeirola, e Otília, que a bordou, está diante dela. */
export const open: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    roadside(kit);
    at(kit, 146, 262, 1.5, () => stake(kit, 62, true));
    kit.land.line('M139 218Q124 232 112 214', light('straw'), 2.4).line('M139 214h14M139 219h14', light('straw'), 2.6);
    at(kit, 72, 278, 1.18, () => mule(kit, 8, true));
    otilia(kit, 200, 298, 1.34, { look: -1, mouth: 'flat', hands: [[-4, -46], [4, -44]] });
    crossedArms(kit, 200, 298, 1.34, 'wine');
    at(kit, 200, 298, 1.34, () => kit.land.line('M-11.500 -86l6 2.600M-2.500 -83.400l6 -2.600', shade('dark'), 1.8));
  },
}; // prettier-ignore

/** Um palmo acima da mula. A mula passou a tarde olhando para ela. */
export const pennant: SceneDrawing = {
  hour: 'day',
  draw(kit) {
    roadside(kit);
    const { land } = kit;
    // O mastro emendado, para a bandeirola ficar no alto.
    land.line('M150 176V74', half('wood'), 5).line('M148.500 176V74', plain('wood'), 2.6);
    at(kit, 146, 262, 1.5, () => stake(kit, null));
    land.line('M143 166h14M143 171h14M143 176h14', light('straw'), 2.6);
    at(kit, 143, 172, 1.5, () => land.area('M5 -64Q18 -69 28 -63T48 -56Q34 -52 26 -49T5 -44Z', plain('blue')).area('M5 -49Q17 -48 26 -53T48 -56Q34 -52 26 -49T5 -44Z', plain('gold')).disc(15, -57, 3.4, light('gold')));
    at(kit, 68, 280, 1.18, () => mule(kit, -24));
    otilia(kit, 200, 298, 1.34, { look: -1, mouth: 'smile', hands: [[-20, -40], [20, -56]] });
    // A linha e a agulha.
    at(kit, 200, 298, 1.34, () => land.line('M20 -60l5 -10', light('steel'), 1.6).line('M23 -68Q32 -58 26 -42', plain('red'), 1.2));
  },
}; // prettier-ignore

/** De porteira: já revistou dois chapéus. */
export const porter: SceneDrawing = {
  hour: 'dusk',
  draw(kit) {
    roadside(kit);
    const { land } = kit;
    at(kit, 34, 262, 1.4, () => stake(kit, 62, true));
    at(kit, 72, 284, 1.24, () => mule(kit, 2));
    // O chapéu do viajante, na boca de quem confere.
    at(kit, 166, 216, 1.24, () => land.oval(0, 0, 18, 4.4, half('thatch')).area('M-9 -1Q-9 -15 1 -14Q10 -14 9 -1Q0 3 -9 -1Z', plain('thatch')).line('M-9 -3Q0 1 9 -3', plain('red'), 2.6), 1, 22);
    figure(kit, 210, 302, 1.26, { robe: 'purple', head: 'bald', hair: 'dark', beard: true, look: -1, eyes: 'wide', mouth: 'open', hands: [[-21, -90], [21, -88]] });
    at(kit, 150, 296, 1, () => land.oval(0, 0, 17, 4, half('barn')).area('M-8 0Q-9 -13 0 -13Q9 -13 8 0Z', plain('barn')).line('M-8 -3H8', light('gold'), 2.4));
  },
}; // prettier-ignore
