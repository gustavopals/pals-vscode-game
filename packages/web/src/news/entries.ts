/** Notícias editoriais do app: ações em palavras, sem números de regra ou conteúdo oculto. */
export type NewsEntry = {
  version: string;
  title: string;
  /** Data de publicação; em rascunho, data da redação, explicitamente indicada na tela. */
  date: string;
  status: 'published' | 'draft';
  introduction: string;
  changes: readonly string[];
};

/** Uma crônica por versão, da mais nova para a mais antiga. */
export const NEWS_ENTRIES: readonly NewsEntry[] = [
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.8.0',
    title: 'A primeira noite',
    date: '2026-12-23',
    status: 'published',
    introduction: 'Apareceu uma luz no mato, onde não mora ninguém. Do lado de lá dizem o mesmo.',
    changes: [
      'Funde um feudo e responda ao pedreiro: ele quer saber onde bater a primeira estaca, e o lugar fica no desenho.',
      'Repare na luz do mato quando anoitecer. Quem a acende tem as suas razões.',
      'Responda sem pressa, ou não responda: a primeira noite não cobra nada e não tem prazo.',
      'Precisou sumir no primeiro ano? Depois de um dia inteiro sem ordens, o feudo fecha os portões, e quem vem atacar dá meia-volta.',
      'Na volta, leia quem bateu e foi embora. A primeira ordem abre os portões, e o jogo avisa se o Cerco já estiver marcado.',
      'Em um feudo já em andamento, a primeira noite não acontece, mas os portões do primeiro ano valem.',
    ],
  },
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.7.5',
    title: 'As quatro janelas',
    date: '2026-12-23',
    status: 'published',
    introduction: 'Chegaram mais seis para ensinar. Um deles trouxe a tropa e pediu sopa.',
    changes: [
      'Acenda as quatro janelas da Academia: agora a primavera e o verão também têm lições, cada uma com um ganho e um preço.',
      'Plante centeio debaixo da neve, receba famílias inteiras ou erga paredes de barro, se a escolha for da primavera.',
      'No verão, mande batedores desenhar o mapa, salgue a despensa ou aprenda a contratar soldados de passagem.',
      'Contrate a Companhia para o Cerco e veja, antes de pagar, quantos dela cabem na sua formação.',
      'Procure as barracas ao lado do rio: a tropa acampa lá até o ano virar.',
      'Leia a despedida de quem ensinou. Cada um vai embora com uma história.',
    ],
  },
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.7.4',
    title: 'A casa arrumada',
    date: '2026-12-23',
    status: 'published',
    introduction:
      'O escrivão resolveu contar primeiro o que importa. Ninguém sabe quem o convenceu.',
    changes: [
      'Voltou depois de dias? O que não pode esperar vem no alto, e o que se repetiu na ausência cabe em uma linha.',
      'Cumpra um objetivo e veja o lacre, com o prêmio escrito.',
      'Siga o botão do objetivo: se falta madeira e ninguém corta, ele leva direto à Serraria.',
      'Leia os prazos por extenso, sem confundir horas com minutos.',
      'No celular, a barra de baixo mostra os prazos inteiros, sem cortar.',
      'Assista ao Cerco em paz: os avisos esperam a vez, e o mais grave vem primeiro.',
    ],
  },
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.7.3',
    title: 'A Academia',
    date: '2026-12-23',
    status: 'published',
    introduction: 'Alguém bateu à porta disposto a ensinar. Trouxe cinco pás e nenhuma pergunta.',
    changes: [
      'Erga a Academia do segundo ano em diante, com o Salão no nível que ela pede, e acenda os vitrais, um para cada estação.',
      'Escolha quem vai ensinar. Cada lição vira costume do feudo, com um ganho e um preço, e fica até você trocar.',
      'Leia o que muda antes de pagar. Quem não quiser lição nenhuma não perde nada.',
      'Procure os Feitos longos na coleção: eles contam anos e valem também para o que o feudo já viveu.',
      'Ouça a Torre com mais gosto: os vigias não repetem o mesmo presságio nem avisam de um Cerco que já passou.',
      'Perdeu ou emprestou um aparelho? Em Conta, saia dos outros e continue neste.',
      'Em um feudo já em andamento, a Academia e os Feitos longos começam com o ano novo.',
    ],
  },
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.7.2',
    title: 'Os vizinhos',
    date: '2026-12-23',
    status: 'published',
    introduction: 'Uma mula voltou sozinha, com uma conta presa na orelha.',
    changes: [
      'Conheça as quatro casas em volta do feudo. Elas escrevem do quarto ano em diante, sem prazo para a resposta.',
      'Escolha a quem agradar: cada opção diz qual casa gosta e qual se ofende, e a carta seguinte lembra como você tratou a casa.',
      'Julgue as brigas entre dois vizinhos. Dá para dar razão a um, ao outro ou servir sopa.',
      'Veja na aba Reino quem são eles, como cumprimentam e quem herda a casa quando os anos passam.',
      'Fique à vontade para não responder: nenhuma casa ataca, rouba ou cobra depois.',
      'Em um feudo já em andamento, as cartas começam no próximo ano novo, do quarto em diante.',
    ],
  },
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.7.1',
    title: 'Os anos têm nome',
    date: '2026-12-22',
    status: 'published',
    introduction: 'O escrivão agora espera um motivo antes de batizar o ano.',
    changes: [
      'Descubra que ano é este: do terceiro em diante, cada um ganha nome, emblema e três cartas próprias, e o feudo muda de cara com ele.',
      'Repare no sinal do outono. Ele diz que vem alguma coisa, mas não diz o quê.',
      'Responda com calma: a escolha do outono pode voltar, anos depois, numa história.',
      'Veja menos cartas repetidas. Quase toda carta que apareceu num ano descansa no seguinte.',
      'Em Hoje, saiba quando a tropa come mais do que o campo dá, com o botão para devolver soldados à lavoura.',
      'Comece um feudo novo por uma tela mais bonita e mais curta.',
      'Em um feudo já em andamento, os nomes começam no próximo ano novo, do terceiro em diante.',
    ],
  },
  {
    version: '0.7.0',
    title: 'O Sino Submerso',
    date: '2026-12-22',
    status: 'published',
    introduction: 'Do lago veio um toque de sino. Não há igreja naquela margem.',
    changes: [
      'Escute o que o vigia tem a contar e abra um caderno na aba Reino. As folhas chegam com os anos, sem prazo e sem custo.',
      'Junte o que se diz no Salão, anote o seu palpite e, quando achar que sabe, dê a ordem. Ela é uma só e o feudo vai lembrar.',
      'Enfrente ogros e trolls em menor número nos Cercos depois do primeiro inverno. Cada um ocupa mais lugar na onda, e a sorte pesa menos.',
      'Na dificuldade mais dura, a Horda agora cresce contra quem a vence, e não só porque o tempo passou.',
      'Em um feudo já em andamento, o sino e a nova conta da Horda começam com o ano novo. A Temporada continua igual.',
    ],
  },
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.6.2',
    title: 'O rosto da guerra',
    date: '2026-12-22',
    status: 'published',
    introduction: 'Do alto da muralha dá para ver o estandarte dele fincado na neve.',
    changes: [
      'Abra o Exército quando o Cerco estiver marcado e veja o campo de batalha. A cena mostra as ondas que passaram e o estrago de cada ala da muralha.',
      'Reconheça cada recurso, edifício e ofício pelo seu próprio desenho. Quem prefere o jogo quieto continua com o modo discreto.',
      'Repare no panorama: há bicho novo na mata, a lua segue a de verdade e, no inverno, alguém fez um boneco de neve.',
      'Jogue no celular com botões do tamanho do dedo, tabelas que cabem na tela e um aviso de cada vez.',
      'Comece um feudo novo com os primeiros objetivos à frente, sem procurar por onde começar.',
    ],
  },
  // Publicada com a autorização do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.6.1',
    title: 'O feudo guardado',
    date: '2026-12-22',
    status: 'published',
    introduction: 'Quem governa não deveria perder o castelo por trocar de aparelho.',
    changes: [
      'Guarde o seu feudo em Conta, com um nome e uma senha. Eles abrem o mesmo feudo em qualquer aparelho, e o jogo não pede e-mail.',
      'Continue jogando sem medo de cair: quem aparece de vez em quando não é mais posto para fora, e uma falha da rede não encerra mais a sessão.',
      'Leia na própria carta do Conselho tudo o que cada opção faz na guerra, inclusive o preço em armas.',
    ],
  },
  // Publicada por decisão do autor de 2026-12-22. Fonte: CHANGELOG.md.
  {
    version: '0.6.0',
    title: 'Histórias que voltam',
    date: '2026-12-22',
    status: 'published',
    introduction:
      'Alguém bateu à porta e citou uma resposta antiga. O feudo ganhou rosto, memória e heróis que discutem à mesa.',
    changes: [
      'Responda ao Conselho sabendo que ele guarda algumas escolhas. Uma decisão antiga pode voltar anos depois, em uma história sem prazo e sem castigo.',
      'Acompanhe quem viaja junto na mesma equipe. Quando dois heróis voltarem com uma história, brinde, reconcilie, separe ou deixe que disputem.',
      'Conheça pelo nome e pelo estandarte quem conduz a Horda. Leia o que esse rival lembra do último Cerco.',
      'Prometa ao povo, na primavera, como o ano será lembrado. Cumprir dá um título na Crônica; não cumprir não custa nada.',
      'Veja o feudo mudar no panorama com a estação, a hora e as obras. Abra o mapa ilustrado, conheça o rosto de cada herói e leia as cartas com cena. No modo discreto, os desenhos somem.',
      'Acompanhe o Renome enquanto o ano corre e busque novos Feitos, cada um com o seu selo.',
      'Dê nome aos postos avançados. Leve uma oferenda ao Santuário e escolha a bênção.',
      'Reveja o ano encerrado em quatro quadros na Crônica do Ano. Copie o resultado com um link que abre a mesma prova.',
      'Em um feudo já em andamento, as lembranças, o rival, a promessa, os laços e os quadros começam com o ano novo.',
    ],
  },
  // Publicada por decisão do autor de 2026-12-02, com a data do deploy (2026-12-14). Fonte: CHANGELOG.md.
  {
    version: '0.5.0',
    title: 'Mundo e Legado',
    date: '2026-12-14',
    status: 'published',
    introduction:
      'Os batedores abriram os caminhos da serra. A próxima crônica leva o feudo para além do primeiro inverno.',
    changes: [
      'Amplie o Salão e erga a Capela. Guarde relíquias nos nichos para abençoar o feudo a partir da próxima manhã.',
      'Eleve a Guilda e conduza seus veteranos às jornadas lendárias na cripta e no refúgio do eremita.',
      'Atravesse o inverno para iniciar um novo ciclo anual. Faça Votos no começo do ano e prepare a guarda para a marcha dos trolls.',
      'Copie a semente da partida para fundar outro feudo nas mesmas terras. Some pontos de Legado na conta e desbloqueie um novo cenário rico em ferro.',
      'Abra o Mapa do reino para explorar os arredores entre a névoa. Envie patrulhas, amplie a visão da Torre e visite o Santuário.',
      'Reivindique terras exploradas com postos avançados para somar colheita, madeira, pedra ou ferro contínuo, e repare os postos atingidos em combate.',
      'Dispute a Temporada semanal a partir da aba Reino. Alterne entre seu feudo pessoal e o da disputa, acompanhe a classificação e, depois do fecho, leia as Crônicas dos feudos listados.',
    ],
  },
  // Fonte da data de publicação: CHANGELOG.md.
  {
    version: '0.4.0',
    title: 'Guerra e Cerco',
    date: '2026-11-17',
    status: 'published',
    introduction:
      'Os vigias avistam a Horda no horizonte. Prepare o feudo para o Cerco do Inverno.',
    changes: [
      'Busque ferro nas expedições à mina. Erga o Ferreiro, forje armas e repare o equipamento gasto dos heróis.',
      'Erga o Quartel e treine soldados para guardar o feudo. Os limites dos lotes de treino e recrutamento acompanham o ritmo escolhido.',
      'Salve formações, escolha os comandantes das alas e mantenha uma Defesa ativa.',
      'Consulte a prévia da defesa do feudo ou das ondas do Cerco. Leia o relato para conhecer o destino de cada ala.',
      'Reforce a Muralha com pedra e erga o Baluarte. Repare as alas feridas e prepare a Torre para a defesa.',
      'Quando a Paliçada segura uma incursão, a guarda fica a salvo sem batalha. Nos outros ataques, luta a Defesa ativa que você deixou.',
      'Observe uma Horda que aprende com suas defesas. Leia os presságios dos vigias e prepare outra resposta.',
      'Escolha a Hora da Vigília nas Preferências para preparar sua guarda.',
      'Siga os novos objetivos do Senhor para conhecer a forja, o treino e a prévia da batalha.',
      'Receba novas cartas do Conselho. Ouça refugiados, viajantes e veteranos que chegam aos portões.',
      'Envie heróis para sabotar a Fortaleza e enfraquecer a Horda que marcha contra o feudo.',
      'Marche contra o Acampamento dos saqueadores. Pese o risco de deixar a casa sem quem partiu.',
      'Prepare um Plano de Batalha para o Cerco do inverno. Convoque a milícia quando houver oferta, atravesse as ondas da Horda e cuide do rescaldo.',
      'Leia e baixe a Crônica do Ano encerrado, com estatísticas, pontuação e Feitos.',
      'Consulte os totais do reino e o ranking de ouro na aba Reino. Escolha nas Preferências se quer aparecer no ranking.',
    ],
  },
  // Fontes: docs/retomada-v0.3.md e CLAUDE.md (publicação de 2026-10-15).
  {
    version: '0.3.0',
    title: 'A Guilda',
    date: '2026-10-15',
    status: 'published',
    introduction: 'A estrada trouxe companhia. Agora há heróis à mesa e jornadas além da paliçada.',
    changes: [
      'Acolha a estrangeira que chega pelo Conselho. Contrate outros heróis na Taverna e cuide do soldo da equipe.',
      'Dê um festival na Taverna para alegrar o povo.',
      'Erga a Guilda. Reúna heróis, escolha uma Postura e envie expedições.',
      'Decida o caminho nas encruzilhadas. Leia os relatórios, equipe os achados e envie um Resgate por quem ficou cativo.',
      'Explore novos destinos e expulse os lobos do covil.',
      'Negocie no Mercado. Envie caravanas e escolha quem acompanha a carga pela estrada.',
      'Acolha Mestres trazidos das jornadas e escolha onde seu ofício ajudará o feudo.',
      'Siga novos objetivos e confira a Guilda no Relatório de Retorno e em Antes de partir.',
    ],
  },
  // Fonte: docs/relatorio-v0.2.md; data da tag e da release, após os ajustes de fechamento.
  {
    version: '0.2.0',
    title: 'Estações e Conselho',
    date: '2026-10-05',
    status: 'published',
    introduction: 'O ano ganhou peso. O Conselho acendeu suas velas e os lobos desceram a serra.',
    changes: [
      'Escolha o ritmo e a dificuldade ao fundar um feudo.',
      'Prepare a colheita para as estações e reserve lenha para atravessar o inverno.',
      'Erga o Celeiro e o Armazém. Veja o que enche os depósitos e o que se perde por falta de espaço.',
      'Planeje obras para começarem quando houver recursos e amplie o Salão para abrir outra frente de trabalho.',
      'Cuide do ofício dos trabalhadores e da moral do povo. Confira o que preparar em Antes de partir.',
      'Decida as cartas do Conselho e acompanhe na Crônica o retorno de suas escolhas.',
      'Erga a Torre para seus vigias conhecerem a Ameaça. Prepare a Paliçada contra as incursões dos lobos.',
      'Leia no Relatório de Retorno o que prosperou, o que exigiu um preço e o que ainda pode decidir.',
    ],
  },
  // Fontes: docs/acceptance-v0.1.md e GAME_DESIGN.md §16.1.
  {
    version: '0.1.0',
    title: 'Fundação do feudo',
    date: '2026-10-01',
    status: 'published',
    introduction: 'Pedra Alta abriu seus portões. O primeiro capítulo do reino começou.',
    changes: [
      'Funde seu feudo no navegador e dê suas ordens pela bancada ou pela paleta.',
      'Distribua aldeões entre os ofícios, recrute moradores e erga os edifícios do feudo.',
      'Planeje as obras e acompanhe a produção enquanto cuida de outros assuntos.',
      'Volte para ler a Crônica e o Relatório de Retorno. Consulte o último estado guardado quando faltar ligação.',
      'Gere um Código do Reino para retomar seu feudo em outro navegador.',
      'Escolha um tema claro, escuro ou de alto contraste e governe também pelo teclado.',
    ],
  },
];

/** Só versões estáveis confirmam uma publicação; uma prévia do servidor não a anuncia. */
function versionParts(version: string): number[] | null {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:\+[\w.-]+)?$/.exec(version);
  if (match === null) return null;
  const parts = match.slice(1, 4).map(Number);
  return parts.every(Number.isSafeInteger) ? parts : null;
}

export function compareNewsVersions(left: string, right: string): number | null {
  const a = versionParts(left);
  const b = versionParts(right);
  if (a === null || b === null) return null;
  for (let index = 0; index < 3; index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

/** O rascunho nunca é a versão nova que acende o selo. */
export function latestPublishedNews(serverVersion: string | null): NewsEntry | null {
  if (serverVersion === null) return null;
  return (
    NEWS_ENTRIES.find((entry) => {
      const compared = compareNewsVersions(entry.version, serverVersion);
      return entry.status === 'published' && compared !== null && compared <= 0;
    }) ?? null
  );
}

/** Sem consulta de versão, o histórico continua legível, sem afirmar o que está neste reino. */
export function newsForVersion(serverVersion: string | null): readonly NewsEntry[] {
  return NEWS_ENTRIES.filter((entry) => {
    const compared =
      serverVersion === null ? null : compareNewsVersions(entry.version, serverVersion);
    return entry.status === 'draft' || compared === null || compared <= 0;
  });
}
