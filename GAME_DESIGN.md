# Lords of the Guild — Game Design Document (GDD)

> **Status:** design consolidado / base para desenvolvimento com agentes de código (Codex, Claude Code)  
> **Versão do documento:** 0.11 (com as regras e a implementação da v0.5, "Mundo e Legado", fechadas pelo autor em 2026-11-17 no [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), decisões D-1 a D-31, e entregues até o estado 46 e protocolo 4, incluindo as correções da revisão de risco V5H-T2b de 2026-11-30; na 0.10, a resposta do autor à D-39, de 2026-10-26: as incursões do roteiro dos dias 25 e 37 de jogo são leves e não ferem, e o lote 2 de decisões da v0.4, decisões 15 a 24, aprovado em 2026-10-23 no [ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md), passou ao texto; na 0.9, o lote 1 da v0.4, [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), aprovado em 2026-10-16, e a indicação explícita de "de jogo" ou "reais" em todos os prazos; na 0.8, as regras da v0.3 nos ADRs [0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md) e [0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), aprovadas em 2026-10-05; na 0.7, as regras da v0.2 nos ADRs 0013 a 0016)\
> **Idioma:** português (Brasil)  
> **Plataforma inicial:** app web no navegador, com aparência de editor de código (cliente) + servidor Node.js com PostgreSQL (contas e progresso online)  
> **Gênero:** estratégia e gerenciamento medieval assíncrono, com RPG de guilda e batalhas táticas por formação  
> **Inspirações:** Tribal Wars e OGame (progressão assíncrona), Against the Storm e Frostpunk (pressão das estações), Reigns e King of Dragon Pass (dilemas), Darkest Dungeon (expedições com risco), Into the Breach (combate determinístico e legível), auto-battlers (formação como decisão central).

**Em uma frase:** um feudo que você governa nas pausas do café, onde cada semana é um ano, e cada ano termina com um cerco que você passou a semana inteira preparando.

---

## 0. Como ler este documento

- Cada mecânica traz a **tag de versão** em que entra no jogo: `[v0.1]`, `[v0.2]`, `[v0.3]`, `[v0.4]`, `[v0.5]`, `[v0.6]`. Um agente implementando a `v0.2` deve ignorar tudo com tag maior, mas **não pode tomar decisões de arquitetura que impeçam** as versões seguintes (ver §14).
- A **semana completa de diversão** descrita em §2 fica pronta a partir da `v0.4`. As versões anteriores são incrementos jogáveis, cada um com seus próprios critérios de aceitação (§16).
- **Todos os números** deste documento são parâmetros iniciais de balanceamento. Vivem em arquivos de conteúdo/configuração (§14.4), nunca espalhados pela interface ou pelo motor.
- Nomes de jogo em português; identificadores de código em inglês (`townHall`, `lumberMill`, `siegeWave`).
- Mudanças em relação à v0.1 estão resumidas em §17 ("Decisões desta revisão").
- O jogo é **online desde a v0.1**: o progresso vive em um servidor Node.js + PostgreSQL, a conta nasce em um clique e o jogador continua de qualquer máquina. "Online" aqui não significa interação entre jogadores (isso é v1.0): significa servidor autoritativo e progresso persistente (§14).
- Mudanças da 0.3 em relação à 0.2: §1.1 (pilar 6), §4.3, §5.8, §11.6, §13.1, §13.6, §13.9, §14 inteira, §15.3 a §15.5, §16, §17 e §18.
- Mudanças documentais da 0.4: §14.5–14.10 e critérios de §16.1; decisões registradas em [ADRs 0003–0005](docs/decisions/README.md). Os contratos desta revisão estão refletidos no `MVP-ROADMAP.md` desde a versão 1.1 e foram implementados na Fase 2 (servidor) e na Fase 3 (cliente).
- Mudança da 0.5: o cliente deixa de ser uma extensão do VS Code e passa a ser um **app web com aparência de editor** ([ADR 0008](docs/decisions/0008-cliente-web-com-aparencia-de-editor.md)). Mudam §1, §13, §14.1, §14.2, §14.7 (vínculo GitHub), §14.10, §14.12–14.14, §16.1, §17 e §18. Regras de jogo, motor, servidor e contratos da API não mudam, com exceção das duas rotas novas do vínculo GitHub (§14.5).
- Mudanças da 0.6 (correções de fato, sem regra nova): nota sobre o ritmo do MVP em §4.2 ([ADR 0011](docs/decisions/0011-ritmo-3x-no-mvp.md)); versões dos comandos em §13.6; `GET /catalog`, `GET /version` e a Crônica em §14.5 ([ADRs 0007 e 0010](docs/decisions/README.md)); `GAME_TIME_SCALE` em §14.13; ritmo, hospedagem e critério 7 em §16.1 ([ADR 0009](docs/decisions/0009-implantacao-no-coolify.md)); a página de apresentação citada em §14.2 e §14.13 ([ADR 0012](docs/decisions/0012-pagina-de-apresentacao.md)).
- Mudanças da 0.7 (as regras da v0.2, fechadas nos ADRs [0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md) e [0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md)): §4.1 (estações como fatores de duração, lenha e frio), §4.2 (ritmos e leitura dos tempos), §5.3 (fatores da produção), §5.4 (troca de ofício), §5.5 (caps), §5.6 (deserção e piso de população), §5.7 (moral), §6.1 (Torre e Paliçada até o nível 2), §6.3 (segunda fila e início automático), §7, §7.1 e §7.2 (cadência, expiração, opção automática, lote de cartas), §8.2 (Ameaça e lobos), §12.1 e §12.2 (dificuldades e objetivos 5 a 10), §13.9 (boas-vindas), §14.5 (`GET /catalog`, `POST /games`, protocolo 2) e §16.2 (critérios da v0.2), com os ajustes de frase que decorrem delas em §14.4, §14.11, §15.2, §15.4, §16 e §18.2. As decisões foram **aplicadas por delegação do autor em 2026-10-01**, com a premissa recomendada de cada uma, e **aguardam a confirmação dele**, decisão a decisão, em [docs/pendencias-v0.2.md](docs/pendencias-v0.2.md): uma resposta diferente muda o conteúdo, o golden e este documento no mesmo commit.
- Detalhes que a implementação da troca de ofício (V2C-T3) fixou, ainda na 0.7: §5.4 (quem sai primeiro, as três situações na virada do dia, o ofício dominado uma vez por ano, o custo da troca à vista antes da ordem) e §14.11 (`craftMasteredYear`).
- Detalhes que a implementação da Torre de Vigia e da Ameaça (V2E-T1) fixou, ainda na 0.7: §6.1 e §6.2 (a Torre no nível 0, o custo do nível 2, a recusa do teto e o que a obra dá ao lado do custo), §8.2 (a virada em que a Ameaça sobe e os dias de outono que contam, a névoa de informação na visão e na Crônica, as marcas de 40 e 70, o aviso pelo nível que a Torre tem naquele instante), §12.2 (a frase do objetivo 4) e §14.11 (a forma de `map` e de `horde` na v0.2).
- Detalhes que a implementação dos objetivos da v0.2 (V2E-T4) fixou, ainda na 0.7: §12.2 (como cada objetivo de 5 a 10 se cumpre, o que já foi feito contar, os prêmios pelo depósito e pela moral, o que a tela diz de cada um e a partida que vem da v0.1).
- Detalhes que a implementação do armazenamento (V2C-T2) fixou, ainda na 0.7: §5.5 (o instante de encher como linha da Crônica, o fecho diário do desperdício fora dela, [ADR 0015](docs/decisions/0015-cronica-sem-o-fecho-diario-do-desperdicio.md), o custo que não cabe no depósito e a previsão de "cheio em"), §6.1 e §6.2 (edifício no nível 0 e o expoente do custo), §12.2 (objetivo 4), §14.5 e §15.4.
- Respostas do autor às pendências da v0.2, em 2026-10-05, ainda na 0.7 ([ADR 0016](docs/decisions/0016-respostas-do-autor-as-pendencias-da-v0.2.md), itens 1 e 7; os outros itens entram com as tarefas deles): §5.5 (o nível 1 do Celeiro e do Armazém guarda 1.000, e não 900) e §12.2 (o objetivo 4 volta a dar 50 de ouro, além do desbloqueio).
- Idem, itens 2 e 3 do ADR 0016 (V2G-T2): §4.2 (os prazos em tempo real), §5.6 (a deserção por fome conta tempo real, e a fome que reabre logo é a mesma), §12.1 e §14.11 (`famine` e `lastFamine`).
- Idem, item 4 do ADR 0016 (V2G-T3): §4.2, §6.1 e §8.2 (o aviso da Torre de Vigia conta tempo real: 1 h no nível 1 e 2 h no nível 2, em qualquer ritmo).
- Mudanças da 0.8 (as regras da v0.3, fechadas nos ADRs [0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md) e [0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md)): §4.2 (os prazos em tempo real da v0.3), §5.4 (Mestres), §5.7 (Taverna e festival), §5.9 (Mercado e caravanas), §6.1 (Taverna, Mercado e Guilda), §7.1 (a carta roteirizada), §8.2 (o Covil limpo), §9.1 a §9.3 (soldo, atraso, ferimento, limite de heróis, Taverna, encruzilhada, poder em inteiros, o catálogo desta versão), §12.1 (ferimento, captura e morte), §12.2 (objetivos 11 a 16), §16.2 e as notas dos Apêndices B, C e D. O autor respondeu uma a uma às decisões do soldo em atraso, da carta nas partidas em andamento e de como a versão é publicada; **as outras foram aprovadas em bloco**, com a premissa recomendada de cada uma, sem leitura item a item, e voltam a ele se o simulador mostrar problema. Nada disto está implementado: cada regra entra no jogo com a tarefa dela.
- Detalhes que a implementação da carta "Estrangeira ferida" (V3C-T3) fixou, ainda na 0.8: §7.1 (a roteirizada pede lugar na mesa e não o reserva), §9.1 (o herói de carta, a forma de tratamento do herói e a recompensa que espera com a lista cheia) e §14.11 (`guild.arriving`). No Apêndice B, Rolf continua sendo o irmão de Edda: é o que a Crônica diz quando ele chega.
- Detalhes que a implementação dos Mestres (V3E-T3, 2026-10-07) fixou, ainda na 0.8, **decididos pelo agente e à espera do autor** ([pendências da v0.3](docs/pendencias-v0.3.md), E-29 a E-40): §5.3 (o fator do Mestre e os habitantes na fórmula) e §5.4 (o Mestre como habitante que não é aldeão e como um braço a mais, o piso que conta os habitantes, a adaptação em toda chegada a um edifício, a espera à porta, os quatro Mestres com nome e de onde vêm).
- Mudanças da 0.10 (lote 2 de decisões da v0.4, [ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md), aprovado pelo autor em 2026-10-23 e **ainda não implementado**): §8.2, §8.3, §9.5, §10.6, §11.1 a §11.4, §12.2, §17.2 e o Apêndice B, no que dependia de "a decidir (ADR 0020)"; saiu o "Avançar para o Degelo" (§2.2, §11.4).
- Mudanças da 0.9 (o lote 1 de decisões da v0.4, [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), aprovado pelo autor em 2026-10-16 e **ainda não implementado**; o lote 2, decisões 15 a 24, foi fechado depois, na 0.10): §4.2 e §4.3 (os relógios da guerra e a Hora da Vigília calculada pelo motor), §5.1, §5.2 e §5.9 (ferro, armas e o soldado), §6.1 a §6.3 (Quartel, Ferreiro, Guilda no nível 4 e as unidades dos tempos), §8.2 (a incursão sem exército), §9.1 a §9.3 (comandante, Lendário e Mina Abandonada), §10.2 a §10.5 e §10.8 (soldados, a batalha em inteiros, a prévia como ordem, as formações), §11.2 e §11.4, §13.5, §14.3, §14.9 e §14.11 (a Vigília no estado), §17.1 e §18.2; e, em todo o documento, "de jogo" ou "reais" onde havia uma duração sem unidade.
- Correções da revisão independente da Fase D (V3D-T5, 2026-10-06), ainda na 0.8, **decididas pelo agente e à espera do autor** ([pendências da v0.3](docs/pendencias-v0.3.md), D-54 a D-72): §9.1 (os bônus dos itens de um herói somam entre si; quem volta do cativeiro não deve o atraso do soldo que correu com ele preso; dá para desistir de quem está em cativeiro) e §9.3 (o que cada rótulo de risco promete, nas três Posturas; a Patrulha que rende pouco; "Covil de Lobos"; um Resgate por cativo). O estado do jogo está na versão 20.
- Mudanças da 0.11 (as regras e a implementação da v0.5, "Mundo e Legado", fechadas no [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), decisões D-1 a D-31, com estado na versão 46 e protocolo na versão 4): §4.2 (a janela de 24 h reais dos Votos), §5.1, §5.7, §6.1 e §6.2 (Capela, relíquias e Postos Avançados), §8.1 (grade hexagonal de raio 5, quatro estados de névoa, revelação por Torre/Patrulha/expedição/Rastreador, Santuário, cenário Serra do Ferro e Postos Avançados com produção, dano e reparo), §9.3 e Apêndice D (expedições lendárias Câmara dos Ancestrais e Refúgio do Eremita no Ano 1, Osso de Lobo em `whiteWolfHunt` e oito relíquias com ativação na virada do dia), §10.3, §10.6, §11.2 e §11.5 (escala +10% por ano anterior, memória da Horda entre anos com 50% no primeiro plano de ondas, Trolls no Ano 2+, quatro Votos, semente visível/escolhida e Legado na conta em `legacy_ledger`), §11.6 (Temporadas semanais em Brasília UTC−3 fixo, ranking do Ano 1 sem contas `Bot `, leitura de Crônica do Ano e Legado creditado apenas no Ano 1 da Temporada), §14.1, §14.5, §14.6, §14.11, §16.2 e §17.1.

### Índice

1. Visão geral e pilares
2. A experiência de uma semana (o Primeiro Ano)
3. Loops de jogo (sessão, dia, semana)
4. Calendário, estações e ritmo
5. Economia: recursos, população, moral e armazenamento
6. Edifícios e construção
7. Conselho do Feudo: cartas, dilemas e cadeias narrativas
8. Mapa, exploração e ameaça
9. Guilda, heróis e expedições com encruzilhadas
10. Exército, formações e combate (mecânica central)
11. O Cerco do Inverno, a Crônica do Ano e o Legado
12. Dificuldade, objetivos e tutorial
13. Interface e experiência no navegador
14. Arquitetura online: cliente, servidor, determinismo e dados
15. Balanceamento, testes de diversão e simulador
16. Roadmap, escopo por versão e critérios de aceitação
17. Decisões desta revisão e questões em aberto
18. Tarefas para o agente de código
Apêndices: A (unidades e inimigos), B (cartas do Conselho), C (expedições), D (heróis, traços, relíquias), E (presságios, feitos, Crônica), F (glossário)

---

## 1. Visão geral e pilares

**Lords of the Guild** é um jogo medieval de fantasia jogado no navegador, em uma página com a aparência de um editor de código. O jogador governa **Pedra Alta**, um feudo pequeno e vulnerável, ao longo de um **ano de jogo que dura uma semana real**. Durante a primavera e o verão ele constrói a economia, recruta heróis, explora um mapa coberto de névoa e repele incursões cada vez maiores. No outono recebe presságios sobre a **Horda** que marcha do norte. No inverno, o feudo enfrenta o **Cerco do Inverno**: três ondas de ataque resolvidas automaticamente com a formação que o jogador preparou. Sobreviva ou não, o ano termina com a **Crônica do Ano** e um novo ano começa, mais difícil e com mais opções.

O jogo **não é sobre programação**. A interface imita a bancada de um editor: árvore de navegação na lateral, abas no centro, tabelas, notificações com botões, uma linha na barra de status e uma paleta de comandos. Nenhuma linha de código, nenhum terminal, nada para instalar. As sessões duram de 2 a 10 minutos e o mundo continua andando com a aba fechada. O progresso vive em um servidor: a conta nasce com um clique em **Jogar agora**, sem e-mail nem senha, e o jogador continua de qualquer máquina.

### 1.1 Pilares de design

1. **Toda sessão tem uma decisão com custo real.** Nunca "clique para coletar". Alocar, construir, enviar, escolher um caminho, montar uma formação: cada ação fecha uma porta e abre outra.
2. **Tempo é o adversário, não o jogador ausente.** O calendário avança sozinho e o inverno chega para todos. Mas a ausência nunca é punida: produção offline respeita o estoque, incursões usam a formação salva, expedições seguem a postura definida. Quem volta encontra um relatório, não um castigo. No Ano 1 da partida pessoal, quem some por mais de 24 horas reais fica de portões fechados (§8.2) `[v0.8]`.
3. **Legível e explicável.** Cada número tem um "por quê" no tooltip. Cada batalha tem um relatório que diz **o que decidiu o resultado**. Nada de dados ocultos sem pista: o que você não sabe, você pode descobrir (vigias, batedores, presságios).
4. **O inimigo reage a você.** A Horda observa a sua última formação e traz contramedidas. Quem repete a mesma receita perde. Quem engana a Horda com uma formação-isca vence com estilo.
5. **Interface discreta, com cara de editor.** Parece uma ferramenta de trabalho aberta em uma aba do navegador: temas claro/escuro, teclado, barra de status com uma linha, notificações contidas. Jogável no trabalho sem constrangimento.
6. **Online desde o início, social depois.** Cada jogador governa o próprio feudo em um servidor autoritativo, com conta criada em segundos e progresso que o acompanha em qualquer máquina. Alianças e PvP vêm depois, sobre a mesma base (motor determinístico, conteúdo como dados, comandos validados).

### 1.2 Fantasia do jogador

Ser o senhor ou a senhora de Pedra Alta: chegar com cinco aldeões e um baú de moedas, ouvir os lobos uivarem na segunda noite, contratar uma guerreira errante na taverna, mandar batedores às ruínas, ler nos corvos que a Horda trará feras, erguer muralhas às pressas no outono e, na longa noite do inverno, ver a sua formação resistir à terceira onda por um fio. E então ler na Crônica: *"No ano um da Casa de Pedra Alta, a muralha cedeu ao norte, mas o Senhor da Guerra tombou diante dos lanceiros."*

### 1.3 Por que isto se sustenta por uma semana

| Dia | O que é novo | Por que o jogador volta |
|---|---|---|
| 1 | Economia, construção, primeiros objetivos | Ver a aldeia crescer; primeira carta do Conselho |
| 2 | Primeiro herói, taverna, mercado, lobos | Patrulhar, vender excedente, descobrir o mapa |
| 3 | Quartel, paliçada, primeira incursão humana | Montar a primeira formação; saqueadores no mapa |
| 4 | Ferreiro, ruínas, cadeia narrativa | Expedição com encruzilhada; item raro; ferro |
| 5 | Outono: colheita, Fortaleza da Horda, presságios | Decidir entre estocar e sabotar a Horda |
| 6 | Incursão forte (ensaio do cerco), últimas obras | Ajustar a formação com base no relatório |
| 7 | Inverno: frio, lenha, Cerco em 3 ondas, Crônica do Ano | Ver o resultado da semana; abrir o Ano 2 com Legado |

Mais detalhes em §2. Os três motores de variedade são: **calendário** (o mundo muda sem o jogador), **cartas e encruzilhadas** (narrativa com escolhas) e **Horda adaptativa** (o desafio muda porque você jogou).

---

## 2. A experiência de uma semana (o Primeiro Ano)

### 2.1 Estrutura do ano `[v0.2 calendário]` `[v0.4 cerco]`

No ritmo **Normal**, um ano de jogo dura **168 horas reais** (7 dias) a partir da criação da partida ou do início do ano:

| Estação | Horas reais | Dias de jogo | Tom |
|---|---|---|---|
| Primavera | 0 – 48 h | 1 – 24 | Crescimento, tutorial narrativo, lobos |
| Verão | 48 – 96 h | 25 – 48 | Expansão, primeiros saqueadores, expedições |
| Outono | 96 – 144 h | 49 – 72 | Colheita, presságios, Fortaleza da Horda, preparação |
| Inverno | 144 – 168 h | 73 – 84 | Frio, lenha, **Cerco do Inverno**, Crônica do Ano |

Um **dia de jogo** dura 2 horas reais. Produção e consumo são contínuos; eventos discretos (cartas, preços, moral, checagem de incursão) acontecem na virada de cada dia de jogo. Ritmos alternativos em §4.2.

### 2.2 Linha do tempo detalhada (ritmo Normal, jogador de duas sessões de 10 minutos por dia)

No ritmo Normal um dia de jogo dura 2 h reais (§4.2). As horas desta tabela são **horas reais** desse ritmo, salvo onde diz "de jogo".

| Dia real | Mundo (acontece sozinho) | Desbloqueios típicos do jogador | Decisões típicas da sessão |
|---|---|---|---|
| **1** Primavera | Chegada a Pedra Alta; objetivos iniciais; 1ª carta do Conselho às 8 h reais; uivos ao anoitecer (aviso) | Fazenda, Serraria, Pedreira, Mina, Habitações; Salão Nv2 abre Celeiro, Armazém e Torre de Vigia | Alocar aldeões, escolher a primeira obra, recrutar |
| **2** Primavera | Carta roteirizada "Estrangeira ferida" entrega o 1º herói; 1ª incursão de lobos (leve); mercador itinerante | Salão Nv3 abre Taverna, Mercado, Guilda, Paliçada | Contratar herói, 1ª patrulha, vender excedente, iniciar paliçada |
| **3** Verão | Acampamento de saqueadores aparece no mapa; 1ª incursão humana (leve, sem ferido) | Salão Nv4 abre Quartel e Ferreiro; Lanceiros e Arqueiros | Treinar tropa, montar a 1ª formação, expedição à Floresta Antiga |
| **4** Verão | Ruínas reveladas; início da cadeia "O Mercador Misterioso"; incursão leve, sem ferido | Espadachins; mapa raio 4; Mina Abandonada (ferro) | Encruzilhada nas ruínas, decidir entre ferro e muralha |
| **5** Outono | Colheita (+30% comida); **Fortaleza da Horda** surge ao norte; 1º Presságio; preços de comida sobem | Salão Nv5 abre Capela e Posto Avançado; Cavaleiros | Estocar ou investir; sabotar a Horda ou guardar os heróis |
| **6** Outono | Presságios diários; **incursão forte** (ensaio do cerco); última janela de sabotagem | Torres; Muralha de pedra | Ler o relatório da incursão, corrigir a formação, reparar, salvar plano por onda |
| **7** Inverno | Comida ×0,4; lenha consumida; **Cerco** na Hora da Vigília (3 ondas, **60 min reais** entre elas, §11.2); Rescaldo; **Crônica do Ano** ao fim das 168 h reais do ano | Legado; escolha de Votos para o Ano 2 | Convocar milícia, reposicionar entre ondas, ler a Crônica |

Jogadores mais ativos chegam aos desbloqueios antes (gate por nível do Salão), mas **o mundo segue o calendário**: a Fortaleza, os presságios e o cerco têm data. Isso dá ao jogador ativo mais preparo, não um jogo diferente.

### 2.3 O que o jogador faz quando volta

1. **Lê o Relatório de Retorno** (aparece após 4 h reais ou mais ausente): produção, eventos, incursões, expedições, cartas pendentes.
2. **Resolve decisões pendentes**: cartas do Conselho, encruzilhadas, formação após relatório de batalha.
3. **Ajusta a economia**: realoca trabalhadores, inicia obra, recruta, negocia.
4. **Lança processos para a próxima ausência**: expedição, treinamento, caravana, plano de batalha.
5. **Sai.** Nada exige voltar antes de 8 h reais; algo sempre acontece em menos de 8 h reais.

---

## 3. Loops de jogo

### 3.1 Loop de sessão (2 – 10 min)

`Relatório → Decisões pendentes → Ajustes econômicos → Lançar processos → Sair`

### 3.2 Loop de dia real (2 – 3 sessões)

`Carta do Conselho → Obra concluída → Expedição em encruzilhada → Incursão (às vezes) → Novo desbloqueio`

### 3.3 Loop de ano (7 dias)

`Crescer (Primavera) → Expandir e armar (Verão) → Estocar, ler presságios, sabotar (Outono) → Resistir (Inverno) → Crônica → Legado → Ano seguinte`

### 3.4 Loop de longo prazo (semanas)

`Anos sucessivos com Votos → novos cenários e classes → desafios com semente compartilhada → multiplayer (futuro)`

**Duração ideal de sessão:** 2 – 10 minutos. **Tempo entre ações significativas:** nunca acima de 8 h reais; tipicamente 1 – 4 h reais.

---

## 4. Calendário, estações e ritmo

### 4.1 Efeitos das estações `[v0.2]`

| Estação | Comida | Madeira | Pedra | Ouro | Outros efeitos |
|---|---:|---:|---:|---:|---|
| Primavera | ×1,2 | ×1,0 | ×1,0 | ×1,0 | Recrutamento de aldeões **ordenado** na primavera dura ×0,8 |
| Verão | ×1,0 | ×1,15 | ×1,15 | ×1,0 | Expedições 15% mais rápidas `[v0.3]` |
| Outono | ×1,3 | ×1,0 | ×1,0 | ×1,1 | Colheita; Ameaça +3 por dia de jogo (§8.2); presságios `[v0.4]`; preço da comida sobe 30% `[v0.3]` |
| Inverno | ×0,4 | ×0,8 | ×0,8 | ×1,0 | **Lenha:** 0,5 madeira por habitante por hora de jogo; obras **iniciadas** no inverno duram ×1,5; cerco `[v0.4]` |

Os multiplicadores de produção valem a partir do instante exato da virada de estação. Os efeitos sobre prazos são **fatores de duração fixados no início** ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 13):

- Uma obra **iniciada** no inverno dura ×1,5. As que já estavam em curso na virada mantêm o prazo com que começaram, e uma obra iniciada no inverno não encurta quando a primavera chega. O fator entra na conta do prazo **antes** do teto de 8 h de jogo (§6.2): nem no inverno uma obra passa de uma noite.
- Um recrutamento **ordenado** na primavera dura ×0,8. O prazo é o da estação em que a ordem foi dada e vale para todos os aldeões dela; o que foi ordenado em outra estação mantém o seu, mesmo esperando atrás de uma fila da primavera.
- Nenhum prazo é recalculado na virada de estação: a linha do tempo fica simples e a divisão de intervalo continua exata (§14.3).
- A tela mostra sempre o prazo de quem começasse **agora**, com uma frase que diz o porquê quando a estação mexe nele.

**Lenha e frio.** No inverno a madeira tem um consumo contínuo de 0,5 por habitante por hora de jogo, somado ao saldo da madeira como o consumo de comida é somado ao da comida. No **instante exato** em que a madeira acaba abre o **frio**: produção ×0,8 em todos os recursos e moral −20 (termo da §5.7). O frio termina quando volta a haver madeira (ou saldo positivo de madeira) e sempre na virada para a primavera. O começo e o fim do frio são registrados na Crônica. Sem comida: regras de escassez (§5.6).

- **O instante da lenha é um evento da linha do tempo**, como o da comida: o maior intervalo em que o estoque ainda cobre a lareira, calculado em inteiros. Gastar a última madeira em uma obra, com a lareira acesa, abre o frio na hora.
- **Enquanto dura o frio, a madeira não fica negativa:** só se queima o que existe. O frio não congela obras nem recrutamento; quem os para é a fome.
- **O frio termina** no primeiro instante de evento ou de comando em que o estoque de madeira volta a cobrir a lareira ou o saldo de madeira, **já com a penalidade do frio na produção**, é positivo. Como na fome, um saldo que só seria positivo sem a penalidade não basta. Se a madeira voltou mas continua caindo, o frio recomeça no instante exato em que ela acabar de novo.
- **Fome e frio no mesmo instante** são conferidos em ordem fixa, primeiro a fome e depois o frio, até nada mais mudar: um corta a produção de que o outro depende (a fome corta a madeira da Serraria; o frio, a comida da Fazenda). A Crônica registra só a mudança que fica: nenhum dos dois abre e fecha no mesmo instante.
- **Antes do inverno a tela faz a conta:** quanto a lareira vai queimar com os habitantes de agora, quanto a Serraria junta até o inverno começar (até onde o depósito guarda) e repõe durante ele, com os trabalhadores de agora, e quanto falta guardar. No inverno, a mesma conta para o que resta até a primavera.
- **A conta vem antes do outono quando o inverno está perto.** A visão traz a conta da próxima estação que queima lenha com o prazo até ela, seja ela a próxima estação ou não. No ritmo Rápido o outono dura menos de um dia de relógio: quem sai no fim do verão volta com o inverno pela metade. Por isso a aba Hoje, na lista do que preparar antes de sair (§2.3), e a aba Feudo mostram a conta sempre que o inverno chega em menos de um dia de relógio e a madeira não basta, mesmo com o outono no meio.
- **A conta desconta as obras que começam sozinhas.** Uma planejada automática (§6.3) começa sem olhar a lenha. Por isso a conta tira do estoque a madeira das automáticas que devem começar antes de o inverno acabar, na ordem em que começam e só até onde o estoque as paga, e diz qual obra e quanto: "há 125 em estoque, mas a obra planejada da Fazenda leva 80 quando começar sozinha: faltam 70 de madeira. Mande gente para a Serraria ou desligue o início automático." O prazo de "acaba em" da madeira conta do mesmo jeito com a próxima obra automática. As manuais, e as que esperam uma ordem do jogador, não entram.

### 4.2 Ritmos `[v0.2]`

| Ritmo | `timeScale` | Duração do ano | Dia de jogo | Para quem |
|---|---:|---|---|---|
| Rápido (**recomendado**) | 3 | 56 horas ("um ano em 56 horas") | 40 min reais | Quem joga várias vezes por dia e quer ver o inverno nesta semana |
| Normal | 1 | 7 dias ("um ano em 7 dias") | 2 h reais | Uma semana, um ano: o ritmo em que os números deste documento estão escritos |
| Tranquilo | 0,5 | 14 dias ("um ano em 14 dias") | 4 h reais | Quem abre o jogo 1 vez por dia |

O ritmo de 2× das versões anteriores deste documento saiu da lista: ninguém jogou nele, e a produção roda no 3× desde o MVP ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 2).

Implementação: o motor roda em **tempo de jogo**; o servidor converte tempo real em tempo de jogo com um fator `timeScale` (3, 1 ou 0,5). Todos os valores deste documento estão no ritmo Normal. O ritmo é escolhido na criação da partida e não muda durante o ano.

**Como os tempos deste documento se leem fora do ritmo Normal** (ADR 0013, decisão 1). Os prazos de regra são, salvo as exceções abaixo, **tempo de jogo** e escalam com o ritmo: a adaptação de ofício (1 dia de jogo, §5.4), os efeitos de moral "por N dias" (dias de jogo, §5.7), a cadência do Conselho (4 dias de jogo, §7.1), a duração de obras e de recrutamento. O que este documento escreve como "2 h" de uma regra dessas são 2 h reais no ritmo Normal e 40 min no Rápido. São **tempo real**, iguais em qualquer ritmo, os prazos que dependem de uma pessoa voltar a tempo ([ADR 0016](docs/decisions/0016-respostas-do-autor-as-pendencias-da-v0.2.md)): a expiração da carta do Conselho (24 h reais, §7.1); na fome, a carência e o passo da deserção (12 h e 2 h reais) e a janela em que a fome que reabre é a mesma (2 h reais, §5.6); e a antecedência do aviso da Torre de Vigia (1 h e 2 h reais, §8.2). `[v0.3]` Entram na lista a espera da encruzilhada de uma expedição (12 h reais, §9.2) e os prazos do soldo em atraso (12 h, 24 h e 2 h reais, §9.1); o resto da v0.3 é tempo de jogo: o soldo por hora, os ferimentos, a rotação da Taverna, o festival, a duração dos nós, a viagem da caravana e o dia do Mercado ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisões 1 e 3). `[v0.4]` **Os relógios da guerra** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 12): tudo é **tempo de jogo** (o treino, a forja, o reparo, a viagem do exército e da sabotagem, os presságios, a Fortaleza), com **duas exceções em tempo real**, as que dependem de uma pessoa estar presente: a **Hora da Vigília**, que é hora local (§4.3), e o **intervalo de 60 min reais entre as ondas do cerco**, a janela de trocar a formação (§11.2). A antecedência do aviso da Torre de Vigia nos níveis 3 a 5 e o prazo das demais decisões do cerco ficam **a decidir (ADR 0020)**. `[v0.5]` Entra como prazo em **tempo real** a janela de **24 h reais** para escolher os Votos do ano (na criação da partida e do fim do Cerco até 24 h reais após a virada anual, §11.5; [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), D-17); a obra da Capela (30 min de jogo), as expedições lendárias e a fundação de Posto Avançado (45 min de jogo) são tempo de jogo, enquanto o calendário semanal da Temporada (§11.6, D-26) corre no relógio do servidor em Brasília (UTC−3 fixo). No conteúdo, constantes em tempo de jogo terminam em `Ms` e as de tempo real, em `RealMs`; o motor só conhece tempo de jogo, e um prazo real é convertido com `settings.timeScale`. Por isso "as mesmas ordens nos mesmos instantes de jogo dão o mesmo feudo em qualquer ritmo" vale para tudo, menos para esses prazos e para a aceitação de ordens limitada pelos tetos de lote e vagas por ritmo (§5.2 e §10.2, R2 de 2026-11-09 e R3 de 2026-11-11).

**De onde vem o padrão** (ADR 0013, decisão 2a). O corpo de `POST /games` sem `timeScale` usa `GAME_TIME_SCALE`, a configuração do servidor (3 em produção, 1 nos testes); sem `difficulty`, usa `lord`. Com os campos, valem os valores enviados, que têm de estar entre os do conteúdo (`400 VALIDATION` se não estiverem). As opções das boas-vindas (rótulos, descrições e padrões) chegam ao app por `GET /v1/catalog` (§14.5): o app não escreve número de regra.

> **Histórico: o ritmo do MVP (v0.1, [ADR 0011](docs/decisions/0011-ritmo-3x-no-mvp.md)).** Na v0.1 o jogador não escolhia o ritmo: as partidas novas nasciam com `timeScale` 3 (dia de jogo de 40 minutos reais, ano de 56 horas), vindo da configuração do servidor (`GAME_TIME_SCALE`, de 0,5 a 10, padrão 3) e gravado na partida ao criá-la. Essas partidas continuam no ritmo em que nasceram. O motor sempre esteve em tempo de jogo, com os números deste documento, e o `ViewState` mostra prazos e taxas em tempo real. Com a escolha do ritmo na v0.2, `GAME_TIME_SCALE` passa a ser só o padrão de quem não escolhe.

### 4.3 Hora da Vigília `[v0.4]`

Eventos que merecem presença (cerco, incursão forte do dia 6) acontecem na **Hora da Vigília**, horário local configurado pelo jogador (padrão 20:00). O cerco começa na primeira Hora da Vigília que caia pelo menos **6 h de jogo** após o início do inverno; a busca termina no fim das 24 h de jogo do inverno (limite exclusivo); se não houver nenhuma nessa janela, começa 12 h de jogo após o início do inverno (o ensaio do dia 6 usa a mesma conta na janela de 24 h de jogo que começa no 61º dia de jogo; as datas dos tiles da Horda, como a do Acampamento, são **a decidir, ADR 0020, decisão 16**). Estar presente **não é obrigatório**: tudo se resolve com o Plano de Batalha salvo (§10.8).

O cliente envia o fuso horário IANA do jogador (ex.: `America/Sao_Paulo`) e a hora local escolhida. **Quem calcula a Vigília é o motor** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 13): o motor não lê o relógio nem a base de fusos, então o estado guarda `settings.realOriginMs` (o instante real da criação da partida, de `games.created_at`, posto na migração pelo contexto dela) e `settings.vigil.utcOffsetMinutes` (o deslocamento do fuso IANA, que o servidor calcula). A conta é `realMs = realOriginMs + tempoDeJogo / timeScale`, e a hora local é `(realMs + deslocamento)` módulo 24 h reais; o instante do cerco sai em inteiros, **sem horário de verão** (o limite fica escrito). Mudar a hora ou o fuso durante o ano só vale para o que ainda não foi marcado: não move um cerco, nem um ensaio, já agendado.

---

## 5. Economia: recursos, população, moral e armazenamento

### 5.1 Recursos

| Recurso | Origem | Usos | Versão |
|---|---|---|---|
| Comida | Fazenda, colheita, caça, mercado | Sustento, recrutamento, soldados, expedições | v0.1 |
| Madeira | Serraria, expedições | Edifícios, lanças e arcos, lenha no inverno | v0.1 |
| Pedra | Pedreira, ruínas | Edifícios avançados, muralhas, torres, reparos | v0.1 |
| Ouro | Mina de Ouro, mercado, saque | Recrutamento, heróis, mercado, soldos de heróis | v0.1 |
| Ferro | Mina Abandonada (expedição, §9.3), Mercado a 8,0 de ouro (§5.9), Veio de Ferro (posto avançado) `[v0.5]` | Armas, reparo de equipamentos | v0.4 |
| Armas | Ferreiro (2 ferro + 1 madeira → 1 arma, **6 min de jogo** cada; §6.1) | Espadachins e Cavaleiros | v0.4 |

Comida, madeira, pedra e ferro têm **capacidade de armazenamento** (§5.5): o Armazém guarda o ferro com o mesmo cap da madeira e da pedra, e a partida começa com **0 de ferro** e 0 arma. Ouro e armas não têm limite ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisões 3 e 4).

### 5.2 Parâmetros iniciais

| Parâmetro | Valor |
|---|---:|
| População inicial | 5 aldeões |
| Capacidade habitacional inicial | 10 |
| Comida / Madeira / Pedra / Ouro iniciais | 180 / 120 / 65 / 250 (ferro e armas: 0) |
| Produção por trabalhador/h (nível 1) — Fazenda / Serraria / Pedreira / Mina | 10 / 8 / 5 / 4 |
| Consumo de comida | 1 por habitante por hora de jogo (aldeões) · 1,5 por soldado por hora de jogo `[v0.4]` |
| Recrutar aldeão | 50 comida + 10 ouro, 20 min de jogo; ordem e fila com base de 5, teto por ritmo: 5 no Tranquilo/Normal e 15 no Rápido `[v0.4]` |
| Capacidade inicial de armazenamento (antes de Celeiro/Armazém) | 500 por recurso |

`[v0.4]` **Lote cresce com o ritmo** (R2, resposta do autor de 2026-11-09; [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md)): o motor deriva o máximo por ordem de recrutamento como `máx(base, teto(base × ritmo))`. A fila usa o mesmo fator para comportar a ordem ampliada; moradia, comida e ouro continuam sendo exigidos. Os números base ficam no conteúdo; custos e tempo por aldeão não mudam. A visão já entrega o máximo disponível com as vagas restantes, sem conta de regra no app.

### 5.3 Fórmulas

```
produção/h (por edifício) = trabalhadores × taxa_base × bônus_nível × estação × moral × mestria × mestre × fome × frio
trabalhadores              = adaptados + em_adaptação × 0,5                 [v0.2, ver 5.4; o Mestre do edifício é um deles, v0.3]
bônus_nível                = 1 + 0,20 × (nível − 1)
estação                    = fator da tabela da §4.1                        [v0.2]
moral (multiplicador)      = 0,75 + 0,5 × (moral / 100) = (150 + moral) / 200   → moral 50 = ×1,0 ; 100 = ×1,25 ; 0 = ×0,75   [v0.2]
mestria                    = 1 + 0,30 × (experiência_do_ofício / 100)   [v0.2, ver 5.4]
mestre                     = 1,15 com um Mestre já adaptado no edifício ; senão 1   [v0.3, ver 5.4]
fome                       = 0,75 enquanto há fome (§5.6) ; senão 1
frio                       = 0,8 enquanto há frio (§4.1) ; senão 1          [v0.2]
comida líquida/h           = produção − habitantes × 1 − soldados × 1,5
madeira líquida/h          = produção − habitantes × 0,5 no inverno (lenha, §4.1)   [v0.2]
habitantes                 = aldeões + Mestres                              [v0.3, ver 5.4]
```

`[v0.2]` A produção de um edifício é **uma conta só**, em frações, com **um arredondamento para baixo no fim**: a ordem dos fatores não muda o resultado, e cada fator aparece na explicação do número ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 13a).

### 5.4 Trabalhadores

- Cada aldeão é **habitante** e pode ser **trabalhador** em um edifício produtivo, **recruta** em treinamento ou **soldado** (soldados não produzem e comem mais). Heróis **não** contam como população.
- `[v0.1]` Realocar é imediato e gratuito.
- `[v0.2]` **Troca de ofício:** trabalhadores recém-realocados produzem 50% por **1 dia de jogo**. O prazo é tempo de jogo e escala com o ritmo (§4.2): 2 h reais no Normal, 40 min no Rápido. Cada edifício produtivo acumula **experiência do ofício** (0 – 100), contada na virada de cada dia de jogo: +4 por dia de jogo **ocupado**, −8 por dia de jogo vazio. Conta como ocupado no dia o edifício que, na virada, tem ao menos `nível` trabalhadores (um por nível do edifício). **Não há limite de postos** por edifício: "metade dos postos", das versões anteriores deste documento, deu lugar a esse critério ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 13). Bônus máximo +30% (mestria, §5.3). Efeito desejado: especializar compensa; ficar trocando a toda hora custa. O que a implementação (V2C-T3) fixou:
  - **Quem chega se adapta; quem sai, sai primeiro dos que chegaram por último.** Aumentar os trabalhadores de um edifício põe os que chegam em adaptação por um dia de jogo a contar da ordem, venham de outro ofício ou do grupo sem ofício. Diminuir tira primeiro quem ainda se adapta, a começar pela leva mais nova, e só depois os veteranos: desfazer uma troca não custa um veterano, e a penalidade nunca se acumula sobre o mesmo aldeão. Repetir a ordem com o número que já está lá não recomeça o prazo. O fim da adaptação não é linha da Crônica; a taxa do edifício sobe no instante exato.
  - **Três situações na virada do dia.** Ocupado (ao menos um trabalhador por nível, em adaptação ou não): +4. **Vazio** (nenhum trabalhador): −8. Com gente, mas menos do que o nível pede: a experiência fica como está. Um edifício no nível 3 com dois trabalhadores não aprende, e também não esquece.
  - **O ofício dominado** (experiência 100) vira linha da Crônica, com a frase do ofício ("os lenhadores de Pedra Alta dominaram o ofício: já nenhum machado erra o golpe"), uma vez por edifício e por ano: perder a mão e recuperá-la no mesmo ano não repete a linha.
  - **A tela diz o custo antes da troca.** A regra chega pronta na visão, com o prazo no ritmo da partida ("Quem troca de ofício produz metade por 40 min."), e cada edifício mostra o que rende um trabalhador adaptado e o que rende quem chegar agora. A explicação do número diz quantos estão em adaptação, até quando e por quantos contam, e as previsões ("cheio em", "acaba em", o prazo de uma obra planejada) já contam com o fim da adaptação e com a experiência que sobe a cada virada.
  - **A soma dos trabalhadores nunca passa dos habitantes.** Quando a população cair (partidas e deserções, §5.6 e §5.7; feridos, §8.2), sai do ofício quem falta: do edifício com mais trabalhadores, primeiro quem ainda se adapta.
- `[v0.3]` **Mestres:** aldeões nomeados e raros, que vêm de cartas e de expedições. Como não há postos (acima), "ocupar um posto" se lê assim ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 18): o Mestre conta como **habitante** (casa e comida) e, alocado, como **um trabalhador** do edifício produtivo em que está; dá **+15%** a esse edifício, **um Mestre por edifício**. **A primeira alocação é imediata** (resposta do autor de 2026-10-07): o Mestre que nunca trabalhou em edifício nenhum rende inteiro e com o bônus na hora. Daí em diante, trocá-lo de edifício (ou pô-lo de volta a trabalhar depois de ficar livre; leitura do agente, a rever) passa pela adaptação de 1 dia de jogo, sem o bônus enquanto durar. Um Mestre **nunca** é escolhido por deserção, partida por moral ou ferimento de incursão, e conta para o piso de 3 aldeões. Se chega sem vaga nas casas, espera à porta e entra quando houver: a recompensa não se perde. O que a implementação (V3E-T3) fixou, **decidido pelo agente e à espera do autor** ([pendências da v0.3](docs/pendencias-v0.3.md), E-29 a E-40):
  - **O Mestre é um habitante que não é aldeão.** Mora, come e queima lenha como os outros, pesa nas casas cheias (para o piso de população ele **não** conta: o piso é de aldeões); mas não está entre os aldeões que a ordem de trabalhadores reparte, e é por isso que nenhuma regra que tira um aldeão do feudo ou do trabalho o alcança. No edifício ele é **um braço a mais**: dois canteiros e o Mestre rendem por três, vezes 1,15. A ordem de trabalhadores não o conta nem o tira, e o edifício só com o Mestre conta como ocupado para a experiência do ofício.
  - **O piso protege 3 aldeões, com quantos Mestres houver** (resposta do autor de 2026-10-07; na V3E-T3 o piso contava habitantes, e cada Mestre recebido tirava um aldeão da proteção). Nenhuma partida e nenhuma deserção deixam o feudo com menos de três aldeões comuns; o Mestre não conta para o piso e nunca parte nem deserta.
  - **Chegar a um edifício custa a adaptação, venha o Mestre de outro edifício ou de nenhum**, como para todo trabalhador: por um dia de jogo ele rende metade e não dá o bônus. Tirá-lo de um edifício tira o braço e o bônus na hora; voltar ao edifício de onde saiu recomeça o prazo; pedir o que já vale não muda nada.
  - **À porta, ele não mora nem come.** Entra no instante em que uma vaga abre (uma obra das casas que termina, um aldeão que parte), sem edifício. O recruta em treinamento tem a casa reservada: o Mestre à espera não a toma.
  - **Cada Mestre tem nome e chega uma vez só.** Nesta versão são quatro (Odo, canteiro; Berta, lavradora; Gil, carpinteiro; Ximena, mineira), e o ofício de origem é só narrativa: o bônus vale em qualquer edifício produtivo. Odo está nas Ruínas de Vel'Thar (um em cada quatro guardiões vencidos) e Berta, no Pântano Nebuloso (um em cada três chefes vencidos); os outros dois vêm com as cartas do lote 2. Quem a equipe encontra toma a estrada do feudo na hora, sem esperar a volta dela.
  - **A tela diz o que ele soma antes de o jogador confirmar**: para cada edifício, quanto ele renderia a mais por hora com o Mestre, durante a adaptação e depois dela.

### 5.5 Armazenamento `[v0.2]`

| Edifício | Capacidade nível 1 | Por nível adicional |
|---|---:|---:|
| Celeiro (comida) | 1.000 | +600 |
| Armazém (madeira e pedra — cada; ferro a partir da `[v0.4]`) | 1.000 | +600 |

```
cap = máx(500, capacidade do edifício) × fator da dificuldade        (em milésimos, arredondado para baixo)
```

Os 500 são a capacidade inicial de cada recurso (§5.2), que vale enquanto o edifício não existe; o fator da dificuldade é ×1,25, ×1,0 ou ×0,8 (§12.1). O ouro não tem cap. O nível 1 guardava 900 até 2026-10-05 ([ADR 0016](docs/decisions/0016-respostas-do-autor-as-pendencias-da-v0.2.md), item 1): com 1.000, o Armazém no nível 8 guarda 5.200 em Senhor, e a obra do Salão para o nível 8, que pede 5.102 de madeira, passa a caber. Em Rei de Ferro o Armazém para no nível 7 (guarda 3.680, e o nível 8 dele pede 4.295), e com ele o Salão. O Celeiro e o Armazém nascem **no nível 0** (ainda não construídos) e são erguidos depois do Salão Nv2 (§6.1, §6.2). Contrato ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisões 4 e 17):

- **O instante em que o estoque enche** é um evento da linha do tempo (§5.8), no milissegundo exato, e vira uma linha na Crônica **uma vez por episódio**: "o Celeiro de Pedra Alta encheu: não cabe mais comida, e o que chegar se perde". Um estoque que sai do limite (gasto, consumo, depósito ampliado) e volta a ele abre outro episódio.
- Produção acima do cap é **desperdício contado**: o estoque para no cap e o que deixou de entrar soma no total do dia, sem perder fração. Há um evento de desperdício por dia de jogo em que ao menos uma unidade inteira se perdeu, com os totais por recurso (a fração passa para o dia seguinte), e é ele que gera a linha "Celeiro cheio: 120 comida desperdiçadas" no Relatório. Esse fecho diário **não é linha da Crônica**: sai em `GET /events` e no Relatório ([ADR 0015](docs/decisions/0015-cronica-sem-o-fecho-diario-do-desperdicio.md)).
- Ganhos discretos (recompensa de objetivo, devolução de cancelamento, efeito de carta) são cortados no cap, e o corte também é contado. A tela de cancelamento mostra quanto da devolução entra e quanto se perderia. O evento do ganho leva o que entrou e o que não coube: a linha da Crônica de um objetivo com a recompensa cortada diz o que foi ao chão ("Recompensa: +40 comida. Faltou lugar no depósito, e foi ao chão: 35,2 de comida."), e o Relatório mostra a recompensa inteira em Recebido e o corte em Perdido, sem contá-lo como produção.
- **Estoque herdado:** em uma partida migrada da v0.1, o estoque que já estava acima do cap **fica**; só deixa de receber produção enquanto estiver acima (e essa produção conta como desperdício). Pode ser gasto, e a comida com saldo negativo cai normalmente. Nada é cortado na migração, e nenhuma linha de "encheu" sai na fronteira.
- **Custo que não cabe:** uma obra cujo custo passa do cap de um recurso, e que o estoque não paga, não pode começar. O motivo diz quanto ela pede, quanto o depósito guarda e o que fazer ("A obra pede 875 de madeira e o Pátio só guarda 500: construa o Armazém primeiro"), em vez de mandar esperar o que nunca chega. Quem tem estoque herdado que cobre o custo pode gastar.
- O painel mostra **"cheio em 7 h"** para que o jogador planeje a próxima sessão. A previsão não olha além do próximo instante marcado que muda a taxa daquele recurso (virada de estação, fim da obra do edifício que o produz ou do depósito, chegada de um aldeão, comida ou lenha acabando): se o enchimento cai depois, o painel diz "Não enche antes da virada para o Outono." Cheio e perdendo produção, diz quanto vai ao chão por hora e o que fazer: ampliar o depósito ou gastar. A comida, que nenhuma obra custa, só se gasta recrutando: para ela a frase diz "recrute aldeões" (quando uma ordem cabe agora) "ou ponha parte dos lavradores em outro ofício", que troca o que iria ao chão por outro recurso, e nunca "gaste comida", ação que nenhum botão tem. A madeira e a pedra seguem a mesma regra quando o feudo já não tem obra que as leve (tudo no teto, preso ao Salão que não sobe, ou com o custo acima do que o depósito guarda): a frase deixa de mandar gastar ou ampliar e diz "ponha parte dos lenhadores em outro ofício". Ao lado do custo, a obra de um depósito mostra o que ela muda ("Capacidade de comida: 500 → 1.000").

Antes de o edifício existir, a comida fica na **Despensa** e a madeira e a pedra, no **Pátio**: são os nomes que as frases usam no lugar de Celeiro e Armazém.

Limites tornam o progresso offline previsível e impedem acúmulo infinito.

### 5.6 Escassez

- Recursos nunca ficam negativos. Se a comida não cobre um intervalo, aplica-se só o disponível, registra-se o **momento exato** em que acabou (determinístico) e a partir dali: recrutamento e treinamento pausam, produção ×0,75, moral −2 por dia de jogo inteiro de fome contínua (somado ao −20 da fome, §5.7).
- A fome **termina** no primeiro instante de evento ou de comando em que volta a haver comida: o saldo, já com a penalidade da fome na produção, é positivo, ou o estoque voltou a cobrir o consumo (um ganho discreto, como uma recompensa ou uma carta do Conselho). A comida que chega durante a fome é comida, como a madeira que volta durante o frio (§4.1): a fome fecha enquanto ela durar e, se o saldo continua negativo, recomeça no instante exato em que ela acabar de novo.
- `[v0.2]` **Deserção, em tempo real** ([ADR 0016](docs/decisions/0016-respostas-do-autor-as-pendencias-da-v0.2.md), item 2). Após **12 h reais** de fome (a carência), deserta 1 aldeão, e depois mais 1 a cada **2 h reais** de fome (o passo), em qualquer ritmo e não na dificuldade Camponês. A deserção é certa, sem sorteio, e **acontece na virada do dia de jogo**: cada virada tira os aldeões que o prazo já deve e ainda não saíram. Com a fome durando menos que a carência nenhum é devido; a partir dela, são devidos `⌊(duração − carência) ÷ passo⌋ + 1`. Em viradas: no ritmo Rápido, um aldeão a cada três viradas; no Normal, um por virada; no Tranquilo, dois por virada (a cada 4 h reais). A primeira deserção vem na primeira virada do dia a partir das 12 h reais de fome. Quem deserta deixa de comer no mesmo instante, e a fome pode acabar ali.
- `[v0.2]` **A fome que reabre logo é a mesma** (ADR 0016, item 3). Se a fome reabre **menos de 2 h reais** depois de ter acabado, ela continua de onde parou: o tempo sem fome não conta, e o que já tinha contado (a duração, para a deserção e para o −2 de moral por dia, e os aldeões que já desertaram) não se perde. Passada a janela, a fome seguinte começa do zero. Mandar todos à Fazenda e de volta, em duas ordens seguidas, fecha e reabre a fome no mesmo instante e não muda prazo nenhum. **Enquanto a janela dura, a virada do dia ainda cobra a deserção** que a duração da fome fechada já devia e não tinha cobrado: sem isso, fechar a fome um instante antes de cada virada e reabri-la um instante depois seguraria os aldeões para sempre. Quem alimenta o feudo depois de o prazo vencer ainda perde, na virada seguinte, o aldeão que já era devido; a tela avisa (revisão da Fase C da v0.3; mudança de regra feita pelo agente no espírito do ADR 0016, item 3, e **confirmada pelo autor em 2026-10-06**: "o que venceu é cobrado"; [ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), "Respostas de 2026-10-06").
- `[v0.2]` **Piso de 3 aldeões:** nenhuma partida ou deserção leva a população abaixo de 3, seja por fome, seja por moral baixa (§5.7). É a proteção mínima, e visível, contra a espiral de fome, frio, moral e lobos ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 19). O desertor que o piso impediu de sair fica perdoado: se a população subir depois, ninguém sai em bloco.
- A fome **não** destrói edifícios nem heróis. É uma pressão, não um game over.

### 5.7 Moral `[v0.2]`

Moral vai de 0 a 100 e é recalculada na virada de cada dia de jogo:

```
moral = 50
      + 10 se o estoque de comida cobre 24 h de jogo
      − 20 se há fome, mais −2 por dia de jogo inteiro de fome contínua
      − 10 se população ≥ capacidade habitacional
      − 20 se há frio (§4.1)
      − 10 por 2 dias de jogo depois de uma incursão sofrida com perdas (§8.2)
      + ajustes de cartas (duram os dias de jogo que a carta disser)
      + 5 × nível da Taverna                                     [v0.3]
      + 15 durante festival (dura 24 h de jogo)                  [v0.3]
      + 5 com a Capela erguida (§6.1)                            [v0.5]
      → limitar entre 0 e 100
```

Os termos sem tag são os da v0.2 ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 19); todos os prazos são de jogo e escalam com o ritmo (§4.2). O frio abre e fecha em instantes exatos, mas o termo dele, como os outros, só entra na moral na virada seguinte.

`[v0.3]` **Taverna e festival** ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisão 10). O termo da Taverna é permanente: +5 por nível. O **festival** é uma ordem do jogador: custa **100 de comida e 50 de ouro**, soma +15 de moral por **24 h de jogo** (12 dias de jogo) e só pode ser dado **uma vez por estação**. Como todo termo, os dois valem a partir da virada de dia seguinte. O festival é um efeito temporário como os das cartas: conta em doze viradas de dia e a seguinte o encerra, com uma linha na Crônica. Dado em cima da virada de estação, pertence à estação que começa; dado com o da estação anterior ainda em curso, **troca** o efeito (o prazo recomeça, e a moral não soma os dois). Cada herói com o traço Devoto presente no feudo soma +5 (Apêndice D).

Efeitos: multiplicador de produção (§5.3), `(150 + moral) / 200`. Na virada do dia, depois do recálculo: moral ≥ 80 dá 20% de chance de um colono gratuito chegar (se houver vaga); moral ≤ 25 dá 20% de chance de um aldeão partir, respeitado o piso de 3 aldeões (§5.6). Faixas exibidas: Desesperado (0–24), Inquieto (25–49), Contente (50–74), Orgulhoso (75–100).

O que a implementação (V2C-T4) fixou:

- **A moral só muda na virada do dia de jogo**, e é refeita do zero a cada uma: não acumula de um dia para o outro. Entre duas viradas ela é o número que entra na produção. O que muda no meio do dia (a fome que abre, a despensa que enche, uma ordem) só pesa na virada seguinte, e a tela diz antes para onde a moral vai. Uma partida nasce com 50.
- **"O estoque de comida cobre 24 h de jogo"** se lê ao pé da letra: a comida guardada é ao menos o que os habitantes de agora comem em 24 h de jogo, **sem contar o que a Fazenda produz**. Com 5 habitantes, 120 de comida; com 30, 720, que só cabem com o Celeiro. Quem gasta a despensa inteira em recrutas perde o bônus na virada seguinte.
- **"População ≥ capacidade habitacional"** conta quem já mora: os aldeões em treinamento ainda não ocupam casa.
- **A ordem na virada** ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md)): a experiência do ofício, o recálculo da moral, o sorteio do colono, o sorteio da partida, a deserção por fome. A fome e o frio abrem e fecham por último no instante: a fome que começa em cima de uma virada só pesa na seguinte. Uma exceção de leitura, não de regra: o frio **sempre** termina na virada para a primavera (§4.1), então a moral do primeiro dia da primavera já não o conta.
- **Só se sorteia o que pode acontecer.** Sem vaga nas casas não há sorteio de colono; no piso de 3 aldeões não há sorteio de partida. Os sorteios usam o fluxo `morale` (§14.3) e a moral recém-calculada.
- **Quem parte ou deserta** é, primeiro, quem está sem ofício; se todos trabalham, alguém do edifício com mais trabalhadores, a começar por quem ainda se adapta (§5.4). O colono chega sem ofício e sem custo.
- **Ajustes temporários** (cartas, incursões, objetivos) não mexem na moral na hora: entram como um termo, com nome, na conta de cada virada enquanto valem. Um ajuste "por N dias de jogo" conta em exatamente N viradas, e a moral o carrega por N dias inteiros. Gravar de novo o mesmo ajuste troca o anterior, não soma.
- **Na Crônica**, só a mudança de **faixa** vira linha, com uma frase para cada faixa e para cada sentido ("o povo de Pedra Alta anda inquieto", "os resmungos cessaram em Pedra Alta"); a moral que sobe ou desce dentro da mesma faixa não é notícia. A chegada do colono, a partida e a deserção têm linha própria, que diz quem foi e quantos ficaram.
- **A tela** mostra a moral e a faixa, o que ela faz na produção e a conta **da próxima virada** termo a termo, com os prazos no ritmo da partida ("comida guardada para 8 h"); quando a conta não bate com a moral de agora, diz para onde ela vai ("na próxima, cai de 60 para 40 (Inquieto)"). A conta é a que a virada vai fazer de fato se nenhuma ordem chegar antes: já tem a comida que o consumo leva até lá, o recruta que chega e enche as casas, a fome que abre no caminho. Diz também **o que mais pesa e o que fazer** ("O que mais pesa é a fome (−22). Ponha mais gente na Fazenda…"), quanto falta para a comida guardada, a chance de um colono ou de uma partida, e quanto falta para a primeira deserção. No piso de 3 aldeões, diz que ninguém mais parte. Ao lado do custo do recrutamento, diz o que a ordem custa à moral: os recrutas que gastam a comida guardada e os que enchem as casas, com quantos chamar para evitar cada coisa.
- **Sem os ajustes temporários a moral vai de 0 a 60** (a base e a comida guardada): a faixa Orgulhoso e o colono atraído pela fama dependem dos +10 e +15 dos objetivos (§12.2) e das cartas do Conselho (§7). `[v0.3]` A Taverna soma até 25 (nível 5) sem prazo, e o festival, mais 15 por 12 dias de jogo: com ela o feudo bem alimentado passa dos 80 sem carta nenhuma, e o colono atraído pela fama deixa de depender do Conselho (o efeito medido está em [docs/balance-v0.3.md](docs/balance-v0.3.md), seção 4). `[v0.5]` A Capela soma +5 (§6.1; o termo "+10 × relíquias de moral" saiu porque nenhuma das oito relíquias é de moral do feudo, [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), D-11).
- **Há sempre caminho de volta.** No fundo do poço (inverno, fome, frio, moral zero, três aldeões, nenhuma experiência), três lavradores adaptados ainda rendem mais do que três bocas comem, e dois lavradores e um lenhador tiram o feudo da fome e do frio em um dia de jogo. O conteúdo tem um teste que confere essa conta. Acima do piso a deserção continua a cada virada enquanto a fome durar, e quem sai é do edifício com mais gente, que na recuperação costuma ser a Fazenda: o feudo pode perder um lavrador recém-chegado antes de a fome acabar, e ainda assim se refaz com quem fica. Entre a ordem certa e o fim da adaptação (§5.4) o saldo continua negativo, e a tela não manda pôr mais gente: o aviso de fome, o de frio e o conselho da moral dizem que elas acabam sozinhas e em quanto tempo ("Os lavradores ainda se adaptam: em 2 h rendem inteiro, a comida volta a sobrar e a fome acaba. Não é preciso mexer neles."). Sem essa frase, quem obedecesse à tela remanejaria de novo e abriria outra adaptação.

### 5.8 Cálculo offline

A cada leitura ou comando novo de uma partida, o **servidor** avança o estado de `lastProcessedAt` até o relógio do servidor processando **segmentos entre eventos**: conclusão de obra, recrutamento, virada de dia de jogo, mudança de estação, o instante em que a produção completa o custo de uma planejada automática (§6.3), chegada de expedição, incursão agendada, onda do cerco. Reenvios de comandos já registrados seguem o recibo da §14.8. Dentro de cada segmento as taxas são constantes. Isso garante que avançar 10 h de uma vez produz o mesmo estado que avançar dez vezes 1 h (§14.3). Um job horário avança partidas sem atividade, para que Crônicas e rankings existam mesmo para quem sumiu (§14.9). O relógio do cliente nunca é fonte de verdade.

### 5.9 Mercado `[v0.3]`

- **Mercado Nv1:** compra e venda de comida, madeira, pedra e ferro por ouro (o ferro entra com a `[v0.4]`, com o mesmo volume diário dos outros e o mesmo passeio de preço, e sem fator de estação). Preços-base (em ouro por unidade): comida 1,0 · madeira 1,2 · pedra 2,0 · ferro 8,0. **Margem:** o jogador compra pelo preço do dia e vende a **85%** dele. **O dia do Mercado é o dia de jogo:** preço e volume mudam na virada. Volume diário máximo: **200 × nível do Mercado por recurso, somando compra e venda** (evita exploração; uma visita nunca negocia mais do que o volume de um dia, por mais tempo que tenha passado). Uma compra que não cabe no depósito (§5.5) é recusada inteira, e a ordem que chega depois de o dia virar é recusada com o preço novo à vista ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 16).
- **Preços:** passeio aleatório de até ±5% por dia de jogo, com reversão à média de um décimo da distância até a base, limitado entre **60% e 160%** do preço-base; sobre ele, efeitos sazonais (comida +30% no outono e no inverno) e de cartas (boicote, caravana real), que multiplicam o preço exibido sem alterar o passeio. Os preços só andam depois que o Mercado existe. Comprar comida no fim do verão e vender no outono dá lucro, e é intencional; uma sequência de compra e venda no mesmo dia nunca dá.
- **Como o motor aplica** (V3E-T1): os preços são inteiros, em milésimos de ouro por unidade. O preço **da unidade** é arredondado uma vez, contra o jogador (a compra para cima, a venda para baixo), e a ordem custa ou paga `unidades × preço da unidade`: dividir uma ordem em muitas pequenas dá o mesmo ouro. O Mercado que fica pronto no meio de um dia negocia pelos preços-base até a primeira virada. A mudança de todo dia não vai à Crônica: só a linha do preço que desce até **85%** da base ou sobe até **115%** dela, sem contar o fator da estação (revisão da Fase E, 2026-10-07: a 80% e 125% as marcas quase nunca eram cruzadas; decidido na revisão, à espera do autor). A tela diz o preço de hoje, de onde ele vem ("1,30 = 1,00 × 1,3 (Outono)"), se subiu ou caiu desde ontem e quanto ainda cabe negociar hoje; o preço de amanhã não sai do servidor.
- **O ferro no Mercado** (V4B-T1; [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 3): preço-base **8,0**, sem fator de estação, o mesmo volume (`200 × nível`) e a mesma venda a 85%; o preço anda no mesmo sorteio da virada, **depois** dos outros três (comida, madeira, pedra, ferro). O ferro **não vai por caravana**. O feudo começa sem ferro, e o Armazém o guarda com o mesmo limite da madeira e da pedra (§5.5). Fora do Mercado, só a Mina Abandonada o rende (§9.3).
- **Mercado Nv2 — Caravanas:** envie até 300 unidades de um recurso a Porto do Rio (**4 h de jogo** de viagem; o preço é o de venda do dia +15%, **fixado no envio**: fica sempre abaixo do preço de compra, e comprar no balcão para revender por caravana perde ouro; resposta do autor de 2026-10-07, era +40%). Só venda; uma caravana por vez, duas a partir do Mercado Nv4; não conta no volume diário. `[v0.4]` **O ferro não vai por caravana** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 3): a +15% sobre o balcão a 8,0, revender ferro por caravana daria o maior lucro da tabela. Risco de emboscada, sorteado na chegada: **`máx(2, 10 − 5 × nível da Torre de Vigia)` por cento**, ou seja, 10% sem Torre, 5% no nível 1 e um **piso de 2%** daí em diante; zero com escolta de 1 herói, que fica ocupado até a chegada. A emboscada leva **metade** da carga, e a outra metade é vendida ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 17).
- **Como o motor aplica as caravanas** (V3E-T2): o preço da caravana é o **preço de venda de agora**, como a tela o mostra, × 23/20, arredondado para baixo em milésimos ("1,173 = 1,02 (venda de hoje) × 1,15"; 17/20 × 23/20 = 0,9775 do preço de compra, e o schema do conteúdo recusa o par de números que chegar a 1), e fica gravado na caravana; a viagem dura dois dias de jogo, e o preço do Mercado pode andar o quanto quiser nesse tempo. A carga sai do estoque no envio e o ouro só entra na chegada. A metade que a emboscada leva é **arredondada para baixo**; a carga de uma unidade não tem o que perder, e não sorteia. **Vale a Torre de Vigia que o feudo tiver na chegada**, e não a do envio: quem a ergue com a carga na estrada já a protege, e a tela diz isso. O herói da escolta fica fora do feudo: recebe soldo, não parte em expedição nem é dispensado e, com o soldo em atraso, não parte na estrada: **se o prazo já venceu, parte no instante em que volta**, depois de a carga ser vendida (revisão da Fase E; vale também para quem volta de expedição). A tela mostra, antes do envio, o preço que cada recurso fixaria, o prazo e o risco termo a termo ("10% na estrada, −5 pela Torre de Vigia Nv1; com escolta, nenhum"); **o desfecho só existe na chegada** (é sorteado nela, no fluxo da própria caravana), e nada o mostra antes.

---

## 6. Edifícios e construção

### 6.1 Catálogo

| Edifício | Pré-requisito | Nv máx | Função | Versão |
|---|---|---:|---|---|
| Salão do Senhor (`townHall`, "Prefeitura" na v0.1) | — | 8 | Portão de desbloqueios; recrutar aldeões; +5 de capacidade por nível; 2ª fila de obras no Nv4 | v0.1 |
| Fazenda | — | 10 | Comida | v0.1 |
| Serraria | — | 10 | Madeira | v0.1 |
| Pedreira | — | 10 | Pedra | v0.1 |
| Mina de Ouro | — | 10 | Ouro | v0.1 |
| Habitações | — | 10 | +5 de capacidade por nível | v0.1 |
| Celeiro | Salão 2 | 8 | Capacidade de comida | v0.2 |
| Armazém | Salão 2 | 8 | Capacidade de madeira, pedra e ferro | v0.2 |
| Torre de Vigia | Salão 2 | 5 (2 na v0.2) | **Na v0.2:** Nv1 mostra a Ameaça com a explicação e avisa de uma incursão **1 h real** antes; Nv2 avisa **2 h reais** antes e diz o tamanho (a antecedência é tempo real, a mesma em todo ritmo, §8.2). **Depois:** avista um anel a mais no mapa por nível, até a borda (§8.1) `[v0.5]`; presságios mais claros e, a partir do Nv3, dispara contra inimigos (§10.4) `[v0.4]` | v0.2 (Nv1–2) / v0.4 |
| Paliçada / Muralha | Salão 3 | 6 (2 na v0.2) | **Na v0.2:** Paliçada Nv1 segura as incursões leves (sem perda nem ferido) e corta pela metade a perda de uma média, com 1 ferido; Nv2 segura também as médias (§8.2). **Depois:** HP de muralha em batalha: Nv1–2 Paliçada (madeira), Nv3–4 Muralha de Pedra, Nv5–6 Baluarte `[v0.4]` | v0.2 (Nv1–2) / v0.4 |
| Taverna | Salão 3 | 5 | +5 moral por nível; 2 candidatos a herói nos níveis 1 e 2 e 3 a partir do nível 3, trocados a cada 12 dias de jogo; limite de heróis = 1 + nível (§9.1); festivais (§5.7) | v0.3 |
| Mercado | Salão 3 | 5 | Comércio, com volume diário de 200 × nível por recurso; caravanas a partir do Nv2, duas por vez a partir do Nv4 (§5.9) | v0.3 |
| Guilda dos Aventureiros | Salão 3 | 4 | Expedições; expedições simultâneas = 1 + nível/2 (arredondado para baixo); gestão de equipamentos. Vai **até o nível 4**, na v0.3 e na v0.4: o 5 daria as mesmas 3 expedições e não mudaria nada que o jogador vê ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 12; [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 6) | v0.3 |
| Quartel | Salão 4 | 8 | Treinar soldados (§10.2); limite de exército = 10 × nível × fator de ritmo (R3, §10.2); treino 5% mais rápido por nível; com o Nv5 ou mais, o posto de uma formação comporta 30 (§10.1) | v0.4 |
| Ferreiro | Salão 4 | 6 | Forja de armas (2 ferro + 1 madeira cada, 6 min de jogo) e reparo de equipamentos (§9.1), **na mesma fila**: um lote por vez, de até 10; a produção é +10% por nível, lida como o tempo × 10/(10 + nível − 1); o custo é cobrado ao começar, e cancelar devolve 80% ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisões 4 e 5) | v0.4 |
| Capela | Salão 5 | 3 | 1 slot de relíquia por nível; +5 moral; heróis têm prazo de cura 25% menor (×3/4 ao marcar o ferimento; prazos em curso não mudam) | v0.5 |
| Posto Avançado (no mapa) | Salão 5 | 3 postos, incluindo os em obra | Reivindica um hexágono explorado ao terminar a obra (§8.1) | v0.5 |
| Academia | Salão 3 e Ano 2 | 1 | Lições que viram costume, uma por estação (§7.1) | v0.7 |

Regra de gate: um edifício nunca pode ultrapassar `nível do Salão + 1`. O pré-requisito da tabela ("Salão 2") vale além dessa regra: um edifício que nasce no nível 0 só pode ser erguido quando o Salão chega ao nível pedido.

`[v0.2]` Torre de Vigia e Paliçada vão **até o nível 2** nesta versão: cada nível vendido muda algo que o jogador vê, e os níveis seguintes entram com as versões que os usam ([ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md), decisão 11). No nível 2 a obra sai da lista, e a recusa diz o porquê sem prometer data: "A Torre de Vigia já está no nível máximo. Os níveis seguintes chegam em versões futuras do jogo." Na lista de obras, a Torre mostra o que dá ao lado do que custa ("Mostra a Ameaça com a explicação e avisa de uma incursão com 1 h de antecedência": a antecedência é tempo real, a mesma em todo ritmo, §8.2). A Paliçada faz o mesmo ("Segura ataques leves, sem perda nem ferido; os médios passam, mas com metade do estrago"; no nível 2, "Passa a segurar também os ataques médios, sem perda nem ferido"), custa 320 de madeira e 80 de pedra no nível 2 (a regra geral, §6.2) e, no teto, a recusa diz o que vem depois dela: "A Paliçada já está no nível máximo. A Muralha de Pedra chega em uma versão futura."

### 6.2 Custos e tempos

Todos os tempos desta seção são **tempo de jogo** (ADR 0013): escalam com o ritmo (§4.2) e coincidem com o tempo real só no ritmo Normal. Os tempos de treino (§10.2) e de forja (§6.1) são também de jogo.

```
custo(nível)  = arredondar(custo_base × 1,6^(obras já feitas))        (Salão usa 1,8)
tempo(nível)  = mín(8 h de jogo, tempo_base × 1,5^(obras já feitas) × fator da estação)      (fator: §4.1; ×1,5 no inverno)
obras já feitas = nível atual − nível com que o edifício nasce
```

Os seis edifícios da v0.1 nascem no nível 1: para eles o expoente é `nível − 1`, como sempre foi, e a primeira obra (1→2) sai pelo custo base. Os edifícios que nascem **no nível 0** (não construídos: Celeiro, Armazém e Torre de Vigia na v0.2) são erguidos pela obra 0→1, também pelo custo base; a melhoria 1→2 custa o base × 1,6, e assim por diante (a Torre de Vigia Nv2 sai por 192 de madeira, 192 de pedra e 80 de ouro, em 18 min).

| Edifício | Custo base (Nv1→2 ou construção) | Tempo base |
|---|---|---:|
| Salão do Senhor | 150 madeira, 100 pedra, 100 ouro | 10 min |
| Fazenda | 80 madeira, 40 ouro | 5 min |
| Serraria | 100 madeira, 50 pedra | 5 min |
| Pedreira | 120 madeira, 30 ouro | 6 min |
| Mina de Ouro | 120 madeira, 80 pedra | 8 min |
| Habitações | 80 madeira, 20 pedra | 4 min |
| Celeiro / Armazém | 160 madeira, 80 pedra | 10 min |
| Torre de Vigia | 120 madeira, 120 pedra, 50 ouro | 12 min |
| Paliçada (Nv1) | 200 madeira, 50 pedra | 20 min |
| Muralha de Pedra (Nv3) | 300 madeira, 450 pedra, 2.000 ouro `[v0.4]` | 1 h |
| Taverna | 180 madeira, 60 pedra, 120 ouro | 15 min |
| Mercado | 150 madeira, 100 pedra, 150 ouro | 15 min |
| Guilda dos Aventureiros | 300 madeira, 100 pedra, 200 ouro | 20 min |
| Quartel | 150 madeira, 150 pedra, 100 ouro | 20 min |
| Ferreiro | 200 madeira, 200 pedra, 150 ouro | 20 min |
| Capela | 200 madeira, 300 pedra, 200 ouro | 30 min |
| Academia | 120 madeira, 80 pedra, 60 ouro `[v0.7]` | 15 min |
| Posto Avançado | 250 madeira, 150 pedra, 100 ouro | 45 min de jogo, fora da fila do feudo |

`[v0.4]` **O ouro da Muralha** ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md), "Números da Fase E"): os níveis 3 a 6 da Paliçada pedem ouro além da madeira e da pedra, ×3 por nível: Muralha de Pedra Nv3 2.000 e Nv4 6.000; Baluarte Nv5 18.000 e Nv6 54.000. O reparo da muralha custa ouro igual à pedra (50% da pedra do nível), também o de emergência entre as ondas. É o destino do ouro de fim de jogo do ritmo Rápido.

O limite de 8 h de jogo garante que **nenhuma obra exige mais que uma noite**.

### 6.3 Regras de construção

- `[v0.1]` Uma fila com uma obra ativa. Outras melhorias podem ser **planejadas** (ficam na lista com custo visível) mas não começam sozinhas.
- `[v0.2]` Salão Nv4 abre uma segunda fila. Planejadas podem ser marcadas como **"iniciar quando houver recursos"**. As automáticas são tentadas **na ordem da lista, pulando as bloqueadas** (uma planejada que não pode começar não segura as seguintes), em três ocasiões: depois de todo comando; depois de todo evento que muda recursos ou filas; e no instante em que a produção passa a cobrir o custo, que é um evento da linha do tempo (§5.8). Uma planejada só espera por recursos se o custo couber no cap (§5.5). Com essa regra o resultado offline não depende de como o intervalo foi dividido ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 18). As planejadas de uma partida migrada da v0.1 continuam manuais.
  - **A segunda fila.** O estado guarda sempre as duas filas; a segunda fica fechada até o Salão chegar ao nível 4 e abre no instante exato em que a obra dele termina. Com a fila que existe ocupada e a segunda ainda fechada, a recusa diz o que a abre: "Os pedreiros já estão ocupados com outra obra. A segunda fila abre com o Salão do Senhor Nv4." (`QUEUE_LOCKED`); com as duas abertas e ocupadas, `QUEUE_BUSY`. Uma obra entra na primeira fila livre.
  - **A lista.** Cada edifício tem no máximo uma planejada, e a lista guarda a ordem em que o jogador as pôs. A marca de automática entra ao planejar (`planConstruction { building, autoStart }`) ou depois (`setAutoStart { building, autoStart }`), sem tirar a planejada do lugar. Planejar não cobra nada; a obra é paga uma vez, quando começa. As duas ordens aceitam `targetLevel`, o nível que a tela mostrava a quem deu a ordem, e o app sempre o manda: se a obra da vez já não é a desse nível (outra aba passou na frente, ou a ordem foi repetida antes de a resposta chegar), a ordem é **recusada** em vez de valer para o nível seguinte, que como automática seria pago sem ninguém ter pedido. A recusa diz o que houve com a obra pedida: já está em obras (`ALREADY_UPGRADING`), já chegou ao teto (`MAX_LEVEL`) ou "Essa ordem ficou para trás: a obra das Habitações agora é a do nível 3. Confira a lista e peça de novo." (`STALE_LEVEL`). Sem `targetLevel`, a ordem vale para a obra que for a da vez.
  - **Começar sozinha.** Uma automática que já pode começar no instante da ordem começa ali mesmo. A obra iniciada pelo motor é uma obra como as outras (mesmo custo, mesmo prazo, com o fator da estação em que começa, e conta para os objetivos); muda só a linha da Crônica: "com as reservas cheias, os pedreiros começaram sozinhos a erguer a Serraria ao 3º nível" (evento `constructionAutoStarted`). Ela **não reserva a lenha do inverno**: quem avisa é a tela, que desconta da conta da lenha o que a obra vai levar (§4.1). No mesmo instante a ordem é: obras concluídas, início automático, objetivos; se a recompensa de um objetivo completa o custo de outra planejada, ela começa nesse mesmo instante.
  - **O instante exato.** O instante em que a produção cobre o custo é o menor em que **todos** os recursos do custo bastam ao mesmo tempo, na conta inteira dos acumuladores (§14.3). Um recurso do custo que está caindo (a madeira na lareira, §4.1) pode deixar de bastar antes de os outros chegarem: aí a planejada continua esperando.
  - **O que cada planejada espera.** A lista mostra o motivo e, quando há, o prazo: a obra anterior do mesmo edifício ("espera a obra da Serraria terminar"), o nível de outro edifício ("espera o Salão do Senhor chegar ao nível 3: melhore-o"), o depósito pequeno ("não cabe no Armazém: amplie-o"), o recurso ("espera 120 de madeira") ou a fila ("espera os pedreiros terminarem outra obra"). Quando há mais de um motivo, sai o que mais demora a se resolver sozinho, nessa ordem. Uma planejada do nível seguinte ao de uma obra em curso espera o fim dela; se essa obra for cancelada, a planejada fica na lista esperando alguém iniciá-la de novo (cancelar não reinicia a obra cancelada), e, iniciada a obra, volta a esperar o fim dela. Iniciar uma obra só tira da lista a planejada do nível que essa obra alcança.
- Custos são descontados ao iniciar; o efeito vale só ao concluir. Cancelar devolve 80% dos recursos.
- Não é possível melhorar o mesmo edifício em duas filas ao mesmo tempo, nem iniciar sem recursos ou pré-requisitos.
- `[v0.4]` Obras de **reparo** (muralha e torres danificadas) custam 50% da pedra do nível atual e levam **15 min de jogo** por 25% de HP; têm prioridade na fila.
- Toda conclusão gera uma linha na Crônica e, se a política de notificações permitir, um aviso.


---

## 7. Conselho do Feudo: cartas, dilemas e cadeias narrativas `[v0.2]`

O Conselho é o motor de **narrativa e variedade diária**. A cada 4 dias de jogo (8 h reais no ritmo Normal; 2 h 40 no Rápido) o jogador recebe uma **carta**: uma situação com 2 ou 3 opções, cada uma com custos e consequências claras, algumas com efeitos adiados ou sigilosos ("há rumores de que…").

### 7.1 Regras

Prazos, ordem e conteúdo da v0.2 estão fechados no [ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md) (decisões 1, 7, 8, 9, 18 e 20).

- **Cadência:** um sorteio a cada **4 dias de jogo**. A cadência é **ancorada**: o instante do próximo sorteio avança de intervalo em intervalo (`nextDrawAtMs += intervalo`) sempre, e não a partir da última resposta do jogador. O sorteio é da **virada do dia de jogo**, depois do recálculo da moral: a primeira audiência de uma partida nova é 4 dias de jogo depois da fundação, e a de uma partida migrada, na primeira virada de dia a partir de um intervalo inteiro depois da migração (§15.4).
- Máximo de **2 cartas pendentes**. Com 2 pendentes, o sorteio daquele instante é **pulado** e o seguinte acontece no próximo instante da cadência: cartas não se acumulam, e o resultado offline não depende de como o intervalo foi dividido. O sorteio vem antes das expirações do mesmo instante: a carta que expira naquela virada ainda ocupa o lugar dela.
- Uma carta **expira em 24 h reais, em qualquer ritmo**: o prazo é convertido para tempo de jogo no instante do sorteio (`expiresAtMs = instante do sorteio + 24 h × timeScale`). É o único prazo de tempo real desta versão (§4.2). Ao expirar, aplica-se a **opção automática da dificuldade**, marcada na própria carta (`autoResolve`, §7.2 e §12.1); as opções marcadas não têm custo nem requisito. `[v0.2]` Uma carta pode marcar ainda **uma opção com requisito, sem custo, que o conselho aplica quando o feudo já tem o que ela exige** (`autoResolveIfUnlocked`), em qualquer dificuldade: é como uma promessa que a obra já cumpriu se cumpre sem o senhor na sala. A expiração é resolvida **antes** de um comando no mesmo instante: a resposta que chega junto é recusada com `CARD_EXPIRED`.
- Sorteio ponderado entre cartas **elegíveis**: estação, dia mínimo, edifícios existentes, nível do Salão, faixa de moral e **flags** (marcadores narrativos deixados por cartas anteriores). Cartas roteirizadas (ex.: a que entrega o primeiro herói) têm data fixa e furam o sorteio. Na v0.2 **nenhuma carta é roteirizada**: a que entrega o primeiro herói fica para a `[v0.3]`. `[v0.3]` A primeira roteirizada é a **"Estrangeira ferida"**, no início do **dia 13 de jogo do ano 1** (o começo do dia real 2 no ritmo Normal; 8 h reais no Rápido), antes dos lobos do dia 16. Ela sai no sorteio da audiência, na frente das sorteadas, uma vez por partida. **As partidas que já passaram do dia 13 a recebem na primeira audiência com lugar depois de a carta entrar no jogo**, em qualquer ano. As duas opções entregam um herói e nenhuma tem custo; a que o conselho aplica sozinho também entrega ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisão 6; Apêndice B). **A roteirizada pede lugar na mesa e não o reserva:** com as duas cartas pendentes, ou com uma continuação vencida ocupando o lugar que sobrava, ela espera a audiência seguinte, sem se perder. Quem deixa as cartas dos dias 5 e 9 sem resposta só a recebe quando uma delas sai da mesa (no ritmo Normal, com o senhor fora desde a fundação, na audiência do dia 21; a regra de reservar lugar, como a continuação faz, não foi adotada e está com o autor em [pendências da v0.3](docs/pendencias-v0.3.md), C-13).
- Cada carta aparece **no máximo uma vez por ano**, exceto as marcadas como recorrentes (impostos, mercador), e nunca enquanto outra ocorrência dela está na mesa ou agendada. Sem nenhuma carta elegível, a audiência passa em branco (e o painel diz que o conselho não tem assunto, em vez de prometer carta). Na **virada de ano**, a lista das cartas vistas no ano (`seenThisYear`) zera; flags, cartas pendentes, continuações agendadas, efeitos em curso, obras e recursos continuam: a história não se apaga nem dobra recompensas.
- **Cadeias:** uma carta pode gravar uma flag que habilita uma continuação dias depois. Uma continuação agendada tem **prioridade** sobre o sorteio e não é bloqueada por ele: chega no primeiro instante, a partir do prazo dela, em que houver menos de 2 pendentes (o da expiração de uma carta, logo depois dela, ou o da resposta do jogador), e não consome a cadência. Se o prazo dela cai na mesma virada de um sorteio e só há um lugar, o lugar é dela. O texto de uma continuação pode lembrar a escolha que a trouxe (variantes de texto por flag), e a linha dela na Crônica leva a carta e a opção anteriores. Meta: 5 cadeias de 2–3 cartas no primeiro ano ("O Mercador Misterioso", "O Lobo Branco", "A Filha do Ferreiro", "Os Refugiados", "O Cobrador do Rei").
- Efeitos "por N dias" contam **dias de jogo**.
- `[v0.2]` **O que uma carta pode fazer nesta versão.** Efeitos: recursos (ganho cortado no cap, com o corte contado, §5.5), moral com duração em dias de jogo, gravar e apagar flag, agendar outra carta. Requisitos: estação, dia mínimo, edifícios, flags, faixa de moral. Efeitos ocultos têm sempre uma pista e viram evento no instante em que acontecem; nunca saem no `ViewState`. Ficam fora: herói, traço, unidades, mapa, Mercado, ferro, combate.
- `[v0.2]` **Efeito oculto.** Cada opção pode esconder um conjunto de efeitos, marcado para a N-ésima virada de dia de jogo depois da escolha (ou da expiração). Até lá ele não aparece na resposta da ordem, no painel nem na previsão da moral; quando acontece, vira linha da Crônica com a frase própria. A opção sempre traz a **pista**.
- `[v0.2]` **O que o painel mostra de cada opção:** o custo (e o que falta), se está trancada e por quê (um edifício que o feudo não tem, um estoque mínimo), e a consequência **conhecida** em uma frase, com a duração de um efeito de moral em dias de jogo e em tempo real ("+5 de moral por 2 dias de jogo (1 h 20 min)") e o aviso de ganho que não cabe no depósito. Mostra também o que o conselho fará sozinho se o prazo acabar e, em uma continuação, de onde a história vem ("A história continua: em "Tábuas para as reservas", a decisão foi ceder a madeira.").
- `[v0.2]` **Lote de cartas:** a v0.2 entrega o primeiro lote, de **21 cartas** (3 cadeias de 3 cartas e 12 avulsas), inventariado em [docs/content-v0.2.md](docs/content-v0.2.md) com a ficha de cada uma. As cartas foram escritas pelo agente e estão no jogo como rascunho: a aprovação carta a carta pelo autor está pendente ([docs/pendencias-v0.2.md](docs/pendencias-v0.2.md)). A **meta de 60 cartas** do primeiro ano (§7.2) está mantida e fica para o lote seguinte. O que a curadoria do lote fixou, e que também aguarda o autor:
  - **As cadeias do lote** são "O Celeiro Comum", "A Ponte do Degelo" e "A Promessa da Paliçada". A terceira só sai com o Salão no nível 3, que é o que libera a Paliçada (§8.2), e **não dá proteção nenhuma**: quem protege é a obra. Prometer rende +10 de moral; quatro dias de jogo depois os aldeões cobram, e a carta confere a obra pela opção "Mostrar a paliçada", trancada enquanto o edifício não existe: +15 no prazo, +5 depois de um adiamento, −10 para quem desfaz a promessa e −15 para quem adia e não cumpre. A Paliçada erguida cumpre a promessa mesmo que a carta expire sem resposta. A continuação chega 2 dias de jogo depois da escolha (4 quando a carta dá um prazo), e os efeitos de moral das cadeias duram 3: quem responde logo soma a moral de uma carta à da seguinte.
  - **Quatro avulsas são recorrentes** (a refeição dos pedreiros, o descanso da serraria, a vigília dos vizinhos, os viajantes ao portão), sem estação nem edifício: com 21 audiências por ano e 11 cartas de uma vez por ano no sorteio, são elas que garantem assunto em toda audiência. A mesma recorrente não sai duas vezes seguidas: cada uma grava uma flag que só outra recorrente apaga.
  - **Quem falta não é punido.** Em Camponês e em Senhor, a opção que o conselho aplica sozinho em uma carta do sorteio nunca tira recurso nem moral, nem depois (§15.1, item 5): quem não responde perde a oportunidade, e só. Em Rei de Ferro vale a opção mais dura das que não têm custo. Em uma continuação, a conta de uma escolha do senhor pode custar moral mesmo sem resposta (a promessa não cumprida).
  - **Efeitos de cartas diferentes se somam**, e é assim que a moral passa de 60 (§5.7): uma festa de +20, ou duas cartas de +10 respondidas no mesmo dia, levam o feudo aos 80 que atraem um colono.
  - **Custos fixos.** As cartas do lote custam de 15 a 150 unidades em qualquer estágio do feudo. Custo proporcional ao estoque é um efeito que o motor ainda não tem.
- Toda opção deve ser **a melhor em algum contexto**. Se uma opção é sempre dominante, a carta está mal escrita.
- Traços de heróis (§9.2) `[v0.3]` e edifícios podem **abrir opções extras** ("Negociar — requer herói Carismático").

**Ecos** `[v0.6]` ([ADR 0023](docs/decisions/0023-regras-da-v0.6.md)). Algumas escolhas ficam na memória do feudo, com o ano, seja do senhor ou do conselho quando o prazo acaba. A opção avisa: "O Conselho vai lembrar desta escolha", sem dizer como. De 1 a 3 anos depois (5, nas dos anos com nome `[v0.7]`) chega uma **carta de história** que cita a decisão e muda conforme ela, inclusive no que se pode fazer.

- São 24 histórias, em dois lotes. Além das cartas, deixam lembrança a decisão sobre dois heróis, o desfecho do Cerco e o primeiro posto avançado.
- **Não são sorteadas**, não ocupam as duas vagas da mesa e não têm prazo. Chegam na virada do dia, no máximo uma por estação (21 dias de jogo), com até duas à espera; quem não cabe aguarda a vez e não se perde. A ordem é a das escolhas, da mais antiga à mais nova.
- Cada história acontece uma vez por partida e **nunca castiga**: só há ganho, o preço está à vista e sempre existe uma opção sem custo.
- Uma resposta pode virar lembrança de outra história, anos depois.

**O Sino Submerso** `[v0.7]` ([ADR 0025](docs/decisions/0025-envelope-do-sino.md)). Um sino toca debaixo do lago nas noites sem vento. O senhor junta até **10 folhas** num caderno e decide o que fazer.

- Abre no **Ano 2** (na partida migrada, no ano seguinte à atualização). As folhas têm dia marcado, fora do inverno: dois por ano no ritmo Rápido, três no Normal e quatro no Tranquilo. Uma folha aberta por vez; quem se ausenta acha uma só, e as atrasadas chegam uma por dia de jogo. No dia de uma folha, o Eco espera o seguinte.
- São **três verdades** possíveis. Seis folhas são pistas, e cada uma desmente uma explicação, nunca a verdadeira. Na ordem de chegada, a terceira pista basta; fora de ordem, cinco quaisquer. O jogo não diz qual folha é pista nem quantas faltam.
- Com a folha 7 anotada, o senhor pode dar **uma ordem**, sem prazo nem custo, e definitiva. O final chega 10 dias de jogo depois. Até lá, nada diz se ela foi a certa.
- **Errar não é castigo:** o final é o mesmo, com outra entrada e outro título. Dá +20 de moral por 4 dias nos dois casos, e nenhum ponto, recurso, Feito ou Legado. Depois vêm três cenas, uma por ano, e uma frase na Crônica de cada ano.
- A verdade vem de um segredo do servidor, e não da semente, que é pública. A **Temporada** não tem o mistério.

**Anos com nome** `[v0.7]` ([ADR 0027](docs/decisions/0027-anos-com-nome.md)). Do **Ano 3** em diante, cada ano tem nome: do Lobo, da Feira, das Duas Colheitas, do Rio Alto, do Cometa, dos Peregrinos, das Bigornas e dos Casamentos. Os oito não se repetem antes de todos passarem, e a ordem é de cada partida.

- No **19º dia do outono**, um sinal diz que algo vem, sem dizer o quê. O nome sai na virada.
- O ano traz **três cartas próprias**, uma por estação fora do inverno, que tomam uma audiência em vez do sorteio. Quando o nome volta, voltam as de primavera e de verão; a de outono, não. Oito Ecos lembram a resposta de outono cinco anos depois.
- Em **quatro cartas velhas**, uma opção dá lugar à do ano, com o aviso "Só no Ano da Feira.". Nunca há uma opção a mais do que as três, e a que o conselho aplica sozinho não muda.
- **A carta velha descansa:** a que saiu num ano não sai no seguinte, e nenhuma sai duas vezes no mesmo ano, nem as recorrentes. A que ganhou opção do ano não descansa e aparece mais.
- Nada disso mexe na guerra, na pontuação ou nos Anos 1 e 2. Na partida migrada, começa no ano seguinte à atualização. Ninguém perde por não responder.

**Casas vizinhas** `[v0.7]` ([ADR 0028](docs/decisions/0028-casas-vizinhas.md)). Quatro casas escrevem ao feudo do **Ano 4** em diante: a do Vau, a dos Cem Degraus, a de São Mudo e a do Meio-Muro. A ordem é de cada partida.

- São **duas cartas por ano**, sem prazo, na mesma fila dos Ecos: uma história por estação, no máximo duas à espera. Havendo dos dois, alternam.
- Cada casa se apresenta, passa por um aperto pelo menos um ano depois e, três anos depois do aperto, muda de dono: quem escrevia morre, e o herdeiro assume. No meio, duas casas podem pedir que o senhor julgue uma briga, até quatro vezes por partida.
- A opção diz se a casa **se agrada** ou **se ofende**. A estima só escolhe a versão da carta seguinte: nunca mexe em recurso, moral, guerra nem ponto. Nenhuma casa ataca ou rouba.
- **Ninguém perde por ficar fora:** só o calendário envelhece as pessoas, a estima só muda por resposta, e sempre há uma opção sem custo.

**Academia** `[v0.7]` (ADRs [0029](docs/decisions/0029-academia-e-feitos-longos.md) e [0030](docs/decisions/0030-licoes-da-primavera-e-do-verao.md)). Do **Ano 2** em diante, com o Salão no nível 3, o feudo ergue a Academia, de um nível só. Uma pessoa chega, dá uma **lição** de 12 dias, e a lição vira **costume**: uma regra que muda e fica até ser trocada.

- São **quatro lugares, um por estação**. São três lições de primavera, três de verão, três de outono e duas de inverno. Trocar manda embora quem ensinou, e no ano seguinte chega um Eco sobre o que essa pessoa deixou.
- **Primavera:** *Centeio de inverno* (Fazenda ×3/4 na primavera e ×5/2 no inverno, se já vigia na virada do ano); *Famílias inteiras* (a cada 4 recrutados na primavera, mais 1 vem de graça, se houver casa; fora da primavera, recrutar demora ×3/2); *Taipa* (obra começada na primavera gasta 4/5 da madeira e da pedra e demora ×5/4, também acima do teto de 8 h; na Reconstrução vale só o desconto dela).
- **Verão:** *Batedores* (expedição de verão desenha 1 hexágono a mais e traz ×3/4 do saque; com o mapa completo, o saque é inteiro); *Companhia de passagem* (abaixo); *Salga* (o feudo guarda ×3/2 de comida, e a Mina de Ouro rende ×3/4 no verão; com a Pedra de Sal, vale a que guarda mais).
- **Companhia de passagem:** um contrato por ano, do verão à primeira onda: 20 Espadachins por 3.000 de ouro e 400 de comida, sem devolução. Só lutam no Cerco, completando os postos de Espadachins que o feudo já tem na Frente, até o limite do posto, e são os primeiros a cair. Posto vazio continua vazio. Não ocupam Quartel nem casa, não comem, não recebem soldo, não desertam e não contam no Renome nem nas baixas. Vão embora na virada, com Queda ou sem ela.
- **Outono:** *Valas e estrepes* (na primeira rodada da primeira onda, nem a Frente inimiga do Centro nem os nossos Cavaleiros atacam); *Fogueiras falsas* (astúcia da Horda em 1/10, presságios dois níveis mais vagos; decide-se quando a Horda se prepara, no começo do outono, e vale até a virada, mesmo trocada; suspensa sob o Voto Horda astuta); *Porões e passagens* (na Queda, 10% dos estoques, nenhum aldeão e um nível por edifício; milícia de até 25%).
- **Inverno:** *Panela comum* (−40% de lenha, sem recrutar no inverno; com o Manto do Inverno, vale o melhor dos dois); *Serões* (60 de experiência a quem passou o inverno em casa e uma jornada de convivência para uma dupla).
- **Preço:** 500, 1.000, 1.500, 2.000 e 2.500 de ouro daí em diante. Reaprender custa metade; cancelar devolve 80% e a vez. Uma lição por ano no Rápido, duas nos outros ritmos.
- **Não escolher não custa nada.** Hoje só lembra da Academia do dia 25 ao 38 do ano. Na quarta virada seguida, o costume passa a se chamar tradição, sem efeito novo.
- No Ano 1 a Academia não existe: a Temporada não muda.

### 7.2 Estrutura de dados (conceitual)

```ts
type CouncilCard = {
  id: string;                        // 'commonGranaryPlanks'
  title: string;
  text: string;                      // 2–4 frases, tom de crônica
  weight: number;                    // peso no sorteio; 0 = só chega como continuação
  recurring?: boolean;
  requires?: {
    seasons?: Season[]; minDay?: number;           // minDay: dia de jogo do feudo, desde a fundação
    buildings?: Partial<Record<Building, number>>; // nível mínimo de cada edifício
    flags?: string[]; notFlags?: string[]; moralRange?: [number, number]; heroTrait?: HeroTrait;
  };
  scripted?: { atGameDay: number };  // fura o sorteio (nenhuma carta da v0.2 usa)
  autoResolve: { peasant: string; lord: string; ironKing: string };  // id da opção aplicada ao expirar, por dificuldade
  variants?: Array<{ flag: string; text: string; arrival?: string }>; // o texto que lembra a escolha anterior
  arrival?: string;                  // frase da Crônica quando a carta chega
  options: Array<{                   // duas ou três
    id: string; label: string;       // verbo no infinitivo, sem números
    requires?: { heroTrait?: HeroTrait; building?: Building; resources?: Partial<Record<Resource, number>> };
    cost?: Partial<Record<Resource, number>>;       // pago na escolha
    effects: Effect[];               // recursos, moral (com duração), flags, continuação agendada; reveal, addHero, addUnits…
    hint: string;                    // a pista
    hidden?: { afterDays: number; effects: Effect[]; chronicle: string }; // acontece N viradas de dia depois
    chronicle: string;               // frase da Crônica da escolha
    expiredChronicle?: string;       // frase da Crônica quando o conselho a aplica sozinho
  }>;
};
```

`autoResolve` substitui a antiga marca de opção padrão (`isDefault`): cada carta diz, **editorialmente**, qual opção vale ao expirar em cada dificuldade (§12.1). As três opções indicadas existem na carta e não têm custo nem requisito, para que a expiração nunca cobre o que o jogador não tem. O motor não calcula "melhor" nem "pior" ([ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md), decisão 9). Na v0.2, `Effect` é só o que a §7.1 lista (`resources`, `morale { amount, durationDays }`, `setFlag`, `clearFlag`, `scheduleCard { cardId, afterDays }`); `heroTrait`, `reveal`, `addHero` e `addUnits` são de versões futuras. O efeito oculto deixou de ser uma lista solta (`hiddenEffects`) e ganhou o prazo e a frase dele (`hidden`): é o que diz **quando** ele acontece e o que a Crônica conta nesse dia.

Exemplos completos no Apêndice B. Meta de conteúdo para o primeiro ano: **60 cartas** (incluindo as 5 cadeias e 6 roteirizadas); a v0.2 entrega o primeiro lote, de 21 (§7.1).

---

## 8. Mapa, exploração e ameaça

### 8.1 O mapa `[v0.5]` (dados e tiles de ameaça já existem de forma abstrata na `[v0.2]`)

- O motor grava desde a fundação os 91 hexágonos do raio 5, em coordenadas axiais `q,r`. O feudo em `0,0` começa **Explorado**. Os demais 36 hexágonos até distância 3 começam **Avistados** (terreno visível), e os 54 mais distantes, **Desconhecidos**. A migração para o estado 45 avista os anéis ao alcance da Torre já concluída e marca como **Explorados** os destinos que a partida já descobriu, inclusive nos anéis externos.
- A semente, o cenário e a coordenada determinam o terreno dos hexágonos livres. O Santuário (`0,4`), os destinos e os tiles de ameaça têm posições fixas. A Fortaleza ocupa `2,-5`, na borda norte, onde a Sabotagem acontece quando ela surge no outono.
- Cada tile tem **estado de névoa**: Desconhecido → Avistado (tipo visível) → Explorado (detalhes e recompensas) → Reivindicado (posto avançado).
- Em hexágono Explorado ou Reivindicado, a ficha identifica o destino de expedição conforme as regras de descoberta, carta e cativeiro da Guilda. Enquanto o destino estiver oculto, a ficha mostra o nome e os detalhes do terreno e as ações de posto que couberem.
- Tipos de tile: Floresta, Colinas, Campos, Lago, Pântano, Ruínas, Veio de Ferro, Santuário, Covil de Lobos, Acampamento de Saqueadores, Fortaleza da Horda (surge no outono, sempre na borda norte).
- Cada nível concluído da Torre de Vigia avista um anel a mais em volta do feudo, até a borda do mapa. O nível 1 alcança o anel 4 e o nível 2, o anel 5. A ficha só identifica o Acampamento e a Fortaleza quando eles existem e a Torre está de pé, mesmo em terreno já explorado. A névoa fica gravada e só avança, inclusive quando a Queda danifica a Torre.
- Na volta pelo fim do percurso, a expedição explora o hexágono do destino. A Patrulha explora o hexágono ainda inexplorado mais próximo do feudo entre os vizinhos dos já explorados ou reivindicados. Uma equipe com Rastreador explora mais um hexágono dessa fronteira, a partir do destino (ou do feudo na Patrulha). Empates seguem a ordem dos anéis da grade, do centro para fora, começando pelo sudoeste de cada anel e seguindo primeiro para leste. A Crônica registra uma linha por obra ou expedição que acrescentou algo ao mapa.
- **Santuário** (`0,4`; ADR 0022, D-6): quando o hexágono `sanctuary` passa a **Explorado** pela primeira vez na partida, entrega sem sorteio, via `grantRelic`, a próxima relíquia da lista fixa (`RELIC_IDS`: Chifre dos Ancestrais → Coração de Carvalho → Olho do Vigia → Selo do Rei Antigo → Osso de Lobo → Lâmpada do Eremita → Pedra de Sal → Manto do Inverno) que o feudo ainda não possui, emitindo `sanctuaryExplored` e `relicFound` na Crônica. Se o feudo já possuir todas as oito relíquias, entrega o consolo fixo de **100 de ouro** e registra o consolo em `sanctuaryExplored`. A entrega ocorre no máximo uma vez por partida (`stats.sanctuaryClaimed`), e a ficha do hexágono passa a indicar que o altar já entregou sua relíquia.
- `[v0.6]` **Oferenda no Santuário (V6A-T5; ADR 0023):** a partir do momento em que o Santuário (`0,4`) é **Avistado** (ou Explorado) e `ano >= rules.renown` (partidas migradas abrem no ano seguinte), o comando `makeOffering { year, blessingId }` permite uma oferenda por ano, sem repetir a bênção do ano anterior, ao custo de **25 comida e 10 ouro por nível do Salão**. A bênção entra em vigor na **próxima virada de dia** (`nextDayBoundary`) e termina na **virada do ano** (`year × YEAR_MS`), recusando compras no último dia sem um dia útil (`OFFERING_LATE`) ou com ano desatualizado (`OFFERING_YEAR`). As três bênçãos (frações antes do piso) são: **Semente** (`seed`, produção de comida ×21/20), **Estrada** (`road`, soldo dos heróis ×1/2) e **Vigília** (`vigil`, ataque da tropa ×21/20 apenas nas batalhas do Cerco, usada na mesma conta da prévia e retirada da lista após o encerramento do Cerco do ano). Na virada do ano, o ano velho paga soldo e luta eventual onda na fronteira ainda com a bênção velha, antes de `blessingEnded` e `yearEnded`. Não oferecer não custa nada.
- **Cenário do mapa** (`map.scenario`; ADR 0022, D-18): escolhido na criação da partida (`POST /games`, campo opcional `scenario`, padrão `standard`). O cenário **Terras do Feudo** (`standard`, gratuito) mantém os pesos-base (Floresta 30, Campos 28, Colinas 22, Lago 8, Pântano 6, Ruínas 4, Veio de Ferro 2); **Serra do Ferro** (`ironRidge`, exige **200 pontos de Legado** acumulados na conta) altera os pesos dos hexágonos livres para Colinas 40, Floresta 20, Campos 16, Veio de Ferro 12, Lago 4, Pântano 4, Ruínas 4, mantendo determinismo pela semente e todas as posições fixas. Partidas migradas de v44 para v45 recebem `standard`.
- `[v0.5]` **Postos Avançados.** A partir do Salão Nv5, o feudo pode erguer até três postos em hexágonos explorados fora da sede (`0,0`), um por hexágono. Cada obra custa 250 madeira, 150 pedra e 100 ouro, ocupa uma das três vagas e dura 45 minutos de jogo em prazo próprio. Ao terminar, o hexágono passa a Reivindicado. Cada Veio de Ferro ativo entrega 3 ferro por hora de jogo ao Armazém. Cada posto ativo em Floresta, Campos ou Colinas multiplica por 23/20 a produção de madeira, comida ou pedra, respectivamente. Dois postos do mesmo terreno aplicam o fator duas vezes. Os demais terrenos não comportam postos.
- `[v0.5]` **Postos sob ataque (ADR 0022, D-24).** Sem sorteio e sem guarnição: toda incursão que **rompe** a defesa (`raidSuffered`) — e a **Queda** do Cerco do Inverno (derrota em uma onda; ondas vencidas, mesmo com brecha em uma frente, não atingem postos) — danifica o posto **ativo** mais distante da sede (`hexDistance` a partir de `0,0`; em empate, o de menor identificador numérico, `outpost-1` antes de `outpost-2`). Postos em obra ou já danificados são ignorados. O posto atingido passa a `damaged`, mantém o hexágono Reivindicado e para de produzir até o reparo, emitindo `outpostDamaged` na Crônica e anotando o posto no relatório da batalha e na linha de `raidSuffered`. Sem posto ativo, nenhuma incursão nem o Cerco mudam. Com Torre de Vigia, uma incursão à vista avisa qual posto ativo está em risco caso a defesa ceda. O comando `repairOutpost { outpostId }` repara imediatamente (sem obra e sem exigir Salão Nv5) por **125 madeira e 75 pedra** (metade da madeira e da pedra da fundação, sem ouro), devolvendo o posto a `active` e emitindo `outpostRepaired`. Recusas: `OUTPOST_NOT_DAMAGED` e `INSUFFICIENT_RESOURCES`.
- `[v0.6]` **Postos com nome (V6A-T4; ADR 0023):** o comando gratuito `nameOutpost { outpostId, name }` permite batizar um posto (inclusive em obra ou danificado) com 1 a 24 caracteres (normalizados em NFC, aparados nas pontas; letras, números, espaço, hífen e apóstrofo) ou voltar ao nome do terreno enviando `null`. Cada posto recebe três sugestões determinísticas vindas do conteúdo, sem sorteio. O nome escolhido aparece no mapa, na árvore, no aviso de risco, no dano, no reparo e na Crônica do dono; cada evento guarda a referência ao posto, a frase neutra com o terreno e o nome da época em `data.outpostName` — mudar o nome depois não reescreve linhas anteriores. Na Crônica da Temporada lida por outros jogadores, aparece apenas a frase neutra com o terreno, inclusive em citações, e nomes na Crônica do dono são escapados no Markdown.

A visão traz a grade (`ViewState.map`, incluindo `scenario` e `scenarioLabel`) com a névoa aplicada pelo servidor, exibida na aba Mapa (`#/mapa`). Os tiles de ameaça e os destinos de expedição continuam disponíveis também nas listas dos painéis.

### 8.2 Ameaça e incursões `[v0.2 lobos]` `[v0.4 completo]`

Os números da v0.2 estão fechados no [ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md) (decisões 10, 11 e 20; a subida, a queda e o limiar da incursão média foram reequilibrados depois da revisão das Fases D e E, linha 11a, e aguardam a confirmação do autor). Todos os prazos abaixo são tempo de jogo e escalam com o ritmo (§4.2).

- **Ameaça** (0–100) **só é visível com a Torre de Vigia**. Sobe +2 por dia de jogo para cada tile de ameaça ativo (covil, acampamento; a Fortaleza da Horda não soma até o Cerco, §8.3) e +3 por dia de jogo no outono. Cai **−35 em toda incursão**, repelida ou sofrida, e −30 ao limpar um tile `[v0.3]`. Na v0.2 o único tile de ameaça é o Covil de Lobos, ativo desde o dia 1; não há como limpá-lo nesta versão. `[v0.3]` A expedição ao Covil dos Lobos (§9.3) o limpa: a Ameaça cai 30 e o tile para de somar os seus +2 por dia. **Na virada do ano os lobos voltam**, e o tile fica ativo de novo ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 14). Sem Torre, o jogador sabe que limpou o Covil, e não o número da Ameaça. Com o Covil limpo, **só o outono traz lobos**: na primavera, no verão e no inverno a Ameaça não sobe e nenhuma incursão é sorteada (a que já estava marcada ainda chega); no outono os lobos descem a serra, com o Covil limpo ou não, a Ameaça sobe os seus +3 por dia e as incursões voltam (`threat.seasonEnemy`; regra da V3D-T2, medida no simulador e **confirmada pelo autor em 2026-10-06**: "Manter os lobos do outono"; [ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), "Respostas de 2026-10-06").
- `[v0.2]` **Como a Ameaça sobe.** Só na virada de cada dia de jogo, depois da moral e do Conselho, e limitada a 100. Cada tile ativo soma os seus 2; o outono soma 3 por **dia de outono que passa** (a virada que fecha cada um dos 24 dias da estação: a que abre o outono ainda não soma, a que abre o inverno soma). Um feudo novo está em 30 quando os lobos do roteiro chegam, no 16º dia de jogo, e eles a derrubam a zero; sem incursão nenhuma chegaria a 40 no 21º dia e ao máximo no primeiro dia de outono. **Ela oscila**: cada incursão a leva para baixo dos 40 (onde nenhuma outra é sorteada), e ela volta a subir; fora do outono a incursão sorteada é quase sempre leve, e as médias vêm com a subida do outono. Uma partida que veio de antes da Ameaça entra com ela em 0 e passa a somar na primeira virada depois da migração ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 4). A virada do ano não zera nada.
- `[v0.2]` **Névoa de informação.** A Ameaça existe para todo feudo, e **sem a Torre de Vigia nada dela sai do servidor**: o painel diz "Sem uma Torre de Vigia, ninguém sabe o que ronda o feudo", o que a Torre daria e o que protege o feudo ("Sem Paliçada, nada segura um ataque"; com ela, o que o nível segura, que o jogador conhece com ou sem Torre), e mais nada: nem o número, nem a tendência, nem de onde ela vem, nem os tiles, nem uma incursão marcada. Com a Torre, o painel mostra o número de 0 a 100, a tendência ("Sobe 5 a cada dia de jogo (40 min): na próxima virada, vai de 45 para 50"; com uma incursão à vista, a tendência conta também a queda que ela traz na mesma virada: "…, e a incursão à vista a faz cair 35: na próxima virada, vai de 70 para 37"), as origens, termo a termo ("+2/dia: Covil de Lobos", "+3/dia: outono"), e os tiles conhecidos, em lista. A Torre em obras ainda não vê; pronta, vê no mesmo instante.
- `[v0.2]` **A Crônica só fala da Ameaça a quem tem a Torre.** Quando a subida cruza os **40** ("os vigias contam mais uivos a cada noite") e os **70** ("os vigias já não dormem: há olhos acesos na orla da mata"), sai uma linha, com a Ameaça a que se chegou. Sem Torre não há linha nem evento: um evento com o número dentro contaria o que a névoa esconde. Quem ergue a Torre depois de a marca passar não recebe a linha atrasada; vê o número no painel. Se a Ameaça cair e cruzar a marca de novo, a linha sai de novo, com a frase da volta ("os vigias tornam a ouvir uivos: os lobos voltaram"; "tornam a ver olhos acesos na orla da mata"): só uma incursão a faz cair, e a Crônica não repete o anúncio da primeira vez.
- **Incursões roteirizadas** (sempre acontecem; os dias são dias reais do ritmo Normal, um dia real = 12 dias de jogo): lobos no dia 2 (leve) `[v0.2]`; saqueadores no dia 3 (leve) e no dia 4 (leve), **as duas sem ferir ninguém** (levam do estoque como qualquer outra; resposta do autor à pendência D-39, 2026-10-26: o jogador que visita pouco ainda não tem Paliçada nem soldados quando elas chegam), e **ensaio do cerco** no dia 6 (forte, que fere como as outras; na Hora da Vigília, §4.3) `[v0.4]`.
- `[v0.2]` **Os lobos do ano 1:** os **uivos** soam no início do **dia 10** de jogo do ano 1, como prenúncio, sem informação. A incursão roteirizada, leve, acontece no início do **dia 16** de jogo do ano 1 (30 h de jogo: o segundo dia real no ritmo Normal, 10 h reais no Rápido). Só acontece no ano 1, e só em partidas que ainda não passaram desse instante (uma partida migrada da v0.1 depois dele não a recebe).
- **Incursões por Ameaça** `[v0.2]`: a cada virada de dia de jogo, chance de incursão = `máx(0, Ameaça − 40) %`. Tamanho: **leve** com a Ameaça abaixo de 70, **média** a partir de 70 (a marca dos 70 da Crônica). A incursão sorteada fica marcada para **6 h de jogo** depois, e há no máximo uma incursão marcada por vez. Elas continuam nos anos seguintes. `[v0.4]` O tamanho passa a ser proporcional à Ameaça e à estação.
- A Torre de Vigia dá **aviso prévio**, em **tempo real: 1 h real por nível**, em qualquer ritmo ([ADR 0016](docs/decisions/0016-respostas-do-autor-as-pendencias-da-v0.2.md), item 4). Nv1 avisa 1 h real antes; Nv2 avisa 2 h reais antes e diz o tamanho ("uma matilha pequena", "uma matilha grande"). Em tempo de jogo são 3 h e 6 h no ritmo Rápido, 1 h e 2 h no Normal e 30 min e 1 h no Tranquilo; no Rápido, as 2 h reais do nível 2 são as 6 h de jogo do prazo de uma incursão sorteada, e os vigias a avistam na própria virada em que ela é marcada. Nada mais na Ameaça muda com o ritmo. Sem Torre não há aviso. O aviso vale pelo nível que a Torre tem naquele instante: a Torre que fica pronta com a incursão já dentro da antecedência a mostra na hora. O aviso diz o que os vigias conseguem ver (quanto mais nível, mais detalhes de composição `[v0.4]`).
- `[v0.2]` **Perdas, exatas:** uma incursão **leve** leva **10%** da comida e da madeira e fere **1** aldeão; uma **média** leva **15%** e fere **2**. Um ferido não trabalha por **1 dia de jogo** e depois volta. Uma incursão com perdas tira **10 de moral por 2 dias de jogo** (§5.7).
- `[v0.2]` **O que a implementação (V2E-T3) fixou** ([ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md), "Detalhes fechados na implementação da incursão de lobos"):
  - **Uma incursão marcada por vez, e a primeira é a do roteiro.** A incursão de lobos do ano 1 nasce marcada com a partida; enquanto ela (ou qualquer outra) está marcada, a Ameaça não sorteia nenhuma. A primeira incursão de toda partida nova é, portanto, a leve do 16º dia, e entre duas incursões passam ao menos quatro dias de jogo. O sorteio usa a Ameaça **já somada** daquela virada (chegar a 41 dá 1%), no fluxo `horde` (§14.3), e só acontece quando pode dar incursão.
  - **Toda incursão chega em uma virada de dia de jogo** e se resolve uma vez, no instante marcado, com o jogador presente ou fora: depois das obras concluídas (a Paliçada que termina naquele instante já a repele) e depois da virada do dia (a moral daquele dia é a de antes do ataque).
  - **A perda é a parte exata do estoque daquele instante**, em milésimos e para baixo; os lobos nunca levam mais do que há, e a pedra e o ouro ficam. Contra a Paliçada pequena demais, a metade vale para os recursos e para os feridos.
  - **Os feridos.** Quem está sem ofício se fere primeiro; se todos trabalham, sai do edifício com mais gente, a começar por quem ainda se adapta. O ferido continua morando e comendo, mas não conta como braço: as ordens de trabalho não o alcançam. Depois de um dia de jogo ele **sara e volta sozinho ao ofício que tinha, já adaptado** (§15.1, item 5: quem não voltou para a tela não fica com um braço parado). Como ele sara na virada seguinte, antes da contagem da experiência do ofício (§5.4), o ferimento custa a produção de um dia e nunca a experiência do edifício. Nunca se fere mais gente do que a que pode trabalhar, e ninguém parte por causa dos lobos.
  - **A moral** leva o termo "Incursão sofrida" (−10) nas duas viradas seguintes; duas incursões seguidas não somam o termo (§5.7).
  - **O aviso é um evento.** No instante em que a incursão entra na antecedência do nível que a Torre tem naquele momento (o tempo real do nível, convertido pelo ritmo da partida), os vigias dão o alarme, uma vez: a incursão já anunciada continua anunciada e não é anunciada de novo, mesmo que a antecedência mude (uma partida em andamento quando a regra passou a tempo real recebe, no primeiro instante processado, o alarme que ainda faltava); a Torre que fica pronta, ou sobe de nível, com a incursão já dentro da antecedência avisa nesse mesmo instante, se ainda houver tempo. No instante do ataque já não há o que avisar. O tamanho só aparece no alarme da Torre que o distingue.
  - **Os uivos** do 10º dia soam para todo feudo que ainda vai receber os lobos do roteiro, sem número nem tamanho: quem não tem Torre lê "Sem quem vigie, ninguém sabe quantos são".
  - **Três informações em toda incursão**, na mesma linha da Crônica e nos números do evento, que são os do Relatório de Retorno (§2.3): como o bando chegou (sem ninguém o ver, avistado, ou contado pelos vigias), o que a defesa fez e o que o ataque custou (as quantidades levadas e os feridos), e o que teria mudado o desfecho ("Uma paliçada os teria detido."; "Uma paliçada no nível 2 os teria detido."). Cada ferido tem a sua linha, com o ofício que largou, e outra quando sara.
  - **Névoa.** O sorteio não vira evento nem linha. Sem Torre, a incursão só existe para o jogador quando chega, e nenhum evento dela leva a Ameaça; com Torre, os eventos levam a Ameaça antes e depois. A tela não conta a incursão marcada antes de os vigias a verem: a chance anunciada é a de "se não houver outra a caminho", e **as previsões de prazo ("a comida acaba em…") não contam com incursões**: valem para quem não é atacado no caminho.
  - **O painel de quem tem a Torre** diz a chance de a próxima virada marcar uma incursão (com a Ameaça que essa virada vai dar), o prazo até ela chegar no ritmo da partida, o tamanho que a Ameaça traz, o que cada tamanho custa e que toda incursão a faz cair 35; com uma incursão à vista, o que ela custa hoje a um feudo sem defesa ("leva 15% do estoque de comida e madeira (hoje, 48 de comida e 30 de madeira) e fere 2 aldeões, que ficam 40 min sem trabalhar"), ao lado do que a Paliçada faz a ela.
  - **Partida migrada** (decisão 4 do ADR 0013): entra sem feridos; recebe os lobos do roteiro só se ainda não passou do instante deles; e as incursões por Ameaça contam da migração em diante.
  - **Reequilibrado depois da revisão das Fases D e E (aguarda a confirmação do autor).** Com +5 por dia, −10 por incursão e a média a partir de 60, a Ameaça passava o ano entre 90 e 100, toda incursão sorteada era média e um feudo sem Paliçada sofria de 13 a 17 incursões por ano de jogo (§15.1: a derrota tem de custar pouco e ensinar). Com **+2, −35 e a média a partir de 70** ela oscila: a média por estação fica entre 36 e 60 no primeiro ano (a primavera dele é calma: a do roteiro a zera) e entre 45 e 63 nos seguintes; a maioria das incursões sorteadas é leve (de 55% a 70%, conforme o ano e as sementes), e as médias vêm sobretudo do outono; são de 5 a 7 incursões por ano de jogo, de 2,1 a 2,6 por dia real no ritmo Rápido e de 0,7 a 0,9 no Normal, no primeiro ano; e quem joga duas vezes por dia tem a Paliçada antes da primeira incursão sorteada ([docs/balance-v0.2.md](docs/balance-v0.2.md), seção 16).
- `[v0.2]` **Paliçada:** Nv1 segura as incursões leves (sem perda nem ferido); contra uma média, Nv1 corta a perda pela **metade** e fica 1 ferido; Nv2 segura também as médias. A Paliçada que fica pronta no instante exato da incursão já conta: as obras concluídas vêm antes dela. Nada a danifica nesta versão, e ela não mexe na Ameaça. O painel diz o que o nível de hoje segura e o que a próxima obra muda ("Paliçada Nv1: segura ataques leves, sem perda nem ferido; os médios passam, mas com metade do estrago"; "Paliçada Nv2: passa a segurar também os ataques médios, sem perda nem ferido") e, com uma incursão à vista, o que ela fará a essa incursão ("A Paliçada Nv1 não segura um ataque deste tamanho: ele passa, mas com metade do estrago"). Enquanto a Torre não distingue o tamanho, a frase vale para os dois ("segura este ataque se ele for dos leves; se for dos médios, ele passa…") e não o revela. Quem manda erguer a Paliçada depois do aviso lê na mesma frase se dá tempo ("A Paliçada Nv1, que fica pronta a tempo, segura este ataque"; "A obra em curso só termina depois dele").
- `[v0.4]` **Paliçada segura, sem batalha** (resposta do autor de 2026-11-09, [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md)): antes de qualquer batalha, o motor consulta o nível da Paliçada, independentemente do HP. Nv1 repele incursões leves; Nv2 a Nv6 repelem leves, médias e fortes (a forte usa a regra da média, D-35). Quando segura, a Defesa ativa não luta: nenhuma baixa, dano à muralha, ferimento, experiência ou desgaste; nenhum relatório, sorteio ou aprendizado de formação pela Horda. A Crônica diz que o bando recuou diante da Paliçada; a Ameaça cai normalmente e conta como incursão repelida para objetivos, sem XP de comandante que não lutou. A milícia convocada se dissolve sem baixas. **As ondas do Cerco sempre são batalhas** (§11.2).
- `[v0.4]` As demais incursões usam a **Formação de Defesa ativa**; saqueadores entram no jogo, e ataques médios ou mais causam dano à paliçada. **A incursão que a Paliçada não segura vira batalha** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 14): sem Defesa ativa, só a muralha e as torres lutam. O que passa aplica a regra da v0.2 acima (10% ou 15% e feridos) **na proporção do que passou**, e a Paliçada Nv1 e Nv2 continuam segurando, por nível, o que seguravam: **quem joga hoje, sem exército, não piora**, e a incursão de lobos do 16º dia de jogo sai igual à de hoje. A composição de cada incursão sai da regra da Horda que aprende (§10.6): peso-base pela estação mais a astúcia da dificuldade contra a **última formação vista**, sem usar a memória anual nas incursões (ADR 0022, D-14; essa memória vale só no primeiro plano de ondas, §10.6). Quem tem a Torre de Vigia Nv3 a Nv5 é avisado com **3, 4 e 5 h reais** de antecedência e a Torre revela a composição por partes (decisão 16).
- `[v0.4]` **O Acampamento de Saqueadores** nasce no 25º dia de jogo (o "dia 3" do ritmo Normal), soma +2 de Ameaça por dia como o Covil, é limpo pelo ataque (§10.9) e volta na virada do ano, como o Covil de Lobos ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 16).
- `[v0.4]` Repelir incursões em batalha dá experiência aos heróis-comandantes e **informação**: o relatório mostra a composição inimiga completa, alimentando a leitura da Horda (§10.6).
- `[v0.8]` **Portões fechados** ([ADR 0031](docs/decisions/0031-primeira-noite-e-portoes-fechados.md)). No Ano 1 da partida pessoal, mais de **24 horas reais sem nenhuma ordem aceita** fecham os portões:
  - ataque que chega dá meia-volta, sem batalha nem perda, e não conta como repelido; a Ameaça desce como depois de qualquer ataque;
  - se a primeira onda do Cerco viria com eles fechados, não há Cerco no ano: sem Queda, sem Vitória e sem os pontos dela. Um Cerco já começado vai até o fim;
  - produção, fome e frio não mudam. Qualquer ordem aceita abre tudo na hora, e o Ano 2 abre sozinho;
  - nunca valem na Temporada nem do Ano 2 em diante.

### 8.3 Fortaleza da Horda `[v0.4]`

Nasce na virada que abre o outono, some com o fim do cerco e volta no outono seguinte ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 16). **Não soma Ameaça até o Cerco existir** (Fase G da v0.4; resposta do autor de 2026-10-27, que substitui o "+2 por dia" da decisão 16): sem o Cerco nada a descarrega, e o +2 dela no inverno inteiro deixava a Ameaça no teto ([balance-v0.4.md](docs/balance-v0.4.md), seção 13). Aparece no outono e manda presságios como antes. É a origem do Cerco. Cada nó com Sucesso de uma expedição de **sabotagem** (§9.5) reduz em 15% o tamanho de **uma** onda (até 3 sabotagens por ano). Cada tentativa é cara e arriscada: heróis podem ser capturados. É a principal decisão estratégica do outono: **gastar os heróis agora para enfraquecer o inimigo, ou preservá-los para comandar as alas no cerco.**

---

## 9. Guilda, heróis e expedições com encruzilhadas `[v0.3]`

### 9.1 Heróis

- **Classes:** Guerreiro(a) (linha de frente, aura de defesa), Arqueiro(a) (batedor, aura de alcance), Mago(a) (dano em área, indispensável contra mortos-vivos), Clériga/Clérigo (cura, aura de moral). Novas classes chegam via Legado.
- **Atributos:** Vida, Ataque, Defesa, Velocidade, Perícia (exploração, armadilhas, saque), Vontade (moral, magia).
- **Nível 1–10**, XP de expedições e batalhas: `xp_para_subir(n) = 100 × n^1,5`, arredondado para baixo e escrito no conteúdo número a número (100, 282, 519, 800, 1118, 1469, 1852, 2262, 2700). Cada nível: +8% nos atributos da classe, **sem compor**: `atributo × (100 + 8 × (nível − 1)) / 100`. Os atributos-base são inteiros por classe ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisão 7 e "Números que o GDD não tinha").
- **Equipamento:** Arma, Armadura, Acessório. Raridades: Comum, Incomum, Raro, Épico (o Lendário fica com as relíquias, `[v0.5]`; [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 6). `[v0.3]` Itens vêm de expedições e de objetivos; não há desgaste, reparo nem venda de item na v0.3. `[v0.4]` **Desgaste e reparo, no mínimo** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 5): um ponto de desgaste por expedição e por batalha comandada, com a durabilidade dada pela raridade; o item em 0 fica sem bônus; o reparo é no Ferreiro, na mesma fila da forja, e custa ferro e tempo de jogo. A venda de item continua fora. O inventário guarda até 30; o item achado com ele cheio vira ouro ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 15). Cada item soma ao poder de quem o leva (+5%, +8%, +12% e +15%, da raridade Comum à Épica). **Os bônus dos itens de um herói somam entre si**, em um fator só (três raros valem +36%), e esse fator multiplica com o nível e o traço: era um fator por item, e nove raros faziam uma equipe de nível 2 vencer sempre o chefe do Pântano (revisão da Fase D, em [pendências da v0.3](docs/pendencias-v0.3.md), D-65: decisão do agente, à espera do autor). Nenhum item é relíquia (as relíquias são da Capela, na v0.5), e a escada das raridades segue os destinos: comum e incomum na Floresta, incomum e raro nas Ruínas, épico só no Pântano. O espaço é o do item, equipar por cima troca, e quem está em expedição ou em cativeiro não mexe no equipamento (V3D-T2; [pendências da v0.3](docs/pendencias-v0.3.md), D-22).
- **Traços:** 1–2 por herói (Apêndice D). Alteram opções de cartas, chances em encruzilhadas e auras.
- **Soldo:** consumo contínuo de ouro, por **hora de jogo**, que **cresce com o nível do herói** (resposta do autor de 2026-10-07; era 2 por herói em qualquer nível): **2, 3, 4, 6, 8, 10, 12, 15, 18, 20** do nível 1 ao 10, escrito no conteúdo número a número (`balance.heroes.wagePerHourByLevel`). No ritmo Rápido, o herói de nível 1 custa 6 por hora real, e o de nível 10, 60. O soldo é o do nível de agora: **muda no instante em que o herói sobe de nível** (o fim de um nó de expedição), o candidato da Taverna já mostra o soldo do nível com que chega, e a ficha avisa o do próximo nível ("O soldo de Edda sobe para 9/h no próximo nível."). É o destino do ouro que a v0.3 devia dar (§8.3; ADR 0016, C-5). Recebe quem está no feudo, em expedição, em escolta ou ferido; o capturado não recebe. Quando o ouro acaba, abre o **atraso**, no instante exato, como a fome (§5.6); **não há dívida**: o que não foi pago não é cobrado depois. Os prazos do atraso são **tempo real**, iguais em qualquer ritmo, e as consequências são cobradas **na virada do dia de jogo**, como a deserção por fome: com **12 h reais** em atraso, todo herói sem o traço Leal fica "Descontente" (−20% nos atributos); a partir de **24 h reais**, parte **um herói a cada 2 h reais**, o que chegou por último entre os que estão no feudo. O Leal nunca fica Descontente nem parte; quem está fora só pode partir depois de voltar, **e é cobrado no instante da volta** (a chegada da caravana que escoltava, o retorno da expedição) se o prazo já tiver vencido e ele for o da vez: uma equipe mantida sempre na estrada não escapa do atraso (revisão da Fase E, 2026-10-07). O atraso fecha quando o saldo de ouro deixa de ser negativo, isto é, quando a Mina paga a equipe inteira (ou quando ouro chega de uma vez e cobre o soldo, ou quando já não há herói a pagar), e o que reabre em **menos de 2 h reais** é o mesmo atraso. Enquanto essa janela dura, a virada do dia ainda cobra as partidas que a duração do atraso fechado já devia e não tinha cobrado (fechar o atraso um instante antes de cada virada não segura ninguém). Enquanto ele dura, o cofre fica em zero: o que a Mina entrega vai inteiro para o soldo. Se só restam heróis Leais, ninguém parte, e o que o prazo cobraria fica perdoado. Dispensar um herói é sempre possível, sem devolução, e não há piso de heróis ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisão 3; implementado na V3C-T1).
- **Ferimentos:** Leve (**2 h de jogo** de recuperação), Grave (**12 h de jogo**); os dois prazos escalam com o ritmo. No Desastre, **o nó diz** se o herói se fere gravemente ou é capturado. **Morte** só na dificuldade Rei de Ferro, onde o nó marca captura. Em Senhor vale o que o nó marca, e a **Captura** gera a expedição especial "Resgate"; em Camponês, toda captura vira ferimento grave (§12.1). O capturado não recebe soldo e fica até o Resgate, sem prazo nesta versão ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisão 8). `[v0.3]` O ferido **termina a expedição** e, de volta, fica em recuperação no feudo: recebe soldo, pode ser equipado e dispensado, e só não parte em outra jornada até sarar. O cativo **não conta no limite de heróis** (resposta do autor de 2026-10-06: dá para contratar no lugar dele e montar o Resgate; quando ele volta com a casa cheia entra assim mesmo, e o feudo fica acima do limite, sem poder contratar, até dispensar alguém ou subir a Taverna), não fica Descontente nem parte por soldo em atraso, e leva consigo o que tinha equipado; o Resgate devolve quem está em cativeiro há mais tempo. Quem volta do cativeiro com o soldo em atraso **não deve o atraso que correu com ele preso**: os dois prazos contam, para ele, da volta. **Dá para desistir de quem está em cativeiro** (é a dispensa dele): o lugar na lista fica livre e o que ele levava se perde; com um Resgate a caminho, a dispensa espera (revisão da Fase D: [pendências da v0.3](docs/pendencias-v0.3.md), D-60 e D-62). Quem morre, parte ou é dispensado no feudo devolve os itens ao arsenal (leituras da V3D-T2: [pendências da v0.3](docs/pendencias-v0.3.md), D-18, D-22 e D-26; a D-17 foi respondida pelo autor).
- Um herói faz uma coisa por vez: expedição **ou** comandante de ala **ou** descanso. Essa exclusividade é deliberada (ver §8.3). `[v0.4]` **Quem é nomeado comandante na formação ativa não parte** (expedição, escolta de caravana ou sabotagem); nas outras formações salvas o herói pode estar nomeado e partir ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 8).
- **Recrutamento:** a Taverna mostra **2 candidatos** nos níveis 1 e 2 e **3** a partir do nível 3, com classe, traços e preço. A lista troca a cada **12 dias de jogo** (um dia real no ritmo Normal, 8 h no Rápido), em cadência ancorada como a do Conselho (§7.1), a contar do instante em que a Taverna fica pronta, que é quando nasce a primeira lista; quem não foi contratado sai. Dentro de uma lista o sorteio é **sem reposição** (dois candidatos nunca são o mesmo modelo), e nenhum candidato tem o nome de um herói que já serve ao feudo, de um prometido por carta ou de outro candidato. O número de candidatos é o do nível da Taverna **no instante da troca**: subir de nível não mexe na lista que está na mesa. O preço é **fixo por modelo de candidato** (80–300 ouro), sem sorteio; um herói Carismático no feudo dá 20% de desconto, uma vez (dois não somam), e a tela diz o preço cheio e o desconto. O primeiro herói chega grátis pela carta roteirizada do dia 13 de jogo do ano 1, o dia real 2 no ritmo Normal (§7.1).
- **Limite de heróis:** `1 + nível da Taverna` (1 sem Taverna, 6 no nível 5). O limite barra a contratação; uma recompensa de carta ou de expedição nunca é barrada por ele ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisões 4 e 5). **Quem está em cativeiro não ocupa lugar no limite** (resposta do autor de 2026-10-06): o herói resgatado volta mesmo com a casa cheia, e enquanto o feudo estiver no limite ou acima dele a Taverna não contrata. O cativo continua na lista de heróis e conta no teto técnico dela: com a lista no teto, ninguém é contratado. Para o estado ter tamanho limitado, a lista de heróis tem um **teto técnico de 12** (`balance.heroes.rosterCap`), acima de qualquer limite de contratação: é o único número que alcança também uma recompensa, e ela **não se perde**: o herói de uma carta que encontra a lista cheia espera à porta e entra no instante em que um lugar abrir (um herói que parte ou é dispensado). O teto é do agente e aguarda confirmação do autor ([pendências da v0.3](docs/pendencias-v0.3.md), C-2).
- **Herói de carta:** o efeito `addHero` de uma opção sem custo entrega um **herói com nome** do conteúdo (Edda, Guerreira Leal; Rolf, Arqueiro Prudente), agora ou alguns dias de jogo depois da escolha; quem vem depois chega no instante exato, e a tela diz quem vem e quando. O soldo conta desde a chegada. Todo herói tem uma **forma de tratamento**, e a ficha diz a classe e os traços de acordo com ela ("Edda — Guerreira", "Rolf — Arqueiro").

**Laços e rixas** `[v0.6]` ([ADR 0023](docs/decisions/0023-regras-da-v0.6.md)). Dois heróis que completam **3 expedições** juntos acabam com uma história: amizade, se a última correu bem; rixa, se houve Revés ou Desastre. O senhor decide, sem prazo.

- **Companheiros:** na mesma equipe, o poder dos dois sobe 5%. **Rivais:** na mesma equipe, os dois ganham 25% mais experiência. Também se pode separar os dois, e a história não volta.
- Reconciliar uma rixa custa 60 de comida; as outras escolhas não custam nada.
- Um laço por herói, uma história de cada vez. Ausência não desfaz nada: o laço só acaba quando um dos dois deixa o feudo, e a Crônica conta.

### 9.2 Expedições

Uma expedição é um **grafo de nós** (3–5 de profundidade; `[v0.3]` de **2 a 5**, contando os nós que a equipe atravessa e o retorno, sem a encruzilhada: a Patrulha dos Arredores tem 2, e o Resgate, 3, §9.3) percorrido por uma equipe de 1–4 heróis. Tipos de nó: Deslocamento, Encontro (combate), Descoberta (saque), **Encruzilhada** (escolha), Perigo (armadilha, clima), Acampamento (descanso, cura parcial), Chefe.

**Ciclo de vida:**

```
Planejada → Em viagem → [Nó] → … → Na Encruzilhada (aguarda jogador) → … → Retornando → Concluída (relatório)
```

- Cada nó dura de 10 a 45 min de jogo (`[v0.3]` de **5 a 60 min de jogo**: a Patrulha, de 15 min e 2 nós, não cabe em nós de 10, e o Pântano Nebuloso, de 5 h e 5 nós, não cabe em nós de 45; a leitura é do agente, na V3D-T1 e na V3D-T3, e aguarda o autor, [pendências da v0.3](docs/pendencias-v0.3.md), D-5). A duração total aparece antes do envio, e é a que vale: o fator da estação (no verão, ×17/20, §4.1) é **fixado no envio** e não muda na virada seguinte, como o prazo de uma obra. A **variante** do grafo (§9.3) também é fixada no envio, por uma conta sobre a semente da partida e quantas vezes o destino já foi enviado, sem sorteio: as três saem antes de uma repetir.
- **Encruzilhada:** a expedição para e notifica ("Sua equipe chegou a uma bifurcação"). O jogador escolhe no painel da Guilda. Se não responder em **12 h reais**, em qualquer ritmo, a **Postura** da expedição decide: **Cautelosa** (opção segura), **Equilibrada** (melhor valor esperado), **Ousada** (maior recompensa). A Postura é escolhida no envio. Os três adjetivos são a orientação de quem escreve: a opção de cada Postura é **marcada em cada encruzilhada**, no conteúdo, e o motor não a calcula (como a opção automática das cartas, §12.1). A opção da Cautelosa nunca tem requisito; se a opção marcada estiver bloqueada para a equipe, vale a da Cautelosa. A equipe parada continua recebendo soldo ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 11).
- **Resolução de nó:** `poder_da_equipe = Σ (ataque + defesa + vida/10) × modificadores de classe/traço/equipamento`. Compara-se com a `dificuldade` do nó: razão ≥ 1,3 → Sucesso Pleno; ≥ 1,0 → Sucesso; ≥ 0,7 → Revés (ferimento leve, saque parcial); abaixo → Desastre (ferimento grave ou captura, conforme o nó marca; saque perdido). Um fator de sorte de ±15% vem do RNG com semente (§14.3). Traços deslocam a razão (Corajoso +10% em Ousada, etc.). **A conta é toda em inteiros** ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisão 7): o poder é somado em milésimos, os modificadores são frações e há um só arredondamento, para baixo, no fim; a sorte é um inteiro de **85 a 115**, sorteado uma vez por nó com dificuldade; e o desfecho sai por multiplicação cruzada, sem divisão (Sucesso Pleno se `poder × sorte × 10 ≥ dificuldade × 1300`; Sucesso se `poder × sorte ≥ dificuldade × 100`; Revés se `poder × sorte × 10 ≥ dificuldade × 700`). Um traço que desloca a razão entra como fator do poder naquele nó. `[v0.3]` **O peso de atributo de um nó** ("Perícia conta ×1,5", Apêndice C) entra na soma: o poder da equipe **contra o nó** é `Σ por herói Σ por atributo (atributo × peso)`, com os pesos padrão (ataque 1, defesa 1, vida 1/10) e os do nó por cima, de modo que "perícia ×1,5" soma uma vez e meia a perícia de cada herói; o poder mostrado na ficha continua o dos pesos padrão. **O saque de um nó** vem em **cinco quartos no Sucesso Pleno**, inteiro no Sucesso, pela metade no Revés e não vem no Desastre; o que a equipe já trazia de nós anteriores não se perde. **A experiência** de um nó com dificuldade vai inteira para cada herói que continua na equipe, nas mesmas partes, e o Desastre ainda dá um quarto: a derrota ensina (§12.3). **Quem sofre o desfecho** (o ferimento do Revés; o ferimento grave, a captura ou a morte do Desastre, §9.1) é sorteado entre os da equipe, com o Corajoso pesando 6 contra 5 dos outros; o Prudente não é sorteado para o ferimento leve em um nó de Perigo. Com um **Ganancioso** na equipe os recursos de cada nó vêm com um quarto a mais, e há 10% de o saque do nó se perder; com um **Rastreador**, a revelação de um destino vem também no Revés. **Os sorteios de um nó têm ordem fixa**: a sorte, quem sofre, a cobiça, as quantidades do saque e o item. **Se ninguém da equipe fica de pé** (todos capturados ou mortos), a expedição termina ali e o saque se perde. São leituras do agente, na V3D-T1 e na V3D-T2, e aguardam o autor ([pendências da v0.3](docs/pendencias-v0.3.md), D-20 e D-21).
- **Antes de enviar**, o jogador vê a duração total, o risco em palavra (Baixo, Médio, Alto), o poder da equipe e a dificuldade do **primeiro trecho**, até a primeira encruzilhada; o que vem depois aparece como "?" até a equipe chegar, e cada opção de encruzilhada traz uma pista do risco e da recompensa. Enviar não custa provisões: custa o tempo e o soldo da equipe ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisões 13 e 15).
- **Recompensas:** recursos, equipamentos, relíquias, **plantas** (blueprints que desbloqueiam edifícios antes do nível do Salão, `[v0.6]`; [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), D-12), recrutas, revelação de tiles, presságios, XP.
- Guilda Nv1 permite 1 expedição simultânea; Nv2–3 permitem 2; Nv4–5 permitem 3 (na v0.3 a Guilda vai até o nível 4, §6.1).

### 9.3 Catálogo de expedições do primeiro ano

| Expedição | Duração (de jogo) | Nós | Requisitos | Risco | Recompensas típicas | Disponível |
|---|---:|---:|---|---|---|---|
| Patrulha dos Arredores | 15 min | 2 | 1 herói | Baixo | Ouro, XP, revela 1 tile adjacente | Dia 2 |
| Floresta Antiga | 1 h | 3 | 1–2 heróis | Baixo–médio | Madeira, peles (ouro), equipamento comum, ervas | Dia 2 |
| Covil dos Lobos | 2 h | 3 | 2 heróis | Médio | Remove tile de ameaça; peles; desencadeia "O Lobo Branco" | Dia 3 |
| Ruínas de Vel'Thar | 3 h | 4 | 2–3 heróis Nv≥2 | Médio | Pedra, ouro, item raro, planta da Capela | Dia 4 |
| Mina Abandonada | 4 h | 4 | 2 heróis, 1 Guerreiro; Guilda Nv2 | Médio | 40–80 ferro; risco de desabamento | Dia 4, por descoberta: revelada pela Floresta Antiga |
| Acampamento de Saqueadores (ataque) | 3 h | 3 | Exército + 1 herói (usa o sistema de batalha, §10) | Alto | Saque; remove tile; −30 Ameaça | Dia 4 |
| Pântano Nebuloso | 5 h | 5 | 3 heróis, 1 Mago | Alto | Relíquia, item épico | Dia 5 |
| Sabotagem da Fortaleza da Horda | 6 h | 4 | 3 heróis Nv≥4 | Muito alto | −15% em todas as ondas do cerco; presságio completo | Outono |
| Resgate | 2 h | 2 | 2 heróis | Alto | Recupera herói capturado | Quando houver captura |
| Caçada ao Dragão | 8 h | 5 | 4 heróis Nv≥7 | Lendário | Equipamento lendário, relíquia | Ano 2+ (`[v0.6]`; na `[v0.5]`, duas expedições lendárias novas abrem já no Ano 1 com Capela e Guilda Nv4, ADR 0022, D-6, D-7) |

`[v0.3]` **Como a v0.3 conta os nós** (V3D-T3; [pendências da v0.3](docs/pendencias-v0.3.md), D-5 e D-16): "nós" são os que a equipe atravessa no caminho mais longo, **com o retorno e sem a encruzilhada**, de 2 a 5 por caminho e de 5 a 60 minutos de jogo cada. A Patrulha é uma prova e a volta; o Pântano, quatro nós e a volta, de uma hora cada. **O Resgate tem dois nós de prova (a chegada e o cativeiro) e o caminho de volta**: é como "2 nós" coube em duas horas. As Ruínas de Vel'Thar aparecem quando uma Patrulha dos Arredores as revela, e o Pântano Nebuloso, quando o guardião das Ruínas é vencido.

Cada modelo tem **3 variantes** de grafo para não se repetir dentro do ano. Exemplo completo de grafo no Apêndice C.

`[v0.3]` **As expedições desta versão** ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 12) são seis: Patrulha dos Arredores, Floresta Antiga, Covil dos Lobos, Resgate, Ruínas de Vel'Thar e Pântano Nebuloso, com três variantes cada. Ficam para as versões delas a Mina Abandonada (ferro, `[v0.4]`, Fase B), o Acampamento de Saqueadores (batalha, `[v0.4]`), a Sabotagem (`[v0.4]`) e a Caçada ao Dragão (`[v0.6]`; na `[v0.5]`, as relíquias vêm de dois modelos novos de expedição lendária disponíveis já no Ano 1 com Capela e Guilda Nv4, em ordem fixa no Sucesso e sem sorteio, de `whiteWolfHunt` e do Santuário no mapa, e as plantas ficam para a `[v0.6]`; [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), D-6, D-7, D-12). Uma recompensa de versão futura vira item da raridade equivalente na v0.3: a planta da Capela das Ruínas é um item raro, e a relíquia do Pântano, um item épico. Vencido o guardião das Ruínas ou o chefe do Pântano, a equipe pode ainda encontrar um **Mestre** (§5.4), uma vez por partida cada um (V3E-T3). A coluna "Disponível" está no ritmo Normal e **não é data**: um destino aparece **por descoberta**. A Patrulha e a Floresta, com a Guilda Nv1; o Covil é conhecido desde a v0.2; as Ruínas são reveladas por uma Patrulha ou por carta; o Pântano, pelas Ruínas, e pede a Guilda Nv3; o Resgate, enquanto houver um herói capturado. As fichas dos dezoito grafos estão em [docs/content-v0.3.md](docs/content-v0.3.md), seção 6, e a distribuição dos desfechos por equipe, em [docs/balance-v0.3.md](docs/balance-v0.3.md), seção 8. **O que o risco em palavra quer dizer** (conferido por teste contra equipes de referência): *Baixo*, a equipe mínima passa em nove de cada dez em qualquer Postura e ninguém chega ao Desastre; *Baixo a médio*, passa em seis de cada dez ou mais pelo caminho do meio, sem Desastre, e na Ousada o Desastre existe e é raro; *Médio*, passa em pelo menos um quarto e em não mais de dois terços das vezes (o Revés é comum), e o Desastre é possível para quem vai fraco ou ousa; *Alto*, passa em menos de um quarto, e a captura acontece: na Ousada para a mínima, e também na Equilibrada para quem vai mais fraco do que ela. Os rótulos ordenam o risco (a régua é a da revisão da Fase D: [balance-v0.3.md](docs/balance-v0.3.md), seção 9.2, e [pendências](docs/pendencias-v0.3.md), D-66). **A Patrulha é a porta de entrada**: rende umas poucas moedas e pouca experiência, menos por hora de herói do que qualquer outro destino, e é a que revela as Ruínas. **O Covil tem um nome só no jogo, "Covil de Lobos"**, o do tile publicado na v0.2 (a tabela acima escreve "Covil dos Lobos"). Um Resgate por cativo, e uma equipe por vez no Covil: a segunda arriscaria por nada. Em todo modelo de três nós ou mais há uma encruzilhada, com um caminho para cada Postura: o da Cautelosa nunca pede classe nem traço, e nenhum é o melhor para toda equipe.

`[v0.5]` **Câmara dos Ancestrais** (`ancestralVault`) e **Refúgio do Eremita**
(`hermitsRefuge`) têm três variantes cada, Capela erguida e Guilda Nv4, abertos já
no Ano 1 (ADR 0022, D-6/D-7). A prova final concede no Sucesso a próxima relíquia
que falta na lista fixa do modelo, sem sorteio nem perda por Ganancioso. Com a
lista completa, concede 100 de ouro de consolo, fixos, no saque que entra no
depósito na volta. A caçada `whiteWolfHunt`, aberta por carta do Conselho,
concede o Osso de Lobo no nó da fera, preservando o pagamento da pele pela carta
de retorno. Listas, provas, pistas e consolo em [content-v0.5.md](docs/content-v0.5.md).

### 9.4 Relatório de expedição

Narrado em tom de crônica, nó a nó: o que aconteceu, quem se destacou, o que foi encontrado, por que algo deu errado ("Rolf ignorou o aviso de Mira e pisou na laje solta"). Fecha com a lista de ganhos e perdas. O relatório é a recompensa emocional; precisa ser bom de ler.

`[v0.3]` **Como o relatório é montado** (V3D-T3). Cada nó tem uma frase para cada desfecho (Sucesso Pleno, Sucesso, Revés, Desastre), escrita no conteúdo, que diz o que aconteceu e **quem se destacou**: o herói de maior poder contra aquele nó (os atributos que o nó pesa, com o nível, o traço da Postura e os itens), sem sorteio; no empate, quem chegou antes ao feudo. No Revés e no Desastre a frase ganha **o que teria ajudado**, só com o que o jogador pode saber, o primeiro que valer: a classe que o nó favorece e a equipe não tinha ("Um Arqueiro teria visto os fios esticados à altura do tornozelo."); o herói que rende mais em outra Postura; o herói que partiu com espaço vago havendo item no arsenal; ou, sem nada disso, que faltou força. O relatório fecha com o caminho de volta, o que entrou no feudo, **o que a jornada custou** (quem se feriu, quem ficou em cativeiro, quem não voltou, o saque perdido) e o que ela deixou além do saque (destino revelado, Covil limpo, cativo solto, níveis). **A Crônica leva as mesmas frases, mas não todas**: a partida, a encruzilhada e quem decidiu, o nó que terminou em Revés ou Desastre e a volta, além das linhas de ferimento, captura, item, nível e destino. O nó que deu certo fica no relatório ([pendências da v0.3](docs/pendencias-v0.3.md), D-12).

### 9.5 Sabotagem da Horda

`[v0.4]` A jornada completa dura **6 h de jogo** (ADR 0020/17): quatro provas,
um trecho de saída e o retorno, uma hora cada. O limite estrutural é de seis nós
temporizados de até 60 min; a opção de recuar na encruzilhada conserva o caminho curto.

Expedição especial do outono, **só com a Fortaleza de pé** ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 17). Exige **exatamente 3 heróis** por **6 h de jogo**, e cabem **até 3 por ano**. Cada nó com Sucesso reduz em 15% uma onda; o chefe do grafo é um **Xamã** que, derrotado, revela a composição da onda 3. O Desastre captura um herói (pela dificuldade, §9.2) e **alerta a Horda** (+10% na onda 1). A dificuldade sobe a cada tentativa, porque a Fortaleza reforça a guarda. Decisão central: gastar os heróis agora ou guardá-los para comandar as alas.

---

## 10. Exército, formações e combate — a mecânica central `[v0.4]`

Inspirado em auto-battlers e em Into the Breach: **a decisão acontece antes**, a resolução é automática, determinística e explicada. O jogador não controla unidades em tempo real; ele monta a formação, lê o relatório e aprende.

### 10.1 O Campo de Batalha

```
                 ALA ESQUERDA     CENTRO        ALA DIREITA
Inimigo          Retaguarda       Retaguarda    Retaguarda
                 Frente           Frente        Frente
                 ───────────── MURALHA (defesa) ─────────────
Jogador          Frente           Frente        Frente
                 Retaguarda       Retaguarda    Retaguarda
Comandante       [herói]          [herói]       [herói]
```

- **3 alas × 2 linhas = 6 postos.** Cada posto recebe **um esquadrão**: um tipo de unidade e uma quantidade (máximo 20 por posto; o Quartel Nv5+ eleva para 30). Uma formação pode pedir **mais tropas do que existem**; a prévia avisa (§10.8).
- **Frente** recebe os golpes de corpo a corpo. **Retaguarda** ataca à distância por cima da própria Frente e só é atingida quando a Frente da ala cai (ou por arqueiros inimigos).
- **Comandante:** 1 herói por ala, com aura (Guerreiro +15% defesa da ala; Arqueiro +15% dano à distância da ala; Mago dano em área a cada 3 rodadas e ×2 contra mortos-vivos; Clériga +20 moral e cura 10% da Frente a cada 2 rodadas).
- **Muralha** (só em defesa): HP dividido igualmente entre as 3 alas. Corpo a corpo inimigo bate na muralha até rompê-la; arqueiros inimigos ignoram a muralha mas sofrem ×0,7; arqueiros do jogador atrás de muralha intacta ganham ×1,2.
- **Torres** (Torre de Vigia Nv3+): dano à distância automático por ala a cada rodada (12 por nível acima de 2).

### 10.2 Unidades do jogador

| Unidade | Atq | Def | Vida | Iniciativa | Linha | Custo | Treino (de jogo) |
|---|---:|---:|---:|---:|---|---|---:|
| Lanceiro | 6 | 4 | 20 | 3 | Frente | 30 comida, 10 ouro, 5 madeira | 10 min |
| Espadachim | 8 | 5 | 24 | 3 | Frente | 40 comida, 20 ouro, 1 arma | 12 min |
| Arqueiro | 7 | 2 | 16 | 4 | Retaguarda | 30 comida, 15 ouro, 8 madeira | 10 min |
| Cavaleiro | 10 | 6 | 30 | 5 | Frente | 60 comida, 60 ouro, 1 arma | 15 min |
| Escudeiro | 3 | 9 | 30 | 2 | Frente | 40 comida, 15 ouro, 10 madeira, 5 pedra | 12 min |
| Miliciano | 3 | 2 | 12 | 2 | Frente | Aldeão convocado (§11.3) | Imediato |

Soldados **saem da população** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 7): ao fim do treino, o soldado sai de um aldeão sem ofício e, se não há, do edifício com mais gente. Ele **come 1,5 por hora de jogo**, não trabalha e **não deserta** por fome nem por moral; **não conta no piso** de 3 aldeões (§5.6). O limite é `10 × nível × fator de ritmo` do Quartel (R3, resposta do autor de 2026-11-11): a mesma `paceScaled` do lote, ×3 no Rápido e ×1 no Normal/Tranquilo, até 240 ou 80 soldados, respectivamente, e dispensar um soldado devolve um aldeão sem ofício, **sem devolver o custo**. Treinamento é sequencial no Quartel, com lote base de até 10: o teto da ordem cresce com o ritmo (R2, resposta do autor de 2026-11-09). No Tranquilo e no Normal, até 10; no Rápido, até 30, sempre respeitando as vagas do Quartel e os demais requisitos. O custo e o tempo por soldado não mudam.

**Ciclo de contra-ataques (×1,5 de dano):** Espadachim → Lanceiro → Cavaleiro → Arqueiro → Espadachim. Escudeiros não têm vantagem nem fraqueza e **protegem**: absorvem 50% do dano dirigido à Retaguarda da própria ala. Milicianos sofrem ×1,25 de qualquer inimigo.

### 10.3 Inimigos

| Inimigo | Arquétipo | Atq | Def | Vida | Inic | Regra especial |
|---|---|---:|---:|---:|---:|---|
| Lobo | Cavaleiro | 7 | 2 | 14 | 6 | Sempre ataca uma ala lateral; ×1,5 contra Arqueiro |
| Saqueador | Espadachim | 6 | 3 | 18 | 3 | — |
| Bandoleiro Arqueiro | Arqueiro | 6 | 2 | 14 | 4 | Retaguarda |
| Cavaleiro Negro | Cavaleiro | 10 | 6 | 30 | 5 | — |
| Ogro | — | 14 | 6 | 80 | 1 | Metade do seu dano ignora a muralha; recebe ×1,5 de Lanceiros |
| Esqueleto | Lanceiro | 5 | 4 | 16 | 2 | Sem moral; recebe ×2 de Mago e Clériga |
| Xamã | Apoio | 4 | 2 | 14 | 3 | Retaguarda; +20% de ataque para a própria ala |
| Senhor da Guerra (chefe) | — | 18 | 8 | 200 | 4 | Aura +25% para toda a Horda; derrotá-lo encerra a onda |
| Troll (Ano 2+) | — | 12 | 4 | 120 | 1 | Recebe ×1,5 de Lanceiros; sem ignorar muralha |

### 10.4 Resolução (até 12 rodadas)

```
para cada rodada:
  ordenar todos os esquadrões vivos por iniciativa (desc), desempate: o defensor primeiro, depois a ala (esquerda, centro, direita), depois a linha (Frente, Retaguarda)
  para cada esquadrão:
    alvo = Frente da ala oposta; se vazia, Retaguarda; se a ala oposta caiu → flanqueia o Centro (ou ala vizinha) com ×1,25
    se atacante é corpo a corpo e a muralha da ala está de pé: o dano vai para a muralha (Ogro: 50% muralha, 50% unidades)
    dano_bruto    = atq × n_atacantes × contra × aura × flanco × cobertura × sorte(90–110)/100
    absorvido     = def_alvo × n_alvos × 0,5
    dano_efetivo  = máx(dano_bruto − absorvido, dano_bruto × 0,2)      // ao menos 20% sempre passa
    baixas        = piso((dano_efetivo + dano_residual_do_esquadrão) / vida_unidade); o resto fica como dano residual
  Escudeiros redirecionam para si 50% do dano que atingiria a Retaguarda da própria ala
  Torres: dano fixo por ala; Mago: área a cada 3 rodadas; Clériga: cura a cada 2 rodadas
  moral: −10 por esquadrão destruído, −20 por ala caída, −15 se um comandante cai; ≤ 30 → debandada (fim)
fim:
  um lado sem esquadrões, debandada ou 12 rodadas
  em defesa, 12 rodadas = "Resistiu" (vitória do defensor); em ataque, 12 rodadas = atacante recua
```

**Em inteiros** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 11, no molde da §9.2): a sorte é um inteiro de **90 a 110 por esquadrão por rodada**, sorteado no fluxo `battle:<id>`; os fatores (×0,5, ×1,5, ×1,25, ×0,7, ×1,2, ×2) são frações; cada conta tem **um arredondamento, para baixo**. A batalha é **instantânea** na linha do tempo (não tem duração em tempo de jogo); a prévia (§10.5) não usa o fluxo do estado.

Mortos-vivos e o Senhor da Guerra não têm moral. Heróis-comandantes recebem dano apenas quando a Frente da ala cai; podem ser **feridos**; morte permanente só em Rei de Ferro ou com o Voto **Heróis mortais**.

`[v0.4]` **Leituras fechadas pelo autor em 2026-10-23** ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), "Respostas de 2026-10-23"): as baixas valem na hora, dentro da rodada (quem age depois bate com o que sobrou, e o esquadrão destruído não age); um arredondamento só, no dano efetivo; a moral de cada lado começa em 100 e a debandada é conferida no fim da rodada; o dano que passa da vida que resta na muralha se perde; o arqueiro da Horda mira a Retaguarda por cima da Frente; e a aura do Senhor da Guerra vale também para ele.

### 10.5 Conselho de Guerra (prévia)

Antes de salvar a formação, o jogador pode **Simular**, e **Simular é uma ordem** (`simulateBattle`; [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 10): ela grava o resultado (uma por vez) e conta para o objetivo "Simule uma batalha". O motor roda 200 batalhas com sementes **derivadas por `hash` da semente da partida, da formação e do que se sabe do inimigo, nunca do `state.rng`** (a única exceção explícita à regra de que só `advanceTo` sorteia), preenchendo o que não se sabe do inimigo com amostras da composição provável (presságios e vigias reduzem a incerteza). Saída:

- Vitória %, Vitória Gloriosa % (sem brecha na muralha), Derrota %.
- **Risco principal**, em uma frase gerada a partir da atribuição de dano ("ala esquerda: lobos superam arqueiros desprotegidos").
- Perdas esperadas por posto.

A prévia **ensina** o sistema, e o inimigo que ela mostra respeita a névoa. Ela usa o mesmo código da batalha real (nunca uma heurística separada), por isso nunca mente dentro do que é conhecido.

### 10.6 A Horda aprende

Depois de cada batalha, a Horda guarda a **última formação que viu** (de incursão ou de onda). Na virada anual, essa formação passa à memória anterior e a memória corrente zera (ADR 0022, D-14). Só o primeiro plano de ondas soma a adaptação da formação anterior com metade do peso; a formação corrente, se houver, mantém o peso inteiro. Incursões e revisões seguintes usam somente a memória corrente. A próxima incursão (e as ondas do cerco) é gerada assim:

```
peso(tipo_inimigo) = peso_base(estação, ano) + astúcia × peso_de_contra(tipo_inimigo, sua_última_formação)
astúcia: Camponês 3/10 · Senhor 1/2 · Rei de Ferro 4/5   (em `difficulties[]`, no conteúdo)
```

Implementação V4E-T3 (estado 34): a memória resume os efetivos que entraram na
batalha antes das baixas. O presságio parcial identifica um posto, e sua contagem
é aproximada em múltiplos de cinco; o exato identifica todos os postos da onda.
Se uma formação diferente renovar as ondas no outono, os presságios anteriores
saem do painel corrente, mantendo suas linhas históricas na Crônica. A prévia
consulta somente o que foi revelado, nunca a memória nem as ondas escondidas.

Consequências de design:

- Repetir a mesma formação é punido progressivamente. O jogador precisa **ler o relatório e adaptar**.
- **Finta:** como a Horda reage à **última** formação vista, o jogador pode usar uma formação-isca na incursão do dia 6 (cheia de arqueiros, por exemplo) para que o cerco traga lobos e cavalaria, e então defender com lanceiros e escudeiros. Isso é intencional e deve ser descoberto, não explicado no tutorial.
- As três ondas do cerco são geradas na virada que abre o outono, com a memória da Horda daquele instante, e **regeradas a cada formação nova vista até o inverno**; a última vista vale (§11.1).
- Presságios (§11.1) e sabotagens revelam parte do que a Horda planeja, fechando o ciclo: observar → antecipar → formar → ler o relatório.

### 10.7 Relatório de batalha

Resumo por rodada (colapsável) e, no topo, os **três fatores decisivos** calculados pela atribuição de dano (ex.: "1. Muralha de pedra absorveu 48% do dano inimigo. 2. Lanceiros à direita contra-atacaram a cavalaria (×1,5). 3. Retaguarda esquerda exposta na rodada 5."). Baixas, dano à muralha, XP dos comandantes, saque. Botão **"Ajustar formação"** leva direto ao editor com a formação usada.

### 10.8 Formações salvas e Plano de Batalha

- O jogador salva formações com nome ("Muralha Firme", "Anticavalaria"), **até 5**, de 6 postos cada (até 20 por posto, 30 com o Quartel Nv5+), e marca uma como **Defesa ativa**: só **uma** é ativa ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisões 8 e 9).
- `[v0.4]` **Plano de Batalha** para o cerco: uma formação por onda, decidida antes. Se o jogador estiver presente, pode trocar entre ondas (**60 min reais** de intervalo, em qualquer ritmo, §4.2); se não, o plano vale. Estar presente é uma vantagem, não uma exigência.
- Uma formação pode pedir mais tropas do que há: na batalha o posto luta com o que existe, e a prévia avisa dos postos que ficam vazios ou incompletos, nunca silenciosamente.
- `[v0.4]` **Como a formação existe no jogo (V4C-T2, estado 29).** É um **plano**, não uma reserva: salvar não gasta nem separa soldado, e a visão diz o que falta de cada unidade (`shortfall`). A linha de cada unidade é fixa (o Arqueiro só combate atrás), o mesmo herói não comanda duas alas da mesma formação, e quem está em expedição, em escolta, ferido ou em cativeiro não pode ser **nomeado** comandante. O herói nomeado na **Defesa ativa** fica no feudo (não parte em expedição nem escolta caravana: `HERO_BUSY`); nas outras formações salvas ele pode partir e continua nomeado. Dispensado, desertor, capturado ou morto, o herói sai do comando de todas as formações. Apagar a Defesa ativa é recusado: desmarque ou troque antes.

### 10.9 Batalhas ofensivas

Atacar um Acampamento de Saqueadores ou um Covil usa o mesmo sistema, sem muralha do lado do jogador e com a muralha (paliçada do acampamento) do lado inimigo. O exército viaja (tempo do tile, em tempo de jogo) e fica indisponível para defesa até voltar: outra decisão com custo.

`[v0.4]` **V4F-T2:** o ataque ao Acampamento parte de uma formação salva e leva os postos
que os soldados disponíveis preenchem, com ao menos um comandante livre. Uma formação
secundária não pode levar um comandante da Defesa ativa: troque ou desmarque a Defesa
antes. A tropa fica
reservada até voltar; editar a formação não muda quem está na estrada. Apagar a formação
em campanha é recusado até o retorno (`FORMATION_IN_CAMPAIGN`). A batalha acontece
na chegada, contra a paliçada e a guarnição da estação, sem a Torre do feudo. Vitória
limpa o tile (−30 de Ameaça) e traz saque ao voltar; derrota ou o limite de 12 rodadas
fazem o exército recuar. Baixas são descontadas no retorno, e o Acampamento volta na
virada do ano. Incursões no caminho, inclusive no instante da volta, são enfrentadas sem
quem partiu. O Covil continua sendo a expedição da Guilda (§9.3). Viagem, guarnição e
saque são as propostas F-3/F-4 de [pendências da v0.4](docs/pendencias-v0.4.md), ainda
não lidas pelo autor, com números em `balance.army.campaign`.


---

## 11. O Cerco do Inverno, a Crônica do Ano e o Legado

### 11.1 Presságios `[v0.4]`

Em cada virada de outono e de inverno há `35% + 10% × (Torre − 1)` de chance de um **Presságio**, sorteado no fluxo `horde` (§14.3): uma frase de crônica que revela algo das ondas do cerco. Os presságios leem da versão **atual** das ondas e por isso nunca mentem sobre ela, mesmo quando a Horda regera as ondas ao ver uma formação nova (§10.6). Clareza por nível da Torre: Nv1 "muitas feras"; Nv3 "cerca de 30 lobos na ala esquerda da segunda onda"; Nv5 composição exata de uma onda. Sabotagens e desertores (carta) também revelam. Presságios ficam listados no painel do Exército ao lado do editor de formação ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 18). Um presságio que a Torre já contou sobre a mesma revisão não se repete, e depois do Cerco do ano ela não traz mais nenhum; os sorteios acontecem do mesmo jeito `[v0.7]`.

**O rival tem nome** `[v0.6]`. O Senhor da Guerra tem nome, brasão e fala, próprios de cada feudo e calculados da fundação, sem sorteio e sem a semente. Quando o Cerco é marcado, ele manda um recado; se vence ou escapa, volta citando o último encontro; se cai, um sucessor toma o estandarte na virada do ano. É **só história**: os números do Cerco são os mesmos, e o nome aparece esteja ou não o Senhor da Guerra nas ondas, porque não é presságio.

### 11.2 O Cerco `[v0.4]`

| Onda | Tamanho base (Senhor, antes dos fatores) | Composição típica (antes da adaptação) |
|---|---:|---|
| 1 — "Os Saqueadores" | 40 unidades | Saqueadores, Bandoleiros Arqueiros, 1 Xamã |
| 2 — "As Feras" | 60 unidades | Ano 1: Lobos 50%, Ogros 20%, Saqueadores 30%. Ano 2+: Lobos 40%, Ogros 15%, Saqueadores 25%, Trolls 20% |
| 3 — "A Longa Noite" | 80 unidades + Senhor da Guerra | Cavaleiros Negros, Esqueletos, Xamãs, chefe no Centro |

```
tamanho_da_onda = base × fator_do_ano × (1 + 0,10 × passos) × dificuldade × (1 − 0,15 × sabotagens_bem_sucedidas)
fator_do_ano: Ano 1 1/3 · Ano 2 2/3 · Ano 3 em diante 1
dificuldade: Camponês 7/10 · Senhor 1 · Rei de Ferro 13/10
passos: anos anteriores · em Rei de Ferro, Cercos vencidos em anos anteriores
```

**Lugares** `[v0.7]` ([ADR 0026](docs/decisions/0026-peso-das-feras-e-crescimento-por-vitoria.md)): do Ano 2 em diante, o tamanho conta lugares, e não cabeças. Um Ogro ocupa **2** e um Troll, **3**; os demais, 1. Cada posto leva `⌊lugares ÷ peso⌋`, no mínimo 1, e a sabotagem reduz essa contagem. O Ano 1 não muda. Partida migrada segue a regra antiga até a virada do ano (`rules.siege`).

**Ondas por ano** (respostas do autor de 2026-11-04): o primeiro Cerco tem **um terço** do tamanho base e o segundo, **dois terços**; do Ano 3 em diante o fator do ano é 1. Cada fator é aplicado com piso inteiro: ano, crescimento de 10% por passo (ADR 0022, D-13; ADR 0026), dificuldade e sabotagem. Em Senhor: 13/20/26 no Ano 1, 28/44/58 lugares no Ano 2 e 48/72/96 no Ano 3, com o Senhor da Guerra sempre além. Os postos fixos (o Xamã da onda 1 e o chefe da onda 3) não mudam, e a sabotagem nunca deixa um posto sem ninguém. A Queda não muda. Os quatro Votos da v0.5 não alteram o tamanho das ondas; seus efeitos e bônus de Legado estão em §11.5.

- Ondas a cada **60 min reais** a partir da Hora da Vigília (§4.3), em qualquer ritmo: é a janela de uma pessoa trocar a formação ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 12). Dano na muralha persiste entre ondas. **O Plano de Batalha** é uma formação por onda, salva antes; entre uma onda e a seguinte há uma **decisão pendente de 60 min reais** para trocar a formação e pedir o **reparo de emergência** (pedra, na hora); sem resposta, o Plano vale. Não há "reparo automático se pedra ≥ X" ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 20).
- **Resultados:** **Vitória Gloriosa** (sem ala rompida em onda nenhuma), **Vitória** (resistiu com brechas), **Queda** (uma onda venceu). A **Queda** custa 30% dos recursos e 20% da população (aldeões, sem Mestres nem heróis), leva a muralha a 0 e tira 2 níveis dos dois edifícios de nível mais alto (o Salão incluído), sem sorteio. Nunca há game over: "Pedra Alta sobrevive em ruínas" e o Ano 2 começa com a **Primavera da Reconstrução**: custos ×4/5 por 2 dias de jogo ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 19).
- Derrotar o Senhor da Guerra encerra a onda 3 imediatamente e vale um Feito (decisão 19).

No agendamento, as três ondas precisam terminar antes da virada anual, que fecha a
Crônica antes das batalhas do mesmo instante. Se a Vigília escolhida não comportar
os dois intervalos, usa-se o fallback de +12 h de jogo. Uma partida migrada tarde
demais para acomodar as três ondas não recebe Cerco naquele ano. Essa extensão da
janela está registrada para confirmação do autor em G-25 (`docs/pendencias-v0.4.md`).

### 11.3 Milícia `[v0.4]`

O jogador pode **convocar a milícia** só com uma incursão forte ou o cerco **marcados e dentro da antecedência da Torre de Vigia** ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 21): até 50% dos aldeões viram Milicianos (3/2/12, ×5/4). Enquanto convocados, não produzem. A milícia se dissolve ao fim da batalha e as baixas reduzem a população, com o piso de 3 aldeões. É a carta desesperada que torna a última onda dramática.

### 11.4 Rescaldo e Crônica do Ano `[v0.4]`

Após o cerco, até o fim do inverno: reparos com desconto, luto (moral −10 por 1 dia de jogo se houve mortos) ou festa (moral +15 se Vitória Gloriosa). Ao fim das 168 h reais do ano (no ritmo Normal) publica-se a **Crônica do Ano**, montada **pelo servidor** a partir dos eventos do ano e de um evento `yearEnded` com as estatísticas (população máxima, batalhas, expedições, cartas), a **pontuação** (pesos inteiros no conteúdo) e os seis Feitos do cerco, sem lista no estado ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 22). Pode ser exportada como Markdown no editor (§13.6). **"Avançar para o Degelo" não existe**: o jogador espera o fim do ano.

**Renome do ano** `[v0.6]`. Hoje mostra os pontos até aqui, a pontuação do ano anterior quando conhecida e, quando houver, uma sugestão de Feito. No Reino, a conta abre por parcela e mostra o recorde dos anos fechados da partida. O Renome inclui o maior número de habitantes do ano (aldeões, soldados e Mestres), 10 pontos por batalha vencida ou resistida, 5 por envio entre as primeiras 12 expedições e 1 por carta resolvida, inclusive por expiração. A Crônica registra todos os envios. Vencer o Cerco vale 100 pontos, com mais 50 pela Vitória Gloriosa.

Cada um dos seis Feitos anuais vale 25 pontos uma vez no ano. São Primeiro Inverno, Muralha Intacta, Regicida da Horda, A Finta, Sabotador e Resgate. Sabotador conta envios, inclusive depois do teto. A conta só inclui fatos conhecidos. Regicida e Sabotador só aparecem a partir do outono. A Finta e o resultado do Cerco só entram depois do desfecho. Os Votos multiplicam apenas o Legado.

**Feitos à vista** `[v0.6]` ([ADR 0023](docs/decisions/0023-regras-da-v0.6.md)). Além dos seis Feitos que pontuam, há oito Feitos de coleção sem pontos, fora do Legado, do ranking e do CSV de `yearEnded.feats`: Cartógrafo (37 hexágonos até o raio 3 explorados ou reivindicados, da casa, uma vez por partida), Celeiro Cheio (ano inteiro sem fome nem frio), Senhor Amado (moral ≥ 80 por 12 dias de jogo seguidos, da casa), Rei de Ferro (vencer o Cerco nessa dificuldade), Palavra Dada (3 cartas seguidas respondidas sem expirar, da casa), Nenhum Passo Atrás (3 incursões repelidas seguidas, da casa) e os rumores Por Um Fio (vencer o Cerco após perder uma ala) e Das Cinzas (vencer o Cerco no ano seguinte a uma Queda). A conquista emite `featEarned` na hora, com linha na Crônica, aviso informativo no app e seção própria na Crônica do Ano (inclusive no Markdown); rumores só entram na visão quando a condição começa. A aba Reino lista Feitos conquistados e por conquistar, o Mapa mostra as terras conhecidas até o raio 3, e a linha do Renome em Hoje puxa o próximo Feito dos destaques.

**Exemplo de pontuação.** Com 18 habitantes no auge, duas batalhas vencidas, 13 expedições, seis cartas resolvidas, Vitória comum e apenas Primeiro Inverno, a casa soma **229** de Renome (18 + 20 + 60 + 6 + 100 + 25). Na regra anterior, as 13 expedições valiam 65 e o total era 234.

**Promessa do Ano** `[v0.6]`. Na primavera o senhor diz ao povo como o ano será lembrado, entre três ambições que se revezam: passar o ano sem fome nem frio, responder a 8 cartas ou treinar 20 soldados nos anos ímpares; enviar 8 expedições, ter 50 habitantes ou vencer 3 batalhas nos pares. Hoje lembra quem ainda não prometeu quando a janela dos Votos fecha, ou no meio da primavera se ela durar mais do que isso (no ritmo Rápido, 24 h reais passam da estação inteira). O Reino mostra o progresso. Cumprida, dá um título e uma linha na Crônica; não cumprir não custa nada nem é citado. Não dá ponto nem Legado: **Voto** é dificuldade, **Feito** é registro, **Promessa** é intenção.

**O ano em quatro quadros** `[v0.6]`. A Crônica do Ano mostra o feudo no fim de cada estação, com o porte que ele tinha. Só traz o que já se via na tela, e nunca o nome de um posto.

### 11.5 Legado e anos seguintes `[v0.5]`

- **Legado:** pontos ganhos pela pontuação do ano e por Feitos (multiplicados pelos Votos; ADR 0022, D-18), somados na conta (`legacy_ledger`) e visíveis na aba Reino. Na `[v0.5]`, o único desbloqueio permanente de conta liberado por Legado é o cenário **Serra do Ferro** (`ironRidge`, exige **200 pontos de Legado** na conta, conferidos pelo servidor em `POST /games` sem descontar pontos; `GET /v1/catalog` envia rótulo, descrição, custo e motivo de bloqueio, e a criação mostra a opção trancada enquanto faltar Legado); os **Votos** são livres, e os demais cenários (Vale das Brumas, Costa Salgada), novas classes de herói, novos tipos de unidade e estilos de Crônica ficam para a `[v0.6]` ([ADR 0022](docs/decisions/0022-regras-da-v0.5.md), D-18).
- **Votos:** modificadores escolhidos do fim do Cerco até **24 h reais** depois da virada do ano (ou na criação de partida nova; sem resposta, nenhum Voto; ADR 0022, D-17) que aumentam a dificuldade e o Legado: "Sem muralhas" (+40%), "Horda astuta (astúcia 0,8)" (+25%), "Comida escassa (×0,8)" (+20%) e "Heróis mortais" (+35%). "Inverno longo (2 dias de jogo)" (+30%) fica para a `[v0.6]`, e Voto que a dificuldade escolhida já impõe (astúcia e morte em Rei de Ferro) não é oferecido (ADR 0022, D-16).
  A escolha é única por **ano de destino**, inclusive ao escolher nenhum Voto. A escolha no rescaldo vale na virada; os Votos correntes continuam até ela. Sem muralhas desativa a proteção da Paliçada e o HP nas batalhas, conserva a estrutura e impede novos reparos; a Torre continua ativa. Horda astuta muda só a astúcia para 4/5. Comida escassa aplica 4/5 só à produção de comida. Heróis mortais usa as situações de morte de Rei de Ferro; os demais ferimentos conservam suas regras.
  Os bônus de Legado **somam**: os quatro dão +120%, fator 220/100 com piso inteiro. A pontuação anual já inclui os pontos dos Feitos e não os soma duas vezes. O evento `yearEnded` só acrescenta `vows` e `legacy` quando há Votos ativos; sem eles conserva os dados anteriores. Ao gravar o evento, o servidor credita `legacy ?? score` na tabela `legacy_ledger` da conta (§14.6), uma vez por partida e ano (na Temporada, só o Ano 1), e expõe o total em `GET /v1/stats` (`me.legacy`) e na aba Reino. Na criação, a visão inicial oferece os Votos e a ordem `takeVows` registra a escolha, sem campo novo em `POST /games`.
- **Anos seguintes:** o feudo continua (edifícios, heróis, exército), com ondas +10% por ano anterior sobre o fator do ano (ADR 0022, D-13) ou, em Rei de Ferro, +10% por Cerco vencido ("A Horda volta maior contra quem a venceu."; [ADR 0026](docs/decisions/0026-peso-das-feras-e-crescimento-por-vitoria.md)) e **Trolls** a partir do Ano 2 (o **Necromante** fica para a `[v0.6]`, ADR 0022, D-15); as expedições lendárias abrem já no Ano 1 com Capela e Guilda Nv4 (ADR 0022, D-7). A Horda **lembra** da última formação do ano anterior com **50% de peso, só no primeiro plano de ondas do ano** (ADR 0022, D-14).
- **Semente da partida:** toda partida pessoal tem uma semente visível e pode ser criada com semente escolhida em produção (na Temporada, a semente fica escondida até o ranking fechar; ADR 0022, D-19, D-27). Duas partidas com a mesma semente e o mesmo ritmo têm o mesmo mapa, as mesmas cartas elegíveis e a mesma Horda base. Permite "desafios da semana" entre amigos.
  **Copiar o resultado do ano** `[v0.6]`: na Crônica do Ano o jogador copia um texto curto (nome do feudo, ano, Renome, resultado do Cerco, Feitos que pontuaram, Votos, dificuldade, ritmo, cenário) com um **link que abre a mesma prova**: `#/nova?seed=…&pace=…&difficulty=…&scenario=…`. O texto nunca leva nome de conta nem identificador. Quem recebe o link vê tudo preenchido e confirma; se já tem feudo, lê antes que aceitar arquiva o atual. Parâmetro inválido ou desconhecido é ignorado com aviso, e um cenário trancado (Serra do Ferro sem os 200 de Legado) cai no padrão com a razão escrita. Do Ano 2 em diante o texto avisa que a jornada do link começa no Ano 1. Na Temporada, o texto copiado antes do fecho vai sem link (D-27); depois dele a semente vem do resumo da Temporada, e o ranking traz ao próprio jogador o bloco privado `me.yearResult`, derivado do `yearEnded` gravado.


### 11.6 Temporadas: a semana compartilhada `[v0.5]`

Com o progresso no servidor, o calendário pode ser **compartilhado**. Toda segunda-feira às **00:00 de Brasília** (`America/Sao_Paulo`, mostrado na tela; o servidor usa UTC−3 fixo, porque o Brasil não tem horário de verão desde 2019) o servidor abre uma **Temporada**: semente única (escondida até o ranking fechar, ADR 0022, D-27), **ritmo Rápido (3×) e dificuldade Senhor** iguais para todos, mesmo mapa, mesmas cartas elegíveis e mesma Horda base; entrada aberta até terça-feira e ranking publicado no domingo às 23:59 (ADR 0022, D-26). Quem entra joga o Ano 1, a pontuação vai para um **ranking da semana** (pelo nome do feudo, respeitando a saída do ranking do [ADR 0021](docs/decisions/0021-estatisticas-e-ranking.md)), e só a Crônica do Ano fechada de quem está listado pode ser lida por quem está na mesma Temporada (ADR 0022, D-28) — sempre com as frases neutras de terreno nos postos avançados, sem expor nomes privados do dono, inclusive em citações (`[v0.6]`, V6A-T4). A partida pessoal e a da Temporada coexistem ativas com seletor na tela, e a da Temporada é arquivada ao fechar o ranking (ADR 0022, D-25). Não há interação entre feudos: é a mesma prova, não a mesma arena.

Só o Ano 1 da Temporada credita **Legado** na conta. O Ano 2 continua com os eventos e a Crônica do Ano. Créditos já registrados são preservados.

O ranking mostra a pontuação, o resultado do Cerco e a quantidade de Feitos do Ano 1. Feudos que ficam com o ano em aberto e contas de teste (`Bot `, ADR 0021) ficam fora da numeração do ranking. Empates favorecem a fundação mais antiga e seguem uma ordem fixa entre fundações simultâneas. Se uma conta sair do ranking, sua linha e sua Crônica somem e a posição fica vaga. O expurgo definitivo de uma conta pode alterar as posições seguintes.

---

## 12. Dificuldade, objetivos e tutorial

### 12.1 Dificuldades `[v0.2]`

| | Camponês (`peasant`) | Senhor (`lord`, padrão) | Rei de Ferro (`ironKing`) | Versão |
|---|---|---|---|---|
| Tamanho das ondas | ×0,7 | ×1,0 | ×1,3 | v0.4 |
| A Horda cresce 10% (§11.5) | por ano | por ano | por Cerco vencido | v0.7 |
| Astúcia da Horda | 0,3 | 0,5 | 0,8 | v0.4 |
| Fome faz aldeões partirem (§5.6) | Não | Sim | Sim | **v0.2** |
| Heróis podem morrer | Não (a captura vira ferimento grave) | Não (captura) | **Sim** (onde o nó marca captura) | v0.3 |
| Capacidade de armazenamento (§5.5) | ×1,25 | ×1,0 | ×0,8 | **v0.2** |
| Cartas: opção automática ao expirar (§7.1) | Sempre a melhor | Conservadora | Pior | **v0.2** |
| Legado | ×1,0 | ×1,0 | ×1,0 | v0.5 (só os Votos multiplicam; ADR 0023) |

A v0.2 usa **três linhas**: capacidade de armazenamento, deserção por fome e a opção automática das cartas ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 19a); as outras entram com as mecânicas das suas versões. Na linha da fome, a dificuldade só decide **se** há deserção: os prazos dela (12 h reais de carência, um aldeão a cada 2 h reais) e o piso de 3 aldeões são os mesmos em Senhor e em Rei de Ferro, em qualquer ritmo (§5.6). Na linha das cartas, "melhor", "conservadora" e "pior" são a orientação de quem escreve: a opção de cada dificuldade é **marcada em cada carta** (`autoResolve`, §7.2), sempre sem custo nem requisito, e o motor não a calcula ([ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md), decisão 9). A exceção também é marcada na carta e vale igual nas três dificuldades: a opção que o conselho aplica quando o feudo já tem o que ela exige (§7.1), usada só pela cadeia da Paliçada. A dificuldade é escolhida na criação da partida (§13.9); sem escolha, vale Senhor (§4.2). No primeiro lote de cartas, Camponês e Senhor ficam com a mesma opção em todas (a que não tira nada do feudo, §7.1); só Rei de Ferro se distingue. A diferença entre "sempre a melhor" e "conservadora" fica para as cartas que tiverem duas opções sem custo e sem perda.

`[v0.3]` Na linha dos heróis ([ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), decisão 8), o Desastre de um nó de expedição fere gravemente ou captura, **conforme o nó marca**, e a dificuldade só mexe na captura: em Camponês ela vira ferimento grave; em Senhor vale como marcada; em Rei de Ferro o herói morre, e os itens dele voltam ao inventário. Os prazos do soldo em atraso (§9.1) são os mesmos nas três. A descrição de cada dificuldade, na criação da partida, diz esse destino em uma segunda frase, depois da que a v0.2 aprovou: "Em expedição, seus heróis só se ferem." (Camponês), "Em expedição, seus heróis podem ser capturados, e um resgate os traz de volta." (Senhor) e "Em expedição, seus heróis podem morrer." (Rei de Ferro); a pedido do autor em 2026-10-06, com o texto em rascunho ([pendências da v0.3](docs/pendencias-v0.3.md), D-25).

### 12.2 Objetivos do Senhor (tutorial vivo) `[v0.1 básico]` `[v0.2 completo]`

Uma lista curta de objetivos sempre visível no painel, com recompensas pequenas e texto que **ensina o porquê**. Nunca mais de 3 ativos; concluir um revela o próximo. A sequência da v0.2 tem 10 objetivos; os de 1 a 4 são os da v0.1 e não mudam de ID:

1. Aloque 2 aldeões na Fazenda ("comida é o que mantém todo o resto") → +20 ouro
2. Inicie a melhoria das Habitações → +30 madeira
3. Recrute 3 aldeões → +40 comida
4. Alcance Salão Nv2 → +50 ouro e o desbloqueio: Celeiro, Armazém, Torre de Vigia
5. Construa a Torre de Vigia ("ver o inimigo é metade da batalha") → +40 pedra (`buildWatchtower`)
6. Responda à primeira carta do Conselho → +10 moral por 1 dia de jogo (`answerFirstCard`)
7. Construa o Celeiro ou o Armazém ("amplie o estoque antes que a produção vá para o chão") → +60 madeira (`buildGranaryOrWarehouse`)
8. Deixe uma obra marcada para começar sozinha → +30 ouro (`planAutoStart`)
9. Construa a Paliçada → +100 madeira (`buildPalisade`)
10. Atravesse o inverno sem passar frio → +15 moral por 1 dia de jogo (`surviveWinterWithoutCold`)

Os objetivos 5 a 10 são os da v0.2 ([ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md), decisão 12): cada um ensina uma ferramenta nova quando ela resolve um problema que o jogador já sentiu, e nenhum depende de herói ou de soldado. O objetivo 4 recompensa o desbloqueio e **+50 ouro** ([ADR 0016](docs/decisions/0016-respostas-do-autor-as-pendencias-da-v0.2.md), item 7). Na v0.1 dava só o ouro ([ADR 0002](docs/decisions/0002-objetivo-4-v01.md)), e a v0.2 foi publicada só com o desbloqueio, sem creditar recurso nenhum; quem libera as obras é o próprio Salão Nv2 (§6.1). Não há pagamento retroativo: quem o concluiu na v0.1 fica com o ouro que recebeu, quem o concluiu na v0.2 antes de 2026-10-05 fica sem ele, e os dois podem construir. A frase da recompensa é "+50 ouro e desbloqueia o Celeiro, o Armazém e a Torre de Vigia".

Como cada um se cumpre na v0.2, e o que a tela diz dele:

- **A ordem e os três ativos.** Os ativos são sempre os próximos da sequência, até três. O que o feudo já fez conta: a Torre erguida, a carta respondida ou o inverno atravessado antes de o objetivo aparecer o concluem no instante em que ele entra entre os ativos, com o prêmio e a linha na Crônica.
- **A carta** (6): só a resposta do jogador conta. A carta que expira, e o conselho decide, não cumpre o objetivo.
- **O depósito** (7): o Celeiro ou o Armazém, o primeiro que ficar pronto.
- **A obra marcada** (8): cumpre-se ao marcar uma obra planejada como "iniciar quando houver recursos", ao planejá-la ou depois. Vale mesmo quando a obra já pode começar e sai da lista na própria ordem: o objetivo ensina a marca, não a espera.
- **O inverno** (10): conta o inverno atravessado inteiro, do primeiro ao último dia, sem que o frio comece nenhuma vez; o frio que abre e passa também o estraga. O objetivo se cumpre na virada para a primavera. O inverno que já corria quando a regra chegou a uma partida não vale pela metade: conta o seguinte.
- **Os prêmios.** Recurso entra pelo depósito, e o que não cabe no limite vai ao chão, contado na Crônica (§5.5). A moral é um ajuste temporário (§5.7): não muda na hora, entra na conta das viradas de dia seguintes, pelo prazo do prêmio.
- **Na tela**, cada objetivo traz a ação, o porquê, a recompensa (a de moral, com o prazo em dias de jogo e no relógio de quem joga), o progresso e **o que falta agora**, em uma frase: o motivo pelo qual a obra não pode começar (o mesmo que a recusa da ordem diria), o que falta alocar ou recrutar, que ainda não há carta na mesa, ou o que o inverno em curso já decidiu. Quando só falta dar a ordem, a frase não aparece.
- **Quem vem da v0.1** com os quatro primeiros concluídos recebe os três seguintes na primeira leitura, sem prêmio repetido.

Os demais objetivos que este documento listava entre os primeiros 15 saem da sequência da v0.2, sem deixar buraco na lista exibida, e voltam com as versões que os tornam possíveis:

- `[v0.3]` Seis objetivos, do 11 ao 16, com os de 1 a 10 intocados ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 20): 11. Acolha ou contrate o primeiro herói → item comum (`welcomeFirstHero`) · 12. Erga a Guilda dos Aventureiros ("quem recebe soldo precisa de trabalho") → +60 pedra (`buildGuild`) · 13. Envie uma Patrulha → +50 ouro (`sendPatrol`) · 14. Venda no Mercado o que iria para o chão → +40 madeira (`sellSurplus`) · 15. Escolha um caminho em uma encruzilhada → +10 moral por 1 dia de jogo (`chooseAtCrossroads`) · 16. Explore as Ruínas de Vel'Thar → item incomum (`exploreRuins`)
- `[v0.4]` Alcance Salão Nv4 → desbloqueio: Quartel, Ferreiro · Treine 10 soldados → 1 arma · Salve uma Formação de Defesa → presságio gratuito · Simule uma batalha no Conselho de Guerra → +20 ouro · Repila uma incursão → +XP para o comandante

A implementação dos objetivos 17 a 21 (V4H-T3) usa apenas as mecânicas existentes, sem substituições por Cerco ou sabotagem. As leituras ainda propostas pelo agente estão em [pendencias-v0.4.md](docs/pendencias-v0.4.md), H-1 a H-3: treino concluído acumulado (soldados presentes como piso do histórico antigo), formação salva sem exigir ativação, presságio gratuito da primeira onda real com entrega adiada até a preparação, e 20 XP por comandante sobrevivente da última incursão repelida identificável nos relatórios. Não mudam os objetivos 1 a 16.

Depois da sequência inicial, os objetivos passam a ser **sazonais** (outono: "Estoque 1.000 comida", "Sabote a Horda uma vez"; **ficam fora da v0.4**, seriam os primeiros objetivos que se repetem por ano, [ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md), decisão 24) e **anuais** (Feitos, Apêndice E).

### 12.3 Tutorial

`[v0.8]` **A primeira noite** ([ADR 0031](docs/decisions/0031-primeira-noite-e-portoes-fechados.md)). Entre a fundação e a primeira carta, quatro cenas curtas em tempo real: onde bater a primeira estaca, quem reage a ela (8 min), uma luz no mato (18 min) e quem a acende (2 h depois da resposta). Não expiram e não dão recurso, moral nem ponto. A estaca volta em um Eco do Ano 3, e a luz, em um do Ano 4. É a única mudança no Ano 1 que a Temporada também recebe, e só a que foi aberta com ela.

Não há tutorial em telas. O tutorial são: os Objetivos, os tooltips em todos os números, a carta roteirizada do dia 2, a incursão leve de lobos (a derrota custa pouco e ensina a paliçada) e a prévia do Conselho de Guerra, que explica o risco em uma frase.

---

## 13. Interface e experiência no navegador

Todo prazo que a interface mostra ("cheio em 6h", "expira em 14h", "Cerco em 2d 05h") é **tempo real**, já convertido pelo `ViewState` (§4.2); nenhum número de regra é escrito no app.

O jogo é uma página única que imita a bancada de um editor de código. Usa as mesmas variáveis de tema de um editor (`--vscode-*`, definidas pelo próprio app para cada tema), ícones do conjunto codicons e fonte de interface do sistema, e funciona 100% com mouse **e** 100% com teclado. Nenhum terminal, nenhum arquivo para editar, nada para instalar. O app não usa o nome nem o logotipo do Visual Studio Code: tem a aparência de um editor, não a marca de um ([ADR 0008](docs/decisions/0008-cliente-web-com-aparencia-de-editor.md)).

### 13.1 Mapa de superfícies

| Superfície | Uso |
|---|---|
| **Barra de atividades** (faixa de ícones à esquerda) | Alterna a barra lateral entre o Feudo, a Crônica e a Conta; o ícone do Feudo mostra o badge de novidades |
| **Barra lateral / árvore** | Navegação, resumo e **badges** de pendências; ações nos itens |
| **Área central, em abas** | Abas como as de arquivos de um editor: Hoje, Feudo e, nas versões seguintes, Mapa, Exército, Guilda, Conselho e Mercado. A Crônica abre em uma aba própria |
| **Barra de status** | Uma linha, uma prioridade: cerco e incursão à vista > fome e frio > decisões pendentes > obra > alerta de comida (ADR 0016, item 8) |
| **Notificações** | Avisos no canto inferior direito, com botões de ação; política configurável (§13.5) |
| **Paleta de comandos** | Abre com `F1` ou `Ctrl+K`. Todas as ações principais como comandos `Lords: …`, com listas de escolha para alocar, construir, enviar expedição |
| **Título e ícone da aba do navegador** | Nome do feudo e contador de novidades; no modo discreto, só um contador |
| **Armazenamento do navegador** | Credenciais da sessão, último estado conhecido (modo sem conexão) e preferências |

O navegador reserva alguns atalhos de editor (`Ctrl+Shift+P`, `Ctrl+P`, `Ctrl+W`), por isso a paleta usa `F1` e `Ctrl+K`. Em telas estreitas (menos de 720 px) a barra lateral se recolhe e abre por cima do conteúdo.

### 13.2 Árvore da barra lateral

```
LORDS OF THE GUILD
├── Hoje em Pedra Alta                        ● 2 decisões
├── Feudo: Pedra Alta · Outono, dia 9
│   ├── Recursos        comida 412/1600 (+29/h) · madeira 655/1000 ⚠ cheio em 6h
│   ├── Trabalhadores   14/18 alocados · 4 livres
│   ├── Construções     Muralha Nv2→3 · 00:42
│   └── Conselho        1 carta pendente (expira em 14h)
├── Mapa                3 tiles por explorar perto · Ameaça 42
├── Exército            28 soldados · Defesa: "Muralha Firme" · Cerco em 2d 05h
├── Guilda              3 heróis · 1 expedição na encruzilhada
├── Mercado             comida 1,3 ▲ · ferro 7,6 ▼
├── Crônica             último: "Os lobos recuaram diante da paliçada"
└── Configurações
```

Clique em um item abre a aba correspondente do painel. Itens com pendência exibem badge. Menu de contexto nos edifícios ("Melhorar", "Planejar") e nos heróis ("Enviar em expedição", "Nomear comandante").

### 13.3 Painel do Feudo (aba padrão)

```
PEDRA ALTA · Salão Nv3 · Outono, dia 9 do Ano 1          ⚠ Cerco em 2d 05h   Ameaça 42
Moral 68 (Contente) · Aldeões 18 · Soldados 28 · Habitação 46/50 · Livres 4 · Heróis 3

RECURSOS        ESTOQUE   CAP    /HORA   TENDÊNCIA
Comida            412    1600    +29     cheio em 41h
Madeira           655    1000    +55     cheio em 6h ⚠
Pedra             210    1000    +22
Ferro              24    1000     +0
Ouro              318      —     +13     (soldos de heróis: −6/h incluídos)
Armas               6      —      +0

TRABALHADORES (14/18)                     CONSTRUÇÕES
Fazenda   Nv3   4  [−][+]   89/h          ▶ Muralha Nv2 → Nv3 (pedra)                 00:42   [Cancelar]
Serraria  Nv3   4  [−][+]   55/h          ○ Torre de Vigia Nv2 → Nv3 (planejada)      192 madeira, 192 pedra, 80 ouro  [Iniciar quando houver]
Pedreira  Nv2   3  [−][+]   22/h
Mina      Nv2   3  [−][+]   19/h          DISPONÍVEL
Ferreiro  Nv1   0  [−][+]    0/h          Celeiro Nv2 → Nv3    256 madeira, 128 pedra · 15 min
                                          Quartel Nv3 → Nv4    1.024 madeira, 614 pedra, 410 ouro · 1h08

DECISÕES PENDENTES (2)
• Conselho: "Desertores da Horda"                    expira em 14h    [Decidir]
• Expedição "Ruínas de Vel'Thar" na encruzilhada     postura assume em 4h40   [Escolher caminho]

OBJETIVOS
☑ Construa a Paliçada   ☐ Treine 20 soldados (12/20)   ☐ Explore um tile de Ruínas
```

Tooltips explicam cada número: *"Comida +29/h = 4 trabalhadores × 10 × 1,4 (Nv3) × 1,12 (mestria 40) × 1,3 (outono) × 1,09 (moral 68) = 89/h, menos 18 aldeões × 1 e 28 soldados × 1,5"*. As taxas por edifício mostram a produção bruta; a tabela de recursos mostra a líquida.

### 13.4 Aba Exército — editor de formação

```
CAMPO DE BATALHA — Defesa de Pedra Alta       Formação: "Muralha Firme" ▾   [Salvar]  [Simular]  [Plano do Cerco]
Muralha Nv2 (Paliçada) · 600 HP por ala · Torre Nv2 (sem disparo; Nv3 ativa torres)

                 ALA ESQUERDA          CENTRO                  ALA DIREITA
Inimigo (prev.)  Lobos ~10 ?           Saqueadores 18          Cav. Negros ~6 (presságio)
                 ?                     Bandoleiros Arq. 8      ?
                 ───────────────────── MURALHA ─────────────────────
Frente           Lanceiros 4 ▾         Escudeiros 5 ▾          Lanceiros 5 ▾
Retaguarda       Arqueiros 5 ▾         Arqueiros 6 ▾           [vazio] ▾
Comandante       — ▾                   Edda (Guerreira) ▾      Rolf (Arqueiro) ▾

Reserva: Espadachins 3                                       Presságios (3) ▸

CONSELHO DE GUERRA (200 simulações)
Vitória 71% · Gloriosa 24% · Derrota 29%
Risco principal: ala esquerda — lobos superam arqueiros desprotegidos. Sugestão: Lanceiros ou Escudeiros à frente.
```

Interação: clique no posto abre um seletor (tipo + quantidade com slider/teclado); setas movem o foco entre postos; `Enter` edita; arrastar e soltar é opcional. O painel inimigo mostra `?` onde a informação não existe.

### 13.5 Barra de status e notificações

- Barra de status (um item, à esquerda): `$(shield) Cerco em 1d 03h · $(bell) 2` → clique leva à aba correspondente. Sem pendências: `$(home) Pedra Alta · Muralha 00:42`. O título da aba do navegador repete o essencial (`(2) Pedra Alta`), para ser visto com a aba em segundo plano.
- **Modo discreto** (comando e configuração): o item vira apenas `$(circle-filled) 2h14`, o título da aba vira só esse contador e todas as notificações são suprimidas. Para quem joga no trabalho.
- Política de notificações: **Silenciosa** (nada), **Essenciais** (padrão: cerco, incursão, encruzilhada, carta nova, herói capturado), **Todas** (inclui obras e treinos). Limite de 3 notificações por hora real; o excedente vira badge. **Exceção:** um alarme essencial (soldo em atraso, herói que parte, emboscada, encruzilhada, captura) nunca é engolido pela cota: com a hora cheia, o lote que traz um alarme mostra ao menos um aviso ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), herança F-4).
- As notificações aparecem dentro do app. Com a aba em segundo plano, o jogador pode **optar** por recebê-las também como notificações do navegador; a permissão só é pedida quando ele liga essa opção. Com a aba fechada nada é entregue na v0.1: quem volta lê o Relatório de Retorno.
- Toda notificação tem botões: `[Ver]` `[Decidir]` `[Silenciar 2h]`. Seguir uma (`[Ver]`, `[Decidir]`) recolhe as notificações do jogo à vista, sem silenciar as seguintes: elas ficam no canto e cobririam o que o botão foi mostrar. O que diziam continua no jogo (Crônica, contador de decisões, "Antes de partir", barra de status).
- **Relatório de Retorno:** ao abrir após 4 h reais ou mais ausente, o app abre na aba "Hoje" com o resumo.

### 13.6 Comandos (paleta de comandos)

`Lords: Ir para o Feudo` · `Lords: Alocar trabalhadores…` · `Lords: Construir ou melhorar…` · `Lords: Recrutar aldeões…` · `Lords: Enviar expedição…` · `Lords: Decidir carta do Conselho` · `Lords: Editar formação de defesa` · `Lords: Simular batalha` · `Lords: Abrir Crônica` · `Lords: Baixar Crônica (Markdown)` · `Lords: Modo discreto` · `Lords: Trocar tema` · `Lords: Nova partida…` · `Lords: Reiniciar partida` (com confirmação; na v0.1 é o próprio `Lords: Nova partida`, que arquiva o feudo atual e começa outro) · `Lords: Baixar cópia da partida (JSON)` (depois da v0.1: não há rota para isso) · `Lords: Vincular conta ao GitHub` · `Lords: Gerar Código do Reino` · `Lords: Entrar com Código do Reino` · `Lords: Sair desta máquina`.

As listas de escolha permitem jogar inteiramente pelo teclado: `Alocar trabalhadores` mostra cada edifício com `+`/`−` e a taxa resultante em tempo real.

### 13.7 Acessibilidade e tema

Navegação por teclado em todas as superfícies (ordem lógica, foco visível, foco preso dentro de diálogos e da paleta), ARIA nos grids, nada comunicado só por cor (ícones e texto acompanham), `prefers-reduced-motion` respeitado (animações são zero por padrão, com uma exceção na `[v0.6]`: movimento leve só no panorama do feudo, desligável, nenhum no modo discreto nem com movimento reduzido ([ADR 0023](docs/decisions/0023-regras-da-v0.6.md)); na `[v0.7]`, também a cena do Cerco e os acenos de resposta de até 400 ms, a pedido do autor, sob a mesma chave), números formatados em pt-BR, textos sem truncamento em larguras a partir de 480 px.

Três temas, escolhidos pelo jogador e lembrados no navegador: escuro (padrão), claro e alto contraste. Na primeira visita vale `prefers-color-scheme`. Os temas são conjuntos de valores para as variáveis `--vscode-*`; nenhum componente tem cor fixa.

### 13.8 Som

Nenhum por padrão. Opcional (`[v0.6]`): três sons curtos (carta, encruzilhada, cerco), desativados até o jogador ligar.

### 13.9 Entrada no jogo, conta e conexão `[v0.1]`

Meta: de abrir o endereço ao primeiro comando em **menos de 30 segundos**, sem instalar nada, sem e-mail, senha ou formulário. A conta existe antes de o jogador perceber que criou uma.

**Primeira abertura (aba de boas-vindas):**

```
Lords of the Guild                                Já tem um feudo? Entrar
[ o feudo ilustrado, com o nome dele em uma faixa ]

                     Seu feudo espera por você

Como devemos chamar quem governa?      Nome do feudo
[                              ]       [ Pedra Alta                  ]  (editável)

Começo recomendado                                                 Mudar v
Dificuldade Senhor   Ritmo Rápido: um ano em 56 horas   Cenário Terras do Feudo
Os três não mudam depois de fundado o feudo.

[ Começar ]

Já governa um feudo em outro navegador?
[ Entrar com GitHub ]  [ Entrar com nome e senha ]  [ Usar Código do Reino ]
```

- **Começar** cria uma **conta anônima** no servidor e a primeira partida. Nada mais é pedido. As credenciais ficam no armazenamento deste navegador.
- `[v0.2]` **Dificuldade e ritmo** são escolhidos aqui e ficam gravados na partida. As opções, com rótulo, descrição e a marca de qual é o padrão, vêm de `GET /v1/catalog` (§14.5): o app não escreve número de regra. Os ritmos são os três da §4.2, com o Rápido como recomendado; a dificuldade padrão é Senhor (§12.1). Vêm resumidos em uma linha, que abre em cartões para comparar ("Mudar"). Quem não mexe em nada joga com os padrões, e **Começar** fica a um clique.
- **Vincular conta (opcional, a qualquer momento):** `Lords: Vincular conta ao GitHub` mostra um código curto e abre `github.com/login/device`; o jogador confirma lá e o vínculo se completa sozinho (§14.7). Alternativa sem GitHub: `Lords: Gerar Código do Reino` mostra um código de recuperação (ex.: `PEDR-7F3A-K9QD-M2XW-4HTB`) **uma única vez**; quem digitar o código em outro navegador assume a conta.
- **Nunca bloquear o jogo** por falta de vínculo. Um lembrete discreto aparece uma vez no dia 3 ("Proteja seu reino: vincule a conta para continuar de outra máquina") e pode ser dispensado para sempre. O lembrete importa mais no navegador: limpar os dados de navegação apaga a sessão de uma conta anônima sem vínculo.
- A árvore ganha o item `Conta: Gustavo · anônima` (ou `· GitHub`) com as ações "Vincular ao GitHub", "Código do Reino", "Sair desta máquina" e "Excluir conta".
- **Sem conexão:** a barra de status mostra `$(debug-disconnect) Sem ligação com o reino`; o app exibe o último estado conhecido (guardado no navegador) em modo leitura, com comandos desabilitados e uma frase honesta: "O mundo continua andando. Seus comandos voltam quando a ligação voltar." Reconexão com recuo exponencial (5 s → 60 s).
- **Duas abas ou duas máquinas ao mesmo tempo** funcionam: o servidor aplica cada comando uma vez e o outro cliente recebe o estado novo no próximo ciclo (30 s) ou ao agir. Abas do mesmo navegador dividem a mesma sessão; sair em uma sai em todas.
- **Trocar de máquina:** abrir o endereço, clicar em "Entrar com GitHub" ou digitar o Código do Reino. O progresso aparece em segundos, porque ele nunca esteve na máquina.

---

## 14. Arquitetura online: cliente, servidor, determinismo e dados

### 14.1 Visão geral

```
┌────────────────────────── Navegador (cliente) ────────────────────────────┐
│  App web com aparência de editor: barra de atividades, árvore, abas,      │
│  barra de status, paleta de comandos, cache e credenciais no navegador    │
│                            │ HTTPS · JSON · /v1 · polling de 30 s          │
└────────────────────────────┼──────────────────────────────────────────────┘
                             ▼
┌──────────────────── Servidor Node.js 22 (Fastify) ────────────────────────┐
│  auth · games · commands · view · events · battle-preview · chronicle      │
│  usa packages/engine + packages/content (o mesmo código do sim-cli)        │
│  job horário: avança partidas paradas                                      │
└────────────────────────────┬──────────────────────────────────────────────┘
                             ▼
            PostgreSQL 16  (accounts · sessions · refresh_tokens · seasons · games JSONB ·
                            commands · game_events · legacy_ledger · chronicles)
```

Princípios:

1. **O servidor é autoritativo e é o relógio.** O cliente envia comandos e recebe um `ViewState`; nunca envia estado, nem timestamps, nem resultados.
2. **O motor é um só.** `packages/engine` roda no servidor (verdade), no `sim-cli` (balanceamento e carga) e nos testes. O app web não precisa do motor: só exibe o que recebe.
3. **Determinismo permite replay.** Estado inicial + semente + log de comandos com os instantes do servidor reproduzem qualquer partida: depuração, auditoria e antitrapaça de graça.
4. **Uma queda do servidor não perde nada.** O avanço é preguiçoso e determinístico: o cerco das 20:00 calculado às 23:00, depois de uma indisponibilidade, dá exatamente o mesmo resultado.
5. **Online não é multiplayer (ainda).** Cada partida pertence a uma conta e não interage com outras até a v1.0. O que é compartilhado desde cedo: a infraestrutura, o ranking de Temporadas (`[v0.5]`) e a comparação de Crônicas.

### 14.2 Pacotes

```
lords-of-the-guild/
├── package.json                 # workspaces (pnpm)
├── GAME_DESIGN.md
├── packages/
│   ├── engine/                  # motor puro: estado, comandos, advanceTo, batalha, expedições, RNG
│   ├── content/                 # dados do jogo + schemas zod
│   ├── protocol/                # tipos e schemas zod da API /v1: Command, ViewState, erros (servidor e cliente)
│   ├── server/                  # Fastify + PostgreSQL: auth, partidas, comandos, job de avanço, migrações
│   ├── client-sdk/              # cliente HTTP tipado da API (usado pelo app web e pelo sim-cli)
│   ├── sim-cli/                 # bots de playtest: em processo (engine) ou contra um servidor (carga)
│   ├── web/                     # app web (Preact): bancada com aparência de editor, sessão de jogo, cache
│   └── landing/                 # página de apresentação, estática e em domínio próprio (ADR 0012)
├── deploy/                      # Dockerfile, web.Caddyfile, migrations/, docker-compose.dev.yml, analytics/*.sql
└── tests/                       # integração servidor↔banco e app web↔servidor (navegador real)
```

`engine`, `content` e `protocol` não importam nada do navegador nem de servidor. `server` e `web` dependem deles e nunca um do outro. O app web não importa o motor. A página de apresentação (`landing`) não faz parte do jogo: não importa pacote nenhum (só os testes dela leem `content`) e não fala com a API ([ADR 0012](docs/decisions/0012-pagina-de-apresentacao.md)).

### 14.3 Determinismo (motor)

1. **Tempo de jogo** em milissegundos inteiros. `advanceTo(state, t)` processa a **linha do tempo de eventos** (conclusões, viradas de dia, estações, chegadas, incursões, ondas, o instante em que a comida acaba, o instante em que a madeira acaba na lareira, o instante em que um estoque enche e o instante em que a produção completa o custo de uma planejada automática) em ordem, aplicando produção contínua por segmento. Invariante testada por propriedade: `advanceTo(t2)` ≡ `advanceTo(t1)` seguido de `advanceTo(t2)` para qualquer `t1` intermediário. Dentro do mesmo instante a ordem é fixa ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md)) e termina sempre em fome e frio: o estado que sai de um instante está em repouso, e o próximo evento é sempre depois dele.
2. **Aritmética inteira** para recursos: estoques em milésimos; a produção por segmento acumula `taxa × ms` em um acumulador por recurso e converte com divisão inteira, carregando o resto. O invariante acima fica **exato**, sem tolerância de ponto flutuante.
3. **RNG com semente e fluxos nomeados** (`council`, `market`, `omens`, `expedition:<id>`, `battle:<id>`, `horde`), cada fluxo com estado próprio dentro do `GameState`. A ordem de processamento de um subsistema não altera o sorteio de outro. Algoritmo: **xoshiro128\*\***, com estado de quatro inteiros de 32 bits por fluxo; a semente de um fluxo é o FNV-1a de 32 bits de `seed + ':' + nome`, expandido por SplitMix32, e o fluxo nasce no primeiro sorteio. Só inteiros: um valor em `[0, n)` sai por rejeição, sem viés, e uma chance é a comparação de dois inteiros (`num/den`). `[v0.2]` Os fluxos em uso são `council`, `morale` e `horde`; `[v0.3]` entram `tavern`, `market` (o passo do preço de cada dia, só com o Mercado de pé) e um por expedição. Só `advanceTo` sorteia, em eventos com hora marcada na linha do tempo; visão, recusas e recibos nunca sorteiam, e o estado do gerador não sai no `ViewState`. Trocar o algoritmo é mudar uma regra: exige nova versão do estado.
4. **Comandos** são a única forma de mudar o estado além de `advanceTo`. Cada comando é validado (recursos, pré-requisitos, limites) e recusado com um motivo legível, que chega à UI. O servidor chama `advanceTo(agora)` antes de aplicar um comando novo; reenvios retornam o recibo original sem chamar o motor (§14.8).
5. **Prévia** (Conselho de Guerra) é a ordem `simulateBattle` (§10.5) e usa o mesmo `resolveBattle`, com 200 sementes derivadas por `hash` da semente, da formação e do que se sabe do inimigo (`hash(seed, 'preview', formação, conhecido, i)`), **nunca de `state.rng`**; `purity.test.ts` ganha essa exceção, explícita. Roda no motor, a serviço do servidor, porque só ele conhece a composição inimiga real por trás da névoa.

### 14.4 Conteúdo como dados

Tudo que é número ou texto de jogo vive em `packages/content`: `balance.ts` (taxas e fórmulas parametrizadas), `buildings.ts`, `units.ts`, `enemies.ts`, `cards/*.json`, `missions/*.json`, `omens.json`, `chronicle/*.json`, `objectives.json`, `achievements.json`. Schemas **zod** validam todo o conteúdo em teste: flags referenciadas existem, grafos de expedição são acíclicos e têm saída, o ciclo de contra-ataques está completo, toda carta marca uma opção automática por dificuldade, sem custo nem requisito (§7.2). O servidor expõe os catálogos estáticos em `GET /v1/catalog` com ETag; o app guarda em cache. O ETag é o do corpo inteiro, que leva o hash do conteúdo e os padrões do servidor: muda quando o conteúdo muda e também quando o ritmo padrão (`GAME_TIME_SCALE`) muda.

### 14.5 Servidor e API

Stack: **Node.js 22 LTS**, **Fastify** (validação por schema, pequeno, rápido), **PostgreSQL 16** via `pg` + **Drizzle ORM** (SQL tipado, migrações em SQL versionadas), **zod** compartilhado via `protocol`, `pino` para logs, `jose` para JWT e `node:crypto` no servidor para aleatoriedade, SHA-256 e HMAC-SHA256. Sem Redis, sem filas, sem framework pesado até uma medição pedir.

Endpoints (`/v1`, JSON; erros no formato `{ code, message, details? }`):

| Método e rota | Função | Autenticação |
|---|---|---|
| `POST /auth/anonymous` | Cria conta anônima e a primeira sessão. Corpo: `{ displayName }` | — |
| `POST /auth/github/device` · `POST /auth/github/device/poll` | Inicia o *device flow* do GitHub e consulta a sua conclusão. O servidor só repassa a chamada ao GitHub (que não aceita chamadas diretas do navegador), usando o identificador público `GITHUB_CLIENT_ID`; não guarda nada | — |
| `POST /auth/github` | Vincula a conta atual ao GitHub ou entra em uma conta já vinculada. Corpo: `{ githubAccessToken }` (obtido pelo *device flow*); o servidor valida em `api.github.com/user` e guarda só o `github_id` | opcional |
| `POST /auth/recovery-code` | Gera ou rotaciona o Código do Reino; devolve em claro **uma vez**; grava só o hash | sessão |
| `POST /auth/recover` | Entra com o Código do Reino em outra máquina | — |
| `POST /auth/refresh` | Rotaciona o token na mesma sessão e recomeça o ano dela; aceita o antecessor direto se a resposta se perdeu e detecta outro reuso ([ADR 0024](docs/decisions/0024-entrada-com-senha-e-sessao-que-se-renova.md)) | refresh |
| `PUT /auth/login` | Dá nome e senha à conta, ou troca os que ela tem | conta |
| `POST /auth/login` | Entra com nome e senha e cria uma sessão | — |
| `POST /auth/logout` | Revoga a sessão desta máquina | sessão |
| `POST /auth/logout-others` | Revoga as outras sessões da conta e mantém esta; devolve `{ ended }`. Repetir não muda nada | sessão |
| `GET /me` · `PATCH /me` · `DELETE /me` | Perfil · renomear · bloquear a conta imediatamente e agendar exclusão definitiva (§14.7) | sessão |
| `GET /games` · `POST /games` | Lista partidas · cria uma (`{ settlementName, timezone, vigilHourLocal, difficulty?, timeScale?, replaceActive?, seed?, scenario? }`). A partir da v0.2, `difficulty` e `timeScale` valem como enviados e têm de estar entre os valores do conteúdo (`400 VALIDATION` se não estiverem); sem `timeScale`, vale `GAME_TIME_SCALE`, e sem `difficulty`, `lord` (§4.2). Na `[v0.5]`, `seed` pode ser escolhida em produção (D-19) e `scenario` seleciona o cenário do mapa (`standard` ou `ironRidge`, exigindo 200 de Legado na conta, D-18); os Votos são escolhidos pelo comando `takeVows`, sem campo em `POST /games` | sessão |
| `GET /games/:id/view` | Avança até agora e devolve `{ view, stateVersion }`; ETag da representação completa e `304` apenas se ela não mudou (§14.8) | sessão |
| `POST /games/:id/commands` | Aplica `{ commandId, type, payload }`; grava status e corpo da resposta para reenvio idempotente na mesma partida (§14.8) | sessão |
| `GET /games/:id/events?after=<seq>` | Eventos para notificações (obras, encruzilhadas, cartas, incursões, cerco) | sessão |
| `POST /games/:id/battle-preview` | Conselho de Guerra: 200 simulações com a névoa aplicada | sessão |
| `GET /games/:id/chronicle?year=` · `GET /games/:id/chronicle.md` · `GET /games/:id/years/:year/chronicle.md` | Crônica estruturada · Markdown geral e Crônica do Ano pronta para abrir no editor. As viradas de dia, o fecho diário do desperdício e nós sem falha de expedição não entram na Crônica; continuam em `GET /events` (ADRs [0007](docs/decisions/0007-cronica-sem-viradas-de-dia.md) e [0015](docs/decisions/0015-cronica-sem-o-fecho-diario-do-desperdicio.md)) | sessão |
| `GET /catalog` | Catálogos estáticos de conteúdo (ETag e `304`). **Passa a existir na v0.2**, com as opções de nova partida: `{ contentHash, newGame: { difficulties: [{ id, label, description, recommended }], paces: [{ timeScale, label, description, hint, recommended }], scenarios?: [{ id, label, description, legacyCost, costLabel, lockedReason, recommended }], defaults: { difficulty, timeScale, scenario? } } }` ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 2a; `[v0.5]` acrescenta `scenarios` e `defaults.scenario`, D-18). `recommended` é a marca do conteúdo (Senhor, Rápido e Terras do Feudo); `defaults` é o que as boas-vindas trazem marcado: `lord`, o `GAME_TIME_SCALE` do servidor quando ele é um dos ritmos oferecidos (senão, o recomendado) e `standard`. Os fatores de regra de cada dificuldade e os pesos de terreno não saem no catálogo. Não existia na v0.1, em que o `ViewState` já trazia tudo o que o app exibia | — |
| `GET /health` · `GET /version` | Saúde (inclui o banco) · versão do servidor, hash do conteúdo e o que está ligado (`features.githubDevice`, verdadeiro quando há `GITHUB_CLIENT_ID`; [ADR 0010](docs/decisions/0010-version-informa-o-que-esta-ligado.md)) | — |
| `GET /seasons/current` · `POST /seasons/current/join` · `GET /leaderboard?season=<id>` | Temporada da semana, entrada na Temporada e ranking `[v0.5]` | sessão |
| `GET /seasons/:id/chronicles/:position` | Crônica do Ano 1 do feudo listado naquela posição `[v0.5]` | sessão de participante |

Regras:

- Toda requisição de partida autentica, verifica a propriedade e serializa o acesso à linha antes do avanço. Comando já registrado retorna sua resposta original antes de `advanceTo`; comando novo avança e aplica na mesma transação (§14.8).
- O `ViewState` é **derivado** e autossuficiente para exibição (taxas, tempos restantes em segundos, textos). Prazos e taxas saem em tempo real, já convertidos pelo ritmo da partida (§4.2). A dificuldade e o ritmo da partida vão em `settlement` (`difficulty`, `difficultyLabel` e `paceLabel`, este já pronto: "Rápido: um ano em 56 horas"); uma partida em um ritmo que não é mais oferecido recebe um rótulo calculado ("Ritmo 7×: um ano em 1 dia"), sem o nome de nenhum dos três. A névoa é aplicada no servidor: o cliente nunca recebe a composição inimiga real.
- Limites: 60 requisições/min por sessão; 10 criações de conta/h por IP; 5 tentativas de Código do Reino/h por IP; corpo até 64 KB; nomes de 2 a 24 caracteres.
- Versionamento: `/v1` estável; mudanças incompatíveis vão para `/v2` e um cliente antigo (uma aba aberta há dias, por exemplo) recebe `426 Upgrade Required` com mensagem amigável e a instrução de recarregar a página. Na v0.2 o `ViewState` passa a trazer cartas em `pendingDecisions`, que o app da v0.1 não sabe ler: a versão do protocolo sobe para **2** e o servidor responde `426 UPGRADE_REQUIRED` ("Há uma versão nova do jogo. Recarregue a página.") a um cliente que anuncie o protocolo anterior (o número vai em `X-Lords-Protocol`, em toda chamada; `X-Lords-Client` diz só qual app e de que versão); o cache local de uma versão anterior é descartado ([ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md)).

### 14.6 Banco de dados (PostgreSQL 16)

```sql
accounts       (id uuid pk, display_name text, github_id text unique null,
                recovery_code_hash text unique null, ranking_listed boolean,
                created_at, last_seen_at, deleted_at null)
sessions       (id uuid pk, account_id fk, device_label text,
                created_at, expires_at, revoked_at null)
refresh_tokens (token_hash text pk, session_id fk, created_at, used_at null, predecessor_hash null)
seasons        (id uuid pk, code text unique, starts_at timestamptz unique,
                join_ends_at timestamptz, ends_at timestamptz, seed text,
                difficulty text, time_scale numeric, status text,             -- open | closed [v0.5]
                closed_at timestamptz null, created_at)
games          (id uuid pk, account_id fk, season_id uuid fk null,            -- null = pessoal [v0.5]
                status text,                                                  -- active | archived
                seed text, difficulty text, time_scale numeric, timezone text, vigil_hour smallint,
                schema_version int, state jsonb, state_version bigint,
                last_processed_at timestamptz, created_at, updated_at)
commands       (game_id fk, id uuid,                                          -- id = commandId; escopo: partida
                account_id fk, seq bigint, type text, payload jsonb, request_hash text,
                server_time timestamptz, result text, error_code text null,
                response_status smallint, response_body jsonb,
                pk (game_id, id), unique (game_id, seq))
game_events    (game_id fk, seq bigint, at timestamptz, kind text, payload jsonb, pk (game_id, seq))
legacy_ledger  (account_id fk, game_id fk, year int, points int,              -- [v0.5]
                unique (game_id, year))
chronicles     (game_id fk, year int, summary jsonb, score int, result text, created_at, pk (game_id, year))
```

- O `GameState` inteiro fica em `games.state` (JSONB). Colunas espelhadas (`status`, `last_processed_at`, `account_id`) servem às consultas e ao job horário. Crônica e eventos ficam em tabelas próprias para o estado quente permanecer pequeno (meta: menos de 150 KB por partida).
- `commands` guarda tanto o log para replay quanto o recibo de idempotência: `result` = `accepted | rejected`, `request_hash`, `response_status` e `response_body` são obrigatórios. Na v0.1, esses registros permanecem enquanto a partida existir, inclusive arquivada; não há expurgo por idade que permita executar novamente um UUID antigo. Exclusão da conta remove os recibos em cascata.
- Cada `sessions.id` identifica uma família de refresh tokens de uma máquina. `refresh_tokens` conserva os hashes dessa família usados nos últimos 30 dias, mais o antecessor direto do atual (`predecessor_hash`), até a expiração da sessão ou exclusão da conta; índice único parcial em `session_id where used_at is null` permite no máximo um token não utilizado por família. A validade também depende de `sessions.expires_at`, `revoked_at` e `accounts.deleted_at`.
- Todas as relações de propriedade usam `ON DELETE CASCADE`: conta → sessões → refresh tokens; conta → partidas → comandos/eventos/Crônicas/`legacy_ledger`; conta → comandos/`legacy_ledger` (`games.season_id` usa `ON DELETE RESTRICT` contra `seasons`). `accounts.recovery_code_hash` permite busca única do HMAC do Código do Reino, nunca do código em claro.
- **Uma partida ativa por conta** até a v0.4; na `[v0.5]` (`0003_seasons.sql`, D-25), dois índices únicos parciais (`games_one_active_personal_per_account` e `games_one_per_account_season`) permitem coexistirem uma partida pessoal ativa (`season_id is null`) e uma partida por Temporada (`season_id is not null`). A Crônica do Ano é montada sob demanda a partir de `game_events` e do evento `yearEnded` (`GET /games/:id/years/:year/chronicle.md`, [ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md), decisão 22), e a partida segue no mesmo registro (Ano 2, 3…). Começar outra partida pessoal arquiva a atual; a da Temporada é arquivada ao fechar o ranking semanal.
- Migrações versionadas em SQL (`deploy/migrations/0001_init.sql`, …), aplicadas no arranque do servidor com lock de migração. A forma do `GameState` não é esquema do banco: `schema_version` espelha o `schemaVersion` gravado dentro do estado, e quem migra o estado é o motor (§15.4).
- Backup: `pg_dump` diário com retenção de 14 dias, agendado na plataforma de hospedagem (§14.13); restauração ensaiada em um banco descartável e registrada em `deploy/README.md`.

### 14.7 Contas e autenticação

- **Conta anônima** criada no primeiro clique. O servidor devolve `accessToken` (JWT HS256, `sub` = conta, `sid` = sessão, `iss` = `PUBLIC_URL`, validade de até 15 min) e `refreshToken` (32 bytes aleatórios em base64url, guardado como SHA-256 em `refresh_tokens`). A sessão vale um ano sem uso: cada rotação recomeça esse prazo, e o JWT nunca ultrapassa `sessions.expires_at` ([ADR 0024](docs/decisions/0024-entrada-com-senha-e-sessao-que-se-renova.md)). O app web guarda ambos no armazenamento do navegador (`localStorage`), sob uma política de conteúdo estrita (§14.14).
- **Nome e senha (0.6.1), opcionais:** em Conta, o jogador escolhe um nome de entrada (3 a 24, sem diferença de acento ou maiúscula) e uma senha (8 ou mais), sem e-mail. O servidor guarda scrypt de `node:crypto`. Nome desconhecido e senha errada têm a mesma resposta; há limite por endereço e por nome.
- **Rotação e reuso:** `POST /auth/refresh` localiza o hash, trava conta e sessão nessa ordem e revalida a conta, a sessão e o token dentro da transação. Token não utilizado: marca `used_at`, insere o sucessor e faz commit antes de responder. Antecessor direto de um sucessor ainda não usado: a resposta se perdeu na rede; o sucessor é aposentado e sai outro. Qualquer outro token já utilizado, inclusive o sucessor aposentado: grava `sessions.revoked_at`, faz commit e só então responde `401 SESSION_REVOKED`. Isso invalida todos os refresh tokens e JWTs da mesma família; sessões de outras máquinas continuam válidas. Token desconhecido ou sessão expirada: `401 UNAUTHORIZED`, sem alterar outra sessão.
- **Revogação sem cache:** toda requisição autenticada consulta conta e sessão no banco após validar o JWT; rejeita conta excluída, sessão revogada ou expirada. Na v0.1 não há cache positivo de autorização. Após o commit de logout, reuso ou exclusão, qualquer nova requisição é recusada também em outra instância da API. Operações que criam sessões ou alteram credenciais revalidam a conta sob lock para não reativar uma conta excluída.
- **Vínculo GitHub:** o cliente obtém o token pelo *device flow* do GitHub: pede um código ao servidor (`POST /auth/github/device`), mostra-o ao jogador com o endereço `github.com/login/device` e consulta a conclusão (`POST /auth/github/device/poll`). Essas duas rotas só repassam a chamada ao GitHub com o `GITHUB_CLIENT_ID`, têm limite de taxa por IP e não usam nenhum segredo. Com o token em mãos, o cliente chama `POST /auth/github`; o servidor valida em `GET https://api.github.com/user` e associa o `github_id`. O token do GitHub **não é armazenado**. Em outra máquina, o mesmo fluxo devolve a conta existente. Se o `github_id` já pertence a outra conta e esta máquina tem uma conta anônima com progresso, o cliente pergunta qual manter; estados **nunca** são mesclados.
- **Código do Reino:** 20 caracteres aleatórios uniformes do alfabeto `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (100 bits), exibidos em grupos de 4. Para buscar, remover espaços externos e hífens, converter para maiúsculas e validar exatamente 20 caracteres desse alfabeto. Guardar `HMAC-SHA256(RECOVERY_CODE_SECRET, codigo_normalizado)` em hexadecimal, com chave independente de `JWT_SECRET`, de pelo menos 32 bytes aleatórios. O código aparece em claro uma vez, nunca em logs. Usá-lo cria uma sessão nova; rotacioná-lo invalida somente o código anterior, não as sessões existentes. A troca da chave JWT não muda os códigos; substituir `RECOVERY_CODE_SECRET` invalida os códigos emitidos e exige um procedimento explícito. Decisão: [ADR 0003](docs/decisions/0003-codigo-do-reino-hmac.md).
- **Sair desta máquina:** revoga só a sessão atual e o app apaga seus tokens e cache local da conta, em todas as abas do navegador. Login por GitHub ou Código do Reino nunca restaura uma conta com `deleted_at` preenchido.
- **Excluir conta:** `DELETE /me` grava `deleted_at`, revoga todas as sessões, apaga o HMAC de recuperação e arquiva as partidas na mesma transação; responde `202 { deletedAt, purgeAfter }`, com instantes UTC e `purgeAfter = deletedAt + 7 dias`. A partir do commit, a conta fica inacessível por qualquer credencial e ausente das consultas da API e métricas de jogadores ativos; o app limpa tokens e cache. A retenção de sete dias é operacional, sem fluxo de desfazer exclusão na v0.1. O job faz hard delete em cascata na primeira execução com `now >= purgeAfter` (normalmente em até uma hora adicional); o banco interno ainda contém os registros até lá. Backups anteriores podem conter cópias até completar sua retenção de 14 dias contados da geração; isso deve constar na política e na confirmação, sem prometer remoção física imediata de todas as cópias.
- Nenhum e-mail ou senha obrigatório. Histórico, limites de revogação e exclusão: [ADR 0005](docs/decisions/0005-sessoes-e-exclusao.md).

### 14.8 Persistência, concorrência e idempotência

- **Identidade do comando:** chave única `(game_id, commandId)`. Após autenticar e verificar a propriedade, travar a partida com `SELECT … FOR UPDATE` e consultar essa chave. `request_hash` = SHA-256 do JSON canônico de `{ type, payload }` validado (chaves de objetos ordenadas recursivamente, ordem dos arrays preservada); o cabeçalho de versão não participa do hash. Mesma chave e mesmo hash retornam `response_status` e `response_body` originais, com `X-Lords-Replayed: true`, sem avançar, aplicar ou inserir eventos novamente. Mesma chave e outro hash: `409 COMMAND_ID_CONFLICT`, sem efeitos e sem substituir o recibo. Outra conta recebe 404 antes de qualquer consulta ao recibo.
- **Comando novo:** sob o lock, capturar a versão persistida e o instante do servidor; executar `advanceTo(agora)` e depois `applyCommand` sobre o estado avançado. Persistir estado, `last_processed_at`, incremento único de `state_version`, eventos com sequência por partida e recibo de comando com `seq` crescente na mesma transação. Só enviar a resposta após commit; falha inesperada faz rollback integral, permitindo nova tentativa com o mesmo UUID. Erros de autenticação, formato e propriedade ocorrem antes dessa transação e não geram recibo.
- **Recusa é um resultado persistido:** se o motor recusa, guardar o estado e os eventos de `advanceTo`, sem os efeitos da ação recusada. Não fazer rollback por erro de regra. Persistir também o recibo `422 { code: 'GAME_RULE', message, details: { code, message, view, events, stateVersion, staleView } }`; `details.code` é a recusa do motor. No sucesso, persistir `200 { view, events, stateVersion, staleView }` com eventos do avanço e do comando. Reenvios conservam inclusive recusas, mesmo que agora existam recursos; uma nova intenção exige outro UUID.
- **Versão persistida:** `stateVersion` começa em 1 e é uma string decimal na API, representando o `bigint` do banco. Cada escrita do estado incrementa uma vez: comando novo aceito ou recusado, leitura com eventos ou job. Leitura com apenas produção contínua não escreve e mantém a versão. A única leitura que escreve sem eventos é a primeira depois de uma atualização do jogo que mudou a forma do estado: ela grava a migração (§15.4), com um incremento. Reenvio e conflito de UUID não a incrementam. Leituras que avançam também usam transação e lock da partida, evitando duplicar eventos com comandos ou jobs concorrentes.
- **Aviso de desatualização:** o cliente pode enviar `X-Lords-State-Version: <stateVersion>`; se diferir da versão persistida capturada ao obter o lock, `staleView = true`. Sem cabeçalho, `false`; formato inválido, `400 VALIDATION`. É um aviso: o motor valida a ação contra o estado atual. `If-Match` não é usado para esse aviso. O recibo mantém o `staleView` calculado na primeira tentativa.
- **Cache HTTP de `/view`:** resposta `200 { view, stateVersion }`; ETag fraco `W/"<sha256>"` calculado sobre o JSON canônico desse corpo completo, já derivado no instante da leitura. Autenticar e avançar antes de avaliar `If-None-Match`; representação igual retorna 304 sem corpo, com ETag. Respostas 200/304 usam `Cache-Control: private, no-cache` e `Vary: Authorization`. Produção e contagens regressivas podem mudar o ETag sem mudar `stateVersion`; não se promete 304 só porque nenhum evento foi persistido. Não inserir horário da requisição nem `requestId` nesse corpo. Respostas de autenticação e comandos usam `Cache-Control: no-store`.
- **Cliente após reenvio:** o SDK expõe o cabeçalho `X-Lords-Replayed` como metadado. A UI não reaplica eventos nem substitui a tela por um recibo antigo; busca `/view` e `/events` a partir do último cursor. `stateVersion` e ETag têm finalidades distintas; o cache local deve ser separado por servidor, conta e partida. Decisões e cenários: [ADR 0004](docs/decisions/0004-comandos-e-cache-http.md).
- Escrita sempre do estado completo (JSONB inteiro), sem patches parciais. Tamanho do estado e duração de `advanceTo` são medidos; alvo de p95 abaixo de 50 ms por requisição.

### 14.9 Tempo, relógio e job de avanço

- Relógio do servidor em UTC, com NTP ativo no host. Tempo de jogo = `(agora − yearStart) × timeScale`. A Hora da Vigília **não** é convertida pelo servidor no agendamento: o servidor só calcula o deslocamento do fuso (`utcOffsetMinutes`) e o entrega ao estado, e quem marca o cerco é o motor (§4.3; [ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 13).
- **Avanço preguiçoso** nas leituras de partida e comandos novos (§14.8), mais um **job horário** (`advance-stale-games`) que avança partidas sem estado persistido há mais de 1 h, em lotes de 100 com `FOR UPDATE SKIP LOCKED`. Garante que Crônicas, rankings e eventos existam para quem sumiu e espalha a carga do dia 7.
- Nenhum temporizador por partida em memória. O processo pode reiniciar a qualquer momento sem efeito no jogo.

### 14.10 Cliente web

- O app usa o `client-sdk`. Com a aba do navegador visível, um ciclo de 30 s chama `GET /view` com ETag e `GET /events?after=` e converte eventos em notificações conforme a política (§13.5). Com a aba em segundo plano (`document.visibilityState`), o ciclo cai para 2 min e só atualiza a barra de status, o título da aba e os badges.
- Cache do último `ViewState` no armazenamento do navegador para exibição sem conexão (§13.9). Comandos nunca ficam em fila local: ou chegam ao servidor ou o jogador é avisado na hora.
- SDK e app seguem o contrato de recibos e ETag da §14.8; após `GAME_RULE`, exibem o estado avançado de `details`. Após logout, exclusão ou sessão revogada, apagam tokens, `ViewState`, ETag e cursor da conta local, evitando exibir progresso privado como se fosse apenas uma falha de rede.
- **Várias abas** do mesmo navegador dividem a sessão. Só uma aba renova o refresh token por vez (Web Locks API), e as outras passam a usar o token novo; sair ou perder a sessão em uma aba vale para todas.
- Preferências guardadas no navegador: notificações (`silent` · `essential` · `all`), modo discreto, tema e Hora da Vigília. O endereço do servidor não é uma preferência: o app fala com a própria origem.
- O app é servido na mesma origem da API (§14.13); não há CORS.

### 14.11 Modelo de dados do jogo (conceitual, vive em `games.state`)

```ts
type Resource = 'food' | 'wood' | 'stone' | 'gold' | 'iron' | 'weapons';
type Season = 'spring' | 'summer' | 'autumn' | 'winter';
type UnitType = 'spearman' | 'swordsman' | 'archer' | 'knight' | 'shieldbearer' | 'militia';
type Wing = 'left' | 'center' | 'right'; type Row = 'front' | 'back';

type GameState = {
  schemaVersion: number;                                     // 55 na Fase B da v0.8
  rules: { renown: number; memory: number; bonds: number; bell: number; siege: number; years: number; neighbors: number; academy: number };  // primeiro ano de cada regra
  years: { lived: { id: string; year: number }[]; next: string | null };  // anos com nome (§7.1); `next` é segredo até a virada `[v0.7]`
  neighbors: { letters: { id: string; instanceId: string; atMs: number; optionId: string | null }[]; regard: Record<string, number> };  // casas vizinhas (§7.1) `[v0.7]`
  academy: { active: { id: string; year: number; startedAtMs: number; endsAtMs: number; paid: number } | null;  // Academia (§7.1) `[v0.7]`
             learned: { id: string; year: number; sinceMs: number; untilMs: number | null }[]; evenings: string[] | null;
             families: number; company: { hired: number; left: number } | null };
  firstNight: null | { scenes: { id: string; arrivedAtMs: number; optionId: string | null; answeredAtMs: number | null }[] };  // a primeira noite (§12.3) `[v0.8]`
  gates: null | { lastOrderAtMs: number; noSiege: boolean;  // os portões do Ano 1 (§8.2) `[v0.8]`
                  closure: null | { closedAtMs: number; openedAtMs: number | null; turnedAway: number; siege: boolean } };
  bell: { envelope: string | null;                           // segredo do servidor, nunca sai na API (§7.1); null na Temporada `[v0.7]`
          sheets: { number: number; year: number; note: string | null; bearer: string | null }[];
          order: { choice: 'works' | 'promise' | 'theft'; endsAtMs: number } | null;
          endedYear: number | null; scenes: number };
  promise: { year: number; promiseId: string; fulfilledAtMs: number | null } | null;
  offering: { year: number; blessingId: BlessingId; activeFromMs: number; previousId: BlessingId | null } | null;
  vows: { year: number; taken: VowId[]; nextTaken: VowId[] | null; closesAtMs: number };  // `[v0.5]`, estado 44
  seed: string;
  settings: { settlementName: string; timezone: string; vigilHourLocal: number;
              difficulty: 'peasant' | 'lord' | 'ironKing'; timeScale: 3 | 1 | 0.5 };  // não mudam durante o ano (a hora e o fuso da Vigília podem mudar, só para o que ainda não foi marcado)
  // [v0.4, V4G-T1, estado 35]: settings.realOriginMs (de games.created_at) e
  // settings.vigil: { hourLocal; utcOffsetMinutes; timezoneResolved }; offset fixo sem DST.
  migratedAtMs: number | null;                               // fronteira da atualização mais recente (§15.4); null em partida nova
  clock: { gameTimeMs: number; yearStartMs: number; year: number };
  lastProcessedAt: number;                                   // tempo de jogo
  rng: Record<string, number[]>;                             // estado por fluxo: 4 inteiros de 32 bits; vazio até o primeiro sorteio. Fluxos fixos e de entidade (`expedition:<id>`, `caravan:<id>`), apagados quando a entidade termina `[v0.3]`
  ids: Record<string, number>;                               // contadores de identidade por tipo de entidade (`hero-1`, `expedition-2`…); só sobem, nunca reutilizados; `ids.outpost` começa em zero na `[v0.5]`
  settlement: {
    name: string;
    morale: number;                                            // 0 – 100; só muda na virada do dia (§5.7) `[v0.2]`
    moraleEffects: Array<{ id: string; label: string; amount: number; untilMs: number }>;  // ajustes temporários (§5.7) `[v0.2]`
    resources: Record<Resource, number>;                     // milésimos
    accumulators: Record<Resource, number>;
    population: { villagers: number; soldiers: number; recruitsInTraining: number };
    workers: Record<Building, number>;
    craftExperience: Record<Building, number>;                 // só os edifícios produtivos; 0 – 100 (§5.4)
    craftMasteredYear: Record<Building, number>;               // ano da última vez em que o ofício chegou a 100; 0 = nunca
    adaptation: Array<{ building: Building; count: number; untilMs: number }>;  // coortes em adaptação, em ordem de término
    buildings: Record<Building, number>;                     // inclui `chapel` na `[v0.5]`, estado 43
    relics: Array<{ defId: RelicId; placed: boolean; effectiveFromMs: number | null }>;  // `[v0.5]`, estado 43
    wallHp: Record<Wing, number>;
    constructionQueues: Array<null | { building: Building; targetLevel: number; startedAtMs: number; finishesAtMs: number; isRepair?: boolean }>;
    planned: Array<{ building: Building; targetLevel: number; autoStart: boolean }>;
    recruitmentQueue: Array<{ quantity: number; finishesAtMs: number }>;
    famine: { sinceMs: number; carriedMs: number; deserted: number } | null;  // escassez aberta: fome (§5.6). `carriedMs`: o que ela já tinha durado antes de reabrir; `deserted`: os aldeões que o prazo já cobrou `[v0.2]`
    lastFamine: { endedAtMs: number; lastedMs: number; deserted: number } | null;  // a última fome que acabou: a que reabrir dentro da janela continua daqui (§5.6) `[v0.2]`
    cold: { sinceMs: number } | null;                        // e frio (§4.1) `[v0.2]`
    injured: Array<{ untilMs: number; building: Building | null }>;  // feridos das incursões e o ofício a que voltam (§8.2) `[v0.2]`
  };
  council: { pending: Array<{ instanceId: string; cardId: string; drawnAtMs: number; expiresAtMs: number;      // `instanceId`: a ocorrência ("collapsedWell-3")
                              origin: null | { cardId: string; optionId: string; instanceId: string } }>;      // a escolha que trouxe uma continuação
             flags: Record<string, true>; seenThisYear: string[]; nextDrawAtMs: number;
             scheduled: Array<{ cardId: string; atMs: number; previousCardId: string; previousOptionId: string; previousInstanceId: string }>;  // continuações
             delayed: Array<{ atMs: number; instanceId: string; cardId: string; optionId: string }>;  // efeitos ocultos à espera
             expired: string[] };                                      // ocorrências que expiraram neste ano `[v0.2]`
  map: { radius: number; scenario: ScenarioId; threat: number;
         tiles: Record<string, { type: TileType; threatActive: boolean }>;
         hexes: Record<`${number},${number}`, { terrain: TerrainId; fog: 'unknown' | 'sighted' | 'explored' | 'claimed'; site?: MapSiteId }>;
         discovered: string[]; expeditionUnlocks: Record<string, number>;
         outposts: Array<{ id: string; name: string | null; hex: `${number},${number}`; status: 'building' | 'active' | 'damaged'; readyAtMs: number | null }> };
  guild: { heroes: Hero[]; expeditions: Expedition[]; tavernOffers: Array<{ hero: Hero; price: number; untilMs: number }> };
       // `[v0.3]`, até V3C-T2: `{ heroes: Hero[]; arriving: Array<{ namedHeroId: string; atMs: number }>; wageArrears; lastWageArrears }`. `arriving` são os heróis
       // que uma carta prometeu e que ainda não chegaram; o herói guarda `gender: 'f' | 'm'`. Com a Taverna (V3C-T2): `tavernOffers: Array<{ offerId; templateId; name; gender; price }>`
       // (o modelo e o nome, não o herói inteiro; sem `untilMs`: a lista inteira troca em `tavern.nextRotationAtMs`) e `tavern: { nextRotationAtMs; festival: { untilMs } | null; lastFestivalAtMs }`.
       // As expedições entram com as tarefas delas
  army: { units: Record<UnitType, number>; trainingQueue: Array<{ unit: UnitType; remaining: number; finishesAtMs: number }>;
          formations: Array<{ id: string; name: string; slots: Record<`${Wing}:${Row}`, null | { unit: UnitType; count: number }>; commanders: Record<Wing, string | null> }>;
          activeDefenseId: string | null; siegePlan: Record<1 | 2 | 3, string | null> };
  horde: { memory: Array<Record<UnitType, number>>; previousYearFormation: Record<UnitType, number> | null; scheduledRaids: Array<{ atMs: number; kind: 'scripted' | 'threat' | 'siegeWave'; wave?: 1 | 2 | 3; composition?: EnemyComposition }>; sabotages: number; omens: Omen[] };
       // `[v0.2]`: só `scheduledRaids: Array<{ id: string; atMs: number; kind: 'scripted' | 'threat'; enemy: 'wolves'; size: 'light' | 'medium'; announcedAtMs: number | null }>`,
       // em ordem de chegada: no máximo uma sorteada por vez, e a do roteiro nasce com a partida; `[v0.5]`, estado 44: `previousYearFormation` (50% no primeiro plano de ondas)
  market: { prices: Record<Exclude<Resource, 'gold' | 'weapons'>, number>; tradedToday: Record<Resource, number>; caravans: Caravan[] };
       // `[v0.3]`, desde V3E-T1: `{ prices; previousPrices; quoteDay; tradedToday }`, só com comida, madeira e pedra: o preço de hoje
       // e o de antes do último passeio (milésimos de ouro por unidade), o dia de jogo da cotação e o que já foi negociado nele
  objectives: { active: string[]; completed: string[] };
  // Na implementação da `[v0.5]`, os Votos ficam em `state.vows` (acima) e os pontos de Legado da conta, na tabela `legacy_ledger` do servidor (§14.6).
  stats: Record<string, number>;
};
```

Capacidade habitacional, limite de exército e caps de armazenamento são **derivados** dos edifícios em funções puras, nunca persistidos. A Crônica e os eventos ficam fora do `GameState` (tabelas `chronicles` e `game_events`); o motor apenas os **emite** como saída de `advanceTo` e `applyCommand`.

### 14.12 Estado do cliente

O app é uma página só. O estado da interface é reduzido a partir do que o servidor manda: o `ViewState`, os eventos, o estado da conexão e o da conta. Os componentes recebem o `ViewState` já pronto, não o `GameState`, e nunca calculam regras: um número que a interface precise mostrar e não esteja no `ViewState` é acrescentado no motor. Toda validação acontece no servidor; o app só valida a forma (zod de `protocol`) para falhar cedo.

### 14.13 Hospedagem e operação

Instalação de referência para dezenas a algumas centenas de jogadores: **um servidor** (2 vCPU, 2 a 4 GB de RAM, 40 GB de SSD) com [Coolify](https://coolify.io), em três recursos ([ADR 0009](docs/decisions/0009-implantacao-no-coolify.md)):

```yaml
proxy:     # da plataforma (Traefik): TLS automático (Let's Encrypt), HTTP → HTTPS; /v1 vai para a API e o resto para o app
lotg-web:  # imagem do alvo web: Caddy servindo os arquivos do app em HTTP, com os cabeçalhos de segurança
lotg-api:  # imagem do alvo runtime; roda migrações no arranque; stateless (2+ réplicas quando precisar)
lotg-db:   # postgres:16 com volume persistente e sem porta publicada; pg_dump diário agendado na plataforma
```

O contrato não depende do Coolify: qualquer hospedagem serve, desde que o app e a API fiquem na **mesma origem**, a rota `/v1` chegue inteira à API, o banco não seja acessível de fora e `TRUST_PROXY=true` só exista atrás de um proxy. A página de apresentação fica fora desse contrato: é um quarto recurso (`lotg-landing`, imagem do alvo `landing`), em **outra origem**, sem acesso à API nem ao banco ([ADR 0012](docs/decisions/0012-pagina-de-apresentacao.md)).

- Variáveis: `DATABASE_URL`, `JWT_SECRET` e `RECOVERY_CODE_SECRET` (cada um com 32+ bytes aleatórios independentes), `PUBLIC_URL`, `RATE_LIMIT_*`, `LOG_LEVEL`, `GAME_TIME_SCALE` (ritmo das partidas novas, §4.2), `GITHUB_CLIENT_ID` (identificador público do OAuth App usado no *device flow*; vazio deixa o vínculo desligado, como na v0.1 em produção). Não há segredo de GitHub: a validação usa o token do próprio usuário. Preservar a chave de recuperação nas atualizações e restaurações.
- Logs JSON (pino) via `docker logs` ou Loki; `GET /health` consultado por um monitor externo a cada minuto.
- Atualizar: novo deploy da API e do app a partir do `main`; o contêiner novo só recebe tráfego depois de passar no health check. Reverter: voltar à imagem do deploy anterior (a plataforma guarda as duas últimas); migrações sempre compatíveis com a versão anterior (expandir, depois contrair).
- Dimensionamento: um processo Node com `GET /view` de 100 KB e `advanceTo` de poucos milissegundos tem como alvo centenas de clientes em polling de 30 s, a confirmar por carga. Antes de milhares: medir custo de avanço, escrita e autorização; avaliar Postgres gerenciado e 2+ réplicas da API. Cache de `ViewState` não pode depender só de `stateVersion`, porque a representação também muda com o tempo (§14.8).
- Ambiente de desenvolvimento: `pnpm dev:up`, `pnpm dev:api` e `pnpm dev:web`; o servidor de desenvolvimento do app encaminha `/v1` para `http://localhost:3000`, então também em desenvolvimento o app e a API ficam na mesma origem.

### 14.14 Segurança e privacidade

HTTPS obrigatório; tokens no armazenamento do navegador, protegidos por uma política de conteúdo (CSP) sem `unsafe-inline`, sem `eval` e sem origens externas, e por nenhum script de terceiros na página; refresh rotativo com histórico completo por sessão e revogação consultada no banco; limites de taxa por IP e por sessão; validação zod de toda entrada (compartilhada com o cliente, que erra cedo, enquanto o servidor nunca confia); corpos limitados; cabeçalhos de segurança no Caddy; dependências auditadas em CI. Dados da conta: nome de exibição, `github_id` opcional, rótulo da máquina, datas de acesso e hashes de credenciais; progresso, comandos e recibos ficam vinculados à conta. Política de privacidade no README e no item "Conta" do app deve explicar bloqueio imediato, expurgo após sete dias pelo job e retenção de backups (§14.7). Exclusão pelo app, com confirmação e limpeza do cache local; não há recuperação da conta excluída na v0.1.

### 14.15 Multiplayer futuro (não construir agora)

A base já é um servidor autoritativo com motor compartilhado. Alianças, mercado entre jogadores e PvP acrescentam **comandos que afetam duas partidas** (transação sobre duas linhas, travadas em ordem determinística por `game_id`) e um canal de eventos entre contas. Nada disso exige refazer o que está aqui. Regras já decididas: proteção a novatos (sem PvP no primeiro ano), janelas de ataque na Hora da Vigília do defensor e registro completo de operações (a tabela `commands` já existe).

---

## 15. Balanceamento, testes de diversão e simulador

### 15.1 Regras de diversão (checklist de design)

1. Toda sessão tem ao menos uma decisão com custo de oportunidade visível.
2. Nenhuma espera obrigatória maior que 8 h até a próxima ação significativa.
3. Pelo menos uma novidade (sistema, carta de cadeia, inimigo, tile) por dia real na primeira semana.
4. A tensão sobe: Ameaça visível, incursões crescentes, presságios, contagem para o cerco.
5. Voltar é recompensado; morte permanente de heróis só em Rei de Ferro ou com o Voto Heróis mortais.
6. Todo número é explicável em um tooltip; toda batalha tem três fatores decisivos.
7. Todas as ações principais a no máximo dois cliques (ou um comando) do painel.
8. Nenhuma opção de carta ou formação é dominante em todos os contextos.

### 15.2 Metas de balanceamento (ritmo Normal, dificuldade Senhor)

| Perfil | Comportamento | Meta no cerco |
|---|---|---|
| Preguiçoso | 1 sessão/dia de 5 min, decisões razoáveis | 40–60% de Vitória |
| Regular | 2 sessões/dia de 10 min | 65–80% de Vitória, 20–30% Gloriosa |
| Dedicado | 4+ sessões/dia, finta e sabotagens | 90%+ de Vitória, 50%+ Gloriosa |
| Regular em Rei de Ferro | 2 sessões/dia | 35–50% de Vitória |

Outras metas: população 30–40 no dia 7 (Regular); primeiro herói no dia 2; primeira formação salva no dia 3; nenhum recurso desperdiçando no cap por mais de 8 h de jogo contínuas para o perfil Regular (depois de limitado, o estoque nunca fica "acima do cap": a medida é o tempo desperdiçando, [ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 17). Na v0.2 as faixas do simulador existem por ritmo, e as medições ficam em [docs/balance-v0.2.md](docs/balance-v0.2.md).

**Desvio aceito para a v0.4 (D2, autor em 2026-11-11):** Regular em Senhor com 92% de Vitória no Normal, acima da meta 65–80%, e 78% no Tranquilo. A meta não muda; ajuste fino no playtest/v0.5. Medição final e demais ritmos/dificuldades em `docs/balance-v0.4.md`.

### 15.3 Simulador headless (`sim-cli`)

Bots com estratégias (`econômico`, `militar`, `explorador`, `preguiçoso`) jogam anos inteiros em segundos, emitindo CSV com recursos, população, exército, resultado do cerco e Legado por semente. Um teste de CI roda 50 sementes por perfil e falha se as metas da §15.2 saírem da faixa. É assim que os números deste documento serão corrigidos, não por achismo. Os mesmos bots rodam contra um servidor local pelo `client-sdk` para teste de carga (ex.: 300 bots em polling de 30 s) e de regressão da API.

**Na v0.2** existem o `econômico` e o `preguiçoso`. Um bot é uma lista de políticas ("recrutar", "obra mais barata", "comida primeiro"), e cada mecânica nova entra como uma política a mais; uma política só lê o `ViewState`, como o jogador. A matriz de balanceamento (`pnpm -s sim -- --matrix`) joga três perfis de visita (1, 2 e 4 sessões por dia real) em cada ritmo oferecido (§4.2), com 50 sementes fixas, em duas janelas que não se misturam: 7 dias reais e um ano de jogo completo, na dificuldade pedida; há faixas para as três (§12.1). A de Senhor roda inteira na CI, e as outras duas, com as primeiras sementes. O bot econômico prepara o feudo para o tempo que o perfil passa fora: um jogador sabe quando volta, e o bot recebe esse prazo de quem o monta. Enquanto o autor não fixa metas por ritmo, as faixas são o valor medido com uma folga explícita, inclusive um teto de excedente parado por material, e os sinais de tédio (fila de obras ociosa, aldeões sem ofício, excedente parado, a hora em que as obras acabam) saem em todo relatório, com a hora de cada marco de progresso (Salão nos níveis 2, 3 e 4, Celeiro, Armazém). A meta de desperdício da §15.2 é medida em toda partida como a maior sequência de horas de jogo seguidas com um recurso indo ao chão, e a matriz diz, célula a célula do perfil Regular, se ela cabe nas 8 h. Na rodada da Fase C ela é cumprida nos ritmos Normal e Tranquilo, nas três dificuldades; no ritmo Rápido, em que 8 h de jogo são 2 h 40 reais e a ausência de quem joga duas vezes por dia vale 36 h de jogo, não é, e o que passa dela fica guardado em teste, para não piorar calado. Com a capacidade de 1.000 e os 50 de ouro do objetivo 4 ([ADR 0016](docs/decisions/0016-respostas-do-autor-as-pendencias-da-v0.2.md)), em Senhor, no ritmo Normal, uma das 50 sementes voltou a passar dela, com 9 h de madeira (docs/balance-v0.2.md, seção 18). `pnpm -s sim -- --perf` mede o motor na volta de ausências longas ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 5; [docs/balance-v0.2.md](docs/balance-v0.2.md)).

### 15.4 Testes automatizados

- **Estado 47** ([ADR 0023](docs/decisions/0023-regras-da-v0.6.md)). O teto de envios (§11.4) vale desde o Ano 1 nas partidas novas. Em partida migrada, `rules.renown` marca o ano seguinte ao que estava em curso no estado salvo, inclusive na Temporada. A migração toma o último resultado conhecido como recorde inicial e preserva os resultados e créditos já registrados. Os postos começam sem nome e a Oferenda começa nula.
- **Estado 48** (Fase C). `council.marks` guarda as escolhas lembradas com o ano, `council.stories` as histórias à espera e as já contadas, `horde.warlord` a geração do rival e o último encontro, e `promise` a Promessa do Ano. As histórias, o rival e a Promessa valem a partir de `rules.memory`.
- **Estado 49** (Fase D). `guild.bonds` guarda a convivência e os laços, e cada marca ganha `names`, com quem a lembrança fala. As histórias entre heróis e o efeito dos laços valem a partir de `rules.bonds`.
- **Estado 50** (Fase A da v0.7, [ADR 0025](docs/decisions/0025-envelope-do-sino.md)). `bell` guarda o caderno do sino e o envelope, que o servidor dá na criação ou nesta migração e nunca troca. A Temporada fica com `envelope: null`. O mistério vale a partir de `rules.bell`, e as regras de guerra do [ADR 0026](docs/decisions/0026-peso-das-feras-e-crescimento-por-vitoria.md), a partir de `rules.siege`.
- **Estado 51** (Fase B da v0.7, [ADR 0027](docs/decisions/0027-anos-com-nome.md)). `years` guarda os anos com nome já vividos e o escolhido pelo sinal; `council.seenLastYear`, as cartas em descanso; e a carta na mesa pode trazer `year`, o ano cuja opção veio nela. O passo só acrescenta campos, e a regra vale a partir de `rules.years`.
- **Estado 52** (Fase C da v0.7, [ADR 0028](docs/decisions/0028-casas-vizinhas.md)). `neighbors` guarda as cartas que já chegaram, com a resposta, e a estima de cada casa. O passo só acrescenta campos, e a regra vale a partir de `rules.neighbors`.
- **Estado 53** (Fase D da v0.7, [ADR 0029](docs/decisions/0029-academia-e-feitos-longos.md)). `academy` guarda a lição em curso, as aprendidas com as datas e quem está nos serões; `buildings.academy`, 0 ou 1; `stats.promisesKept`, as Promessas cumpridas. O passo só acrescenta campos, e a regra vale a partir de `rules.academy`, nunca antes do Ano 2.
- **Estado 55** (Fase B da v0.8, [ADR 0031](docs/decisions/0031-primeira-noite-e-portoes-fechados.md)). `firstNight` guarda as cenas que chegaram e as respostas; `gates`, a última ordem aceita e o fechamento. O passo 54 → 55 grava `firstNight: null` e conta os portões da fronteira, só na partida pessoal do Ano 1. Nada é retroativo.

- **Unitários:** produção, consumo, custos, gates, filas, escassez, moral, cartas, expedições, batalha (tabelas de contra-ataque, muralha, flanco, moral).
- **Propriedade (fast-check):** invariante de `advanceTo` por segmentos; recursos nunca negativos nem acima do cap; nenhum comando duplica recursos.
- **Golden tests:** relatórios de batalha e de expedição para sementes fixas (qualquer mudança de regra é visível no diff).
- **Conteúdo:** schemas zod em todo JSON; grafos acíclicos; flags consistentes.
- **Migração:** estados com `schemaVersion` antigo carregam e migram no servidor: uma função pura do motor (`migrateState`), em passos sequenciais (1 → 2 → 3 …), cada um conferindo a forma exata da versão de que parte. O servidor migra ao travar a partida e grava a versão nova na mesma transação do avanço, uma vez só, também pelo job de avanço. Um estado de versão **mais nova** que a do servidor, ou fora da forma da versão que declara (a atual inclusive: a forma é conferida em toda leitura e antes de toda escrita), é recusado com erro interno e **nunca regravado**: é o que protege o banco quando uma imagem antiga volta ao ar. Recibos de comandos antigos não são reescritos. Há retratos de estado de cada versão, gravados pelo motor da época e congelados, e todo passo é testado contra eles: migra, avança 30 dias, aceita ordens, e a divisão de intervalo continua exata. Cada passo de migração grava em `migratedAtMs` a sua fronteira, o instante de jogo em que encontrou a partida: como uma versão pode chegar em mais de uma publicação, os prazos de cada mecânica nova contam a partir da migração que a trouxe, também nas partidas criadas entre uma publicação e outra. Da v0.1 para a v0.2 a migração **preserva tudo** e grava `migratedAtMs` como fronteira das regras novas: estoque acima do cap fica e só deixa de receber produção; a moral nasce em 50 e é recalculada na virada seguinte (com 50 o fator na produção é × 1: a taxa de ninguém muda na fronteira; a fome que a partida já trazia conta desde quando começou, e o primeiro aldeão só deserta na primeira virada depois da fronteira); todos os trabalhadores já estão adaptados e a experiência do ofício começa em 0; as planejadas antigas continuam manuais, e a segunda fila de obras entra vazia (aberta desde a fronteira para quem já tem o Salão no nível 4, sem linha na Crônica); a primeira carta e a Ameaça contam a partir da migração ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 4): o Conselho entra vazio, com a primeira audiência na primeira virada de dia de jogo a partir de um intervalo inteiro (4 dias de jogo) depois da fronteira, e a ausência anterior não gera carta nenhuma. O Celeiro e o Armazém entram no nível 0 e o contador de desperdício, zerado; nenhuma linha de "encheu" sai na fronteira para o estoque que já estava acima do cap. As estações passam a valer na fronteira: as taxas levam o fator da estação dali em diante, as obras e os recrutamentos em curso mantêm o prazo com que começaram, e o frio nasce fechado; uma partida encontrada no inverno e sem madeira abre o frio no instante da fronteira, com a linha na Crônica, e não antes.
- **API e banco:** integração com PostgreSQL real (Docker) cobrindo recibos idênticos após reinício e outros comandos, conflito de UUID com payload diferente, avanço persistido mesmo em recusa, dois clientes concorrentes, ETag alterado sem escrita, reuso após múltiplas rotações, revogação entre instâncias e exclusão em duas etapas (§14.7–14.8).
- **Carga:** `sim-cli` contra servidor local, com metas de p95.
- **Integração do cliente:** o app web em um navegador real (sem interface) contra um servidor local: entrada, comandos, ETag, eventos, cache sem conexão, teclado e temas.

### 15.5 Métricas

O servidor já guarda comandos e eventos. Métricas de balanceamento (sessões por dia, decisões por sessão, dia do primeiro herói, resultado do cerco por perfil, abandono por dia da semana) saem de consultas SQL em `deploy/analytics/*.sql`, sempre agregadas e sem nome de jogador. O jogador vê as próprias estatísticas na aba Crônica. Nada é enviado a terceiros e não há SDK de telemetria no cliente.

---

## 16. Roadmap, escopo por versão e critérios de aceitação

| Versão | Nome | Entrega | O que o jogador sente |
|---|---|---|---|
| v0.1 | Fundação online | Servidor Node.js + PostgreSQL, conta em um clique, vínculo GitHub e Código do Reino, economia, construção, trabalhadores, avanço no servidor, calendário visível, Objetivos básicos, Crônica simples | "Minha aldeia cresce enquanto trabalho, de qualquer máquina" |
| v0.2 | Estações e Conselho | Estações, armazenamento, moral, troca de ofício, cartas e cadeias, Torre de Vigia, Paliçada, lobos, dificuldade, ritmo | "O mundo muda e me pede decisões" |
| v0.3 | Guilda | Taverna, heróis, expedições com encruzilhadas, Mercado e caravanas, Mestres | "Tenho uma equipe e histórias para contar" |
| v0.4 | Guerra e Cerco | Quartel, Ferreiro, ferro e armas, Muralha, formações, Conselho de Guerra, Horda adaptativa, presságios, Fortaleza e sabotagem, Cerco, milícia, Crônica do Ano | **A semana completa.** "Passei a semana me preparando e valeu" |
| v0.5 | Mundo e Legado | Mapa hexagonal, postos avançados, Capela e relíquias, Legado, Votos, anos seguintes, sementes, Temporadas semanais com ranking | "Quero jogar o Ano 2 de outro jeito" |
| v0.6 | Histórias que voltam | Renome do ano ao vivo, Feitos à vista, postos com nome, Oferenda no Santuário, panorama do feudo e arte nas telas, cartas que lembram, rival com nome, Promessa do Ano, laços entre heróis ([ADR 0023](docs/decisions/0023-regras-da-v0.6.md)) | "Quero saber no que deu a escolha que eu fiz" |
| v0.7 | Saber e mistério | Academia, Feitos de longo prazo, cena do Cerco, mistério de vários anos | "Este ano vou por outro caminho" |
| Depois | Polimento | Som opcional, acessibilidade auditada, desempenho, localização en-US | Pronto para divulgação ampla |
| v1.0 | Multiplayer | Alianças, mercado entre jogadores, PvP, proteção a novatos | Mundo compartilhado |

**Execução da v0.2:** o [roadmap de Estações e Conselho](docs/roadmap-v0.2.md) detalha as tarefas, a jornada do jogador, os cenários de aceitação e o playtest. A §8 daquele documento reúne as decisões de regra, cada uma com uma premissa recomendada (incluindo tempos no ritmo 3×, migração, armazenamento e recuperação). As premissas foram **aplicadas por delegação do autor em 2026-10-01**, registradas nos ADRs [0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md) e [0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md) e trazidas a este GDD na versão 0.7; aguardam a confirmação do autor em [docs/pendencias-v0.2.md](docs/pendencias-v0.2.md). A §12 traz propostas de experiência e cartas, e o Apêndice B, os nomes propostos para estado, comandos, eventos e `ViewState`. Propostas não alteram as regras deste GDD até a decisão ser registrada. O Apêndice B continua sendo uma amostra de 12 cartas, e não o catálogo completo da meta de 60.

### 16.1 Escopo exato da v0.1 — Fundação online

**Implementar:**

- [ ] App web com aparência de editor: barra de atividades, árvore lateral, área central em abas, barra de status e paleta de comandos.
- [ ] Estado inicial reproduzível de Pedra Alta com semente.
- [ ] Recursos comida, madeira, pedra e ouro; alocação e realocação de aldeões (grátis nesta versão).
- [ ] Produção e consumo contínuos com `advanceTo` por segmentos, aritmética inteira e invariante de divisão de intervalo testado.
- [ ] Calendário: estação e dia de jogo visíveis (sem efeitos de estação ainda); `timeScale` definido pelo servidor, 3 nas partidas novas (§4.2, [ADR 0011](docs/decisions/0011-ritmo-3x-no-mvp.md)), sem escolha pelo jogador.
- [ ] Salão do Senhor, Fazenda, Serraria, Pedreira, Mina, Habitações com níveis, custos e tempos vindos de `content`.
- [ ] Uma fila de obra ativa, planejamento visual, cancelamento com devolução de 80%.
- [ ] Recrutamento com limite habitacional, custo e fila.
- [ ] Escassez determinística (§5.6, sem abandono de aldeões).
- [ ] Objetivos 1–4 da §12.2.
- [ ] Crônica simples (log de eventos) e Relatório de Retorno após 4 h.
- [ ] Servidor Fastify + PostgreSQL com migrações, `GET /health`, `GET /version`, Docker Compose para desenvolvimento e produção no Coolify (§14.13, [ADR 0009](docs/decisions/0009-implantacao-no-coolify.md)).
- [ ] Contas: anônima em um clique, vínculo GitHub por *device flow*, Código do Reino, refresh rotativo, sair da máquina e excluir conta. Na v0.1 o vínculo GitHub fica desligado em produção e o critério 10 fecha pelo Código do Reino (ADR 0008, ponto 2).
- [ ] Partidas no servidor: `POST /games`, `GET /view` com ETag, `POST /commands` idempotente e transacional, `GET /events`, job horário de avanço.
- [ ] Pacotes `protocol` e `client-sdk` compartilhados; o app web não contém o motor.
- [ ] Tela de boas-vindas (§13.9), cache do último estado e modo sem conexão.
- [ ] Paleta de comandos com ir para o Feudo, alocar, construir, recrutar, reiniciar (com confirmação), vincular conta e gerar Código do Reino.
- [ ] Testes unitários e de propriedade do motor; teste de conteúdo com zod.

**Não implementar:** estações com efeito, cartas, heróis, exército, mapa, mercado, Temporadas, interação entre jogadores, som.

**Critérios de aceitação:**

1. Abrir o endereço, clicar em **Começar** e dar o primeiro comando em menos de 30 segundos, sem instalar nada, sem e-mail, senha ou formulário.
2. Alocar um trabalhador a mais na Serraria altera a taxa de madeira/h imediatamente e reduz os livres.
3. Não é possível alocar mais que a população nem gastar o que não existe; o motivo da recusa aparece na UI.
4. Uma melhoria desconta recursos uma única vez, ocupa a fila e conclui no tempo configurado.
5. Fechar a aba por horas e reabrir mostra o intervalo simulado pelo servidor sem duplicar progresso; `advanceTo` por partes dá o mesmo resultado que de uma vez (teste de propriedade).
6. Escassez tratada corretamente em longos períodos offline, com o momento exato registrado na Crônica.
7. Reiniciar o servidor no meio do dia (reiniciar a API na plataforma de hospedagem; hoje, o recurso `lotg-api` no Coolify) não perde nem duplica nada; reenviar o mesmo `commandId` na mesma partida devolve status e corpo originais sem reaplicar, inclusive recusas; payload diferente com o mesmo UUID é recusado. O avanço do mundo persiste mesmo se a ação nova for recusada. Dois clientes na mesma conta não corrompem o estado (§14.8).
8. Todas as regras rodam em testes sem navegador nem servidor.
9. O app tem tema claro, escuro e de alto contraste e é navegável por teclado, inclusive a paleta de comandos.
10. Vincular ao GitHub ou usar o Código do Reino em outra máquina mostra o mesmo feudo em segundos.
11. Sem conexão, o app mostra o último estado conhecido, explica a situação e volta sozinho quando o servidor responde.
12. Excluir a conta bloqueia imediatamente acesso por JWT, refresh, GitHub e Código do Reino, remove a conta das consultas da API e limpa o cache local em todas as abas. No primeiro job a partir de `deletedAt + 7 dias`, conta, partidas, comandos/recibos, eventos, Crônicas, sessões e hashes de refresh são removidos do banco em cascata. Testes verificam separadamente bloqueio imediato, retenção antes do prazo e expurgo no limite; backups seguem os 14 dias de retenção da §14.7.

### 16.2 Critérios de aceitação das versões seguintes (resumo)

- **v0.2:** o estoque para no cap e o painel mostra "cheio em"; uma carta aparece a cada 4 dias de jogo (8 h reais no ritmo Normal) e expira em 24 h reais, em qualquer ritmo, com a opção automática da dificuldade; uma cadeia de 3 cartas funciona ponta a ponta; a incursão de lobos do dia 16 de jogo do ano 1 (o dia real 2 no ritmo Normal) acontece offline e aparece no Relatório; a troca de ofício reduz a produção por 1 dia de jogo (2 h reais no ritmo Normal); dificuldade e ritmo são escolhidos na criação. Os tempos se leem como na §4.2: tudo em tempo de jogo, escalando com o ritmo, menos a expiração da carta ([ADR 0013](docs/decisions/0013-regras-da-v0.2-tempo-ritmo-migracao-e-economia.md), decisão 1; [ADR 0014](docs/decisions/0014-conselho-e-ameaca-na-v0.2.md), decisão 1). "O estoque para no cap" vale para comida, madeira e pedra, não para o ouro nem para o estoque herdado de uma partida migrada (§5.5).
- **v0.3:** o primeiro herói chega pela carta do dia 13 de jogo do ano 1 (o dia real 2 no ritmo Normal); uma expedição para na encruzilhada, notifica, e após 12 h reais sem resposta, em qualquer ritmo, segue a Postura; o relatório narra nó a nó; o Mercado respeita o volume diário; uma caravana pode ser emboscada.
- **v0.4:** uma formação salva defende offline; a prévia e a batalha real usam o mesmo código (golden test); a Horda altera a composição em resposta à última formação (teste determinístico); o cerco ocorre na Hora da Vigília com 3 ondas, 60 min reais entre elas, e Plano de Batalha; a Crônica do Ano é gerada e exportável em Markdown; o perfil Regular do `sim-cli` fica em 65–80% de Vitória.
- **v0.5:** mapa hexagonal com névoa em 4 estados (Desconhecido, Avistado, Explorado e Reivindicado; [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), D-21); posto avançado produz; Legado e Votos aplicados ao Ano 2; duas partidas com a mesma semente geram o mesmo mapa e as mesmas cartas elegíveis; uma Temporada abre toda segunda-feira, aceita entradas até terça e publica o ranking ao fim da semana. Regras e escopo no [ADR 0022](docs/decisions/0022-regras-da-v0.5.md) (decisões D-1 a D-31); entregas e limites em [relatorio-v0.5.md](docs/relatorio-v0.5.md); provas por critério em [acceptance-v0.5.md](docs/acceptance-v0.5.md).

---

## 17. Decisões desta revisão e questões em aberto

### 17.1 Decisões tomadas (podem ser revertidas pelo produto)

| Decisão | Alternativas consideradas | Por quê |
|---|---|---|
| Ano de 7 dias reais com Cerco no dia 7 | Progressão infinita sem fim de arco; campanhas de 30 dias | Um objetivo claro na escala de uma semana evita o "para quê continuar" do dia 3; o fim do ano gera recomeço com variação |
| Combate por **formação em alas**, determinístico e com prévia | Combate por "poder total" (um número contra outro); tower defense em tempo real | Formação cria um quebra-cabeça com leitura e adaptação; "poder total" não tem decisão; tempo real não cabe em sessões de 2 min |
| **Horda adaptativa** com astúcia por dificuldade | Ondas fixas; escala pura com o exército do jogador | Fixas se resolvem com uma receita; escala pura dá sensação de futilidade; adaptação cria o ciclo observar-antecipar-formar e permite a finta |
| Expedições com **encruzilhadas que esperam** o jogador, com Postura padrão | Expedições totalmente automáticas; expedições que exigem presença | Esperar transforma a volta ao editor em um momento de decisão; a Postura impede punição por ausência |
| Cartas do Conselho a cada 4 dias de jogo (8 h reais no ritmo Normal), máximo 2 pendentes, expiram em 24 h reais | Cartas ilimitadas; cartas só com o editor aberto | Cadência previsível, sem acúmulo e sem obrigar presença |
| Soldados **saem da população** ao fim do treino, comem 1,5 por hora de jogo e não desertam | Exército separado da população; soldados que desertam como aldeões | Faz da militarização uma troca econômica real ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 7) |
| Ferro e Armas como recursos de guerra; Lanceiros e Arqueiros só com madeira | Exército só com ouro; cadeias produtivas longas | Dá propósito ao Ferreiro e ao mapa sem travar o exército básico |
| Morte de heróis em Rei de Ferro ou pelo Voto Heróis mortais; **Captura** e **Resgate** nas demais, sem o Voto | Morte sempre; nunca morte | Captura preserva o apego e gera conteúdo (missão de resgate) |
| Sem game over; Queda tem custo pesado e Ano 2 de reconstrução | Game over no cerco perdido | Perder a semana inteira afasta; perder metade do feudo e continuar dói o suficiente |
| Hora da Vigília configurável para o cerco, calculada pelo motor com a origem real e o deslocamento do fuso | Cerco em horário fixo relativo à criação; o servidor marca o cerco por uma ordem interna | O horário relativo poderia cair às 3 h da manhã; o motor não lê o relógio nem a base de fusos, e regra de jogo não vai para o servidor ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 13) |
| Tempo de jogo na guerra, com duas exceções em tempo real: a Hora da Vigília e os 60 min reais entre as ondas | Tudo em tempo de jogo | É real o que depende de uma pessoa estar presente; no ritmo Rápido, 60 min de jogo seriam 20 min reais e ninguém trocaria a formação ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 12) |
| A prévia é uma **ordem** que grava o resultado, com sementes derivadas por `hash` | Prévia como leitura (`GET`) | Conta para o objetivo "Simule uma batalha" e não sorteia no fluxo do estado ([ADR 0019](docs/decisions/0019-ferro-exercito-formacoes-e-combate-na-v0.4.md), decisão 10) |
| Mapa hexagonal só na v0.5, com tiles abstratos desde a v0.2 | Mapa desde o início | O mapa gráfico é caro; os dados dele são baratos e destravam cartas, expedições e Ameaça antes |
| Preact no app web | Vanilla; React/Vue | O editor de formação e a prévia justificam componentes; Preact pesa 3 KB |
| **Online desde a v0.1**, servidor autoritativo em Node.js + PostgreSQL | Local primeiro e sincronizar depois; local para sempre | Duas camadas de persistência dobram o trabalho, e um migrador local→nuvem seria um vetor de trapaça; com o motor puro, o servidor é uma camada fina |
| Conta **anônima em um clique**, vínculo opcional por GitHub (*device flow*) ou Código do Reino | E-mail e senha; link mágico por e-mail; só GitHub | Zero burocracia para começar, recuperação para quem quiser, nenhum serviço de e-mail para operar e nenhum segredo de OAuth no servidor |
| **App web com aparência de editor**, em vez de extensão do VS Code | Extensão do VS Code (implementada até a Fase 3 e descartada); os dois clientes em paralelo | O jogo não exige o VS Code nem instalação, e o cliente pode ser testado em um navegador real; a fantasia de "ferramenta de trabalho" se mantém pela aparência ([ADR 0008](docs/decisions/0008-cliente-web-com-aparencia-de-editor.md)) |
| Estado inteiro em JSONB + log de comandos | Tabelas normalizadas por subsistema | O motor é a fonte de verdade e muda a cada versão; JSONB evita migração de esquema a cada mecânica, e o log dá replay e auditoria |
| Avanço preguiçoso por requisição + job horário | Loop de simulação contínuo no servidor | Custo zero sem ninguém jogando, reinícios sem efeito e o mesmo resultado em qualquer horário de cálculo |
| Fastify + Drizzle + zod compartilhado | NestJS; Express; Prisma | Menos camadas para um time pequeno ou um agente; validação e tipos vêm do mesmo pacote `protocol` |
| Uma partida ativa por conta (duas na `[v0.5]`: a pessoal e a da Temporada corrente, D-25); anos sucessivos no mesmo registro | Várias partidas pessoais paralelas | Simplifica ranking, cache e a pergunta "qual feudo abrir" |
| Sem upload de saves locais | Importar JSON do jogador | Qualquer importação seria trapaça gratuita em um jogo com ranking |
| Recibo completo por comando; recusa preserva o avanço do mundo | Recalcular a resposta no reenvio; rollback de toda recusa | Reenvios após timeout têm resultado estável e não apagam eventos ocorridos na ausência ([ADR 0004](docs/decisions/0004-comandos-e-cache-http.md)) |
| Histórico de refresh por sessão, sem cache positivo de autorização | Guardar só o token anterior; cache de 60 s | Detectar reuso de qualquer antecessor e bloquear novas requisições após revogação, inclusive entre instâncias ([ADR 0005](docs/decisions/0005-sessoes-e-exclusao.md)) |
| ETag da resposta; versão persistida em cabeçalho de aviso separado | Usar `stateVersion` como ETag e `If-Match` como aviso | Produção contínua muda a tela sem escrita no banco; cache e aviso de concorrência têm contratos distintos ([ADR 0004](docs/decisions/0004-comandos-e-cache-http.md)) |
| Código do Reino com HMAC-SHA256 e chave própria | Argon2id; chave derivada do segredo JWT | Busca direta do código aleatório sem acoplar sua validade à troca da chave JWT ([ADR 0003](docs/decisions/0003-codigo-do-reino-hmac.md)) |

### 17.2 Questões em aberto (não bloqueiam nenhuma versão)

- ~~A Horda deve lembrar das formações entre anos com que peso? (Proposta: 50% do peso do ano corrente.)~~ 50%, só no primeiro plano de ondas do ano: respondido na D-14 ([ADR 0022](docs/decisions/0022-regras-da-v0.5.md)).
- Caravanas e mercado devem existir já na v0.2 (sem heróis como escolta) para dar saída ao excedente antes do cap?
- ~~O Plano de Batalha por onda deve permitir também "reparo automático se pedra ≥ X"?~~ Não: respondido na decisão 20 ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)).
- ~~Relíquias devem ter desvantagens (maldições) para não serem sempre boas?~~ Não na v0.5: respondido na D-9 ([ADR 0022](docs/decisions/0022-regras-da-v0.5.md)).
- Mundo apenas humano ou com facções e raças a partir do Legado?
- No multiplayer, o cerco é compartilhado por aliança (defender juntos) ou individual?
- Quantos anos até o conteúdo repetir para um jogador Dedicado? (Meta: 3 anos sem repetir cartas de cadeia.)
- ~~A Temporada começa na segunda-feira de qual fuso? (Proposta: o fuso do servidor, exibido no painel.)~~ Segunda-feira às 00:00 de Brasília (`America/Sao_Paulo`), mostrado na tela: respondido na D-26 ([ADR 0022](docs/decisions/0022-regras-da-v0.5.md)).
- ~~Vale moderar nomes de exibição quando houver ranking público?~~ O ranking mostra só o nome do feudo ([ADR 0021](docs/decisions/0021-estatisticas-e-ranking.md)); não há moderação na v0.5, ficando na pendência da política de privacidade: respondido na D-29 ([ADR 0022](docs/decisions/0022-regras-da-v0.5.md)).
- Oferecer um "modo offline sem conta" (motor dentro do app web, sem ranking) para quem não quer servidor? Custa pouco graças ao motor puro, mas duplica o caminho de persistência.

### 17.3 Ideias registradas, não priorizadas

- **Academia:** saiu na v0.7 com outro desenho, onze lições que viram costume (§7.1).
- **Modo Foco (experimental, desligado por padrão):** sessões de foco de 25 min no editor dão +10% de produção pelo mesmo período. Risco: contradiz o pilar "não é sobre o trabalho"; só com opt-in explícito.
- **Desafio da semana:** semente publicada semanalmente no README; ranking por honra, sem servidor.
- **Facções da Horda** com temperamentos (Feras, Mortos, Mercenários) escolhidas por semente, alterando pesos base.
- **Nomes para aldeões notáveis** além dos Mestres, aparecendo na Crônica.
- **Localização en-US** com todo texto de jogo já em `content`.

---

## 18. Tarefas para o agente de código

### 18.1 Primeira tarefa — v0.1 Fundação

> **Objetivo:** implementar exatamente a §16.1, seguindo a arquitetura da §14.
>
> 1. Leia este `GAME_DESIGN.md` por inteiro antes de escrever código. Trate §14 como contrato de arquitetura e §16.1 como escopo.
> 2. Crie o monorepo (pnpm workspaces) com `packages/engine`, `content`, `protocol`, `server`, `client-sdk`, `sim-cli` e `web`, mais a pasta `deploy/`.
> 3. Implemente primeiro o motor: `GameState`, `createInitialState(seed, settings)`, `advanceTo(state, gameTimeMs)` por segmentos com aritmética inteira, RNG com fluxos nomeados, `applyCommand(state, command)` com validação e motivos de recusa, e a emissão de eventos e linhas de Crônica como saída.
> 4. Escreva os testes do motor antes da UI e do servidor: produção, consumo, escassez determinística, custos, fila única, gates por Salão, cancelamento, recrutamento e o teste de propriedade do invariante de `advanceTo`.
> 5. Coloque **todos** os números em `packages/content` com schemas zod validados em teste; defina `Command` e `ViewState` em `packages/protocol`.
> 6. Implemente o servidor: migrações SQL; `POST /auth/anonymous`, `/auth/github`, `/auth/recovery-code`, `/auth/recover`, `/auth/refresh`, `/auth/logout`; `/me`; `/games`; `/games/:id/view` com ETag; `/games/:id/commands` idempotente em transação com `FOR UPDATE`; `/games/:id/events`; `/health`; `/version`; limites de taxa; e o job `advance-stale-games`. Testes de integração com PostgreSQL em Docker.
> 7. Implemente o `client-sdk` tipado e o app web: aba de boas-vindas, credenciais e cache no navegador, árvore lateral, abas Hoje e Feudo, barra de status, paleta de comandos, ciclo de 30 s com ETag e modo sem conexão.
> 8. Dê ao app a aparência de um editor só com variáveis de tema (`--vscode-*`), três temas, navegação por teclado e tooltips explicativos em todos os números.
> 9. Escreva `deploy/docker-compose.yml` (caddy, api, db), `deploy/docker-compose.dev.yml`, `deploy/backup.sh` e um `README.md` com: instalar, rodar o banco local, rodar o servidor, rodar o app web, testar, e **implantar em um VPS do zero em dez passos**.
> 10. Não adicione interação entre jogadores, pagamentos, telemetria de terceiros, som, nem bibliotecas além de TypeScript, esbuild (ou equivalente), Vitest, fast-check, zod, Preact, Fastify, pg, Drizzle, jose e pino. Hashes e HMAC usam `node:crypto` somente no servidor.

### 18.2 Tarefas seguintes (uma por versão)

- **v0.2:** §4, §5.4–5.7, §6 (Celeiro, Armazém, Torre, Paliçada), §7 com o primeiro lote de 21 cartas (a meta de 60 e o Apêndice B continuam como ponto de partida dos lotes seguintes), §8.2 (lobos e Ameaça com tiles abstratos), §12.1 e §12.2 (objetivos 5 a 10). Critérios em §16.2; regras fechadas nos ADRs 0013 e 0014; execução no [roadmap da v0.2](docs/roadmap-v0.2.md).
- **v0.3:** §9 completo, §5.9. Grafos de expedição com 3 variantes por modelo.
- **v0.4:** §10, §11.1–11.4, §8.3, §9.5. `sim-cli` com os quatro perfis e teste de faixa da §15.2.
- **v0.5:** §8.1, §11.5, §11.6 (Temporadas e ranking), Capela e relíquias.

### 18.3 Regras permanentes para qualquer tarefa

- Nunca fixar números de demonstração na UI: o app exibe o `ViewState` que o motor produz.
- Nunca mudar uma regra sem atualizar o golden test correspondente e esta especificação.
- Toda nova mecânica entra com: dados em `content`, validação de comando, evento na Crônica, tooltip explicativo e teste.
- Conteúdo narrativo (cartas, relatórios, Crônica) em português do Brasil, tom de crônica medieval, frases curtas.
- Nenhuma regra de jogo no servidor fora do motor, e nenhuma no cliente: o servidor orquestra, o motor decide, o app exibe.

### 18.4 Checklist de implantação (para quem hospeda)

O passo a passo completo e o registro dos ensaios ficam em [`deploy/README.md`](deploy/README.md).

1. Servidor com Coolify; domínio apontando para o IP (registro A).
2. Criar o banco `lotg-db` (PostgreSQL 16, sem porta publicada) e a aplicação `lotg-api` (alvo `runtime`, rota `https://<domínio>/v1` sem remoção de prefixo). Gerar `JWT_SECRET` e `RECOVERY_CODE_SECRET` independentemente (duas execuções de `openssl rand -base64 48`); definir `DATABASE_URL`, `PUBLIC_URL` e `TRUST_PROXY=true`. Guardar a chave de recuperação junto aos segredos operacionais para restauração; nunca regenerá-la em cada deploy.
3. Criar a aplicação `lotg-web` (alvo `web`, rota `https://<domínio>`) e fazer o deploy das duas: o proxy obtém o certificado e a API aplica as migrações.
4. Conferir `https://<domínio>/v1/health` e `/v1/version`; abrir o domínio em um navegador limpo e jogar.
5. Agendar o backup diário do banco, com retenção de 14 dias, e ensaiar uma restauração em um banco descartável.
6. Registrar o OAuth App do GitHub e definir `GITHUB_CLIENT_ID` (opcional: vazio deixa o vínculo desligado).
7. Atualizar com um novo deploy; reverter para a imagem do deploy anterior.

---

## Apêndice A — Unidades, inimigos e contra-ataques

Tabelas completas em §10.2 e §10.3. Resumo do ciclo:

```
Espadachim ─(×1,5)→ Lanceiro ─(×1,5)→ Cavaleiro ─(×1,5)→ Arqueiro ─(×1,5)→ Espadachim
Escudeiro: neutro; protege a Retaguarda da ala (absorve 50%)
Miliciano: recebe ×1,25 de tudo
Lobo = Cavaleiro (sempre lateral; ×1,5 vs Arqueiro) · Ogro: recebe ×1,5 de Lanceiro; ignora 50% da muralha · Esqueleto: ×2 de Mago/Clériga, sem moral
```

**Composições-base da Horda por estação** (pesos antes da adaptação): Primavera — Lobos 70%, Saqueadores 30%. Verão — Saqueadores 50%, Bandoleiros 30%, Lobos 20%. Outono — Saqueadores 35%, Cavaleiros Negros 25%, Ogros 15%, Bandoleiros 15%, Xamãs 10%. Inverno (cerco) — por onda, §11.2.

---

## Apêndice B — Cartas do Conselho (amostra de 12 das 60)

Nas cartas desta amostra, "dias" são **dias de jogo** e "h" são **horas de jogo** (§4.2). Quantas cartas o jogo terá e o texto final das novas são do lote 2 e do lote 3: 38 cartas (23 + 15), com "A Filha do Ferreiro", cartas de guerra e quatro roteirizadas, apresentadas ao autor em lotes de cinco antes da transcrição ([ADR 0020](docs/decisions/0020-horda-cerco-e-cronica-do-ano.md)), decisão 23).

| # | Carta | Quando | Opções (efeitos) |
|---|---|---|---|
| 1 | **Estrangeira ferida** (roteirizada) | Dia 2 (dia 13 de jogo do ano 1) | Acolher: ganha Edda, Guerreira Leal · Cuidar e deixar partir: +40 ouro, +5 moral por 1 dia de jogo e, 1 dia de jogo depois, chega o irmão dela, Rolf, Arqueiro Prudente |
| 2 | **Refugiados nos portões** | Primavera/Verão | Aceitar: +3 aldeões (se houver vaga; senão acampam: −5 moral), −60 comida · Dar provisões e seguir: −40 comida, flag `refugiados_gratos` → carta 2b "O retorno dos refugiados" (um Mestre chega) · Recusar: nada |
| 3 | **O Mercador Misterioso** (cadeia 1/3) | Verão, Mercado ≥1 | Comprar o mapa: −80 ouro, revela 3 tiles, flag `mapa_do_mercador` · Prender: +50 ouro, −10 moral, flag `mercador_hostil` → preços +20% por 2 dias · Recusar |
| 4 | **Praga nos campos** | Verão | Queimar a plantação: −30% da comida estocada, sem efeito futuro · Rezar e esperar: 50% de perder 50%, Clériga reduz para 20% · Pagar o alquimista: −120 ouro |
| 5 | **O Lobo Branco** (cadeia) | Outono, após Covil | Caçar: gera expedição especial (relíquia Osso de Lobo) · Oferecer carne: −80 comida, presságio claro · Ignorar: lobos +30% no cerco |
| 6 | **Impostos do Rei** (recorrente) | Salão ≥3 | Pagar: −15% do ouro · Negociar (Carismático): −7% · Recusar: +10 moral, flag `rebelde` → "O Cobrador do Rei" chega com soldados em 2 dias (batalha ofensiva contra você ou multa dobrada) |
| 7 | **Festival da Colheita** | Outono, 1× | Celebrar: −100 comida, −50 ouro, +20 moral por 2 dias, +2 colonos · Festa modesta: −40 comida, +8 moral · Trabalhar: −5 moral |
| 8 | **Desertores da Horda** | Outono | Aceitar como soldados: +4 Espadachins, 20% de sabotagem na onda 1 (−10% muralha) · Interrogar: −60 ouro, revela composição da onda 2 · Expulsar: +5 moral |
| 9 | **A Filha do Ferreiro** (cadeia) | Verão, Ferreiro ≥1 | Deixar aprender: Ferreiro +10% permanente, flag → mais tarde ela forja um item raro · Manter a tradição: +5 moral dos conservadores |
| 10 | **Minério na pedreira** | Pedreira ≥3 | Escavar: Pedreira parada 4 h, +60 ferro · Ignorar |
| 11 | **Cometa sobre as montanhas** | Outono | Consultar o eremita: −60 ouro, composição da onda 3 · Interpretar com o Mago (requer Mago): presságio aleatório claro · Ignorar: +5 moral ("o povo prefere não saber") |
| 12 | **Aldeões exigem muralhas** | Verão, Muralha = 0 | Prometer: +10 moral se construir em 2 dias, −15 se não · Explicar: nada · Imposto da muralha: +100 pedra, −10 moral |

Padrão de escrita: 2–4 frases de situação, opções com verbo no infinitivo, efeitos sempre visíveis exceto os marcados como rumor.

`[v0.2]` As cartas que estão no jogo são as do inventário [docs/content-v0.2.md](docs/content-v0.2.md), não as desta amostra, que em sua maioria pede heróis, Mercado ou combate. Três vieram daqui, adaptadas ao que a v0.2 tem: o Festival da Colheita (7) virou "A colheita de todos", sem os colonos de brinde; os Refugiados (2) viraram "Mais bocas à mesa", em que os viajantes pagam a hospedagem com trabalho e seguem viagem; e "Aldeões exigem muralhas" (12) virou a cadeia "A Promessa da Paliçada".

`[v0.3]` O segundo lote, de 24 cartas, leva o jogo a 45 das 60 ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisão 19). Desta amostra entram a 1, a 2 e a 2b (a cadeia "Os Refugiados", que se exclui com "Mais bocas à mesa"), a 3 e a 4, e, adaptadas, a 5 ("O Lobo Branco", sem relíquia, presságio nem cerco) e a 6 com "O Cobrador do Rei" (sem batalha). A 9 ("A Filha do Ferreiro") fica para a v0.4. Na 4, o efeito com sorteio é resolvido na virada de dia seguinte à resposta, nunca na hora. As cartas são escritas pelo agente e entram no jogo como rascunho, sem leitura prévia do autor.

---

## Apêndice C — Exemplo de grafo de expedição: Ruínas de Vel'Thar (variante A)

Os tempos dos nós ("20 min") são **minutos de jogo**.

```
N1 Deslocamento (20 min) "A trilha até as ruínas"
 └→ N2 Encruzilhada (aguarda) "A escadaria desaba atrás de vocês"
      ├→ N3a Perigo (25 min) "Corredor das Inscrições"   dificuldade 60 · Perícia conta ×1,5 · item raro provável
      │     └→ N4 Chefe (30 min) "O Guardião de Pedra"   dificuldade 90 · recompensa: planta da Capela, 80 pedra, 60 ouro
      ├→ N3b Encontro (25 min) "Galeria Inundada"        dificuldade 50 · requer Guerreiro · 60 pedra, 35 ouro
      │     └→ N4 (mesmo chefe)
      └→ N3c Retorno seguro "Recuar com o que têm"       mantém o saque atual (ervas, 20 ouro)
N5 Retorno (20 min)
```

Postura Cautelosa escolhe N3c; Equilibrada N3b; Ousada N3a. O relatório cita quem decidiu e por quê.

`[v0.3]` Nesta versão o grafo marca ainda o desfecho do Desastre de cada nó com dificuldade (ferimento grave em N3a e N3b, captura no chefe), e a planta da Capela dá lugar a um item raro ([ADR 0018](docs/decisions/0018-expedicoes-mercado-mestres-e-cartas-na-v0.3.md), decisões 11 e 12). Se a equipe não tem Guerreiro, a Postura Equilibrada cai na opção da Cautelosa.

`[v0.3]` **O que a V3D-T3 mudou neste grafo ao implementá-lo** ([content-v0.3.md](docs/content-v0.3.md), seção 6): os quatro nós do caminho duram 45 minutos cada (três horas ao todo, a duração do catálogo); recuar não rende "ervas, 20 ouro" (a equipe volta com o que já tinha, e a trilha de entrada não rende nada); **as dificuldades do exemplo foram recalibradas**, porque com 60 e 50 nenhuma equipe de nível 2 falhava e o Corredor era o melhor caminho para todas: o Corredor das Inscrições pede 110 (perícia ×1,5: é de quem tem Arqueiro ou vai em três), a Galeria Inundada, 72, e o Guardião de Pedra, 92 (com 90 ninguém era capturado; pendência A-6). Vencido o guardião, a expedição revela o Pântano Nebuloso.

---

## Apêndice D — Heróis: traços e relíquias

**Traços (1–2 por herói):**

| Traço | Efeito |
|---|---|
| Corajoso | +10% em escolhas Ousadas; +20% de chance de ferimento |
| Prudente | +10% em escolhas Cautelosas; nunca cai em armadilhas simples |
| Ganancioso | +25% de saque; 10% de chance de evento negativo por nó |
| Carismático | Opções de negociação em cartas; heróis da Taverna 20% mais baratos |
| Devoto | Reduz efeitos de pragas e maldições; +5 moral do feudo |
| Veterano | +1 nível inicial; aura de comandante +5% |
| Leal | Nunca parte por falta de soldo |
| Rastreador | Revela 1 tile extra por expedição |

`[v0.3]` Os oito traços entram com os efeitos que a versão usa, em inteiros. A aura de comandante do Veterano fica para a versão dela. O hexágono extra do Rastreador chega na `[v0.5]` (§8.1). A leitura de cada um está no [ADR 0017](docs/decisions/0017-regras-da-v0.3-herois-taverna-e-soldo.md), "Os oito traços".

**Relíquias (Capela, `[v0.5]`):** Chifre dos Ancestrais (+10 moral do exército em batalha) · Coração de Carvalho (Serraria +15%) · Olho do Vigia (presságios com clareza de pelo menos Torre Nv3: parcial na tabela atual; preserva uma Torre melhor, sem aumentar a chance) · Selo do Rei Antigo (metade do ouro pedido pelas cartas da Coroa, `kingsTax` e `kingsCollector`; [ADR 0022](docs/decisions/0022-regras-da-v0.5.md), D-10) · Osso de Lobo (lobos −30% de ataque) · Lâmpada do Eremita (prazo de viagem/retorno das expedições −10%; ativar ou retirar ajusta só o restante do trecho em curso; espera da encruzilhada não muda) · Pedra de Sal (cap de comida +20%) · Manto do Inverno (lenha −50%). Trocar relíquias na Capela é livre, e a colocada passa a valer na próxima virada de dia de jogo (ADR 0022, D-8).

---

## Apêndice E — Presságios, Feitos e Crônica

**Presságios (exemplos por clareza):** "Corvos voam do norte em bandos: a Horda trará muitas feras." (Nv1) · "Os vigias contam cerca de trinta lobos rumando para o oeste do vale: ala esquerda, segunda noite." (Nv3) · "Um desertor desenha no chão: 24 cavaleiros negros, 30 esqueletos, 3 xamãs e o Senhor da Guerra no centro." (Nv5)

**Feitos (`[v0.4]` seis que pontuam; `[v0.6]` oito de coleção, zero ponto — [ADR 0023](docs/decisions/0023-regras-da-v0.6.md)):**
- *Que pontuam (25 pontos cada, anuais):* Primeiro Inverno (sobreviver ao cerco) · Muralha Intacta (Vitória Gloriosa) · Regicida da Horda (derrotar o Senhor da Guerra) · A Finta (vencer o cerco após mudar mais de 60% da formação em relação ao dia 6) · Sabotador (3 sabotagens em um ano) · Resgate (recuperar um herói capturado).
- *Coleção (sem pontos nem Legado):* Cartógrafo (todos os 37 hexágonos até o raio 3 explorados ou reivindicados, uma vez por partida) · Celeiro Cheio (fechar um ano inteiro sem fome nem frio) · Senhor Amado (moral ≥ 80 por 12 dias de jogo seguidos, da casa) · Rei de Ferro (vencer o cerco em Rei de Ferro) · Palavra Dada (3 cartas seguidas respondidas sem expirar, da casa) · Nenhum Passo Atrás (3 incursões repelidas seguidas, da casa) · Por Um Fio (rumor: vencer o cerco após perder uma ala) · Das Cinzas (rumor: vencer o cerco no ano seguinte a uma Queda). Outros quatro Feitos de longo prazo ficam para a v0.7.
- *Longos (`[v0.7]`, sem pontos nem Legado, um por partida, do Ano 2 em diante — [ADR 0029](docs/decisions/0029-academia-e-feitos-longos.md)):* Três Invernos (vencer três Cercos em anos seguidos) · Três Vezes de Pé (vencer depois de três Quedas; rumor até a segunda) · Contas Acertadas (derrubar o Senhor da Guerra que fez o feudo cair no ano anterior) · Cadeira Cativa (herói com cinco anos completos de casa) · Quem Ouve Lembra (doze histórias respondidas, Ecos ou vizinhos) · Palavra de Senhor (cinco Promessas cumpridas) · As Quatro Janelas (um ano inteiro com os quatro lugares da Academia ocupados; oculto enquanto faltarem lições) · Costume da Casa (um costume por quatro viradas).

**Crônica — modelos de frase (gerados por evento, com variações):** "No {dia}º dia da {estação}, {evento}." · Conclusão de obra: "Os pedreiros ergueram {edifício} ao {nível}º nível." · Incursão repelida: "{inimigos} vieram pelo {ala}; a {muralha/paliçada} resistiu e {comandante} liderou a resposta." · Encruzilhada: "{herói} escolheu {opção}; {consequência}." · Cerco: "A terceira onda rompeu o {ala}, mas {unidade} de {comandante} derrubou o Senhor da Guerra."

---

## Apêndice F — Glossário

| Termo | Significado |
|---|---|
| Ano | Ciclo completo de 4 estações; 7 dias reais no ritmo Normal |
| Dia de jogo | 2 h reais; momento das viradas discretas |
| Hora da Vigília | Horário local escolhido pelo jogador para o cerco e eventos fortes |
| Ameaça | Indicador 0–100 que gera incursões extras |
| Conselho | Sistema de cartas de dilema |
| Encruzilhada | Nó de expedição que aguarda decisão do jogador |
| Postura | Política padrão da expedição (Cautelosa, Equilibrada, Ousada) |
| Ala / Linha / Posto | Estrutura do Campo de Batalha (3 × 2 = 6 postos) |
| Conselho de Guerra | Prévia simulada da batalha |
| Horda | Inimigo do inverno; adapta-se à última formação vista |
| Finta | Usar uma formação-isca para induzir a Horda ao erro |
| Presságio | Informação parcial sobre as ondas do cerco |
| Plano de Batalha | Formação escolhida por onda, aplicada mesmo com o jogador ausente |
| Queda | Derrota no cerco; custo pesado, sem game over |
| Crônica | Log narrativo; a Crônica do Ano fecha o ciclo |
| Legado / Votos | Meta-progressão permanente / modificadores de dificuldade escolhidos |
| Semente | Valor que determina mapa, cartas elegíveis e Horda base |
| Conta anônima | Conta criada no primeiro clique, sem e-mail nem senha; vinculável depois |
| Código do Reino | Código de recuperação mostrado uma vez, usado para assumir a conta em outra máquina |
| Comando | Única forma de alterar o estado: validado e aplicado pelo servidor, idempotente por `commandId` |
| ViewState | Estado derivado e formatado que o servidor devolve para exibição; nunca contém a composição inimiga real |
| Temporada | Semana compartilhada com semente única e ranking, sem interação entre feudos |
