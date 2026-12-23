import type { ArtThemeId } from '../art';
import type { CrestFieldId, CrestFigureId, CrestMetalId, CrestPartitionId } from '../crest';
import type { StoryOption } from '../stories';

export const HOUSE_IDS = ['ford', 'steps', 'silence', 'halfWall'] as const;
export type HouseId = (typeof HOUSE_IDS)[number];

/** Uma opção de carta de vizinho: a de um Eco e o que as casas acham dela, sempre à vista. */
export type LetterOption = StoryOption & {
  readonly regard?: Partial<Readonly<Record<HouseId, 1 | -1>>>;
};

/**
 * Uma carta entre vizinhos. O `id` fica gravado na partida: carta publicada não muda de id. O texto
 * só afirma o que toda partida garante, e nunca diz a estação nem conta os anos: a carta pode esperar.
 */
export type Letter = {
  readonly id: string;
  readonly title: string;
  readonly theme: ArtThemeId;
  readonly text: string;
  readonly arrival: string;
  readonly options: readonly LetterOption[];
};

/** A mesma carta para a casa que se dá com o feudo (ou nem uma coisa nem outra) e para a magoada. */
export type LetterPair = { readonly warm: Letter; readonly cold: Letter };

/** `called` é o nome no começo da frase, quando pede artigo: "O Barão Fradique". */
export type HousePerson = {
  readonly name: string;
  readonly called?: string;
  readonly about: string;
};

export type House = {
  readonly id: HouseId;
  /** "Casa do Vau". */
  readonly name: string;
  readonly crest: {
    readonly partition: CrestPartitionId;
    readonly field: CrestFieldId;
    readonly figure: CrestFigureId;
    readonly metal: CrestMetalId;
  };
  /** Quem escreve no começo: `about` ao se apresentar e `aged` depois de `houseRules.agedYears`. */
  readonly elder: HousePerson & { readonly aged: string };
  readonly heir: HousePerson;
  /** As três etapas: a apresentação, o aperto e a sucessão. */
  readonly intro: Letter;
  readonly need: LetterPair;
  readonly succession: LetterPair;
};

/** Duas casas brigam e pedem que o feudo julgue, com as duas ainda nas mãos de quem se apresentou. */
export type Meeting = { readonly houses: readonly [HouseId, HouseId]; readonly letter: Letter };
