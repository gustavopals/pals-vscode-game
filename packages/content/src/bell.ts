import type { ArtThemeId } from './art';

/**
 * O mistério do Sino Submerso (v0.7, estado 50). **Este arquivo contém a solução.**
 *
 * O catálogo é público: ele é um dicionário, e não a resposta. A verdade de cada partida sai de um
 * envelope que só o servidor conhece (`engine/bell.ts`), e por isso a semente não a revela.
 *
 * Cada pista firme tem duas leituras, e cada leitura descarta **uma** explicação. A verdadeira nunca é
 * descartada. `bell.test.ts` prova que, na ordem de chegada, a terceira pista firme sempre basta e que,
 * fora de ordem, cinco quaisquer bastam: quem mexer num texto tem de manter o que ele desmente.
 */
export const BELL_TRUTHS = ['works', 'promise', 'theft'] as const;
export type BellTruth = (typeof BELL_TRUTHS)[number];

export type BellNote = { readonly id: string; readonly label: string; readonly margin: string };
export type BellSheet = {
  readonly number: number;
  readonly title: string;
  readonly from: string;
  readonly theme: ArtThemeId;
  /** Uma leitura, ou duas nas pistas firmes, cada uma com a explicação que descarta. */
  readonly readings: readonly { readonly text: string; readonly discards?: BellTruth }[];
  /** O que se anota na margem: sem custo e sem consequência. Na folha 3, é o palpite. */
  readonly notes: readonly BellNote[];
  readonly chronicle: string;
};

export const bellSheets: readonly BellSheet[] = [
  {
    number: 1,
    title: 'O sino debaixo da água',
    from: 'O vigia, à beira do lago',
    theme: 'road',
    readings: [
      {
        text: 'O vento parou ao anoitecer, e do lago veio um toque de sino. Depois outro. Não há igreja naquela margem, nem casa. O vigia foi até a beira, esperou, e jura que o som vinha de baixo. Voltou com as botas molhadas, e desde então ninguém no feudo fala de outra coisa.',
      },
    ],
    notes: [
      { id: 'a', label: 'Abrir um caderno', margin: 'Botas do vigia: pagar.' },
      { id: 'b', label: 'Dizer que foi um sapo', margin: 'Sapo grande.' },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, ouviu-se um sino debaixo do lago de {feudo}. O vigia pediu botas novas.',
  },
  {
    number: 2,
    title: 'A conta do vigia',
    from: 'A porta onde o vigia escreve',
    theme: 'works',
    readings: [
      {
        text: 'O vigia passou a riscar na porta cada noite de sino. Faltam riscos em três noites sem vento, e são justamente as três em que houve baile na aldeia. O mestre de obras falou em acaso. O vigia respondeu que nunca viu água ir a baile.',
        discards: 'works',
      },
      {
        text: 'O vigia passou a riscar na porta os toques de cada noite. Numa foram três, noutra dezessete, noutra um só, tão fraco que ele o riscou fininho. Procurou uma regra com feijões, e depois com a ajuda do escrivão. Não há duas noites iguais, e faltaram feijões.',
        discards: 'promise',
      },
    ],
    notes: [
      { id: 'a', label: 'Mandar que continue', margin: 'A porta vai acabar antes do sino.' },
      {
        id: 'b',
        label: 'Dar-lhe uma porta nova',
        margin: 'A velha fica. Tem mais escrita que o Salão.',
      },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "A conta do vigia".',
  },
  {
    number: 3,
    title: 'Três opiniões e uma sopa',
    from: 'O Salão, à hora da sopa',
    theme: 'hearth',
    readings: [
      {
        text: 'No Salão já não se discute colheita. O mestre de obras diz que é obra: fizeram o sino para o fundo do lago, ele nunca viu torre, e quem o toca é a água, sem mão de ninguém. A cozinheira diz que é nosso: no tempo das avós, com a Horda à vista, a gente desta margem o desceu à corda. Está inteiro, e alguém ainda vai lá dar-lhe sempre os mesmos toques. O tesoureiro diz que é roubado: vinha de outra aldeia, num trenó, o gelo cedeu, e hoje alguém o pesca de gancho, às escondidas. O escrivão escreveu as três na parede. A sopa esfriou.',
      },
    ],
    notes: [
      {
        id: 'works',
        label: 'Dar razão ao mestre de obras',
        margin: 'É obra. Ele acha que tudo é obra.',
      },
      { id: 'promise', label: 'Dar razão à cozinheira', margin: 'É nosso. Repeti a sopa.' },
      {
        id: 'theft',
        label: 'Dar razão ao tesoureiro',
        margin: 'É roubado. Ele contou os talheres antes de sair.',
      },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "Três opiniões e uma sopa".',
  },
  {
    number: 4,
    title: 'O ouvido de Tibúrcio',
    from: 'Um fundidor de passagem',
    theme: 'works',
    readings: [
      {
        text: 'Tibúrcio, fundidor de sinos, parou para ferrar a mula e ficou até a noite, com a orelha encostada num remo metido na água. Ao primeiro toque fez cara de dor de dente. Está rachado, disse, e rachou de pancada, há muito tempo. Ofereceu-se para fazer outro, com desconto.',
        discards: 'promise',
      },
      {
        text: 'Tibúrcio, fundidor de sinos, parou para ferrar a mula e ficou até a noite, com a orelha encostada num remo metido na água. Ao primeiro toque sorriu, coisa que a mula estranhou. Está inteiro, disse, sem uma racha. Sino que cai no fundo de um lago racha, e este não caiu: alguém o pôs lá. Ofereceu-se para fazer um igual, pelo dobro do preço.',
        discards: 'theft',
      },
    ],
    notes: [
      {
        id: 'a',
        label: 'Agradecer o ouvido',
        margin: 'A ferradura ficou por nossa conta. A opinião também.',
      },
      {
        id: 'b',
        label: 'Pedir o preço por escrito',
        margin: 'O tesoureiro leu o preço e ouviu outro sino.',
      },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "O ouvido de Tibúrcio".',
  },
  {
    number: 5,
    title: 'O sino da tarde',
    from: 'A ilhota do lago',
    theme: 'harvest',
    readings: [
      {
        text: 'Durante nove dias o sino tocou também de tarde, com vento e tudo. O mestre de obras falou em correntes, a cozinheira em aviso, o tesoureiro em quadrilha. Por fim mandou-se um barco à ilhota do lago. Era uma vaca. Chama-se Mimosa, tem dona e chocalho, e ninguém sabe como chegou lá.',
      },
    ],
    notes: [
      { id: 'a', label: 'Devolver a vaca', margin: 'Voltou para a ilhota no dia seguinte. Seca.' },
      { id: 'b', label: 'Interrogar a vaca', margin: 'Nega tudo.' },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "O sino da tarde".',
  },
  {
    number: 6,
    title: 'O barco de Simão',
    from: 'O pescador',
    theme: 'road',
    readings: [
      {
        text: 'Simão, o pescador, guarda o barco de quilha para cima. Nas manhãs depois do sino, acha-o de quilha para baixo. O nó da corda também não é o dele: é melhor. Não falta peixe nem remo. Simão não veio fazer queixa. Quer aprender o nó.',
        discards: 'works',
      },
      {
        text: 'Simão, o pescador, lança a rede junto ao sino desde menino e conhece aquele fundo como a própria despensa. A lama em volta está lisa. Não há risco de gancho nem marca de ferro arrastado, e ele nunca achou ali um anzol que não fosse seu. Se alguém anda pescando o sino, disse, é o pior pescador do lago, e esse título já tem dono.',
        discards: 'theft',
      },
    ],
    notes: [
      { id: 'a', label: 'Pedir segredo a Simão', margin: 'Contou à mulher. Ela já sabia.' },
      { id: 'b', label: 'Encomendar-lhe um peixe', margin: 'Trouxe uma bota. Diz que é a época.' },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "O barco de Simão".',
  },
  {
    number: 7,
    title: 'A pedra do altar',
    from: 'O altar do Santuário',
    theme: 'court',
    readings: [
      {
        text: 'Numa fresta do altar do Santuário estava um sininho de cera, com um lago riscado em volta. É oferenda antiga, e traz o pedido escrito a unha: "que ninguém o ouça". A cera guardou a marca de quatro polegares, todos diferentes. O escrivão observou que é muito dedo para um segredo.',
        discards: 'works',
      },
      {
        text: 'Atrás do altar do Santuário alguém talhou por onde a Horda passou no tempo das avós, aldeia por aldeia, com o cuidado de quem faz conta. A lista é comprida e para no rio. Embaixo, com outra letra, lê-se: "ao lago não chegou, nem se viu de lá". É o único pedaço da pedra que brilha, de tanta mão que passou nele.',
        discards: 'promise',
      },
    ],
    notes: [
      {
        id: 'a',
        label: 'Copiar para o caderno',
        margin: 'O escrivão copiou. Corrigiu a ortografia da pedra.',
      },
      {
        id: 'b',
        label: 'Deixar uma vela',
        margin: 'Uma vela. O tesoureiro perguntou de que tamanho.',
      },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "A pedra do altar".',
  },
  {
    number: 8,
    title: 'O turfeiro e o poço',
    from: 'Um turfeiro do Pântano',
    theme: 'wilds',
    readings: [
      {
        text: 'Um turfeiro jura que o sino do lago é o do Pântano Nebuloso, onde uma aldeia inteira foi ao fundo com campanário e tudo. Diz que a água anda por baixo da terra e leva o som. Para prová-lo, gritou o nome da mulher no poço da praça. Ela respondeu, mas estava na janela.',
      },
    ],
    notes: [
      {
        id: 'a',
        label: 'Agradecer a explicação',
        margin: 'Pediu que gritássemos também. Gritamos.',
      },
      { id: 'b', label: 'Mandar tapar o poço', margin: 'A mulher dele agradeceu.' },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "O turfeiro e o poço".',
  },
  {
    number: 9,
    title: 'O livro dos sinos',
    from: 'O cobrador do rei',
    theme: 'market',
    readings: [
      {
        text: 'A coroa cobra imposto por sino desde antes do avô do rei, e o cobrador trouxe o livro. A folha desta margem está completa, ano por ano: sino, nenhum; capela, nenhuma; cabras, doze. Perguntado se alguém podia ter escondido um sino da conta, ele mostrou a linha das cabras. Uma delas estava debaixo de uma cama.',
        discards: 'promise',
      },
      {
        text: 'A coroa cobra imposto por sino desde antes do avô do rei, e o cobrador trouxe o livro. Passou a tarde somando. Nenhuma outra aldeia perdeu sino, nem por roubo, nem por fogo, nem por dívida: os que havia continuam todos pagando. Só falta a folha desta margem, que um rato comeu. O rato, anotou o cobrador, também não foi declarado.',
        discards: 'theft',
      },
    ],
    notes: [
      { id: 'a', label: 'Oferecer-lhe a ceia', margin: 'Comeu bem e anotou o que comeu.' },
      { id: 'b', label: 'Declarar as cabras', margin: 'Treze. Uma é da vizinha.' },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "O livro dos sinos".',
  },
  {
    number: 10,
    title: 'Um fôlego só',
    from: 'O fundo do lago',
    theme: 'wilds',
    readings: [
      {
        text: '{heroi} desceu com uma corda na cintura e uma pedra no colo. Não se vê nada lá embaixo, e foi com os dedos que leu as letras na borda do bronze: "do alto da torre vos chamo". Subiu, repetiu a frase e pediu um cobertor. O mestre de obras ficou um tempo calado, e depois disse que a letra devia ser de outra pessoa.',
        discards: 'works',
      },
      {
        text: '{heroi} desceu com uma corda na cintura e uma pedra no colo, e foi com as mãos que viu o que há lá embaixo. O sino está direito, preso à sua trave, e a trave assenta em quatro lajes calçadas com pedra miúda para não bambear. Nem a mesa do Salão está tão bem posta. Coisa que cai não escolhe onde fica.',
        discards: 'theft',
      },
    ],
    notes: [
      {
        id: 'a',
        label: 'Mandar aquecer vinho',
        margin: 'Desceu uma vez. Bebeu como quem desceu três.',
      },
      {
        id: 'b',
        label: 'Perguntar como é lá embaixo',
        margin: 'Frio, disse. Depois disse: sossegado.',
      },
    ],
    chronicle:
      'No {dia}º dia {daEstacao}, o caderno do sino ganhou uma folha em {feudo}: "Um fôlego só".',
  },
];

/** As três opiniões da folha 3 e o que cada uma promete: é o que as pistas desmentem. */
export const bellOpinions: Record<BellTruth, { readonly who: string; readonly claim: string }> = {
  works: {
    who: 'O mestre de obras',
    claim: 'É obra. Foi feito para o fundo do lago e nunca viu torre. Ninguém o toca: é a água.',
  },
  promise: {
    who: 'A cozinheira',
    claim:
      'É nosso. Foi escondido com a Horda à vista, desceu à corda e está inteiro. Alguém lhe dá sempre os mesmos toques.',
  },
  theft: {
    who: 'O tesoureiro',
    claim:
      'É roubado. Veio de outra aldeia, num trenó, e caiu quando o gelo cedeu. Alguém o pesca de gancho, às escondidas.',
  },
};

export const bellDecision = {
  title: 'O que se faz com o sino',
  text: 'O caderno está aberto na mesa do Salão. O mestre de obras já trouxe a pá, a cozinheira trouxe corda, e o tesoureiro escreveu um pregão que ainda não leu a ninguém. Cada um só espera uma palavra do senhor. Os outros dois vão dizer que já sabiam.',
  options: {
    works: {
      label: 'É obra: cavar na boca do lago',
      hint: 'Se a água o toca, há de haver por onde ela passa.',
    },
    promise: {
      label: 'É nosso: ir buscá-lo com cordas',
      hint: 'Quem desceu à corda, à corda sobe.',
    },
    theft: { label: 'É roubado: chamar o dono', hint: 'Três vales vão ouvir. O ladrão também.' },
  },
  wait: {
    label: 'Esperar mais uma noite',
    hint: 'O sino não tem pressa. O caderno ainda tem folhas em branco.',
    /** Com as dez folhas no caderno, não há mais o que esperar dele. */
    fullHint: 'O sino não tem pressa.',
  },
} as const;

/** O final de cada verdade: a entrada muda com a ordem dada, e o miolo é sempre o verdadeiro. */
export type BellEnding = {
  readonly title: string;
  /** O título de quem acerta. */
  readonly honor: string;
  /** O nome que o lago ganha no mapa. */
  readonly place: string;
  readonly keeper: string;
  /** A marca que fica na paisagem. */
  readonly mark: 'gate' | 'belfry' | 'raft';
  readonly rightEntry: string;
  readonly body: string;
  readonly chronicle: string;
  /** Uma por ano, na Crônica do Ano, em rodízio. */
  readonly yearly: readonly string[];
  /** As duas primeiras cenas depois do final; a terceira é comum. */
  readonly scenes: readonly { readonly title: string; readonly text: string }[];
};
export const bellEndings: Record<BellTruth, BellEnding> = {
  works: {
    title: 'A mão de Teodora',
    honor: 'Senhor das Águas Mansas',
    place: 'Comporta de Teodora',
    keeper: 'Iria',
    mark: 'gate',
    rightEntry:
      'Cavou-se na boca do lago, onde a água faz a volta, e ao terceiro dia a pá bateu em madeira.',
    body: 'É uma comporta de carvalho, mais velha que o feudo, com o sino preso a ela por uma haste. Quando a madeira cede um dedo, a água passa, empurra a haste, e ele toca. Toca o ano inteiro. Só se ouve quando o vento se cala. Na trave há um nome, Teodora, e uma linha talhada para quem viesse depois: "Se me ouvem, ainda há tempo." O mestre de obras leu, tirou o chapéu e mandou buscar carvalho.',
    chronicle:
      'No {dia}º dia {daEstacao}, {feudo} trocou a comporta do lago. O nome de Teodora ficou na trave nova, com a letra dela.',
    yearly: [
      'Iria mediu a água o ano todo com a mesma vara. Diz que quem muda é a vara.',
      'O sino da comporta tocou onze noites. Em nove, Iria já estava acordada.',
      'Iria trocou uma tábua da comporta e escreveu embaixo a data e o nome de quem segurou a lanterna.',
      'Mimosa atravessou o caminho de pedras o ano inteiro. Iria só contou as idas.',
      'Veio gente da cidade estudar a comporta. Iria respondeu a tudo e cobrou o almoço.',
      'Iria ouviu o sino antes do temporal e mandou recolher os barcos. Ninguém perguntou como ela sabia.',
    ],
    scenes: [
      {
        title: 'O caminho da Mimosa',
        text: 'O lago baixou um palmo e mostrou um caminho de pedras até a ilhota. Está explicado como a vaca chegou lá. Iria pôs uma cancela, a vaca aprendeu a cancela, e as duas parecem satisfeitas com o arranjo.',
      },
      {
        title: 'O segundo nome',
        text: 'Iria foi engraxar a haste e achou, do lado que ninguém limpa, outro nome talhado embaixo do de Teodora. É de uma criança, pela altura e pela ortografia. O mestre de obras mediu as letras e calculou seis anos. Concluiu que a obra tinha encarregada.',
      },
    ],
  },
  promise: {
    title: 'Quatro toques',
    honor: 'Padrinho do Sino',
    place: 'Campanário de Belmira',
    keeper: 'Belmira',
    mark: 'belfry',
    rightEntry: 'Levaram-se as cordas ao anoitecer, e na beira do lago já havia alguém sentado.',
    body: 'Belmira tem noventa e um anos, um barco emprestado e um varapau. Eram quatro os que desceram o sino, na noite em que se viram as fogueiras da Horda, e juraram içá-lo no primeiro inverno em que ela não viesse. Ela veio em todos. Dos quatro sobrou Belmira. Quando a água deixa, rema até lá e dá quatro toques, um por cada um, para o sino não pensar que o esqueceram. Quiseram saber por que nunca pediu ajuda. Disse que ninguém tinha perguntado.',
    chronicle:
      'No {dia}º dia {daEstacao}, o sino do lago subiu em {feudo}. Belmira deu quatro toques e, depois de pensar, mais um.',
    yearly: [
      'Belmira deu os quatro toques em quase todas as noites sem vento, e em duas com vento, por teimosia.',
      'Quiseram pôr um corrimão na escada do campanário. Belmira aceitou, para os outros.',
      'Belmira fez anos. Pediu que não dissessem quantos, e a aldeia combinou noventa e um.',
      'Um viajante perguntou por que quatro toques. Belmira contou a história inteira, e ele perdeu a carroça.',
      'A corda do sino gastou-se. Belmira guardou a velha e diz que dorme melhor sabendo onde está.',
      'Numa noite de neve ouviu-se o sino, e depois uma janela. Era Belmira, conferindo se alguém tinha ouvido.',
    ],
    scenes: [
      {
        title: 'O baile',
        text: 'Belmira desceu do campanário para dançar, e nessa noite ninguém deu os quatro toques. Lá pelas tantas a aldeia ouviu o silêncio, e a música parou. Foram todos até lá, de copo na mão. Deram uns trinta.',
      },
      {
        title: 'O quinto toque',
        text: 'Belmira ensinou os quatro toques a uma menina da aldeia, por causa do frio nos dedos. A menina aprendeu depressa e dá sempre cinco. Belmira mandou contar outra vez. A menina contou nos dedos da velha, um por um, e sobrou o dela.',
      },
    ],
  },
  theft: {
    title: 'O neto do ladrão',
    honor: 'Juiz do Meio do Lago',
    place: 'Sino do Meio',
    keeper: 'Bastião',
    mark: 'raft',
    rightEntry:
      'O pregoeiro chamou o dono do sino em três vales. Só veio um homem, de noite, com um gancho debaixo da capa e a cara de quem já ensaiou.',
    body: 'Bastião é moleiro. O avô dele roubou o sino da aldeia da outra margem, por causa de uma noiva, de uma aposta com três amigos ou das duas coisas. Levou-o de trenó pelo lago gelado e chegou até a metade. O neto tenta pescá-lo há anos, nas noites em que o vento não lhe leva o barco, para o devolver antes que alguém dê pela falta. A outra margem deu pela falta no dia seguinte. Só esperava que alguém pedisse desculpa.',
    chronicle:
      'No {dia}º dia {daEstacao}, Bastião pediu desculpa em nome do avô. A outra margem aceitou antes do fim da frase, porque estava frio.',
    yearly: [
      'Bastião remou entre as margens em todos os dias santos. Já pede que inventem menos.',
      'As duas margens discutiram a quem cabe polir o sino. Bastião poliu metade.',
      'Bastião devolveu também um balde, que ninguém tinha dado por roubado.',
      'A jangada soltou-se numa noite de vento e foi parar na outra margem. Devolveram-na com recibo.',
      'Um menino perguntou a Bastião se ele era ladrão. Disse que não, que era neto.',
      'Bastião ensinou a remar quem quis. O gancho está na parede do moinho, com uma flor.',
    ],
    scenes: [
      {
        title: 'Dias santos',
        text: 'O Sino do Meio tem duas cordas. Combinou-se que cada margem o tocaria nos seus dias santos, e só depois se soube que a outra margem tem quarenta e um. Bastião leva e traz os protestos. Já não os lê, por educação.',
      },
      {
        title: 'A noiva do trenó',
        text: 'Da outra margem veio uma senhora muito direita perguntar por Bastião. Queria saber se era verdade que o avô dele tinha roubado um sino por causa de uma noiva. Era. A noiva era ela, disse, e tinha pedido um anel.',
      },
    ],
  },
};

/** A ordem que não era a certa: cumprida, dá numa história, e é por causa dela que a verdade aparece. */
export const bellMistakes: Record<
  BellTruth,
  {
    readonly honor: string;
    readonly mark: 'ducks' | 'silentTower' | 'receipts';
    readonly entry: Partial<Record<BellTruth, string>>;
  }
> = {
  works: {
    honor: 'Senhor da Vala',
    mark: 'ducks',
    entry: {
      promise:
        'Cavou-se três dias na boca do lago. Achou-se lodo, uma panela e água, que encheu a vala antes do almoço. Os patos chegaram à tarde. À noite, quem ficou guardando as pás viu um barco sair sem lanterna, direito ao lugar do sino, e esperou por ele na margem.',
      theft:
        'Cavou-se três dias na boca do lago. Achou-se lodo, uma panela e água, que encheu a vala antes do almoço. Os patos chegaram à tarde. À noite, quem ficou guardando as pás viu um barco sair sem lanterna, direito ao lugar do sino, e esperou por ele na margem.',
    },
  },
  promise: {
    honor: 'Senhor da Torre Muda',
    mark: 'silentTower',
    entry: {
      works:
        'Ergueu-se primeiro o campanário, por confiança, e só depois se levaram as cordas. O sino subiu um palmo e parou, preso em alguma coisa. Foi preciso descer outra vez para ver em quê.',
      theft:
        'Ergueu-se primeiro o campanário, por confiança, e só depois se levaram as cordas. O sino subiu um palmo e parou, preso em alguma coisa. Era um trenó. Na margem, um homem com um gancho debaixo da capa tirou o chapéu.',
    },
  },
  theft: {
    honor: 'Senhor dos Sete Recibos',
    mark: 'receipts',
    entry: {
      works:
        'Vieram sete donos, cada um com recibo, e dois recibos tinham a mesma letra. O tesoureiro mandou que reconhecessem o sino pela voz. Foi a primeira noite em que a margem inteira ficou calada. E então ouviu-se, por baixo do toque, a água batendo em madeira.',
      promise:
        'Vieram sete donos, cada um com recibo, e dois recibos tinham a mesma letra. O tesoureiro mandou que reconhecessem o sino pela voz. Foi a primeira noite em que a margem inteira ficou calada. E então ouviu-se, por baixo do toque, um remo.',
    },
  },
};

/** A terceira cena, igual nas três verdades. */
export const bellLastScene = {
  title: 'O outro sino',
  text: 'Numa noite parada o sino do lago calou, e outro respondeu. Vinha dos lados do Pântano Nebuloso, abafado, como quem fala com a boca cheia de água. O mestre de obras, a cozinheira e o tesoureiro olharam-se, e viu-se que cada um já tinha uma opinião. O escrivão foi buscar o giz.',
} as const;

export const bellRules = {
  /** O mistério nunca abre antes deste ano do feudo. */
  firstYear: 2,
  /** Dias do ano em que uma folha pode chegar, por ritmo: fora do inverno, para não disputar com o Cerco. */
  days: { fast: [10, 52], normal: [10, 31, 52], slow: [10, 24, 38, 52] },
  /** Com esta folha anotada, o senhor pode decidir. */
  decisionSheet: 7,
  /** Dias de jogo entre a ordem e o final. */
  endingDays: 10,
  morale: { amount: 20, durationDays: 4 },
  /** Dia do ano das cenas de depois, no verão, uma por ano. */
  sceneDay: 31,
} as const;

export const bellTexts = {
  notebook: 'O caderno do sino',
  blank: 'Há folhas em branco.',
  reminder: 'O caderno do sino tem uma folha nova.',
  ready: 'O caderno do sino espera uma palavra sua.',
  ordered: 'A ordem foi dada. O lago vai responder a seu tempo.',
  guessedRight: 'O senhor já tinha dito isso. Depois mudou de ideia.',
  nobody: 'Iria, filha de Simão,',
  pilgrim: 'Um peregrino, que o copiou do altar do Santuário',
  errors: {
    BELL_NOT_OPEN: 'Essa folha não está à espera de anotação.',
    BELL_NOT_READY: 'O caderno ainda não dá para decidir.',
  },
} as const;
