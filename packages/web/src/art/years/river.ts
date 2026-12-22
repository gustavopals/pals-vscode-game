import { half, type Kit, light, plain, shade } from '../panorama/kit';
import { at } from './kit';
import type { YearArt } from './types';

/** Um peixe de 40, virado para a direita. */
export function fish(kit: Kit, pigment = 'steel'): void {
  kit.land
    .area('M-14 0L-26 -9Q-22 0 -26 9Z', half(pigment))
    .area('M-16 0Q-4 -13 12 -8Q20 -4 21 0Q18 7 8 9Q-6 11 -16 0Z', plain(pigment))
    .area('M-16 0Q-2 4 21 0Q18 7 8 9Q-6 11 -16 0Z', light(pigment))
    .line('M8 -8Q4 0 8 9', shade(pigment), 1.4)
    .disc(14, -2, 1.7, shade('ink')); // prettier-ignore
}

/** A balsa: as toras, a corda e a vara de quem a leva. */
export function raft(kit: Kit): void {
  const { land } = kit;
  land.oval(0, 7, 62, 6, shade('ink'), 0.28);
  for (let i = 0; i < 4; i++) {
    land.line(`M${-52 + i * 3} ${-6 + i * 4.500}H${52 + i * 3}`, i % 2 ? half('log') : plain('log'), 5.4); // prettier-ignore
  }
  land.line('M-34 -8L-26 9M40 -8L48 9', light('straw'), 2.6);
}

export const art: YearArt = {
  glyph: {
    tint: 'azure',
    art: 'lM5 13V9.500M19 13V9.500|bM2 10.500L12 2l10 8.500Z|lM1.500 15c1.700 1.800 3.500 1.800 5.200 0 1.800-1.800 3.500-1.800 5.300 0s3.500 1.800 5.300 0c1.700-1.800 3.500-1.800 5.200 0M1.500 20.500c1.700 1.800 3.500 1.800 5.200 0 1.800-1.800 3.500-1.800 5.300 0s3.500 1.800 5.300 0c1.700-1.800 3.500-1.800 5.200 0',
  },
  medal(kit) {
    const { land } = kit;
    land
      .disc(60, 60, 48, plain('ice'))
      .rect(8, 8, 104, 60, plain('ice'))
      .area('M8 46Q22 36 34 44T62 40T90 44T112 40V70H8Z', half('ice'))
      // O telhado que ficou de fora.
      .rect(38, 44, 44, 34, plain('plaster'))
      .rect(62, 44, 20, 34, half('plaster'))
      .line('M40 60H80M50 46V70M70 46V70', shade('timber'), 2.6)
      .area('M28 48L46 24H78L92 48Z', plain('red'))
      .area('M60 24H78L92 48H66Z', half('red'))
      .line('M34 41H86M40 33H82', shade('red'), 1.6, 0.6)
      .rect(68, 15, 9, 14, half('stone'))
      .rect(66.500, 13, 12, 3.600, light('stone'))
      .area('M6 68Q18 58 30 66T54 66T78 66T102 66T116 64V114H6Z', plain('blue'))
      .line('M6 68Q18 58 30 66T54 66T78 66T102 66T116 64', light('cloth'), 2.6)
      .area('M6 82Q18 73 30 80T54 80T78 80T102 80T116 78V114H6Z', half('blue'))
      .line('M6 82Q18 73 30 80T54 80T78 80T102 80T116 78', light('ice'), 1.8, 0.8)
      .area('M6 96Q18 88 30 95T54 95T78 95T102 95T116 93V114H6Z', shade('blue'));
    at(kit, 52, 89, 0.72, () => fish(kit, 'gold'), 1, -12);
  },
  sign: {
    id: 'river',
    back(kit) {
      const { land, winter } = kit;
      const water = winter ? 'p-ice' : kit.url('w');
      // A água passou por cima das margens: a estrada some dos dois lados da ponte.
      land
        .area('M892 341Q858 334 838 344Q826 354 846 361Q884 368 930 370Q962 374 988 384L1004 360Q960 340 940 346Z', water)
        .area('M984 324Q1012 314 1040 320Q1078 312 1112 324Q1152 332 1152 346Q1134 360 1092 358Q1052 360 1036 352L1000 362Q972 342 984 324Z', water)
        .line('M892 341Q858 334 838 344Q826 354 846 361Q884 368 930 370Q950 372 966 377M984 324Q1012 314 1040 320Q1078 312 1112 324Q1152 332 1152 346Q1134 360 1092 358Q1062 360 1040 354', winter ? plain('snow') : shade('verge'), 2, 0.6)
        .line('M856 348h26M872 356h34M926 362h30M1006 330h26M1046 324h34M1108 332h28M1014 350h20M1116 350h24', winter ? plain('snow') : 'p-glint tw', 1.2, 0.8)
        // A cerca que ficou no meio.
        .line('M1064 344v-15M1078 346v-15M1092 347v-15M1106 347v-15', plain('wood'), 2.4)
        .line('M1064 333L1106 336M1064 339L1106 342', plain('wood'), 1.6);
    },
    front(kit) {
      const { land } = kit;
      if (kit.winter) {
        return;
      }
      at(kit, 1026, 342, 0.42, () => {
        raft(kit);
        land
          .area('M-20 -8L-16 -36Q-10 -42 -4 -36L0 -8Z', plain('red'))
          .disc(-10, -46, 7, plain('skin'))
          .area('M-19 -47Q-10 -62 -1 -47Z', shade('straw'))
          .line('M4 14L-16 -62', half('log'), 3.4)
          .area('M14 -8V-24H36V-8Z', plain('cloth'));
      });
    },
  },
}; // prettier-ignore
