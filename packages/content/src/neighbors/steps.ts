import type { House } from './types';

export const houseOfTheSteps: House = {
  id: 'steps',
  name: 'Casa dos Cem Degraus',
  crest: { partition: 'chief', field: 'purpure', figure: 'crown', metal: 'silver' },
  elder: {
    name: 'Barão Fradique',
    called: 'O Barão Fradique',
    about: 'Dono de uma escada muito comprida e de muito pouca coisa no alto dela.',
    aged: 'Já para duas vezes na escada. Diz que é para apreciar a vista.',
  },
  heir: {
    name: 'Baltasar',
    about: 'Foi o mordomo da casa. Hoje é o dono, e ainda abre a porta a si mesmo.',
  },
  intro: {
    id: 'stepsDinner',
    title: 'Jantar nos Cem Degraus',
    theme: 'court',
    text: 'O Barão Fradique convidou o feudo para jantar na Casa dos Cem Degraus. São noventa e sete, e ele corou quando viu alguém contando. Serviram a sopa em prata, recolheram a prata e deram a cada convidado, na saída, uma cebola. O mordomo, Baltasar, pediu baixinho que devolvessem a cebola.',
    arrival:
      'No {dia}º dia {daEstacao}, gente de {feudo} jantou na Casa dos Cem Degraus e voltou com fome.',
    options: [
      {
        id: 'praise',
        label: 'Elogiar os cem degraus',
        effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
        regard: { steps: 1 },
        hint: 'Faltam três, e aqui ninguém sabe contar.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} elogiou por escrito os cem degraus do Barão Fradique. Ele pendurou a carta na sala, no prego onde antes havia um quadro.',
      },
      {
        id: 'basket',
        label: 'Mandar uma cesta sem bilhete',
        cost: { food: 50 },
        effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
        regard: { steps: 1 },
        hint: 'Baltasar vai saber de quem é, e vai saber calar.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou uma cesta sem bilhete aos Cem Degraus. O Barão respondeu a ninguém, com muita dignidade, que não era preciso.',
      },
      {
        id: 'silver',
        label: 'Comprar-lhe a prata',
        cost: { gold: 40 },
        effects: [{ type: 'resources', amounts: { gold: 130 } }],
        regard: { steps: -1 },
        hint: 'Quem recolhe a prata tão depressa já pensou em vendê-la.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} comprou a prata do Barão Fradique e a revendeu na estrada pelo triplo. O Barão jantou em barro e disse que era a moda.',
      },
    ],
  },
  need: {
    warm: {
      id: 'stepsCreditors',
      title: 'Doze criados por uma tarde',
      theme: 'court',
      text: 'Três credores vêm almoçar com o Barão Fradique, e ele lhes contou que tem criados. Tem Baltasar. Pede emprestados doze aldeões de boa figura, por uma tarde, que saibam ficar em pé e não respondam a nada. Promete pagar com a próxima safra, que ele também vai precisar pedir emprestada.',
      arrival:
        'No {dia}º dia {daEstacao}, o Barão Fradique mandou medir doze aldeões de {feudo} para doze casacas.',
      options: [
        {
          id: 'lend',
          label: 'Emprestar os doze',
          cost: { food: 40 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { steps: 1 },
          hint: 'Convém que almocem antes. Lá só vão servir.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} emprestou doze aldeões ao Barão Fradique. Um serviu tão bem que os credores lhe ofereceram emprego.',
        },
        {
          id: 'clerk',
          label: 'Emprestar só o escrivão',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          hint: 'Homem com pena na orelha impõe respeito a credor.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou o escrivão ao almoço do Barão Fradique. Ele misturou os papéis, e na sobremesa um dos credores já devia ao Barão.',
        },
        {
          id: 'whisper',
          label: 'Vender a conta certa aos credores',
          effects: [{ type: 'resources', amounts: { gold: 110 } }],
          regard: { steps: -1 },
          hint: 'Pagam bem para saber quantos criados são de verdade.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} contou aos credores do Barão quantos criados havia. Eles almoçaram depressa, e Baltasar fingiu ser doze.',
        },
      ],
    },
    cold: {
      id: 'stepsHerald',
      title: 'O arauto dos Cem Degraus',
      theme: 'court',
      text: 'O Barão Fradique cortou relações com o feudo e mandou avisar por um arauto, com trombeta. O arauto era Baltasar, de chapéu emprestado. Leu a ofensa inteira, guardou a trombeta e perguntou se tinha sobrado alguma coisa do almoço.',
      arrival:
        'No {dia}º dia {daEstacao}, os Cem Degraus cortaram relações com {feudo}, com trombeta e tudo.',
      options: [
        {
          id: 'feed',
          label: 'Dar de comer ao arauto',
          cost: { food: 40 },
          effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
          regard: { steps: 1 },
          hint: 'Arauto de barriga cheia ofende mais baixo.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} deu de comer ao arauto do Barão. Ele voltou com as relações cortadas e meio presunto, e o Barão achou que ficavam quites.',
        },
        {
          id: 'trumpet',
          label: 'Responder com trombeta',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          hint: 'Trombeta nós temos. Falta quem saiba tocar.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} respondeu aos Cem Degraus com trombeta. Tocou o ferreiro, e os dois lados concordaram que bastava.',
        },
        {
          id: 'hire',
          label: 'Contratar o arauto por uma tarde',
          effects: [{ type: 'resources', amounts: { gold: 90 } }],
          regard: { steps: -1 },
          hint: 'Há na aldeia dívida velha que só sai com trombeta.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs o arauto do Barão a cobrar as dívidas da aldeia. Baltasar recebeu todas até anoitecer. O Barão soube pela trombeta.',
        },
      ],
    },
  },
  succession: {
    warm: {
      id: 'stepsNewLord',
      title: 'O senhor que abre a porta',
      theme: 'court',
      text: 'O Barão Fradique morreu devendo vinte anos de salário a Baltasar, e deixou-lhe a casa para acertar as contas. Baltasar aceitou. Continua abrindo a porta e anunciando as visitas, e depois corre para se sentar e recebê-las. Mandou perguntar ao feudo como é que se é senhor de alguma coisa.',
      arrival:
        'No {dia}º dia {daEstacao}, Baltasar, dos Cem Degraus, anunciou-se em {feudo} e ficou esperando que o mandassem entrar.',
      options: [
        {
          id: 'dinner',
          label: 'Ensinar-lhe com um jantar',
          cost: { food: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { steps: 1 },
          hint: 'A primeira lição é não se levantar para servir.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} ensinou Baltasar a ser senhor, com um jantar. Ele ficou sentado até o assado, e aí não aguentou.',
        },
        {
          id: 'steps',
          label: 'Vender-lhe os três degraus que faltam',
          cost: { stone: 50 },
          effects: [{ type: 'resources', amounts: { gold: 130 } }],
          regard: { steps: 1 },
          hint: 'Ele juntou para isso, e escondido do Barão.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} vendeu três degraus à Casa dos Cem Degraus. Baltasar subiu os cem, desceu, e subiu outra vez para conferir.',
        },
        {
          id: 'already',
          label: 'Responder que ele já sabe',
          effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
          hint: 'Faz vinte anos que aquela casa só tem um.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} respondeu a Baltasar que ele já sabia. Ele agradeceu, voltou para casa, anunciou-se e entrou.',
        },
      ],
    },
    cold: {
      id: 'stepsList',
      title: 'A lista do Barão',
      theme: 'court',
      text: 'O Barão Fradique morreu, e a casa ficou para Baltasar, o mordomo, a quem ele devia vinte anos de salário. Entre os papéis havia uma lista de quem o ofendeu. São sete nomes, e o nosso é o primeiro, sublinhado. Baltasar não sabe se herdou também a lista e veio perguntar.',
      arrival:
        'No {dia}º dia {daEstacao}, Baltasar, dos Cem Degraus, trouxe a {feudo} uma lista com sete nomes.',
      options: [
        {
          id: 'supper',
          label: 'Riscar a lista à ceia',
          cost: { food: 50 },
          effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
          regard: { steps: 1 },
          hint: 'Em vinte anos, ninguém nunca lhe puxou a cadeira.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} puxou a cadeira para Baltasar cear. Ele riscou o primeiro nome da lista e, de boca cheia, os outros seis.',
        },
        {
          id: 'first',
          label: 'Pedir para ficar em primeiro',
          effects: [{ type: 'morale', amount: 15, durationDays: 3 }],
          hint: 'Foi a única conta que o Barão manteve em dia.',
          chronicle:
            'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu para continuar em primeiro na lista do Barão. Baltasar concedeu, e a aldeia mandou fazer uma cópia para a Taverna.',
        },
      ],
    },
  },
};
