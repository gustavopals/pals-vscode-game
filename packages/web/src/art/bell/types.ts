/**
 * O que os desenhos do sino precisam saber, e nada mais. Quem traduz a visão para isto é
 * `ui/bell.ts`. Antes do final só entram o número da folha e o que já chegou: o desenho não tem
 * como contar uma leitura, nem dizer que há mais de uma.
 */

/** O que o final deixa na paisagem, na palavra da visão. */
export const BELL_MARKS = ['gate', 'belfry', 'raft', 'ducks', 'silentTower', 'receipts'] as const;
export type BellMark = (typeof BELL_MARKS)[number];

export type LakeSceneProps = {
  size: 'wide' | 'tall';
  /** Vazio enquanto o final não chega: é a noite da primeira folha. */
  marks: readonly BellMark[];
};

/** Os sinais do lago visto de longe, no panorama. */
export type LakeSigns = {
  /** Argolas e a lanterna do vigia, enquanto o lago não respondeu. */
  rings: boolean;
  islet: boolean;
  boat: boolean;
  marks: readonly BellMark[];
};

export type Picture = { look: string; body: string };
export type LakeDrawing = {
  look: string;
  viewBox: string;
  back: string;
  live: string;
  front: string;
};
