import { half, light, plain, shade } from '../panorama/kit';
import { d } from '../panorama/pen';
import type { SceneKit } from '../scenes/kit';
import { figure, type Look } from '../years/cast';
import { at } from '../years/kit';

/** Uma freira de São Mudo: o véu, a touca e a boca sempre fechada. */
export function nun(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}, veil = 'ink'): void {
  figure(kit, x, y, s, { robe: 'ink', head: 'scarf', hair: 'cloth', mouth: 'flat', ...look });
  at(kit, x, y, s, () => {
    const { land } = kit;
    if (look.back) {
      land.area('M-17 -58Q-21 -100 0 -101Q21 -100 17 -58Q0 -50 -17 -58Z', half(veil));
      return;
    }
    const face = look.look ?? 0;
    land
      .area(d`M-15 -76Q-16 -94 0 -94Q16 -94 15 -76Q13 -63 0 -62Q-13 -63 -15 -76ZM${face - 9.6} -80a9.6 10.6 0 1 0 19.2 0a9.6 10.6 0 1 0 -19.2 0Z`, `${light('cloth')} hole`)
      .area('M-10 -67Q0 -62 10 -67Q16 -60 15 -53Q0 -44 -15 -53Q-16 -60 -10 -67Z', light('cloth'))
      .area('M3 -64Q8 -65 10 -67Q16 -60 15 -53Q9 -49 3 -48.500Z', plain('cloth'))
      .area(d`M-18 -56Q-21 -101 0 -102Q21 -101 18 -56L12.5 -60Q15 -76 ${12 + face * 0.6} -84Q8 -92 0 -92Q-8 -92 ${-12 + face * 0.6} -84Q-15 -76 -12.5 -60Z`, plain(veil))
      .area(d`M3 -102Q21 -101 18 -56L12.5 -60Q15 -76 ${12 + face * 0.6} -84Q9 -91 3 -92Z`, half(veil));
  });
} // prettier-ignore

/** A Abadessa: uma freira com a cruz de prata e o cordão. */
export function abbess(kit: SceneKit, x: number, y: number, s: number, look: Partial<Look> = {}): void {
  nun(kit, x, y, s, look);
  at(kit, x, y, s, () => kit.land.line('M-9 -51Q-4 -40 0 -39Q4 -40 9 -51', plain('gold'), 1.6).line('M0 -39V-25M-4 -34.500H4', light('steel'), 3));
} // prettier-ignore

/** Frei Tomás, o gato do convento, sentado e muito composto. */
export function friar(kit: SceneKit, x: number, y: number, s: number): void {
  at(kit, x, y, s, () =>
    kit.land
      .oval(0, 0, 19, 3, shade('ink'), 0.3)
      .line('M14 -5Q30 -4 27 -20', plain('steel'), 6)
      .area('M-15 0Q-19 -24 -8 -32H8Q19 -24 15 0Q0 4 -15 0Z', plain('steel'))
      .area('M4 -32H8Q19 -24 15 0Q10 2 4 2Z', half('steel'))
      .oval(0, -11, 9, 11, light('snow'))
      .disc(0, -38, 12, plain('steel'))
      .area('M-12 -40L-11 -56L-3 -48ZM12 -40L11 -56L3 -48Z', plain('steel'))
      .area('M-10 -45L-9.5 -52L-5.5 -47ZM10 -45L9.5 -52L5.5 -47Z', light('red'))
      .oval(0, -33.5, 5, 3.6, light('snow'))
      .line('M-7 -39q2.4 2.4 4.8 0M2.2 -39q2.4 2.4 4.8 0', shade('ink'), 1.5)
      .area('M-1.5 -35.500h3l-1.5 2Z', plain('red'))
      .line('M-6 -34l-9 -1M-6 -32l-8 2M6 -34l9 -1M6 -32l8 2', shade('steel'), 0.9)
      .line('M-8 -27Q0 -22 8 -27', shade('ink'), 2.6)
      .oval(-6, -1, 5, 3, light('snow')).oval(6, -1, 5, 3, light('snow')));
} // prettier-ignore

/** Os arcos do claustro, com o céu ou o jardim por trás. */
export function arcade(kit: SceneKit, top: number, bottom: number): void {
  const { land } = kit;
  const arches = [8, 86, 164].map(
    (x) => d`M${x} ${bottom}V${top + 40}Q${x + 2} ${top + 6} ${x + 34} ${top}Q${x + 66} ${top + 6} ${x + 68} ${top + 40}V${bottom}`,
  );
  land.area(`${d`M0 0H240V${bottom}H0Z`}${arches.join('Z')}Z`, `${half('stone')} hole`);
  land.line(arches.join(''), light('stone'), 4);
  for (const x of [3, 81, 159, 237]) {
    land.rect(x - 7, top + 38, 14, 7, light('stone')).rect(x - 5, top + 45, 10, bottom - top - 45, plain('stone')).rect(x + 1, top + 45, 4, bottom - top - 45, half('stone')).rect(x - 7, bottom - 7, 14, 7, light('stone'));
  }
} // prettier-ignore
