import { glowing, half, light, plain, shade } from '../panorama/kit';
import { conifer } from '../panorama/nature';
import type { SceneDrawing, SceneKit } from '../scenes/kit';
import { figure } from '../years/cast';
import { at } from '../years/kit';
import { byCandle, watchman } from './nightCast';

const FAR = [66, 158] as const;

/** O mato visto do muro, à noite: três fileiras de árvores e um ponto aceso onde não mora ninguém. */
function woods(kit: SceneKit): void {
  const { land } = kit;
  kit.sky(176, 74, 15);
  land.disc(171, 70, 3, 'p-crater tw').disc(181, 79, 2.2, 'p-crater tw');
  for (let i = 0; i < 30; i++) land.disc((i * 67) % 240, 18 + ((i * 41) % 108), i % 4 === 0 ? 1.3 : 0.8, 'p-star tw', i % 3 ? 0.6 : 0.95);
  land.area('M0 150Q50 124 104 140T190 128T240 138V300H0Z', plain('far', 3));
  for (let i = 0; i < 16; i++) conifer(kit, i * 16 - 2, 160 + ((i * 5) % 7), 1.5 + ((i * 7) % 5) * 0.16, 4);
  // A clareira: a luz, e o que ela deixa ver em volta.
  const [x, y] = FAR;
  kit.glow(x, y, 46);
  kit.glow(x, y, 20);
  land.rect(0, 160, 240, 34, kit.url('h'), 0.55);
  for (const [cx, cy, s] of [[4, 196, 2.7], [30, 190, 2.1], [104, 190, 2.2], [130, 196, 2.6], [160, 190, 2.2], [188, 198, 2.8], [216, 192, 2.4], [240, 200, 3]] as const) conifer(kit, cx, cy, s, 2);
  land
    .area(`M${x} ${y - 9}q5.500 7 0 13q-5.500 -6 0 -13Z`, glowing('fire')).area(`M${x} ${y - 5}q3 4.500 0 8q-3 -3.500 0 -8Z`, glowing('lamp'));
  land.area('M0 200Q70 184 130 194T240 190V300H0Z', plain('near')).area('M0 214Q90 200 240 212V300H0Z', shade('near'), 0.5);
} // prettier-ignore

/** O muro de troncos por onde o vigia espia; de cima para baixo, até a borda. */
function palisade(kit: SceneKit, top = 252): void {
  const { land } = kit;
  land.rect(0, top + 12, 240, 60, shade('dark'));
  for (let i = 0; i < 13; i++) {
    const x = i * 20 - 6;
    const y = top + ((i * 7) % 4) * 1.4;
    land.area(`M${x} 304V${y + 9}L${x + 9.500} ${y - 5}L${x + 19} ${y + 9}V304Z`, i % 2 ? plain('wood') : half('wood')).area(`M${x + 9.500} ${y - 5}L${x + 19} ${y + 9}V304H${x + 14}V${y + 9}Z`, shade('wood')).line(`M${x + 5} ${y + 14}V300`, light('wood'), 1.2, 0.35);
  }
  land.rect(0, top + 26, 240, 7, plain('log')).rect(0, top + 31, 240, 3, shade('log'));
} // prettier-ignore

/** A lanterna pendurada no muro, que ilumina quem espia. */
function lantern(kit: SceneKit, x: number, y: number, s = 1): void {
  kit.glow(x, y, 48 * s);
  at(kit, x, y, s, () =>
    kit.land.line('M0 -13v-6', shade('dark'), 2).rect(-6, -8, 12, 16, glowing('lamp')).area('M-9 -8Q0 -19 9 -8Z', shade('dark')).line('M-6 -8V8M6 -8V8M0 -8V8M-8 9H8', shade('dark'), 2),
  );
} // prettier-ignore

/** O vigia de braço no ar, até alguém subir. */
export const open: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    woods(kit);
    lantern(kit, 222, 232);
    byCandle(kit, () => watchman(kit, 160, 318, 1.44, { look: -1, eyes: 'wide', mouth: 'open', hands: [[-54, -78], [20, -34]] }));
    byCandle(kit, () => at(kit, 160, 318, 1.44, () => kit.land.line('M-55 -78.500L-65 -82', plain('skin'), 3.6).line('M28 0V-108', half('wood'), 3).area('M28 -122L33 -109L28 -104L23 -109Z', plain('steel'))));
    palisade(kit);
  },
}; // prettier-ignore

/** Foram dois, para um dar coragem ao outro. */
export const send: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    woods(kit);
    const { land } = kit;
    land.area('M150 300Q146 262 116 238T70 190H76Q104 214 134 232T196 300Z', plain('road'), 0.6);
    byCandle(kit, () => {
      figure(kit, 118, 258, 0.78, { robe: 'red', head: 'hood', back: true, hands: [[-30, -52], [12, -40]] });
      figure(kit, 150, 264, 0.84, { robe: 'gold', head: 'cap', hair: 'barn', back: true, hands: [[-26, -52], [15, -30]] });
    });
    // O segundo segura a capa do primeiro.
    lantern(kit, 94, 226, 0.8);
    watchman(kit, 208, 326, 1.4, { look: -1, mouth: 'flat', hands: [[-22, -46], [18, -34]] });
    palisade(kit, 266);
  },
}; // prettier-ignore

/** As duas luzes olham uma para a outra. */
export const kindle: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    woods(kit);
    const { land } = kit;
    byCandle(kit, () => watchman(kit, 196, 320, 1.42, { look: -1, mouth: 'open', eyes: 'wide', hands: [[-32, -56], [18, -34]] }));
    kit.glow(112, 214, 88);
    palisade(kit);
    // O cesto de fogo no alto do muro.
    land.line('M112 262V234', shade('dark'), 5).area('M94 214H130L122 236H102Z', shade('steel')).line('M94 214H130M98 224H126M104 214l3 22M120 214l-3 22', half('steel'), 2);
    for (const [x, y, s] of [[104, 218, 1.5], [121, 218, 1.4], [112, 216, 2.4]] as const) kit.flame(x, y, s);
  },
}; // prettier-ignore

/** O feudo foi dormir. O vigia, não. */
export const wait: SceneDrawing = {
  hour: 'night',
  draw(kit) {
    woods(kit);
    const { land } = kit;
    lantern(kit, 204, 236, 0.9);
    const [x, y] = [146, 312];
    byCandle(kit, () => {
    watchman(kit, x, y, 1.44, { look: -1, eyes: 'wide', mouth: 'flat', hands: [[-14, -52], [14, -52]] });
    // A manta nos ombros e a caneca que fumega.
    at(kit, x, y, 1.44, () => land.area('M-12 -66Q-26 -56 -25 -20H-10Q-14 -44 -4 -58ZM12 -66Q26 -56 25 -20H10Q14 -44 4 -58Z', plain('thatch')).area('M14 -62Q26 -54 25 -20H16Q20 -44 14 -62Z', half('thatch')).rect(-7, -58, 13, 12, plain('log')).line('M6 -55q5 3 0 6', half('log'), 2).line('M-3 -62q-4 -5 0 -9M3 -62q-4 -5 0 -9', light('cloth'), 1.6, 0.7));
    });
    palisade(kit);
  },
}; // prettier-ignore
