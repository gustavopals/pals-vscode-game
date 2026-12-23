import type { House } from './types';

export const houseOfSilence: House = {
  id: 'silence',
  name: 'Casa de São Mudo',
  crest: { partition: 'bordure', field: 'sable', figure: 'raven', metal: 'silver' },
  elder: {
    name: 'Abadessa Escolástica',
    called: 'A Abadessa Escolástica',
    about: 'Fez voto de silêncio, e não de ignorância.',
    aged: 'A letra na lousa já treme. As perguntas, não.',
  },
  heir: {
    name: 'Abadessa Clemência',
    called: 'A Abadessa Clemência',
    about: 'De dia não diz nada. Fala dormindo, e é ouvida com muita atenção.',
  },
  intro: {
    id: 'silenceSlate',
    title: 'A lousa de São Mudo',
    theme: 'hearth',
    text: 'A Abadessa Escolástica, de São Mudo, fez voto de silêncio e quer saber de tudo. Mandou uma freira com uma lousa, e nela está escrito: "E o padeiro, afinal?" Aqui ninguém sabia que havia alguma coisa com o padeiro. Agora não se fala de outra.',
    arrival:
      'No {dia}º dia {daEstacao}, uma freira de São Mudo atravessou {feudo} sem dizer palavra, com uma pergunta numa lousa.',
    options: [
      {
        id: 'tell',
        label: 'Contar o que se descobrir',
        cost: { food: 30 },
        effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
        regard: { silence: 1 },
        hint: 'Leva uma tarde, uma broa e três lousas.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou apurar o caso do padeiro. Era um noivado. A freira escreveu tudo e, no fim, sublinhou o noivo.',
      },
      {
        id: 'trade',
        label: 'Trocar uma notícia por outra',
        effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 40 } }],
        hint: 'Elas não falam, mas sabem por onde se passa.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} trocou notícias com São Mudo. Deu o padeiro e recebeu um caminho, desenhado a giz por quem claramente já o fez de noite.',
      },
      {
        id: 'erase',
        label: 'Devolver a lousa apagada',
        effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
        regard: { silence: -1 },
        hint: 'O padeiro pediu muito.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} devolveu apagada a lousa de São Mudo. A freira olhou para a lousa, olhou para o senhor e saiu fazendo muito barulho com os pés.',
      },
    ],
  },
  need: {
    warm: {
      id: 'silenceGuess',
      title: 'Uma coisa que não cabe na lousa',
      theme: 'hearth',
      text: 'A Abadessa Escolástica sabe de uma coisa que não cabe em lousa nenhuma. Há nove dias anda pelo claustro com a mão na boca. As freiras temem pelo voto e pedem que o feudo mande alguém bom de adivinhar por gestos.',
      arrival:
        'No {dia}º dia {daEstacao}, as freiras de São Mudo pediram a {feudo}, por escrito e com pressa, alguém que adivinhasse gestos.',
      options: [
        {
          id: 'children',
          label: 'Mandar as crianças',
          cost: { food: 30 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { silence: 1 },
          hint: 'Ninguém adivinha melhor, nem mais alto.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou as crianças adivinharem a Abadessa. Acertaram na trigésima tentativa: Frei Tomás, o gato do convento, tinha dado à luz cinco gatinhos.',
        },
        {
          id: 'paper',
          label: 'Vender-lhe papel',
          effects: [{ type: 'resources', amounts: { gold: 90 } }],
          hint: 'O escrivão tem uma resma guardada e cobra por folha.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu papel a São Mudo. A Abadessa encheu onze folhas, todas sobre Frei Tomás, o gato do convento, que é mãe.',
        },
        {
          id: 'spread',
          label: 'Espalhar que ela vai falar',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          regard: { silence: -1 },
          hint: 'Metade do vale vai subir lá para ouvir.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} espalhou que a Abadessa ia falar. Três aldeias subiram a São Mudo com merenda. Ela apareceu na janela e fechou a janela.',
        },
      ],
    },
    cold: {
      id: 'silenceNotice',
      title: 'O que se jantou ontem',
      theme: 'hearth',
      text: 'Amanheceu uma lousa pregada na porta do nosso estábulo. Diz, em boa letra, o que se jantou ontem no Salão, quem repetiu e quem saiu com pão na manga. A Abadessa Escolástica não assinou. Quem assinou foi a nossa cozinheira, embaixo: "confirmo".',
      arrival:
        'No {dia}º dia {daEstacao}, {feudo} soube por uma lousa de São Mudo o que tinha jantado na véspera.',
      options: [
        {
          id: 'reply',
          label: 'Responder na mesma lousa',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          hint: 'Do jantar delas também se sabe alguma coisa.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} respondeu a São Mudo com o jantar do convento. Errou a sobremesa, e a correção chegou antes do meio-dia.',
        },
        {
          id: 'invite',
          label: 'Convidar a Abadessa para jantar',
          cost: { food: 30 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { silence: 1 },
          hint: 'Quem está à mesa não precisa espiar.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} recebeu a Abadessa Escolástica para jantar. Ela não disse uma palavra, e ninguém conseguiu falar de outra coisa.',
        },
        {
          id: 'charge',
          label: 'Cobrar para apagar uma linha',
          effects: [{ type: 'resources', amounts: { gold: 90 } }],
          regard: { silence: -1 },
          hint: 'A da manga já está oferecendo o dobro.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} cobrou para apagar linhas da lousa de São Mudo. Na manhã seguinte havia outra na porta, e era sobre as cobranças.',
        },
      ],
    },
  },
  succession: {
    warm: {
      id: 'silenceCell',
      title: 'A noviça que fala dormindo',
      theme: 'hearth',
      text: 'A Abadessa Escolástica morreu em silêncio, como tinha prometido, e as freiras escolheram Clemência, uma noviça que fala dormindo. De dia ela cumpre o voto. De noite conta tudo, com nomes, e o convento inteiro finge que ronca. Ela pergunta, por escrito, se o feudo lhe faz uma cela mais longe.',
      arrival:
        'No {dia}º dia {daEstacao}, chegou a {feudo} a primeira lousa da Abadessa Clemência, com muitas desculpas.',
      options: [
        {
          id: 'cell',
          label: 'Fazer-lhe a cela afastada',
          cost: { stone: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { silence: 1 },
          hint: 'Parede grossa, e janela só para a mata.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou fazer para a Abadessa Clemência uma cela longe de todos. Na primeira noite havia onze freiras sentadas do lado de fora.',
        },
        {
          id: 'listen',
          label: 'Mandar o escrivão passar a noite',
          effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 50 } }],
          hint: 'Dormindo, ela fala de estradas onde nunca pôs os pés.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou o escrivão passar a noite em São Mudo, de pena na mão. Voltou com um caminho, duas confissões e muito sono.',
        },
      ],
    },
    cold: {
      id: 'silenceSheets',
      title: 'Dezoito folhas',
      theme: 'hearth',
      text: 'A Abadessa Escolástica morreu em silêncio, e a nova, Clemência, é uma noviça que fala dormindo. A primeira noite foi toda sobre o nosso feudo. As freiras escreveram o que ouviram, por dever, e mandaram as dezoito folhas com um pedido de desculpas. Marcaram a melhor com uma fita.',
      arrival:
        'No {dia}º dia {daEstacao}, chegaram a {feudo} dezoito folhas com o que a Abadessa Clemência disse dormindo.',
      options: [
        {
          id: 'read',
          label: 'Ler as folhas na praça',
          effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
          hint: 'Quase tudo é verdade, e o resto é melhor.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} leu na praça o que a Abadessa Clemência diz dormindo. O tesoureiro foi embora na folha da fita, e a aldeia pediu que a repetissem.',
        },
        {
          id: 'pillow',
          label: 'Mandar-lhe um travesseiro de penas',
          cost: { gold: 40 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { silence: 1 },
          hint: 'Do mais grosso. É um presente para o convento inteiro.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou à Abadessa Clemência um travesseiro de penas. Ela passou a falar para dentro dele, e as freiras agradeceram em nove lousas.',
        },
      ],
    },
  },
};
