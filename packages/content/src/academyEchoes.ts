import type { Story } from './stories';

/**
 * Os Ecos da Academia: quem ensinou foi embora quando a lição dele foi trocada, e deixou alguma
 * coisa. Um por lição, no ano seguinte à despedida.
 */
export const academyEchoes: readonly Story[] = [
  {
    id: 'spadeAtTheGate',
    title: 'A despedida de Leocádia',
    theme: 'works',
    afterYears: 1,
    readings: [
      {
        mark: 'ditchesLeft',
        text: 'No dia em que partiu, Leocádia encheu de terra a última vala e bateu nela com a pá, como quem apaga a luz. Não ficou ofendida: disse que vala é como conselho, só presta antes. A pá ficou encostada no portão. Já caíram nela dois guardas e o escrivão.',
        arrival:
          'No {dia}º dia {daEstacao}, o escrivão de {feudo} tropeçou na pá de Leocádia e pediu que alguém decidisse o que fazer com ela.',
        options: [
          {
            id: 'keep',
            label: 'Guardar a pá na Academia',
            effects: [{ type: 'morale', amount: 10, durationDays: 4 }],
            hint: 'Encostada em outro lugar.',
            chronicle:
              'No {dia}º dia {daEstacao}, a pá de Leocádia ganhou um prego na Academia de {feudo}. O escrivão mudou de caminho mesmo assim.',
          },
          {
            id: 'send',
            label: 'Mandar a pá atrás dela',
            cost: { gold: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 3 }],
            hint: 'Ela tem outras quatro, mas gosta desta.',
            chronicle:
              'No {dia}º dia {daEstacao}, um mensageiro saiu de {feudo} com a pá de Leocádia. Achou-a pelo buraco, e voltou com lama e um abraço.',
          },
        ],
      },
    ],
  },
  {
    id: 'audienceOnTheHill',
    title: 'A plateia do morro',
    theme: 'war',
    afterYears: 1,
    readings: [
      {
        mark: 'decoyFiresLeft',
        text: 'Anacleto apagou as fogueiras do morro e partiu, mas deixou o exército: sessenta espantalhos de capacete, em posição de sentido. As crianças deram nome a todos. O mais antigo é sargento, e o vigia já o cumprimenta.',
        arrival:
          'No {dia}º dia {daEstacao}, o vigia de {feudo} quis saber o que fazer com o exército de palha que Anacleto deixou no morro.',
        options: [
          {
            id: 'strip',
            label: 'Recolher os capacetes',
            effects: [
              { type: 'addWeapons', amount: 6 },
              { type: 'resources', amounts: { gold: 40 } },
            ],
            hint: 'Metade era panela. A outra metade, não.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou recolher os capacetes do morro. Os espantalhos renderam-se sem luta, e o sargento, por último.',
          },
          {
            id: 'parade',
            label: 'Passar a tropa de palha em revista',
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'Vão aplaudir. Nenhum deles bebe, e todos chegaram na hora.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} passou em revista a tropa de palha de Anacleto. Repreendeu um corvo por falta de compostura.',
          },
        ],
      },
    ],
  },
  {
    id: 'oneTrapdoorMore',
    title: 'Um alçapão a mais',
    theme: 'road',
    afterYears: 1,
    readings: [
      {
        mark: 'cellarsLeft',
        text: 'Custódia entregou vinte chaves quando foi embora, e o tesoureiro contou vinte e um alçapões. O que sobra fica embaixo da cama dele. De lá vem, em noite de vento, cheiro de queijo bom.',
        arrival:
          'No {dia}º dia {daEstacao}, o tesoureiro de {feudo} achou embaixo da própria cama um alçapão de Custódia que não estava na conta.',
        options: [
          {
            id: 'open',
            label: 'Abrir o alçapão',
            effects: [{ type: 'resources', amounts: { food: 60, gold: 60 } }],
            hint: 'Contrabandista nenhum guarda coisa ruim.',
            chronicle:
              'No {dia}º dia {daEstacao}, abriram em {feudo} o alçapão do tesoureiro. Havia queijo, moedas velhas e um bilhete de Custódia: até que enfim.',
          },
          {
            id: 'sell',
            label: 'Vender o caminho a um viajante calado',
            cost: { food: 20 },
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 130 } }],
            hint: 'Ele janta, paga à vista e desenha aonde o túnel vai dar.',
            chronicle:
              'No {dia}º dia {daEstacao}, um viajante calado jantou em {feudo}, pagou à vista e desceu pelo alçapão de Custódia. O tesoureiro dorme agora do outro lado do quarto.',
          },
        ],
      },
    ],
  },
  {
    id: 'spoonsForTwenty',
    title: 'A receita de Eufrásia',
    theme: 'hearth',
    afterYears: 1,
    readings: [
      {
        mark: 'commonPotLeft',
        text: 'Desde que Eufrásia partiu, cada casa jura que a sopa dela é a verdadeira. São nove receitas, e em nenhuma o alho concorda. Ontem duas vizinhas trocaram colheradas, e não foi pela boca.',
        arrival:
          'No {dia}º dia {daEstacao}, nove panelas subiram ao Salão de {feudo} para o senhor dizer qual era a sopa de Eufrásia.',
        options: [
          {
            id: 'taste',
            label: 'Provar as nove',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Uma sentença destas dura a tarde toda, e ninguém volta para casa com fome.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} provou nove sopas e declarou que Eufrásia tinha mentido para as nove. As cozinheiras fizeram as pazes contra ela.',
          },
          {
            id: 'stir',
            label: 'Juntar as nove em uma',
            effects: [
              { type: 'morale', amount: 5, durationDays: 3 },
              { type: 'resources', amounts: { food: 90 } },
            ],
            hint: 'Fica horrível, e dura até sábado.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou juntar as nove sopas em uma panela. Ninguém gostou, e por isso rendeu.',
          },
        ],
      },
    ],
  },
  {
    id: 'endOfTheStory',
    title: 'O fim da história',
    theme: 'hearth',
    afterYears: 1,
    readings: [
      {
        mark: 'eveningsLeft',
        text: 'Zulmira foi embora no meio de uma história, com a princesa pendurada na janela. A aldeia dividiu-se em duas: metade diz que ela caiu, metade que voou. O padeiro, que defende a queda, já não vende pão a quem defende o voo.',
        arrival:
          'No {dia}º dia {daEstacao}, meia aldeia de {feudo} pediu ao senhor que decidisse o fim da história que Zulmira deixou pela metade.',
        options: [
          {
            id: 'ask',
            label: 'Mandar perguntar a Zulmira',
            cost: { gold: 50 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Ela vai responder. O difícil é que responda a mesma coisa duas vezes.',
            chronicle:
              'No {dia}º dia {daEstacao}, voltou a {feudo} o mensageiro mandado a Zulmira. A princesa desceu pela escada, que ninguém tinha perguntado se havia.',
          },
          {
            id: 'vote',
            label: 'Fazer um fim por votação',
            effects: [
              { type: 'morale', amount: 5, durationDays: 4 },
              { type: 'resources', amounts: { gold: 60 } },
            ],
            hint: 'Cada voto, uma moeda. O padeiro vai votar muito.',
            chronicle:
              'No {dia}º dia {daEstacao}, {feudo} votou o fim da história de Zulmira a uma moeda por voto. A princesa voou, caiu e abriu uma padaria.',
          },
        ],
      },
    ],
  },
  {
    id: 'sackWithoutName',
    title: 'O saco de Simeão',
    theme: 'hearth',
    afterYears: 1,
    readings: [
      {
        mark: 'winterRyeLeft',
        text: 'Simeão foi embora e deixou no Celeiro um saco de sementes, sem dizer de quê. O padeiro jura que é centeio, a parteira jura que é remédio. O gato dorme em cima dele e não dá opinião.',
        arrival:
          'No {dia}º dia {daEstacao}, o padeiro e a parteira de {feudo} levaram ao Salão o saco que Simeão deixou, cada um segurando uma ponta.',
        options: [
          {
            id: 'sow',
            label: 'Plantar e ver o que nasce',
            effects: [
              { type: 'resources', amounts: { food: 80 } },
              { type: 'morale', amount: 5, durationDays: 3 },
            ],
            hint: 'Deve ser centeio. Se não for, é mato com boa fama.',
            chronicle:
              'No {dia}º dia {daEstacao}, plantaram em {feudo} o saco de Simeão. Nasceu centeio, e no meio dele uma abóbora que ninguém explica.',
          },
          {
            id: 'trade',
            label: 'Trocar o saco na feira, sem abrir',
            cost: { food: 30 },
            effects: [{ type: 'resources', amounts: { gold: 130 } }],
            hint: 'Saco fechado vale mais do que saco aberto.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} trocou na feira o saco de Simeão. O comprador também não o abriu, e os dois voltaram para casa contentes.',
          },
        ],
      },
    ],
  },
  {
    id: 'oneGodchildLeft',
    title: 'O afilhado que ficou',
    theme: 'hearth',
    afterYears: 1,
    readings: [
      {
        mark: 'familiesLeft',
        text: 'Damiana levou os afilhados, contou depressa e deixou um. Tem seis anos, come por três e já mudou o nome do porco. Pergunta todo dia se a estrada dela passa por aqui.',
        arrival:
          'No {dia}º dia {daEstacao}, o afilhado que Damiana esqueceu em {feudo} subiu ao Salão para saber com quem se fala sobre o jantar.',
        options: [
          {
            id: 'plate',
            label: 'Pôr mais um prato na mesa',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Um prato. Ele diz que são dois.',
            chronicle:
              'No {dia}º dia {daEstacao}, o afilhado de Damiana ganhou prato, banco e tarefa em {feudo}. A tarefa ele ainda está estudando.',
          },
          {
            id: 'word',
            label: 'Mandar recado à madrinha',
            effects: [
              { type: 'resources', amounts: { gold: 60 } },
              { type: 'morale', amount: 5, durationDays: 4 },
            ],
            hint: 'Ela vai mandar presente. Vir buscar é outra coisa.',
            chronicle:
              'No {dia}º dia {daEstacao}, Damiana respondeu ao recado de {feudo} com uma bolsa de moedas e um casaco muito grande. O menino entendeu que era para crescer aqui.',
          },
        ],
      },
    ],
  },
  {
    id: 'wallInBloom',
    title: 'A parede que deu flor',
    theme: 'works',
    afterYears: 1,
    readings: [
      {
        mark: 'rammedEarthLeft',
        text: 'Veridiana deixou cair sementes no barro da última parede, por capricho ou por descuido. Agora a parede deu flor, e dois guardas já foram vistos com o regador. O pedreiro quer saber se aquilo se poda ou se reboca.',
        arrival:
          'No {dia}º dia {daEstacao}, o pedreiro de {feudo} veio perguntar se a parede que Veridiana deixou se poda ou se reboca.',
        options: [
          {
            id: 'water',
            label: 'Regar a parede',
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'Um balde por dia. A guarda já fez a escala.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou regar a parede de Veridiana. Os guardas passaram a render-se com um balde.',
          },
          {
            id: 'plaster',
            label: 'Rebocar e guardar o que sobrar',
            cost: { gold: 40 },
            effects: [{ type: 'resources', amounts: { wood: 60, stone: 80 } }],
            hint: 'O pedreiro fica em paz. As abelhas, não.',
            chronicle:
              'No {dia}º dia {daEstacao}, rebocaram em {feudo} a parede de Veridiana. Sobraram pedra, madeira e, depois da primeira chuva, uma margarida.',
          },
        ],
      },
    ],
  },
  {
    id: 'mapThatWontFold',
    title: 'O mapa que não dobra',
    theme: 'road',
    afterYears: 1,
    readings: [
      {
        mark: 'scoutsLeft',
        text: 'Jordão deixou na Academia um mapa do tamanho de um lençol. Abriram-no, e ninguém consegue dobrá-lo de novo. Já tentaram três guardas e a costureira. Ele ocupa a mesa, o banco e um pedaço do corredor.',
        arrival:
          'No {dia}º dia {daEstacao}, o mapa que Jordão deixou em {feudo} chegou ao Salão, carregado por quatro pessoas e ainda aberto.',
        options: [
          {
            id: 'hang',
            label: 'Pendurar o mapa na parede',
            effects: [
              { type: 'revealDestination' },
              { type: 'morale', amount: 5, durationDays: 3 },
            ],
            hint: 'Aberto de vez, mostra um canto que vivia na dobra.',
            chronicle:
              'No {dia}º dia {daEstacao}, penduraram em {feudo} o mapa de Jordão. No lugar da dobra havia um caminho.',
          },
          {
            id: 'sell',
            label: 'Vender o mapa a um mercador',
            cost: { food: 20 },
            effects: [{ type: 'resources', amounts: { gold: 120 } }],
            hint: 'Ele compra aberto. Levar é problema dele.',
            chronicle:
              'No {dia}º dia {daEstacao}, um mercador comprou em {feudo} o mapa de Jordão e saiu com ele aberto. Foi visto pela última vez com o vento a favor.',
          },
        ],
      },
    ],
  },
  {
    id: 'soupOnAccount',
    title: 'A conta da sopa',
    theme: 'war',
    afterYears: 1,
    readings: [
      {
        mark: 'companyLeft',
        text: 'O Capitão Ildefonso partiu com as contas certas, menos uma: a da sopa, na Taverna. Deixou de garantia o tambor da Companhia. O taverneiro não sabe tocar, e isso não o tem impedido.',
        arrival:
          'No {dia}º dia {daEstacao}, o taverneiro de {feudo} apresentou ao senhor a conta de sopa do Capitão Ildefonso, com acompanhamento de tambor.',
        options: [
          {
            id: 'drum',
            label: 'Ficar com o tambor',
            effects: [
              { type: 'addWeapons', amount: 5 },
              { type: 'morale', amount: 5, durationDays: 3 },
            ],
            hint: 'Pesa demais para um tambor.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} ficou com o tambor do Capitão Ildefonso. Estava cheio de espadas, o que explicava o som.',
          },
          {
            id: 'pay',
            label: 'Pagar a sopa',
            cost: { gold: 60 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'O taverneiro promete parar.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} pagou a sopa do Capitão Ildefonso. O tambor calou-se, e a rua inteira veio agradecer.',
          },
        ],
      },
    ],
  },
  {
    id: 'hamOfIron',
    title: 'O presunto de Tomásia',
    theme: 'works',
    afterYears: 1,
    readings: [
      {
        mark: 'saltingLeft',
        text: 'Tomásia deixou pendurado no Celeiro um presunto que ninguém consegue cortar. Já levou duas facas e o melhor machado do lenhador. O ferreiro foi vê-lo e saiu de lá pensativo.',
        arrival:
          'No {dia}º dia {daEstacao}, quatro homens trouxeram ao senhor de {feudo} o presunto que Tomásia deixou, e puseram-no no chão com cuidado, por causa do chão.',
        options: [
          {
            id: 'soak',
            label: 'Pôr o presunto de molho no rio',
            effects: [
              { type: 'resources', amounts: { food: 90 } },
              { type: 'morale', amount: 5, durationDays: 3 },
            ],
            hint: 'Três dias bastam. Os peixes que bebam menos.',
            chronicle:
              'No {dia}º dia {daEstacao}, tiraram do rio o presunto de Tomásia, já macio. Em {feudo} comeu-se bem, e os peixes daquela semana vieram temperados.',
          },
          {
            id: 'anvil',
            label: 'Emprestar o presunto ao ferreiro',
            cost: { gold: 40 },
            effects: [{ type: 'addWeapons', amount: 8 }],
            hint: 'Não racha, não amassa e cheira bem.',
            chronicle:
              'No {dia}º dia {daEstacao}, o ferreiro de {feudo} bateu espadas em cima do presunto de Tomásia. Saíram retas, e os cães seguem a tropa desde então.',
          },
        ],
      },
    ],
  },
];
