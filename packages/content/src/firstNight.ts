import type { ArtThemeId } from './art';
import type { Story } from './stories';

/**
 * A primeira noite (v0.8, Fase B; ADR 0031): quatro cenas curtas entre a fundação e a primeira carta.
 * Não expiram, não dão recurso, moral nem ponto e não contam como carta respondida. Os prazos são de
 * tempo real, iguais em todo ritmo. Textos aprovados pelo autor em 2026-12-23
 * (docs/planejamento-v0.8/textos-v0.8-lote-1.md): `firstNight.test.ts` confere que são os de lá.
 */
export const FIRST_NIGHT_SCENE_IDS = ['stake', 'visitor', 'light', 'answer'] as const;
export type FirstNightSceneId = (typeof FIRST_NIGHT_SCENE_IDS)[number];
/** Onde a primeira estaca foi batida: é o que decide quem reage. */
export const FIRST_NIGHT_PLACES = ['well', 'road'] as const;
export type FirstNightPlace = (typeof FIRST_NIGHT_PLACES)[number];

export type FirstNightOption = {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
  readonly chronicle: string;
  /** O que a escolha muda e a tela promete, quando promete alguma coisa. */
  readonly effect?: string;
};
export type FirstNightTelling = {
  readonly title: string;
  readonly theme: ArtThemeId;
  readonly text: string;
  readonly arrival: string;
  readonly options: readonly FirstNightOption[];
};

export const firstNightRules = {
  /** Da resposta da estaca até alguém reagir. */
  visitorAfterRealMs: 8 * 60_000,
  /** Da fundação até a luz, responda o jogador à estaca ou não. */
  lightAfterRealMs: 18 * 60_000,
  /** Da resposta da luz até ela se explicar. */
  answerAfterRealMs: 2 * 3_600_000,
} as const;

const CHANGES_ANSWER = 'Muda como a resposta chega.';

export const firstNight: {
  readonly stake: FirstNightTelling;
  readonly visitor: Readonly<Record<FirstNightPlace, FirstNightTelling>>;
  readonly light: FirstNightTelling;
  /** `text` vem depois da frase de `openings` que a resposta à luz pede. */
  readonly answer: FirstNightTelling & { readonly openings: Readonly<Record<string, string>> };
} = {
  stake: {
    title: 'A primeira estaca',
    theme: 'works',
    text: 'O pedreiro tem uma estaca, um martelo e uma pergunta: onde começa o feudo? Junto ao poço, o chão é mole. À beira da estrada, todo mundo dá palpite.',
    arrival:
      'No {dia}º dia {daEstacao}, o pedreiro de {feudo} pediu a palavra do senhor antes da primeira martelada. Avisou que era a última vez que pedia.',
    options: [
      {
        id: 'well',
        label: 'Bater a estaca junto ao poço',
        hint: 'Quem busca água demora, e é da demora que se faz uma praça.',
        chronicle:
          'No {dia}º dia {daEstacao}, bateu-se junto ao poço a primeira estaca de {feudo}. Entrou fácil, e o pedreiro desconfiou.',
      },
      {
        id: 'road',
        label: 'Bater a estaca à beira da estrada',
        hint: 'Quem passa vê, e quem vê pergunta o preço.',
        chronicle:
          'No {dia}º dia {daEstacao}, bateu-se à beira da estrada a primeira estaca de {feudo}. Três viajantes já explicaram que está torta.',
      },
    ],
  },
  visitor: {
    well: {
      title: 'Quem chegou primeiro',
      theme: 'hearth',
      text: 'Em volta da estaca já há quatro pessoas e um balde. Otília quer que o senhor diga quem chegou primeiro, porque foi ela. Os outros três querem a mesma coisa, pelo mesmo motivo.',
      arrival:
        'No {dia}º dia {daEstacao}, formou-se em {feudo} a primeira fila. Tem quatro pessoas e quatro começos.',
      options: [
        {
          id: 'bench',
          label: 'Pôr um banco ao lado da estaca',
          hint: 'Fila sentada reclama mais baixo.',
          chronicle:
            'No {dia}º dia {daEstacao}, puseram um banco junto ao poço de {feudo}. Otília sentou-se primeiro, e a questão ficou resolvida.',
        },
        {
          id: 'queue',
          label: 'Deixar que se entendam',
          hint: 'Vão se entender. Vai demorar, e dá para ouvir daqui.',
          chronicle:
            'No {dia}º dia {daEstacao}, a fila do poço de {feudo} decidiu sozinha quem era o primeiro. São dois, em dias alternados.',
        },
      ],
    },
    road: {
      title: 'A mula na estaca',
      theme: 'road',
      text: 'Um almocreve amarrou a mula na estaca e foi procurar a taverna. Não há taverna. A mula já comeu a bandeirola, e Otília, que a bordou, está diante dela de braços cruzados.',
      arrival:
        'No {dia}º dia {daEstacao}, uma mula comeu a primeira bandeirola de {feudo}. Começou pela ponta.',
      options: [
        {
          id: 'pennant',
          label: 'Bordar outra, mais alta',
          hint: 'Fora do alcance de mula. Otília já mediu o pescoço.',
          chronicle:
            'No {dia}º dia {daEstacao}, subiu em {feudo} uma bandeirola nova, um palmo acima da mula. A mula passou a tarde olhando para ela.',
        },
        {
          id: 'mule',
          label: 'Deixar a mula de porteira',
          hint: 'Já olha torto para quem chega. É meio caminho.',
          chronicle:
            'No {dia}º dia {daEstacao}, a mula do almocreve ficou de porteira em {feudo} até o dono voltar. Revistou dois chapéus.',
        },
      ],
    },
  },
  light: {
    title: 'A luz no mato',
    theme: 'wilds',
    text: 'Há uma luz acesa no mato, onde não mora ninguém. O vigia jura que ela não se mexe. Jurou três vezes, e em cada uma falou mais baixo.',
    arrival:
      'Na primeira noite de {feudo}, o vigia apontou uma luz no mato. Ficou de braço no ar até alguém subir.',
    options: [
      {
        id: 'send',
        label: 'Mandar alguém até lá',
        effect: CHANGES_ANSWER,
        hint: 'Já há dois voluntários. São os que não ouviram a pergunta.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou ver a luz do mato. Foram dois, para um dar coragem ao outro, e não se combinou qual.',
      },
      {
        id: 'kindle',
        label: 'Acender outra luz, virada para ela',
        effect: CHANGES_ANSWER,
        hint: 'Se for gente, responde. Se não for, também se fica sabendo.',
        chronicle:
          'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou acender uma luz virada para o mato. A de lá apagou-se, pensou um pouco e acendeu de novo.',
      },
      {
        id: 'wait',
        label: 'Esperar que amanheça',
        effect: CHANGES_ANSWER,
        hint: 'De dia, mato é só mato.',
        chronicle:
          'No {dia}º dia {daEstacao}, {feudo} foi dormir e deixou a luz do mato acesa. O vigia não dormiu, e fez questão de que se soubesse.',
      },
    ],
  },
  answer: {
    title: 'Quem acende a luz',
    theme: 'wilds',
    openings: {
      send: 'Os dois voltaram com mel na barba e uma vizinha.',
      kindle: 'A luz do mato atravessou o campo e bateu à porta.',
      wait: 'Já que ninguém foi, a luz veio.',
    },
    text: 'Chama-se Brígida, cria abelhas no mato há nove anos e faz velas. Acende uma por noite, para ver quanto dura e saber quanto cobrar. Vinha sem dormir: apareceu uma luz do lado de cá, onde não mora ninguém.',
    arrival:
      'No {dia}º dia {daEstacao}, soube-se em {feudo} quem acendia a luz do mato. Ela também tinha um vigia, e o vigia dela é um cão.',
    options: [
      {
        id: 'signal',
        label: 'Combinar um sinal com ela',
        hint: 'Vela acesa, tudo bem. Vela apagada, venham ver.',
        chronicle:
          'No {dia}º dia {daEstacao}, {feudo} e Brígida combinaram um sinal: enquanto houver luz dos dois lados, ninguém se preocupa. Todos dormiram, menos o vigia, que agora tem duas luzes para olhar.',
      },
      {
        id: 'soup',
        label: 'Convidá-la para a sopa',
        hint: 'Nove anos é muito tempo para jantar com abelhas.',
        chronicle:
          'No {dia}º dia {daEstacao}, Brígida jantou em {feudo} e elogiou o silêncio. Não havia silêncio nenhum. Ela comparava com as abelhas.',
      },
    ],
  },
};

export const firstNightTexts: {
  readonly reduced: Readonly<Record<FirstNightSceneId, string>>;
  readonly waiting: Readonly<Record<string, string>>;
  readonly panorama: Readonly<Record<FirstNightPlace | 'light' | 'brigida', string>>;
  readonly errors: Readonly<Record<'FIRST_NIGHT_NOT_OPEN' | 'FIRST_NIGHT_ANSWERED', string>>;
} = {
  /** Em Hoje, com a cena reduzida a uma linha. */
  reduced: {
    stake: 'O pedreiro ainda espera, sentado na estaca.',
    visitor: 'Há alguém à espera junto à estaca.',
    light: 'Há uma luz acesa no mato.',
    answer: 'A luz do mato quer uma palavra.',
  },
  /** Entre a resposta à luz e a chegada de quem a acende, pela resposta. */
  waiting: {
    send: 'Os dois ainda não voltaram. A luz continua acesa.',
    kindle: 'As duas luzes olham uma para a outra.',
    wait: 'Ainda está escuro no mato, menos num ponto.',
  },
  /** O panorama, para quem o ouve. */
  panorama: {
    well: 'Uma estaca junto ao poço.',
    road: 'Uma estaca à beira da estrada.',
    light: 'Uma luz acesa no mato.',
    brigida: 'A luz de Brígida, no mato.',
  },
  errors: {
    FIRST_NIGHT_NOT_OPEN: 'Isso ainda não aconteceu.',
    FIRST_NIGHT_ANSWERED: 'Essa resposta já foi dada.',
  },
};

/**
 * Os Ecos da primeira noite: a estaca volta dois anos depois e a luz, três. Passam na frente dos
 * outros porque as marcas são as mais antigas da partida, e não por regra própria.
 */
export const firstNightEchoes: readonly Story[] = [
  {
    id: 'stakeThatTook',
    title: 'A estaca que pegou',
    theme: 'works',
    afterYears: 2,
    readings: [
      {
        mark: 'stakeAtTheWell',
        text: 'A primeira estaca do feudo, aquela junto ao poço, deu folha. O pedreiro diz que é defeito da madeira. Já faz sombra para dois, e a fila quer saber de quem é a vez de regar.',
        arrival:
          'No {dia}º dia {daEstacao}, a primeira estaca de {feudo} deu folha. O pedreiro foi chamado para se explicar.',
        options: [
          {
            id: 'grow',
            label: 'Deixar crescer',
            effects: [{ type: 'morale', amount: 15, durationDays: 4 }],
            hint: 'Um dia vão dizer que o feudo foi feito em volta da árvore.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} mandou deixar crescer a primeira estaca. O pedreiro tirou o chapéu para ela, e depois pendurou-o num galho.',
          },
          {
            id: 'plant',
            label: 'Plantar o resto do feixe',
            cost: { gold: 40 },
            effects: [{ type: 'resources', amounts: { wood: 130 } }],
            hint: 'Uma pegou por engano. As outras podem pegar de propósito.',
            chronicle:
              'No {dia}º dia {daEstacao}, espetaram em {feudo} o resto do feixe. Pegaram todas, menos a que o pedreiro escolheu.',
          },
        ],
      },
      {
        mark: 'stakeAtTheRoad',
        text: 'A primeira estaca do feudo, aquela à beira da estrada, já não se vê. Cada viajante pregou nela um aviso, e há avisos sobre avisos. No mais antigo, alguém procura uma taverna.',
        arrival:
          'No {dia}º dia {daEstacao}, a primeira estaca de {feudo} apareceu tão coberta de avisos que um viajante lhe pediu licença.',
        options: [
          {
            id: 'charge',
            label: 'Cobrar por aviso',
            effects: [{ type: 'resources', amounts: { gold: 90 } }],
            hint: 'Quem prega, paga. Quem lê, agradece.',
            chronicle:
              'No {dia}º dia {daEstacao}, passou-se a cobrar por aviso em {feudo}. No dia seguinte havia na estaca um aviso contra a cobrança, e estava pago.',
          },
          {
            id: 'read',
            label: 'Ler todos em voz alta',
            cost: { food: 40 },
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Com pão e queijo, dura a tarde.',
            chronicle:
              'No {dia}º dia {daEstacao}, leram na praça de {feudo} os avisos da primeira estaca. Reapareceram um tio, duas galinhas e uma dívida.',
          },
        ],
      },
    ],
  },
  {
    id: 'nightWithoutLight',
    title: 'A noite sem luz',
    theme: 'wilds',
    afterYears: 3,
    readings: [
      {
        mark: 'brigidaSignal',
        text: 'Esta noite a luz do mato não se acendeu. Pelo combinado, vela apagada quer dizer: venham ver. Metade do feudo já está no portão, de lanterna na mão. O vigia vai na frente, e ninguém lhe pediu.',
        arrival:
          'No {dia}º dia {daEstacao}, faltou no mato a luz de Brígida, e todo mundo em {feudo} reparou ao mesmo tempo.',
        options: [
          {
            id: 'go',
            label: 'Ir com eles',
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'Se não for nada, terá sido um belo passeio.',
            chronicle:
              'No {dia}º dia {daEstacao}, {feudo} atravessou o mato para acudir Brígida. Ela tinha adormecido. Acordou com quarenta pessoas no quintal e pôs água para ferver.',
          },
          {
            id: 'candles',
            label: 'Levar-lhe velas',
            cost: { gold: 50 },
            effects: [
              { type: 'revealDestination' },
              { type: 'morale', amount: 10, durationDays: 4 },
            ],
            hint: 'Ela faz velas. Ainda assim, não se chega de mãos vazias.',
            chronicle:
              'No {dia}º dia {daEstacao}, o senhor de {feudo} levou velas a quem faz velas. Brígida tinha só adormecido, e mostrou em troca o caminho que as abelhas usam.',
          },
        ],
      },
      {
        mark: 'brigidaSoup',
        text: 'Brígida nunca faltou à sopa. Hoje faltou. No lugar dela veio um enxame, que pousou na cadeira vazia e está muito quieto, como quem espera ser servido.',
        arrival:
          'No {dia}º dia {daEstacao}, um enxame ocupou a cadeira de Brígida no Salão de {feudo}. Ninguém lhe disse que estava guardada.',
        options: [
          {
            id: 'serve',
            label: 'Servir a sopa e esperar',
            effects: [{ type: 'morale', amount: 20, durationDays: 4 }],
            hint: 'A cadeira está ocupada. Insistir seria falta de educação.',
            chronicle:
              'No {dia}º dia {daEstacao}, {feudo} jantou com um enxame à mesa. Brígida chegou à sobremesa, com um cesto, à procura dele. Nunca tinha visto a gente comer tão calada.',
          },
          {
            id: 'follow',
            label: 'Abrir a janela e segui-lo',
            cost: { food: 40 },
            effects: [{ type: 'revealDestination' }, { type: 'resources', amounts: { gold: 100 } }],
            hint: 'Abelha sabe voltar para casa. É só correr.',
            chronicle:
              'No {dia}º dia {daEstacao}, metade de {feudo} correu atrás de um enxame. Acharam Brígida no alto de uma árvore, procurando o mesmo enxame, e um caminho que não estava no mapa.',
          },
        ],
      },
    ],
  },
];
