import type { ArtThemeId } from './art';
import type { Ratio, ResourceAmounts } from './ids';

/**
 * Laços e rixas entre heróis (v0.6, Fase D). Quem completa jornadas juntos acaba com uma história,
 * e o senhor decide o que fazer dela. Sem prazo e sem perda por ausência: um laço só acaba quando
 * um dos dois deixa o feudo. Cada herói tem no máximo um.
 */
export const BOND_KINDS = ['companions', 'rivals'] as const;
export type BondKind = (typeof BOND_KINDS)[number];

export const bondRules: {
  readonly journeys: number;
  readonly companionsPower: Ratio;
  readonly rivalsXp: Ratio;
} = {
  /** Expedições completas, juntos, até a história nascer. */
  journeys: 3,
  /** O poder de cada um dos dois quando vão na mesma equipe. */
  companionsPower: { num: 21, den: 20 },
  /** A experiência de cada um dos dois quando vão na mesma equipe. */
  rivalsXp: { num: 5, den: 4 },
};

export type BondOption = {
  readonly id: string;
  readonly label: string;
  readonly cost?: ResourceAmounts;
  /** O laço que fica; `null` é cada um para o seu lado, e a história dos dois não volta. */
  readonly result: BondKind | null;
  readonly hint: string;
  readonly chronicle: string;
};

export type BondMoment = {
  readonly title: string;
  readonly theme: ArtThemeId;
  readonly text: string;
  readonly arrival: string;
  readonly options: readonly BondOption[];
};

/** Como a última jornada dos dois correu decide que história é. */
export const bondMoments: Record<'warm' | 'sour', BondMoment> = {
  warm: {
    title: 'A mesma história, duas vezes',
    theme: 'hearth',
    text: '{heroi} e {heroi2} voltaram da estrada contando a mesma história, um corrigindo o outro. Dividem o pão sem olhar para o lado e já não dizem de quem é o cobertor. A Guilda pergunta se deve pôr os dois na mesma equipe daqui em diante.',
    arrival:
      'No {dia}º dia {daEstacao}, notou-se em {feudo} que {heroi} e {heroi2} já não contavam uma jornada sem o outro.',
    options: [
      {
        id: 'toast',
        label: 'Brindar aos dois',
        result: 'companions',
        hint: 'Quem confia não olha para trás.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} brindou a {heroi} e {heroi2}. O brinde seguinte foi deles, e o terceiro ninguém soube explicar.',
      },
      {
        id: 'wager',
        label: 'Propor uma aposta',
        result: 'rivals',
        hint: 'Amizade também se afia.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} propôs uma aposta a {heroi} e {heroi2}. Aceitaram antes de saber qual era.',
      },
      {
        id: 'part',
        label: 'Separar as equipes',
        result: null,
        hint: 'Um dia um deles pode não voltar.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} achou melhor que {heroi} e {heroi2} não dependessem um do outro. Os dois disseram que estava bem, ao mesmo tempo.',
      },
    ],
  },
  sour: {
    title: 'De quem foi a culpa',
    theme: 'road',
    text: '{heroi} e {heroi2} não se falam desde que voltaram. Cada um tem a sua versão do que deu errado, e as duas são compridas. À mesa da Guilda sentam-se nas pontas, e o sal demora a chegar.',
    arrival:
      'No {dia}º dia {daEstacao}, {heroi} e {heroi2} voltaram a {feudo} pela mesma estrada, com cem passos entre um e outro.',
    options: [
      {
        id: 'reconcile',
        label: 'Reconciliar os dois',
        cost: { food: 60 },
        result: 'companions',
        hint: 'Uma mesa pequena e uma panela grande.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} fechou {heroi} e {heroi2} na cozinha com uma panela cheia. Saíram de madrugada, roucos, e a panela saiu vazia.',
      },
      {
        id: 'compete',
        label: 'Deixar que disputem',
        result: 'rivals',
        hint: 'Quem quer provar que tinha razão treina mais.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} deixou {heroi} e {heroi2} disputarem. No dia seguinte o pátio estava ocupado antes do sol.',
      },
      {
        id: 'part',
        label: 'Separar as equipes',
        result: null,
        hint: 'O tempo cura, ou pelo menos ocupa.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs {heroi} e {heroi2} em equipes diferentes. O sal voltou a circular.',
      },
    ],
  },
};

export const bondTexts = {
  companions: {
    label: 'Laço com {heroi}',
    effect: 'Na mesma equipe, o poder dos dois sobe 5%.',
    ended:
      'No {dia}º dia {daEstacao}, {heroi} recolheu o que {heroi2} deixou em {feudo}. Era pouco, e demorou a tarde toda.',
  },
  rivals: {
    label: 'Rixa com {heroi}',
    effect: 'Na mesma equipe, os dois ganham 25% mais experiência.',
    ended:
      'No {dia}º dia {daEstacao}, {heroi} soube que {heroi2} já não estava em {feudo}, e treinou sem vontade.',
  },
  /** O que cada escolha faz, à vista antes de escolher. */
  results: {
    companions: 'Companheiros: na mesma equipe, o poder dos dois sobe 5%',
    rivals: 'Rivais: na mesma equipe, os dois ganham 25% mais experiência',
    none: 'Nenhum laço; esta história não volta',
  },
  note: 'Cada herói tem no máximo um laço. Ele dura enquanto os dois servirem ao feudo.',
  errors: {
    BOND_NOT_OPEN: 'Essa história entre os dois já foi decidida.',
  },
} as const;
