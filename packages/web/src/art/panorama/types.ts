import type { LakeSigns } from '../bell/types';
import type { YearSign } from '../years/types';

/**
 * O que a cena precisa saber, e nada mais. Quem traduz a visão do servidor para isto é
 * `ui/panorama.ts`; a cena não conhece o protocolo nem regra nenhuma.
 */

export type PanoramaSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type PanoramaHour = 'dawn' | 'day' | 'dusk' | 'night';
export type PanoramaMood = 'peace' | 'famine' | 'siege';
export type WingState = 'whole' | 'cracked' | 'breached';
export type OutpostState = 'building' | 'active' | 'damaged';

export type PanoramaProps = {
  season: PanoramaSeason;
  hour: PanoramaHour;
  mood: PanoramaMood;
  /** A fase da lua, de 0 (nova) a 7, com a cheia em 4; sem ela, cheia. Só aparece de noite. */
  moon?: number;
  /** O Rescaldo de um Cerco com mortos: as velas ardem na Capela. */
  mourning?: boolean;
  /** O que o caderno do sino já contou do lago; sem caderno, é só um lago. */
  lake?: LakeSigns;
  /** Os sinais do ano com nome, baixados com ele; sem eles, um ano como os outros. */
  year?: YearSign;
  /** As casas vizinhas que já escreveram, miúdas nas colinas do fundo. */
  neighbors?: readonly YearSign[];
  /** Os costumes que valem e têm sinal; cada um só o mostra na estação em que age. */
  customs?: readonly YearSign[];
  /** A Companhia está contratada: as barracas dela, fora da muralha. O desenho vem com o sinal `company`. */
  company?: boolean;
  /** A primeira noite e os portões (v0.8): a estaca, a luz do mato, a tranca e o vigia. */
  night?: YearSign;
  /** O nível de cada edifício, pelo id dele. Um id ausente ou em zero não aparece. */
  levels: Readonly<Record<string, number>>;
  /** Os edifícios com andaime à vista: em obra ou, na muralha, em reparo. */
  works: readonly string[];
  /** O estado de cada ala da muralha; sem muralha, não importa. */
  wall: Readonly<Record<'left' | 'center' | 'right', WingState>>;
  /** Os postos avançados, na ordem em que a visão os traz. */
  outposts: readonly OutpostState[];
  /** Há soldados no feudo: aparecem de guarda. */
  garrison: boolean;
  /** As cores das bandeiras, pelo nome: o campo e o metal do brasão. */
  banner: { field: string; metal: string };
  size: 'full' | 'low';
};

/** Os desenhos de uma cena, do fundo para a frente, cada um em sua camada. */
export type Scene = {
  sky: string;
  clouds: string;
  land: string;
  live: string;
  /** Neve ou pétalas; vazio quando nada cai. */
  fall: string;
};
