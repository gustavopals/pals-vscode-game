import type { NamedYear } from './types';

export const yearOfThePilgrims: NamedYear = {
  id: 'pilgrims',
  title: 'Ano dos Peregrinos',
  text: 'Correu que há um santo no estábulo, e a estrada encheu-se de gente a pé.',
  chronicle:
    'O Ano {ano} encontrou gente de joelhos à porta do estábulo de {feudo}. O escrivão perguntou que santo era, ouviu três nomes e escreveu: Ano dos Peregrinos.',
  sign: {
    text: 'Alguém deixou uma vela acesa diante do estábulo. Na noite seguinte eram quatro, e uma mulher de joelhos pediu silêncio ao burro.',
    chronicle:
      'No {dia}º dia {daEstacao}, apareceu uma vela acesa diante do estábulo de {feudo}. Na noite seguinte eram quatro, e uma mulher de joelhos pediu silêncio ao burro.',
  },
  cards: [
    {
      theme: 'road',
      card: {
        id: 'isTheSaintHere',
        title: 'O santo é aqui?',
        text: 'Quarenta peregrinos de pés enfaixados perguntam se o santo é aqui. Ninguém sabe de santo nenhum. A mais velha, Dona Eulália, andou nove dias e avisa que, se não é aqui, convém que passe a ser.',
        weight: 0,
        autoResolve: { peasant: 'truth', lord: 'truth', ironKing: 'truth' },
        options: [
          {
            id: 'basins',
            label: 'Servir água quente e sopa',
            cost: { food: 50 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Santo pode faltar. Pé, são oitenta.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou lavar oitenta pés e servir quarenta tigelas. Dona Eulália disse que, para ela, o assunto do santo estava resolvido.',
          },
          {
            id: 'truth',
            label: 'Dizer a verdade',
            effects: [{ type: 'morale', amount: 10, durationDays: 3 }],
            hint: 'Dona Eulália vai ouvir com respeito e sentar-se do mesmo jeito.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} disse aos peregrinos que ali não havia santo. Eles acharam a modéstia muito própria de um lugar santo e ficaram.',
          },
          {
            id: 'yes',
            label: 'Dizer que sim',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'Nunca se perguntou ao burro, e ele nunca negou.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} disse que sim, que o santo era ali. Encheram de moedas a manjedoura, e o burro teve de comer em pé.',
          },
        ],
      },
    },
    {
      theme: 'hearth',
      card: {
        id: 'stableQueue',
        title: 'A fila do estábulo',
        text: 'A fila do estábulo dá a volta ao Salão e passa por dentro da cozinha. Há quem venda lugar nela, quem alugue banquinho, e um rapaz cobra para mostrar a fila inteira de cima da árvore. O cavalariço quer saber a que horas o cavalo come.',
        weight: 0,
        autoResolve: { peasant: 'noon', lord: 'noon', ironKing: 'noon' },
        options: [
          {
            id: 'candles',
            label: 'Vender velas na curva da cozinha',
            cost: { food: 30 },
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'O sebo sai do nosso caldeirão. A pressa sai da fila.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou vender velas na curva da cozinha. Cheiravam a guisado, e muitos peregrinos disseram sentir ali uma presença.',
          },
          {
            id: 'noon',
            label: 'Fechar o estábulo ao meio-dia',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Santo também almoça. O cavalo, com certeza.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou fechar o estábulo ao meio-dia. A fila almoçou junta e, à tarde, ninguém lembrava quem vinha antes de quem.',
          },
        ],
      },
    },
    {
      theme: 'hearth',
      card: {
        id: 'groomsMiracle',
        title: 'O milagre do cavalariço',
        text: 'Um homem chegou de muletas, beijou a manjedoura e saiu andando. O cavalariço Nicolau tinha visto o mesmo homem na véspera, de muletas no ombro, assobiando. Só contou ao senhor, e lá fora já cantam.',
        weight: 0,
        autoResolve: { peasant: 'secret', lord: 'secret', ironKing: 'secret' },
        options: [
          {
            id: 'porter',
            label: 'Pôr o homem a servir a fila',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Quem finge que não anda pode carregar quem não anda.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs o homem das muletas a carregar quem não podia andar. Ao fim da semana, quem precisava delas era ele.',
          },
          {
            id: 'secret',
            label: 'Pedir segredo ao cavalariço',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'A fila paga, e Nicolau só pede que o cavalo durma em paz.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pediu segredo ao cavalariço Nicolau. Ele o guardou tão bem que todos repararam que guardava alguma coisa.',
          },
        ],
      },
    },
  ],
  twists: [
    {
      cardId: 'moreMouths',
      replaces: 'provide',
      option: {
        id: 'waxStall',
        label: 'Confiar à família a banca das velas',
        cost: { wood: 15 },
        effects: [
          { type: 'resources', amounts: { gold: 40 } },
          { type: 'setFlag', flag: 'routine.moreMouths' },
          { type: 'clearFlag', flag: 'routine.masonsMeal' },
          { type: 'clearFlag', flag: 'routine.sawmillRest' },
          { type: 'clearFlag', flag: 'routine.neighborsWatch' },
        ],
        hint: 'Chegam com fome e, antes da noite, já dão troco.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} deu a uma família de viajantes a banca das velas. O filho mais novo vendeu uma ao próprio santeiro.',
      },
    },
    {
      cardId: 'wanderingHealer',
      replaces: 'herbs',
      option: {
        id: 'stallByTheStable',
        label: 'Pô-lo ao lado do estábulo',
        cost: { gold: 25 },
        effects: [{ type: 'healHero', mode: 'half' }],
        hint: 'Atende quem o santo deixou para depois, a começar pelo da casa.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} pôs o curandeiro ao lado do estábulo. {heroi} passou à frente de todos, melhorou, e ninguém soube a qual dos dois agradecer.',
      },
    },
    {
      cardId: 'refugeesAtGates',
      replaces: 'provide',
      option: {
        id: 'pilgrimInn',
        label: 'Erguer com elas uma hospedaria',
        cost: { wood: 40 },
        effects: [
          { type: 'resources', amounts: { gold: 60 } },
          { type: 'morale', amount: 5, durationDays: 2 },
        ],
        hint: 'Quem ficou sem casa sabe o que não pode faltar numa.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} deu madeira às famílias da enchente para uma hospedaria na estrada. A primeira hóspede foi Dona Eulália, que elogiou a cama e refez a sopa.',
      },
    },
    {
      cardId: 'masonsMeal',
      replaces: 'feast',
      option: {
        id: 'eatWithPilgrims',
        label: 'Mandá-los comer com os peregrinos',
        cost: { food: 20 },
        effects: [
          { type: 'morale', amount: 10, durationDays: 2 },
          { type: 'setFlag', flag: 'routine.masonsMeal' },
          { type: 'clearFlag', flag: 'routine.sawmillRest' },
          { type: 'clearFlag', flag: 'routine.neighborsWatch' },
          { type: 'clearFlag', flag: 'routine.moreMouths' },
        ],
        hint: 'A sopa é rala, e a conversa traz nove dias de estrada.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou os pedreiros comerem com os peregrinos. Voltaram à obra com histórias de nove feudos e críticas às muralhas de todos.',
      },
    },
  ],
};
