import type { SeasonId } from './ids';

/**
 * A Academia (v0.7, Fase D; ADR 0029). Uma pessoa chega, ensina uma lição e a lição vira costume:
 * uma regra do feudo que muda e fica até ser trocada. São quatro lugares, um por estação, e
 * escolher é também escolher o que abandonar. Os ids ficam gravados no estado.
 */
export const LESSON_IDS = ['ditches', 'decoyFires', 'cellars', 'commonPot', 'evenings'] as const;
export type LessonId = (typeof LESSON_IDS)[number];

export const academyRules = {
  /** O primeiro ano em que a Academia existe: a Temporada só pontua o Ano 1. */
  firstYear: 2,
  lessonDays: 12,
  /** Lições por ano: uma do ritmo `fastPace` para cima, duas abaixo dele. */
  fastPace: 3,
  lessonsPerYear: { fast: 1, slow: 2 },
  /** Em ouro, pela ordem das lições da partida; a última vale daí em diante. */
  gold: [500, 1_000, 1_500, 2_000, 2_500],
  relearn: { num: 1, den: 2 },
  cancelRefund: { num: 4, den: 5 },
  /** Dias do ano em que Hoje lembra da lição. */
  reminderDays: { from: 25, to: 38 },
  /** Viradas de ano que fazem de um costume uma tradição. */
  traditionYears: 4,
  /** Só no Centro: nas três alas, a Vitória em Rei de Ferro subia 8 pontos (`balance-v0.7.md`). */
  ditches: { wave: 1, round: 1, wing: 'center' },
  decoyFires: { cunning: { num: 1, den: 10 }, clarityLevels: 2 },
  cellars: {
    resourcesLost: { num: 1, den: 10 },
    levelsLost: 1,
    militiaShare: { num: 1, den: 4 },
  },
  commonPot: { firewood: { num: 3, den: 5 } },
  evenings: { xp: 60 },
} as const;

export type Lesson = {
  readonly id: LessonId;
  /** O lugar que ela ocupa: um por estação. */
  readonly season: SeasonId;
  readonly label: string;
  readonly teacher: { readonly name: string; readonly about: string };
  /** O que muda no feudo, com o que se ganha e o que se perde. */
  readonly effect: string;
  readonly price: string;
  /** Na boca de um aldeão. */
  readonly saying: string;
  /** As quatro linhas da Crônica: a chegada, o fim da lição, a primeira vez e a despedida. */
  readonly arrival: string;
  readonly learned: string;
  readonly first: string;
  readonly farewell: string;
};

const percent = ({ num, den }: { num: number; den: number }) => `${(100 * num) / den}%`;
const { cellars, commonPot, evenings } = academyRules;

export const lessons: readonly Lesson[] = [
  {
    id: 'ditches',
    season: 'autumn',
    label: 'Valas e estrepes',
    teacher: {
      name: 'Leocádia',
      about: 'Poceira. Cava primeiro e pergunta depois.',
    },
    effect:
      'Na primeira onda do Cerco, a Frente inimiga do Centro gasta a primeira rodada atravessando as valas e não ataca.',
    price: 'Os seus Cavaleiros, em qualquer ala, também não saem nessa rodada.',
    saying: 'Aqui, visita a gente recebe do outro lado do buraco.',
    arrival:
      'No {dia}º dia {daEstacao}, Leocádia, a poceira, chegou a {feudo} com cinco pás e nenhuma pergunta. À noite já havia um buraco diante do portão, e o escrivão dentro dele.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} aprendeu a cavar valas. Leocádia mediu a última com o escrivão, que já conhecia o caminho.',
    first:
      'No {dia}º dia {daEstacao}, a Horda conheceu as valas de {feudo}. Os de trás foram muito educados e esperaram.',
    farewell:
      'No {dia}º dia {daEstacao}, Leocádia tapou as valas de {feudo}, bateu a terra com a pá e foi embora por um caminho que ela mesma não cavou.',
  },
  {
    id: 'decoyFires',
    season: 'autumn',
    label: 'Fogueiras falsas',
    teacher: {
      name: 'Anacleto',
      about: 'Ator sem companhia. Faz sozinho o exército e o aplauso.',
    },
    effect: 'A Horda conta fogueiras, e não gente: quase não se prepara contra a sua formação.',
    price: 'O vaivém espanta os corvos: os seus presságios chegam bem mais vagos.',
    saying: 'Tem noite que somos trezentos. De manhã voltamos a ser a gente.',
    arrival:
      'No {dia}º dia {daEstacao}, Anacleto, ator sem companhia, chegou a {feudo} e pediu um morro vazio, trinta fogueiras e silêncio na plateia.',
    learned:
      'No {dia}º dia {daEstacao}, o morro vazio de {feudo} acendeu trinta fogueiras sem ninguém em volta. Anacleto agradeceu os aplausos, que também eram dele.',
    first:
      'No {dia}º dia {daEstacao}, os batedores da Horda contaram as fogueiras de {feudo} e voltaram com pressa. Os corvos da Torre também contaram, e já não concordam em nada.',
    farewell:
      'No {dia}º dia {daEstacao}, Anacleto apagou as fogueiras de {feudo} uma por uma, fez uma reverência em cada e saiu pela direita.',
  },
  {
    id: 'cellars',
    season: 'autumn',
    label: 'Porões e passagens',
    teacher: {
      name: 'Custódia',
      about: 'Viúva de contrabandista. O marido sabia entrar; ela sempre soube sair.',
    },
    effect: `Se o Cerco trouxer a Queda, perdem-se ${percent(cellars.resourcesLost)} dos estoques, nenhum aldeão e um nível só de cada edifício atingido.`,
    price: `Parte do povo guarda os porões: a milícia leva no máximo ${percent(cellars.militiaShare)} dos aldeões.`,
    saying: 'Aqui, quando o portão cai, o jantar já desceu.',
    arrival:
      'No {dia}º dia {daEstacao}, Custódia, viúva de contrabandista, chegou a {feudo} e perguntou onde ficavam os porões. Disseram que não havia. Ela mostrou onde ficavam.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} fechou o último alçapão. Custódia fez o povo inteiro sumir e contou até dez, e a única galinha que cacarejou foi jantar.',
    first:
      'No {dia}º dia {daEstacao}, com a Horda no Salão, o povo de {feudo} esperou debaixo do chão. Saíram todos os que entraram, a farinha, dois porcos e um saqueador que se perdeu.',
    farewell:
      'No {dia}º dia {daEstacao}, Custódia entregou as chaves dos alçapões de {feudo} e partiu. Ninguém a viu sair, como era de esperar.',
  },
  {
    id: 'commonPot',
    season: 'winter',
    label: 'Panela comum',
    teacher: {
      name: 'Eufrásia',
      about: 'Cozinheira de estrada. Tempera de olho fechado e acerta.',
    },
    effect: `No inverno o povo come e dorme no Salão: a lareira queima ${percent({ num: commonPot.firewood.den - commonPot.firewood.num, den: commonPot.firewood.den })} menos lenha.`,
    price: 'Não há onde pôr mais ninguém: no inverno não se recruta. Quem já vinha, chega.',
    saying: 'Aqui, no inverno, todo mundo janta no Salão.',
    arrival:
      'No {dia}º dia {daEstacao}, Eufrásia, cozinheira de estrada, chegou a {feudo} com uma panela onde cabia um bezerro. O bezerro da aldeia foi escondido.',
    learned:
      'No {dia}º dia {daEstacao}, todo o feudo de {feudo} jantou da mesma panela. Houve sopa para todos e colher para metade, e Eufrásia disse que assim se conversa mais.',
    first:
      'No {dia}º dia {daEstacao}, uma fumaça só subiu dos telhados de {feudo}. No Salão dormiam todos, e todos juravam que quem roncava era o vizinho.',
    farewell:
      'No {dia}º dia {daEstacao}, Eufrásia raspou a panela de {feudo}, pôs a tampa na cabeça por causa da chuva e pegou a estrada.',
  },
  {
    id: 'evenings',
    season: 'winter',
    label: 'Serões',
    teacher: {
      name: 'Zulmira',
      about: 'Sabe todas as histórias. Muda o fim conforme quem está ouvindo.',
    },
    effect: `Na virada do ano, herói que passou o inverno inteiro em casa ganha ${evenings.xp} de experiência, e dois deles criam convivência como se tivessem viajado juntos.`,
    price: 'Quem sai em expedição, escolta ou campanha no inverno perde os serões daquele ano.',
    saying: 'Aqui, no inverno, a gente aprende sentado.',
    arrival:
      'No {dia}º dia {daEstacao}, Zulmira chegou a {feudo}, sentou-se no melhor banco da Taverna e disse "era uma vez". O taverneiro perdeu o banco e não reparou.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} aprendeu a fazer serão: lareira, banco e alguém que não tenha pressa. Zulmira escolheu a lareira.',
    first:
      'No {dia}º dia {daEstacao}, a neve fechou as estradas e abriu os serões de {feudo}. Os heróis disseram que só iam ouvir o começo.',
    farewell:
      'No {dia}º dia {daEstacao}, Zulmira despediu-se de {feudo} no meio de uma história. Quem quiser o fim, que vá atrás.',
  },
];

/**
 * A história que a Crônica guarda a cada inverno com serões, em rodízio pelo ano. Doze: quem joga
 * doze invernos sem trocar o costume ouve cada uma uma vez.
 */
export const eveningTales: readonly string[] = [
  'Nos serões de {feudo}, contou-se a do lobo que bateu à porta e pediu desculpas. No fim de Zulmira, abriram.',
  'Nos serões de {feudo}, contou-se a da ponte que só deixava passar quem dissesse a verdade. Do outro lado vive pouca gente, e muito sossegada.',
  'Nos serões de {feudo}, contou-se a do rei que trocou de roupa com o barbeiro. O barbeiro governou bem, e ninguém mais teve coragem de reclamar do corte.',
  'Nos serões de {feudo}, contou-se a da velha que emprestou o sal ao inverno. Ele ainda não devolveu, e é por isso que a neve não presta para a sopa.',
  'Nos serões de {feudo}, contou-se a do ladrão que assaltou a casa vazia e, com pena, deixou uma cadeira. Voltou três vezes, e mobiliou.',
  'Nos serões de {feudo}, contou-se a do cavaleiro que matou o dragão errado. O certo mandou flores.',
  'Nos serões de {feudo}, contou-se a do moinho que moía sozinho à noite. Era o moleiro, que tinha vergonha de trabalhar tanto.',
  'Nos serões de {feudo}, contou-se a da morte que veio buscar um ferreiro e ficou esperando ele acabar a ferradura. Ele ainda não acabou.',
  'Nos serões de {feudo}, contou-se a das duas irmãs que dividiram um cavalo ao meio. A da frente deu de comer, a de trás foi que se queixou.',
  'Nos serões de {feudo}, contou-se a do gigante que tinha medo do escuro. A aldeia lhe acendia uma vela, e ele, de agradecido, segurava o céu.',
  'Nos serões de {feudo}, contou-se a do mapa que mostrava onde se estava, mas nunca onde ficava o resto. Venderam-no a um cobrador de impostos.',
  'Nos serões de {feudo}, contou-se a do homem que passou o inverno ouvindo histórias. Zulmira parou aí, olhou para todos e disse que o fim ficava para o ano.',
];

export const academyTexts = {
  description:
    'Quem ensina chega, dá a lição e o feudo passa a fazer as coisas daquele jeito. O costume fica até você o trocar. Não escolher não custa nada.',
  unbuilt:
    'Há quem queira ensinar, e não há onde. Construa a Academia: um banco comprido, uma lareira e quatro janelas.',
  reminder: 'Alguém bateu à porta da Academia, disposto a ensinar.',
  reminderUnbuilt: 'Chegou quem queira ensinar, e o feudo não tem Academia.',
  underway: '{mestre} está ensinando: {licao}.',
  empty: 'Janela vazia. O vidro é claro e bate um pouco de sol.',
  notYet: 'Ainda não apareceu quem ensine nada para esta estação.',
  custom: 'Costume desde o Ano {ano}.',
  tradition: 'Tradição desde o Ano {ano}. Ninguém lembra quem ensinou.',
  suspended: 'Sem efeito neste ano: o Voto da Horda astuta manda que ela estude você.',
  suspendedNext:
    'Sem efeito no ano que vem: o Voto da Horda astuta já está feito, e ela vai estudar você, não o morro.',
  nextAutumn:
    'A Horda já contou a sua gente este ano. As fogueiras só a enganam no próximo outono, e até lá os corvos continuam certos.',
  cloak: 'O Manto do Inverno já poupa mais lenha: enquanto ele estiver na Capela, vale só o Manto.',
  nextWinter: 'O primeiro serão é o do próximo inverno: conta quem o passar inteiro em casa.',
  replaces: 'Entra no lugar de {licao}, e {mestre} vai embora quando a lição terminar.',
  replacesTradition: 'Aqui {licao} já é tradição. Trocar acaba com ela.',
  /** As janelas do vitral, por estação. */
  windows: {
    spring: 'Janela da Primavera',
    summer: 'Janela do Verão',
    autumn: 'Janela do Outono',
    winter: 'Janela do Inverno',
  },
  /** Quem volta para ensinar o que já ensinou. */
  back: 'No {dia}º dia {daEstacao}, {mestre} voltou a {feudo}, achou o banco no mesmo lugar e recomeçou a lição como quem só tinha ido buscar água.',
  relearned:
    'No {dia}º dia {daEstacao}, {feudo} lembrou o que já soubera. {mestre} disse que esquecer é metade de aprender, e cobrou a outra metade.',
  cancelled:
    'No {dia}º dia {daEstacao}, o senhor de {feudo} interrompeu a lição. {mestre} devolveu quase todo o ouro e ficou com o do almoço.',
  militia: 'Convoque até um quarto dos aldeões em condição de lutar: os outros guardam os porões.',
  /** No relatório da batalha. */
  ditchesReport:
    'As valas seguram a Frente inimiga do Centro nesta rodada. Os nossos Cavaleiros também esperam.',
  errors: {
    ACADEMY_YEAR: 'A Academia só abre no Ano {ano}.',
    ACADEMY_REQUIRED: 'Construa a Academia antes de pedir uma lição.',
    INVALID_LESSON: 'Escolha uma das lições da Academia.',
    LESSON_UNDERWAY: 'Já há uma lição em curso. A Academia só tem um banco.',
    LESSON_NOT_UNDERWAY: 'Essa lição não está em curso.',
    LESSONS_SPENT: 'As lições deste ano acabaram. Na virada volta a haver quem ensine.',
    LESSON_IN_USE: 'O feudo já faz assim.',
    LESSON_VOW: 'O Voto da Horda astuta manda que ela estude você. As fogueiras não a enganariam.',
    WINTER_POT:
      'O Salão está cheio até a primavera: com a Panela comum, no inverno não se recruta.',
  },
} as const;
