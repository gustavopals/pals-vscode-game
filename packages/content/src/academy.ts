import type { SeasonId } from './ids';

/**
 * A Academia (v0.7, Fase D; ADR 0029). Uma pessoa chega, ensina uma lição e a lição vira costume:
 * uma regra do feudo que muda e fica até ser trocada. São quatro lugares, um por estação, e
 * escolher é também escolher o que abandonar. Os ids ficam gravados no estado.
 */
export const LESSON_IDS = [
  'ditches',
  'decoyFires',
  'cellars',
  'commonPot',
  'evenings',
  'winterRye',
  'families',
  'rammedEarth',
  'scouts',
  'company',
  'salting',
] as const;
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
  /** O inverno multiplica por 5/2 a estação de 2/5: a Fazenda rende o de verão, sem fator. */
  winterRye: { spring: { num: 3, den: 4 }, winter: { num: 5, den: 2 } },
  /** Um a mais a cada `every` recrutados que chegam na primavera; fora dela, a fila é mais lenta. */
  families: { every: 4, slower: { num: 3, den: 2 } },
  rammedEarth: { cost: { num: 4, den: 5 }, duration: { num: 5, den: 4 } },
  scouts: { hexes: 1, loot: { num: 3, den: 4 } },
  /** O mesmo número em todo ritmo: é um contrato, e não vaga de Quartel. */
  company: { soldiers: 20, unit: 'swordsman', cost: { gold: 3_000, food: 400 } },
  salting: { foodCapacity: { num: 3, den: 2 }, gold: { num: 3, den: 4 } },
} as const;

export type Lesson = {
  readonly id: LessonId;
  /** O lugar que ela ocupa: um por estação. */
  readonly season: SeasonId;
  readonly label: string;
  /** `called` é o nome com o artigo, no começo da frase, para quem não se chama só pelo nome. */
  readonly teacher: { readonly name: string; readonly called?: string; readonly about: string };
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

/** Põe quem ensina em `{mestre}`: o artigo fica maiúsculo só no começo da frase. */
export function namingTeacher(text: string, { name, called = name }: Lesson['teacher']): string {
  return text.replaceAll('{mestre}', (_, at: number) =>
    at === 0 || text.slice(0, at).endsWith('. ')
      ? called
      : `${called.slice(0, -name.length).toLowerCase()}${name}`,
  );
}

const percent = ({ num, den }: { num: number; den: number }) => `${(100 * num) / den}%`;
/** Quanto a mais, ou a menos, uma fração dá sobre o inteiro. */
const change = ({ num, den }: { num: number; den: number }) =>
  percent({ num: Math.abs(num - den), den });
const thousands = (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, '.');
const { cellars, commonPot, company, evenings, families, rammedEarth, salting, scouts, winterRye } =
  academyRules;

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
  {
    id: 'winterRye',
    season: 'spring',
    label: 'Centeio de inverno',
    teacher: {
      name: 'Simeão',
      about: 'Lavrador velho. Conversa com a terra e não com o resto.',
    },
    effect: 'O centeio cresce debaixo da neve: no inverno a Fazenda rende tanto quanto no verão.',
    price: `Um pedaço do campo é dele desde cedo: na primavera a Fazenda rende ${change(winterRye.spring)} menos.`,
    saying: 'Aqui, no inverno, até a neve paga aluguel.',
    arrival:
      'No {dia}º dia {daEstacao}, Simeão, lavrador velho, chegou a {feudo}, provou a terra com a língua e disse que dava. Ninguém quis conferir.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} reservou um pedaço do campo para o centeio. Simeão mandou semear e esquecer, e o escrivão anotou, para não esquecer de esquecer.',
    first:
      'No {dia}º dia {daEstacao}, com neve até o joelho, {feudo} ceifou centeio. Os corvos, que já tinham dado o ano por encerrado, voltaram.',
    farewell:
      'No {dia}º dia {daEstacao}, Simeão pôs a enxada no ombro e deixou {feudo}. Despediu-se do campo, canteiro por canteiro, e das pessoas com um aceno só.',
  },
  {
    id: 'families',
    season: 'spring',
    label: 'Famílias inteiras',
    teacher: {
      name: 'Damiana',
      about: 'Madrinha de meia estrada. Nunca viajou com menos de doze.',
    },
    effect: `Na primavera ninguém vem sozinho: a cada ${families.every} aldeões recrutados que chegam, vem mais um de graça, se houver casa.`,
    price: `Família viaja devagar: no resto do ano, cada recruta demora ${change(families.slower)} a mais para chegar.`,
    saying: 'Aqui a gente chama um e põe cinco pratos.',
    arrival:
      'No {dia}º dia {daEstacao}, Damiana chegou a {feudo} com onze afilhados e perguntou onde ficavam os quartos. Depois perguntou onde ficavam os outros quartos.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} aprendeu a receber família inteira. Damiana ensinou a contar as cabeças antes de apagar a vela, e a não discutir quando sobra uma.',
    first:
      'No {dia}º dia {daEstacao}, chegou a {feudo} uma família inteira: o pai, a mãe, a tia e um homem que cada um pensava ser parente do outro. Ficou também.',
    farewell:
      'No {dia}º dia {daEstacao}, Damiana partiu de {feudo} com os afilhados. Na ponte contou doze, na curva contou quinze, e não voltou para devolver ninguém.',
  },
  {
    id: 'rammedEarth',
    season: 'spring',
    label: 'Taipa',
    teacher: {
      name: 'Veridiana',
      about: 'Taipeira. Acha que pedra é barro com pressa.',
    },
    effect: `Obra começada na primavera gasta ${change(rammedEarth.cost)} menos madeira e pedra.`,
    price: `Barro precisa secar: essa mesma obra demora ${change(rammedEarth.duration)} a mais.`,
    saying: 'Aqui a casa já estava no chão. Foi só levantar.',
    arrival:
      'No {dia}º dia {daEstacao}, Veridiana, taipeira, chegou descalça a {feudo}, sapateou no barro do pátio e disse que ali havia três casas. Ninguém tinha visto nenhuma.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} levantou a primeira parede de taipa. Veridiana mandou o pedreiro dar um pontapé nela. A parede passa bem.',
    first:
      'No {dia}º dia {daEstacao}, começou em {feudo} uma obra de barro socado. Gastou menos pedra, menos madeira e todos os sapatos.',
    farewell:
      'No {dia}º dia {daEstacao}, Veridiana lavou os pés no poço de {feudo} e foi embora. A água passou uma semana cor de parede.',
  },
  {
    id: 'scouts',
    season: 'summer',
    label: 'Batedores',
    teacher: {
      name: 'Jordão',
      about: 'Faz mapas a pé. Perde-se de propósito e anota.',
    },
    effect: 'Cada expedição concluída no verão explora mais um hexágono do mapa.',
    price: `Quem desenha não carrega: no verão, a expedição volta com ${change(scouts.loot)} menos recursos.`,
    saying: 'Aqui ninguém se perde. A gente chama de conhecer.',
    arrival:
      'No {dia}º dia {daEstacao}, Jordão, que faz mapas a pé, chegou a {feudo} pelo lado errado, agradeceu e anotou que havia um lado errado.',
    learned:
      'No {dia}º dia {daEstacao}, a gente de {feudo} aprendeu a desenhar andando. No primeiro mapa, o feudo saiu do tamanho de uma mosca. Era uma mosca.',
    first:
      'No {dia}º dia {daEstacao}, uma expedição voltou a {feudo} com menos carga e mais mapa. No canto novo alguém escreveu que ali venta.',
    farewell:
      'No {dia}º dia {daEstacao}, Jordão despediu-se de {feudo} e saiu pelo portão da frente. À tarde entrou pelo de trás e despediu-se outra vez.',
  },
  {
    id: 'company',
    season: 'summer',
    label: 'Companhia de passagem',
    teacher: {
      name: 'Capitão Ildefonso',
      called: 'O Capitão Ildefonso',
      about: 'Comanda vinte homens e uma cadeira de dobrar.',
    },
    effect: `Uma vez por ano, do verão até o Cerco, você pode contratar ${company.soldiers} Espadachins por ${thousands(company.cost.gold)} de ouro e ${company.cost.food} de comida. Eles completam os seus Espadachins na Frente, e não ocupam o Quartel nem recebem soldo.`,
    price:
      'É contrato: paga-se adiantado e não há devolução. Eles só lutam no Cerco, e na virada do ano quem sobrou vai embora.',
    saying: 'Aqui o reforço chega cedo e já pergunta do almoço.',
    arrival:
      'No {dia}º dia {daEstacao}, o Capitão Ildefonso chegou a {feudo} com vinte homens, abriu a cadeira no meio do pátio e perguntou quem era o inimigo. Pediram que esperasse.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} aprendeu a ler o contrato do Capitão Ildefonso. São quatro folhas, e três falam de sopa.',
    first:
      'No {dia}º dia {daEstacao}, a Companhia formou na Frente de {feudo}, diante da Horda. O Capitão mandou esperar um instante e conferiu o pagamento.',
    farewell:
      'No {dia}º dia {daEstacao}, o Capitão Ildefonso dobrou a cadeira, bateu continência ao tesoureiro de {feudo} e partiu. O tesoureiro chorou, e era de alívio.',
  },
  {
    id: 'salting',
    season: 'summer',
    label: 'Salga',
    teacher: {
      name: 'Tomásia',
      about: 'Salgadeira. Chora pouco, para não gastar.',
    },
    effect: `O que se salga não estraga: cabe ${change(salting.foodCapacity)} mais comida no feudo, o ano inteiro.`,
    price: `Sal também se cava: no verão, a Mina de Ouro rende ${change(salting.gold)} menos.`,
    saying: 'Aqui a comida dura mais que a visita.',
    arrival:
      'No {dia}º dia {daEstacao}, Tomásia, salgadeira, chegou a {feudo} com três burros carregados, provou a sopa da guarda e descarregou o primeiro ali mesmo.',
    learned:
      'No {dia}º dia {daEstacao}, {feudo} salgou tudo o que parava quieto. O gato aprendeu a não parar.',
    first:
      'No {dia}º dia {daEstacao}, os mineiros de {feudo} largaram o ouro e foram cavar sal. Há presunto pendurado até na porta, e para entrar é preciso pedir licença a um.',
    farewell:
      'No {dia}º dia {daEstacao}, Tomásia partiu de {feudo} com os burros leves. A sopa da guarda ficou sem graça, e ninguém soube dizer se era falta dela ou de sal.',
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
  nextSpring:
    'O centeio só entra no campo na próxima primavera. Até lá, nada muda na Fazenda, nem para mais nem para menos.',
  mapDone: 'O mapa está todo explorado: os Batedores já não acham o que desenhar.',
  saltStone: 'A Pedra de Sal também guarda comida, mas as duas não somam: vale só a Salga.',
  reconstruction:
    'Durante a Reconstrução vale só o desconto dela: a Taipa não barateia nem atrasa obra nenhuma.',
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
  /** A Companhia de passagem: o botão, o acampamento e as contas. */
  company: {
    action: 'Contratar a Companhia',
    offer:
      'São {total} Espadachins até a virada do ano. No Cerco, completam os postos de Espadachins que você já tem na Frente.',
    camped:
      'A Companhia está acampada, com {total} Espadachins. Luta no Cerco e parte na virada do ano.',
    fallen: 'A Companhia não tem mais ninguém de pé. O Capitão assina os papéis sozinho.',
    room: 'Com a formação de agora, só cabem {cabem} de {total} na Frente. Os outros ficam olhando.',
    noRoom:
      'Com a formação de agora, não cabe ninguém da Companhia. Ela só completa posto de Espadachins na Frente, até o limite dele.',
    /** No relatório da batalha. */
    report: 'A Companhia de passagem lutou com {total} Espadachins e perdeu {baixas}.',
    left: {
      all: 'No {dia}º dia {daEstacao}, acabou o contrato da Companhia em {feudo}. Partiram os {total} que vieram, e o Capitão levou a panela por engano.',
      some: 'No {dia}º dia {daEstacao}, acabou o contrato da Companhia em {feudo}. Vieram {total}, e foi menor a fila que partiu. O Capitão leu os nomes todos.',
      none: 'No {dia}º dia {daEstacao}, acabou o contrato da Companhia em {feudo}. Não sobrou quem partisse, e o Capitão desarmou as barracas sozinho.',
    },
  },
  errors: {
    COMPANY_CUSTOM: 'A Companhia só vem a quem aprendeu a chamá-la: é uma lição do verão.',
    COMPANY_SEASON: 'A Companhia passa por aqui do verão em diante.',
    COMPANY_SIEGE: 'O Cerco já começou. O Capitão não assina contrato com pressa.',
    COMPANY_HIRED: 'A Companhia já foi contratada este ano. O Capitão só anda com uma.',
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
