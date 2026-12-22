# Roadmap da v0.6 — "Histórias que voltam"

> **Versão 1.0 do plano, aprovada pelo autor em 2026-12-21** ([ADR 0023](decisions/0023-regras-da-v0.6.md)), sobre o `main` `7c1d3e08`: v0.5.0 publicada, estado
> **46**, protocolo **4**. Escopo: Fases **A a D** e o fechamento G; a Academia (E e F) é da
> **v0.7**. Nas decisões da §4 sem resposta própria vale a recomendada. "Proposta" marca regra, nome ou número que ainda não existe. Insumos em
> [planejamento-v0.6](planejamento-v0.6/): dois levantamentos técnicos, três desenhos, a direção
> visual e a [maquete](planejamento-v0.6/maquete/index.html). Regime, sentinelas e publicação: os
> do [roadmap da v0.5](roadmap-v0.5.md), §2.

## 0. O objetivo e o problema

Pedido do autor (2026-12-21): *"algo divertido e que faça o jogador querer sempre olhar e voltar
o jogo, independente se ele está a 1 dia ou a 20 dias no jogo"*, com *"elementos gráficos mais
trabalhados"*.

**O que foi medido** (bot `explorador`, 4 sementes, 3 visitas por dia, 20 dias; forma da curva,
não previsão de gente — [relatório 5](planejamento-v0.6/5-jornada-e-novidades.md)):

| No ritmo 3× | Medida |
| --- | --- |
| Cartas inéditas, dias 1 a 5 | 28 de 31 |
| Cartas inéditas, dias 11 a 20 | 6,5 de 64 (**10%**) |
| Objetivos | acabam por volta do dia 6 |
| Último destino novo | dia 7 |
| Onde está o jogador no dia 20 | Ano 9 (no 1×, Ano 3) |

O feudo continua movimentado; **falta novidade, não atividade**. E um feudo do dia 1 e um do dia
20 têm a mesma cara. A v0.6 ataca as duas coisas: **memória** (o jogo lembra do que você fez) e
**imagem** (o que você construiu aparece).

### Princípios

1. **Voltar por curiosidade, nunca por castigo.** Sem sequência diária, bônus por presença,
   recompensa que expira para pressionar, sorteio pago ou aviso novo por novidade. O limite de
   três avisos por hora fica. História importante espera o jogador.
2. **Cada visita termina com uma pergunta aberta**: "Rolf quer falar com você quando voltar."
3. **Uma linha nova fixa em Hoje, no máximo.** O resto mora na sua aba.
4. **A imagem informa** e o texto repete o que ela diz. O modo discreto some com toda a arte.
5. **Toda fase termina em algo que se vê e se usa**, e é publicada.

## 1. O que o jogador sente

| | Hoje | Com a v0.6 |
| --- | --- | --- |
| **Dia 1** | Tabelas e botões | Um feudo pequeno que cresce à vista, brasão próprio, o primeiro Feito em andamento |
| **Dia 7** | O mesmo Cerco de novo | Um rival com nome que lembra de você; o Renome do ano passado a bater |
| **Dia 20** | Nada inédito | Escolhas do Ano 1 que voltam, heróis com história, Oferenda, Promessa e pesquisas que mudam todo ano |

## 2. As fases

```text
v0.6: A Renome ─► B Rosto do feudo ─► C Memória ─► D Laços ─► G Fechamento
v0.7: E Academia ─► F Ano completo
```

| Fase | O que entrega | Estado | Tam. |
| --- | --- | --- | --- |
| **A. Renome** | Pontuação do ano ao vivo, copiar resultado, Cartógrafo, postos com nome, Oferenda; base visual, brasão do feudo e selos dos Feitos | 47 | G |
| **B. Rosto do feudo** | Panorama vivo, mapa ilustrado, retratos dos heróis, cartas com cena | — | G |
| **C. Memória** | Ecos (primeiro lote), rival com nome, Promessa do Ano, volta curta que conta algo | 48 | G |
| **D. Laços** | Laços e rixas entre heróis, segundo lote de Ecos, o ano em quatro quadros | 49 | G |
| **E. Academia** (v0.7) | Edifício, pesquisas de verão e inverno, agendamento | 50 | G |
| **F. Ano completo** (v0.7) | Pesquisas de primavera e outono, Tradição, Feitos de longo prazo, cena do Cerco | 51 | G |
| **G. Fechamento** | Bots, matriz, medição de anos longos, revisão de risco, documentos, 0.6.0 | — | M |

**Por que esta ordem.** A Fase A é a escolhida pelo autor. A B vem logo depois porque o panorama
é o que mais muda a primeira impressão e não toca regra. C e D atacam o vazio medido do dia 8 em
diante. A Academia ficou para a v0.7 por decisão do autor: é a mecânica mais cara e quase
nada muda no dia 1. O desenho das fases E e F fica aqui como ponto de partida.

## 3. Já decidido pelo autor (2026-12-21)

- Foco: diversão rápida primeiro, depois Academia e Feitos completos.
- A primeira fase tem as quatro entregas: pontuação ao vivo, copiar resultado, Cartógrafo com
  postos batizados, Oferenda no Santuário.
- Cópia externa de backup: agora não.
- **Visual:** o estilo da maquete é o do jogo, com movimento leve só no panorama (E-3, E-4, E-5).
- **Tamanho:** Fases A a D nesta versão; Academia na v0.7 (E-2).
- **Pontos:** só as 12 primeiras expedições do ano pontuam (E-6).
- **Começar a Fase A**, com a recomendação valendo no que não foi comentado (E-1). Publicar cada
  fase continua pedindo autorização.
- Novidades, profundidade e gráficos mais trabalhados, para o dia 1 e o dia 20.

## 4. Decisões do autor

Respondidas em 2026-12-21: E-1 a E-6 pelo autor (§3); nas demais vale a recomendada, até ele dizer
outra coisa.

| # | Pergunta | Recomendação |
| --- | --- | --- |
| E-1 | Manter o regime da v0.5 e "sem resposta vale a recomendada"? | Sim. |
| E-2 | Escopo e ordem da §2. | A → G, com corte possível depois da D. |
| E-3 | O estilo da maquete é o do jogo? | Sim: vetor em camadas, luz única, arco. A pintura por IA fica só na página de apresentação. |
| E-4 | Movimento leve no panorama (muda o GDD §13.7, que diz zero por padrão)? | Sim, só ali, desligável, nenhum no discreto nem com movimento reduzido. |
| E-5 | O modo discreto esconde toda a arte? | Sim; hoje ele não muda as abas. |
| E-6 | Pontos de expedição. Cada uma vale 5 e a Patrulha é curta: 36 dão 180, mais que os 100 da Vitória (com o Feito Primeiro Inverno, 125). | Só as 12 primeiras do ano pontuam. A Crônica continua dizendo quantas foram. Entra pelo ano de regra (§5.3). |
| E-7 | Cartógrafo e Feitos novos dão pontos? | **Não.** Só os seis atuais pontuam; os novos são coleção e Crônica. Evita inflar pontuação, Legado e ranking. |
| E-8 | Quantos Feitos? O GDD anuncia 30 e só define **10**, seis já no jogo. | 18: os dez do GDD e oito novos ([relatório 4](planejamento-v0.6/4-desenho-academia-feitos.md)). |
| E-9 | Oferenda: bênçãos da Semente (comida ×11/10), da Estrada (soldo −20%) e da Vigília (+5 de moral no Cerco). | Aprovar para medir. Reduzir a que subir a Vitória em mais de 5 pontos percentuais. **Medido e refeito** ([medição](oferenda-v0.6-medicao.md)): comida ×21/20, soldo ×1/2, ataque ×21/20 no Cerco, com metade do custo. |
| E-10 | Oferenda: quando abre e se repete. | Com o Santuário avistado; nunca a mesma bênção em dois anos seguidos. |
| E-11 | Nome do posto na Temporada, cujas Crônicas outros leem, sem moderação (D-29). | O nome aparece só para o dono; na Crônica de terceiros vai o terreno. |
| E-12 | Ecos: quantos textos o autor topa ler? | 24, em dois lotes de 12. |
| E-13 | O rival muda a Horda ou é só história? | Só história nesta versão; temperamento depois de medir. |
| E-14 | Laços têm efeito? | Pequeno e visível, no máximo um por herói. |
| E-15 | Cartas de história têm prazo? | Não expiram, e não ocupam as duas vagas da mesa. |
| E-16 | Academia: onde abre? No Salão 6 do GDD, 0 de 50 Regulares chegam lá no Ano 1 do 3×. | Salão 3. Níveis 1 e 2 na Fase E; o 3 só na F, quando tiver função. |
| E-17 | Quanto dura uma pesquisa? | Um ano; o Nv3 guarda uma Tradição, que passa de ano. |
| E-18 | O GDD multiplica o Legado pela dificuldade e o jogo não. | Corrigir o GDD agora. |
| E-19 | O mistério do Sino Submerso (várias pistas, três finais). | v0.7: é o melhor motivo para o dia 20 e o mais caro. |

## 5. Contratos transversais

### 5.1 Estado (uma versão por fase publicada)

| Versão | Forma nova (nomes propostos) |
| --- | --- |
| 47 | `rules: { renown: ano }` (§5.3); `map.outposts[].name`; `offering: { year, blessingId, activeFromMs, previousId } \| null`; em `stats`, com prefixo que a virada **não** apaga: recorde de Renome da partida (nasce do último ano fechado), Feitos da casa e sequências. |
| 48 | `rules.memory`; escolhas marcadas `{ id, year }` (hoje `council.flags` só guarda `true`); fila limitada de cartas de história com identidade, consumo e ordem fixa; `horde.warlord`; `promise`. |
| 49 | `guild.bonds`. Os quadros do ano **não** vão no estado: saem em evento de fim de estação, só com dado público. |
| 50 | `rules.academy`; `buildings.academy`; `research` com ativa, agendada e em vigor. |
| 51 | Tradição e sequências dos Feitos de vários anos. |

Cada passo segue a receita do README do motor: não importa `content`, não sorteia, não emite.

### 5.2 Regras que evitam retrabalho

- **Protocolo 4, por adição.** Carta de história **não** ganha `kind` novo em `pendingDecisions`
  (subiria o protocolo): sai em campo próprio da visão, como os Votos.
- **Uma conta só.** `endYear` e a visão usam a mesma função pura de pontuação, com teste de
  paridade. A visão nunca soma um Feito que o jogador ainda não pode saber: 25 pontos a mais
  denunciam o segredo, mesmo sem o nome. A paridade é sobre o **mesmo estado antes do fecho**:
  recrutas e Mestres que chegam no instante da virada entram antes de `endYear`.
- **Feito tem contrato.** Cada um diz se é do ano ou da casa, o gatilho, a chave e o que fazer com
  partida migrada. Os seis que pontuam ficam numa lista própria, usada por `endYear` e pelo
  ranking; os demais saem em evento próprio, sem mexer no CSV nem no schema estrito de `yearEnded`.
- **Recibo antigo** não tem os campos novos: toda adição à visão tolera ausência, com teste de
  reenvio de ordem gravada antes da migração.
- **Modificador entra como fração antes do piso da taxa**, nunca sobre ganho já arredondado, e
  toda fonte nova (Oferenda, pesquisa) prova `advanceTo(t2)` ≡ `advanceTo(t1)` + `advanceTo(t2)`.
- **Sorteio** só em evento marcado, em fluxo próprio. O rosto do herói sai da semente e do
  identificador, calculado na visão, sem sorteio nem estado.
- **Decisões espaçadas.** Votos na virada, Promessa na primavera, Oferenda depois dos Votos,
  Academia ao longo do ano. Depois de uma ausência longa, **no máximo dois pedidos por visita**,
  nesta ordem: o que expira, história, o resto; os outros ficam na sua aba, sem alerta.
- **Texto livre** (nome de posto): 1 a 24 caracteres, letras, números, espaço, hífen e apóstrofo;
  sem controle nem marca de direção; escapado no Markdown da Crônica. O evento guarda a
  **referência** ao posto, não o nome dentro da frase: a Crônica do dono mostra o nome, a de
  terceiros mostra o terreno, inclusive nos Ecos que citam postos.

### 5.3 Regra nova vale a partir de um ano

A janela de fim de semana sozinha não basta: o job horário tem orçamento, pula partida travada e
pode falhar, e uma partida atrasada fecharia o Ano 1 depois do deploy com outra conta. O ranking lê
a pontuação gravada, e o Legado já teria sido creditado. Por isso:

- Toda regra que muda **pontuação, força ou o sorteio do Conselho** olha `rules.<fase>`, o primeiro
  ano em que ela vale. Partida nova: 1. Partida migrada: **o ano seguinte** ao corrente.
- Ninguém muda de regra no meio do ano, na Temporada ou no feudo pessoal. Resultado já gravado
  nunca é recalculado.
- Publicação dessas fases **de quarta a domingo às 20:00 de Brasília**, com a entrada da Temporada
  já encerrada: toda a semana corrente termina na regra velha e a seguinte começa toda na nova.
  Se a CI atrasar e passar disso, espera a quarta.
- Teste obrigatório: dois participantes da mesma Temporada atravessam o deploy, um fechado antes e
  outro atrasado, e recebem a mesma conta.
- Fase só visual publica em qualquer dia.

### 5.4 Arte no app

- SVG escrito à mão, **sem dependência nova**, sem `style` nem script embutido (CSP). Cores em
  `theme/themes.css` como variáveis, classes no SVG; os três temas, contraste ≥ 4,5:1 no texto.
- **Teto de peso** (comprimido): +60 KB na v0.6 inteira, carregado por aba. Base de hoje: cerca de
  146 KB de JS. A letra Fraunces (67 KB) já está no repositório e, se entrar, é à parte e adiada.
- O panorama tem até 3.100 formas: refaz só quando estação, hora, situação ou nível mudar,
  **nunca no tique do relógio**.
- A cena mostra a hora do relógio do jogador, como enfeite: no 3× o dia de jogo dura 40 minutos.
- Arte é decorativa para leitor de tela (`aria-hidden`), com a mesma informação em texto.
- A maquete é referência de estilo, não código de produção: usa estilo embutido e cor calculada.

### 5.5 Contrato da Fase C (estado 48)

- **Memória.** `content/stories.ts`: `choiceMarks` diz quais opções são lembradas (fora do catálogo de
  cartas, cuja ordem faz parte do sorteio) e `stories` traz os Ecos, com uma leitura por marca.
  O motor grava a marca com o ano (`council.marks`) desde a atualização; as histórias só chegam a
  partir de `rules.memory`, uma por vez, na virada do dia, com `maxOpen` e `intervalDays`.
- **Sem sorteio.** A história é a da escolha mais antiga, na ordem do conteúdo. Não toca o fluxo do
  Conselho nem as duas vagas, não expira e acontece uma vez por partida.
- **Nunca castiga.** O tipo só permite ganho; o preço está à vista e há sempre uma opção sem custo.
- **Rival.** Nome, brasão e fala saem da fundação e da geração. Nada dele entra na Horda, e a Horda
  nada lê dele. O nome aparece esteja ou não o Senhor da Guerra nas ondas: não é presságio.
- **Promessa.** Lê contas do ano que já existem; não dá ponto, recurso nem Legado.
- **Visão, por adição:** `council.stories`, `remembered` na opção, `warlord` e `promise`. Ordens novas:
  `answerStory` e `makePromise`.

### 5.6 Contrato da Fase D (estado 49)

- **Laços.** Três expedições completas juntos fazem nascer uma história, uma por vez: amizade se a
  última correu bem, rixa se houve Revés ou Desastre. Sem sorteio e sem prazo; ausência não desfaz.
  Companheiros somam 5% ao poder e rivais ganham 25% mais experiência, só na mesma equipe. Um laço
  por herói; ele acaba quando um dos dois deixa o feudo.
- **Ano da regra.** A convivência conta desde a atualização; a história e o efeito, a partir de
  `rules.bonds`.
- **Marcas com nome.** `council.marks[].names` guarda de quem a lembrança fala. Além das cartas, deixam
  marca a decisão sobre dois heróis, o desfecho do Cerco e o primeiro posto (`MARK_SOURCES`). O nome
  do posto só sai no texto da visão do dono, nunca na Crônica (E-11).
- **Visão, por adição:** `guild.bondMoment`, `heroes[].bond` e `available[].pairFit`. Ordem: `answerBond`.

## 6. Tarefas

Tamanhos: P até meio dia de agente, M um dia, G mais de um. Toda mecânica traz dado em `content`,
recusa legível, evento na Crônica, explicação na visão e teste.

### Fase A — Renome (estado 47)

| Tarefa | Entrega | Arquivos principais | Testes | Pronto quando |
| --- | --- | --- | --- | --- |
| **V6A-T0** Preparo (P) | CHANGELOG da 0.5.0 com data e SHA; `CLAUDE.md` atual, considerando o PR #10; medição inicial da §7; o job de deploy tenta de outra máquina quando a primeira não alcança o servidor (aconteceu em 14 e 21/12). | `ci.yml`, documentos, `deploy/analytics` | deploy de ensaio | Nada diz "em andamento" sobre a v0.5, e há linha de base para comparar. |
| **V6A-T1** Conta do ano e estado 47 (G) | Função pura compartilhada; teto de expedições (E-6); `yearProgress` na visão com parcelas e um próximo Feito. Linha em Hoje: "Renome do Ano 2: 87. O ano passado fechou em 214"; parcelas recolhidas no Reino; recorde da partida. Passo 46→47 com toda a forma da fase. Diz "até aqui", nunca "se fechasse hoje". | `engine/{yearEnd,yearStats,view,types}.ts`, `content/{balance,feats}.ts`, `protocol/view.ts`, `web/tabs/{Today,Kingdom}.tsx` | paridade, 11/12/13 envios, visão igual quando só o oculto difere, golden da visão, `contentHash`, `view`, `protocol`, `tabs`, `vows`, e2e | A conta ao vivo no último instante é a do fecho. |
| **V6A-T2** Copiar resultado (M) | Texto com pontos, Cerco, Feitos, Votos e link com semente, ritmo, dificuldade e cenário; quem recebe confirma, com aviso de que aceitar arquiva o feudo atual. Na Temporada, sem semente antes do fecho; depois dele, a do resumo da Temporada, porque a visão nunca a traz. | `web` `YearChronicle`, `router`, `Welcome`, paleta; `leaderboard` se faltar dado | `router`, `season`, e2e `19-semente`, `22-temporada` | O link abre a mesma prova; trocar de feudo não mistura os dados. |
| **V6A-T3** Feitos à vista (G, em dois commits) | Primeiro os quatro do GDD: Cartógrafo (raio 3, 37 hexágonos, uma vez por partida), Celeiro Cheio, Senhor Amado, Rei de Ferro. Depois: Palavra Dada, Nenhum Passo Atrás, Por Um Fio, Das Cinzas. Progresso, até três em destaque, aviso na hora. Zero ponto (E-7). | `content/feats.ts`, `engine/{yearEnd,yearStats,moraleTurn}.ts`, `mapView` | `yearEnd`, `hexmap`, ranking conta só os seis, `landing/page` | "Terras conhecidas: 14 de 37" no Mapa e o Feito sai no momento certo. |
| **V6A-T4** Postos com nome (M) | Ordem `nameOutpost`, três sugestões ou texto; nome no mapa, risco, dano e reparo; terceiros veem o terreno. | `engine/outposts*`, `server/games/chronicle.ts`, Mapa | injeção de Markdown, Crônica de terceiro | Crônica antiga não muda. |
| **V6A-T5** Oferenda (G) | Três bênçãos, custo por nível do Salão, ano conferido na ordem, uma por ano, sem repetir a anterior, vale na próxima virada de dia. Recusa a compra que não teria um dia útil até a virada do ano. | novos `offerings.ts`, `offeringOrders.ts`; `economy`, `advance`, `battle`, Mapa | divisão exata, virada, ordem preparada no ano velho, duas abas | Medida com bot que oferece, em cada bênção contra nenhuma: nenhuma domina nas três dificuldades (E-9). |
| **V6A-T6** Base visual, brasão e selos (G) | Variáveis de cor nos três temas, molde do arco, chave de movimento e modo discreto sem arte. Brasão **calculado no servidor** a partir do instante da fundação e enviado já como peças: é próprio de cada feudo e não toca a semente da Temporada; selo de cada Feito, em metal ou a seco; tudo some no discreto. | `web` novos `art/`, Reino, Crônica, cabeçalho | `theme`, `bundle`, capturas nos três temas e 390 px | Dois feudos têm brasões diferentes. |

### Fase B — Rosto do feudo (sem estado)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6B-T1** Contrato da arte (M) | Campos que faltam na visão: nível de **todo** edifício (hoje obra no máximo ou em andamento fica fora de `available`), classe e traços por id, aparência fixa do herói, tema público da carta, sem id que entregue a história. Luz por hora. | tolera ausência; tema não denuncia carta futura; contraste, CSP, peso por aba |
| **V6B-T2** Panorama (G) | Quatro estações, quatro horas, paz, fome e Cerco, portes pelo nível real dos edifícios, postos e danos à vista; recolhível e lembrado; versão baixa em Hoje. | não refaz no tique; capturas das combinações principais |
| **V6B-T3** Mapa ilustrado (M) | Explorado é pintado, avistado é traço, desconhecido é névoa; posto, dano e equipe a caminho. | névoa: o desenho não revela mais que a visão; teclado intacto; e2e `20`, `21` |
| **V6B-T4** Retratos (M) | Peças por classe, traço, ferimento e aparência definida no servidor; sem deduzir gênero pelo nome. | mesmo herói, mesmo rosto em qualquer navegador |
| **V6B-T5** Cartas com cena (M) | Moldura, lacre e oito cenas ao todo, uma por tema (não por carta), carregadas sob demanda; miniaturas das obras. | carta sem tema cai na moldura simples; 390 px |
| **V6B-T6** Página de apresentação (P) | Capturas e textos refeitos. | `page`, smoke |

### Fase C — Memória (estado 48)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6C-T1** Motor dos Ecos (G) | Escolha marcada com o ano; eco usado uma vez; escolha anterior à migração não vira eco; requisito "anos desde a escolha"; carta de história sem prazo, fora das duas vagas. | névoa dos marcadores; replay; partida migrada sem marcador não quebra |
| **V6C-T2** Ecos, lote 1 (M) | 12 cartas que citam uma decisão antiga e mudam conforme ela; aviso de que o conselho vai lembrar, sem dizer como. O eco nunca castiga de surpresa. | cobertura do Conselho; leitura do autor (D-30) |
| **V6C-T3** O rival (M) | O Senhor da Guerra ganha nome, brasão e fala; se vence ou escapa, volta citando o último Cerco; se cai, vem sucessor. Só história (E-13). | números do Cerco idênticos aos de antes |
| **V6C-T4** Promessa do Ano (M) | Na primavera, uma de três ambições; progresso no Renome; cumprida, dá título e frase na Crônica. Não cumprir não custa nada. | não confunde com Votos nem Feitos na tela |
| **V6C-T5** Primeira hora e volta curta (P) | Cena curta na fundação (no 1× a primeira carta só chega às 8 h) e, em ausência de menos de 4 h, uma linha do que houve e outra do que vem. | `returnReport`, e2e de retorno |

### Fase D — Laços (estado 49)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6D-T1** Laços e rixas (G) | Jornadas juntas somam convivência; em marcos, o jogador reconcilia, separa ou deixa disputar; efeito pequeno, um por herói. Ausência nunca desfaz laço. | divisão exata, herói que parte ou morre, previsão não revela marco |
| **V6D-T2** Ecos, lote 2 (M) | Mais 12, incluindo os que citam herói, laço, posto pelo nome e rival. | cobertura |
| **V6D-T3** O ano em quatro quadros (M) | O feudo no fim de cada estação, na Crônica do Ano. Evento de fim de estação grava só o que já era público; ano anterior à fase fica em texto. | tamanho do dado gravado |

### Fase E — Academia, primeiras lições (v0.7; estado 50)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6E-T1** Edifício (M) | Salão 3, níveis 1 e 2, pelo caminho da Capela. | `migrations`, `fixtures`, planejadas |
| **V6E-T2** Pesquisa (G) | Uma por estação entre três; 6 h de jogo, 4 h no Nv2; vaga própria; a próxima pode ser agendada; cancelar em curso devolve 80%; conclui mesmo se a estação virar; vale até a mesma estação voltar. | viradas, exclusão, replay, `nextPollMs` |
| **V6E-T3** Verão e inverno (G) | Seis pesquisas sem comida nem combate. A tela diz o que mudou ("+210 de madeira nesta estação"). | divisão exata com Oferenda, relíquia e posto juntos |

### Fase F — Ano completo (v0.7; estado 51)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6F-T1** Primavera e outono (G) | Seis pesquisas de comida e combate, cada uma medida contra "sem pesquisa". | matriz por opção; nenhuma acima de ~60% de escolha em todos os ritmos |
| **V6F-T2** Tradição e Feitos de longo prazo (M) | Nv3; Três Invernos, Relicário, Todos os Juramentos, Três Escolas. | anos longos |
| **V6F-T3** Cena do Cerco (G) | Três alas, brechas e a onda atual, só com o que a visão já mostra. | névoa; relatório sem mudança |

### Fase G — Fechamento

- **Em toda fase com regra (A, C e D), antes de publicar:** pelo menos um bot usa a mecânica
  nova, experimento de cada opção contra nenhuma e revisão independente do risco.
- **V6G-T1** Todos os perfis usam Oferenda e Promessa e mais de dois exploram; matriz remedida; **rodada nova de nove anos no 3×**, que hoje não existe (a matriz para no Ano 3).
- **V6G-T2** GDD, arquitetura, READMEs, aceite, roteiro de 15 minutos, versão 0.6.0. Tag do autor.

## 7. Como saber se funcionou

Só com o que o servidor já guarda, sempre agregado, sem medição nova de pessoa:

| Medida | Hoje | Meta |
| --- | --- | --- |
| Cartas inéditas ou com **decisão** mudada pela memória (texto trocado não conta), dias 11 a 20, 3× (bot) | 10% | ≥ 30% |
| Ecos respondidos contra deixados na fila | não existe | a maioria respondida; fila parada é sinal de cansaço |
| Contas com alguma ordem nos dias 1, 3, 7, 14 e 20 | medir antes da Fase A | subir |
| Partidas que chegam aos Anos 2, 4 e 6 | medir antes da Fase A | subir |
| Sessões por dia | medir antes da Fase A | **alerta**, não meta: se subir sem permanência, o jogo está cobrando presença |

**Medido em 2026-12-21, com os robôs e os 24 Ecos** (3×, 20 dias, 5 sementes por perfil): nos dias 1 a 10,
58% do que chega é novo (antes, 51%); nos dias 11 a 20, **8%** (antes, 5%). **A meta de 30% não foi
alcançada.** Uma partida vive 13 a 17 das 24 histórias, e elas acabam por volta do dia 12, porque a
espera máxima é de três anos de jogo. Espaçar mais só muda o dia em que acabam. O que falta é conteúdo
que se renove: é o argumento para o mistério de vários anos e as pesquisas da v0.7.

Com poucas contas, os números servem de sinal, não de prova. O aceite é o autor e outras pessoas
jogando.

## 8. Riscos

| Risco | Redução |
| --- | --- |
| Versão grande demais | Corte previsto depois da D; cada fase se publica sozinha. |
| Hoje vira painel de cobranças | Uma linha fixa; decisões espaçadas; três Feitos em destaque. |
| Arte pesada ou feia no celular | Teto de peso, carga por aba, capturas em 390 px revisadas antes de publicar. |
| Texto demais para o autor ler | 24 Ecos em dois lotes; nada de texto novo sem leitura por amostra. |
| Efeitos somados mudam conforme a hora em que se abre o jogo | Propriedade de divisão exata com todas as fontes juntas. |
| Oferenda ou pesquisa vira resposta única | Medir cada opção contra nenhuma; refazer o trio dominante. |
| Regra nova no meio da Temporada | Ano de regra por partida e janela de quarta a domingo (§5.3). |
| Desenho entrega segredo do mapa ou da Horda | A arte só lê a visão; teste de visão igual quando só o oculto difere. |
| Arte trava no app por CSP ou estilo embutido | Base visual na V6A-T6, antes de qualquer cena. |

## 9. Fora da v0.6

Academia, Tradição, Feitos de longo prazo e cena do Cerco (v0.7, Fases E e F); mistério do Sino Submerso e coleção de curiosidades (v0.7); aposentadoria de heróis, anos marcados,
casas vizinhas e livro da linhagem (candidatos à v0.7); temperamento do rival na Horda; Necromante,
Caçada ao Dragão, plantas, Inverno longo; cenários e classes pelo Legado; som, inglês, auditoria
completa de acessibilidade; cópia externa de backup (decisão de 2026-12-21); interação entre feudos.
O GDD §16 chama a v0.6 de "Polimento": corrigir ao aprovar este plano.

## 10. Registro de execução

| Tarefa | Data | Commit | Agente | Resultado |
| --- | --- | --- | --- | --- |
| V6A-T0 | 2026-12-21 | este commit | Claude Opus 5.5 | CHANGELOG da 0.5.0 fechado; GDD alinhado ao ADR 0023; deploy da CI passa por até três máquinas (`scripts/deploy-coolify.sh`). **Não verificado:** o deploy novo, que só roda no `main`; a medição inicial da §7, ainda por fazer; `CLAUDE.md`, que espera a decisão do autor sobre o PR #10. |
| V6A-T1 | 2026-12-21 | este commit | Codex (gpt-6.3-astra) + Claude (revisão e verificação) | Estado **47** com a forma da fase (`rules`, `offering`, nome do posto, recorde), conta pura única em `yearScore.ts`, teto de 12 expedições pelo ano de regra, `yearProgress` opcional no protocolo 4, linha em Hoje e parcelas no Reino. Ranking conta só os seis Feitos que pontuam. Goldens: 71 retratos v47 novos, v46 congelados, visões só com `yearProgress` a mais. **Verificado:** `typecheck`, 316 focados, `test:guards` (959), 499 de migração filtrados, integrações `seasons` (19, com partida atrasada na mesma Temporada), `leaderboard` (4), `games-migration` (110) e `games` (122), e2e `15-reino` e `18-ano-2` (4). **Não verificado:** `migrations.test.ts` inteiro, matriz, `verify:fast`, CI. |
| V6A-T6 | 2026-12-21 | `c01b8b54` a `6fdada22` e ajuste do brasão | Claude Opus 5.5 + Claude (revisão) | Variáveis `--vscode-art-*` nos três temas, arco, 14 selos e um de reserva, brasão entre 1.500, modo discreto sem arte. +9,7 KB comprimidos. Na revisão o brasão deixou de sair da semente (igual para a Temporada inteira) e passou a sair da fundação. **Verificado:** `typecheck`, `test:guards`, integração `seasons`, 49 e2e, contraste e 390 px nos três temas; capturas olhadas. **Não verificado:** Firefox, Safari, celular real, leitor de tela, capturas da página de apresentação, que ficaram velhas. |
| V6A-T3 | 2026-12-21 | commit da trilha e a junção | Codex (gpt-6.3-astra) + Gemini 4 Neon + Claude (revisão e junção) | Oito Feitos novos, sem pontos, com evento `featEarned`, progresso, até três destaques e rumores escondidos até a condição começar. O catálogo da visão alimenta os selos na Crônica do Ano e no Reino. Defeito achado no caminho: ano aberto com fome vinda da virada podia dar Celeiro Cheio. Golden do Cerco por dificuldade: só o evento de Rei de Ferro. **Verificado:** `typecheck`, 1.033 focados depois da junção, integrações `chronicleYear` e `leaderboard` (11) e `games-migration` (110), e2e `15-reino`, `20-mapa` e `23-arte` (três temas, 1280 e 390 px, normal e discreto), capturas olhadas. **Não verificado:** `migrations.test.ts` inteiro, matriz, CI. |
| V6A-T2 | 2026-12-21 | `8a472007` | Claude Sonnet 5.5 + Claude (revisão) | Texto do ano com link que leva semente, ritmo, dificuldade e cenário; `me.yearResult` privado no ranking; cópia presa à partida. O rótulo do Cerco sai da Crônica em Markdown e some se ela mudar de forma. **Verificado:** `typecheck`, 898 unitários do app, integrações `leaderboard` e `seasons`, e2e `19`, `22` e `24-resultado-do-ano`, capturas olhadas. **Não verificado:** área de transferência fora do Chromium. |
| V6A-T4/T5 | 2026-12-21 | commit da trilha e a junção | Codex (gpt-6.3-astra) + Gemini 4 Neon + Claude (revisão, medição e refeito) | Postos com nome (só do dono; a Crônica guarda o nome da época) e Oferenda. A primeira calibração foi reprovada na medição e refeita. Onda do Cerco exatamente na virada passa a lutar antes do fecho do ano. **Verificado depois da junção:** `typecheck`, `test:guards` (967), 6.757 unitários de motor, app, servidor e protocolo, integrações `offerings`, `leaderboard`, `seasons` e `chronicleYear` (34), e2e `21`, `22`, `24` e `25`. **Não verificado:** `migrations.test.ts` inteiro e matriz, que ficam na CI. |
| V6B-T1 | 2026-12-21 | este commit | Claude Sonnet 5.5 + Claude (revisão) | Visão com o nível de todo edifício, classe e traços por id, rosto fixo do herói (sai do instante da fundação, nunca da semente) e um de oito temas públicos por carta e por encruzilhada. Tudo opcional no protocolo 4; estado segue 47. Taverna e herói a caminho não têm rosto: o id definitivo só nasce na contratação. **Verificado:** `typecheck`, `test:guards` (968), unitários do app, integrações focadas de partidas, migração, Temporada e ranking; temas lidos carta a carta. **Não verificado:** e2e, matriz. |
| V6B-T2 | 2026-12-21 | `8166bba3` e a junção | Claude Opus 5.5 + Claude (revisão) | Panorama no Feudo e, baixo, em Hoje: quatro estações, quatro horas, paz, fome e Cerco, porte pelo nível real, danos e postos. Recolhível, com opção de movimento, baixado sob demanda; 21,9 KB dos 60 KB. A chave da cena não muda no tique (e2e). **Verificado:** `typecheck`, unitários do app, `test:guards`, e2e `05`, `15`, `23`, `24`, `26`, capturas olhadas. **Não verificado:** estações dentro do jogo além da primavera; celular real; outros navegadores. |
| V6B-T4 | 2026-12-21 | a junção | Claude Opus 5.5 + Claude (revisão) | Retrato por peças, classe, traço e ferimento na Guilda, Taverna e expedições; silhueta sem `look`; aparência em texto; 9 KB. **Verificado:** `typecheck`, unitários do app, e2e `09` e `27`, folha de 48 rostos e telas olhadas. **Não verificado:** outros navegadores, celular real; herói a caminho e ferimento só em teste. |
| V6B-T3 | 2026-12-21 | a junção | Claude Opus 5.5 + Claude (revisão) | Mapa como carta medieval: explorado pintado, avistado a tinta, desconhecido em névoa; postos, ameaças e quem está na estrada; grade simples no modo discreto; 11,5 KB. O desconhecido só recebe a posição, com teste de DOM idêntico. **Verificado:** `typecheck`, unitários do app, `test:guards`, e2e `20`, `21`, `25` e `26`, capturas olhadas. **Não verificado:** Fortaleza, acampamento e tropa na estrada dentro do jogo; outros navegadores. A visão não diz se a expedição já volta. |
| V6B-T5 | 2026-12-21 | a junção | Claude Opus 5.5 + Claude (revisão) | Moldura, lacre e oito cenas por tema nas cartas e na encruzilhada, na estação do feudo; miniaturas dos edifícios nas obras a partir de 420 px. Cada cena baixa sozinha. **Verificado:** `typecheck`, unitários do app, e2e das cartas e das telas vizinhas, contraste, capturas olhadas. **Não verificado:** encruzilhadas além da Floresta Antiga; outros navegadores. Miniatura não acompanha o nível do edifício. |
| V6B-T6 | 2026-12-21 | a junção | Claude Opus 5.5 + Claude (revisão) | Página de apresentação com 16 capturas novas e textos relidos. Só vai ao ar com as Fases A e B. **Verificado:** `typecheck`, 123 unitários da landing, 39 cenários de tela, `landing-smoke.sh` na imagem local, capturas olhadas. **Não verificado:** outros navegadores, celular real, leitor de tela. As imagens somam 815 KB no computador ao descer a página toda (antes, 285), carregadas sob demanda. |
| V6B (revisão) | 2026-12-21 | este | Codex gpt-6.3-astra + Claude | Revisão independente: nada bloqueia. Corrigidos a seta da equipe que volta (`returning` na visão), o mapa que baixava o panorama, os ids repetidos entre desenhos do mesmo tema e a frase do link da Temporada na página. **Fica como está:** o app antigo, sem rede e no meio do deploy, descarta o cache que gravou com campos novos. |
| V6C-T3 a T5 (telas) | 2026-12-21 | este commit | Claude Opus 5.6 | Lembranças na aba Conselho, na árvore e em Hoje; marca de escolha lembrada (a frase vem na visão); rival com estandarte no Exército; promessa em Hoje, na paleta e no Reino; volta curta; cena da fundação. +4 KB comprimidos. **Verificado:** `typecheck`, unitários do app com `bundle`, e2e `01` a `03`, `05`, `07`, `09`, `15`, `16`, `23`, `25`, `26`, `28` e `29` (os 4 cenários que falharam na primeira volta passaram repetidos), contraste, 390 px, capturas olhadas. **Não verificado:** histórias reais (o catálogo está vazio aqui; o e2e usa duas de teste), demais e2e, outros navegadores, leitor de tela. |
| V6C-T0 (S-1, M-1) | 2026-12-21 | c62554be, c57bc999 | Claude Opus 5.6 | Semente de Temporada nova com SHA-256 por assunto, sem mudar estado nem partida em curso; Mestre à porta entra quando a vaga abre, do ano da regra em diante. **Verificado:** unitários, integração `seasons`, revisão do Codex. **Não verificado:** previsão de um único fluxo pelo que se vê dele. |
| V6C-T1 | 2026-12-21 | 08a0ba2b, 59df5905, 82269590 | Claude Opus 5.6, Claude Sonnet; revisão do Codex | Estado 48: marcas com ano, histórias sem prazo e fora das vagas, sem sorteio; retratos e goldens só com campos novos. **Verificado:** `test:guards`, motor inteiro, `migrations` (42 min; os 4 casos corrigidos refeitos), `games-migration`. |
| V6C-T2 | 2026-12-21 | 0e5eee90, 4d8f287a | Claude Opus 5.6 | 12 Ecos, 29 leituras, três cadeias; uma história a cada 14 dias. **Verificado:** todas as opções respondidas no motor; quatro anos com os robôs, sem ordem recusada; Quedas iguais com e sem a fase (22 e 21 em 42 anos). **Falta:** leitura do autor. |
| V6C-T3 a T5 | 2026-12-21 | c35e16eb, ca6b25c7 | Claude Opus 5.6 | Lembranças em folha azul, rival no Exército, Promessa em Hoje e no Reino, volta curta e cena da fundação; metas da Promessa medidas. **Verificado:** unitários do app, 124 e2e, capturas olhadas; +4 KB. **Não verificado:** outros navegadores, celular real, leitor de tela. |
| V6D-T1 e T3 (telas) | 2026-12-21 | `v6d-ui` | Claude Opus | História entre dois heróis na Guilda, em Hoje, na árvore e na paleta; selo do laço na ficha; dupla na conta da equipe; o ano em quatro quadros, com `portraits` opcional na Crônica por ano e na da Temporada. +2,4 KB comprimidos. **Verificado:** `typecheck`, 2.510 unitários do app com `bundle`, integração `chronicleYear` e `leaderboard` (11), e2e `07`, `09`, `15`, `27`, `29` e `30`, três temas em 1280 e 390 px, capturas olhadas. `test:guards` só com as falhas que já vinham da base. **Não verificado:** Firefox, Safari, celular real, leitor de tela, quadros na Crônica de outro feudo dentro do navegador. |
| V6D-T1 | 2026-12-21 | 8eb348bc, e4332a72 | Claude Opus 5.6; revisão do Codex | Estado 49: convivência, história entre dois heróis, companheiros e rivais; marcas com nome, também do Cerco e do posto. **Verificado:** unitários, divisão exata, robôs decidindo (2 ou 3 histórias por partida, a primeira no Ano 2), quatro achados da revisão corrigidos. |
| V6D-T2 | 2026-12-21 | 4840ef64 | Claude Opus 5.6 | Mais 12 Ecos (24 ao todo, 56 leituras, 146 opções), com heróis, rival e postos; no máximo um por estação. **Verificado:** todas as opções respondidas no motor, sem marcador solto. **Falta:** leitura do autor. |
| V6D-T3 | 2026-12-21 | e3720ffe | Claude Opus 5.6 | Quadro do feudo ao fim de cada estação, em evento oculto da Crônica escrita, com `portraits` opcional na API. **Verificado:** integração, capturas. |
| Anos longos (parte da G) | 2026-12-21 | este | Claude | **21 partidas de nove anos no 3×**, sete perfis e três dificuldades, com a forma do estado e a divisão do tempo conferidas a cada passo (cerca de 20 mil): nenhuma trava, nenhum texto com marcador solto; estado até 49 KB e visão até 114 KB. Em Rei de Ferro, quase todo Cerco do Ano 6 em diante termina em Queda (não vem desta fase). |
| V6C/V6D (matriz) | 2026-12-22 | este | Claude Opus 5.6 | Fases C e D vão ao ar juntas (PR #16). Matriz remedida nas três dificuldades: 12 de 72 células mudaram ([balance-v0.6](balance-v0.6.md)). Revisão do Codex sobre telas e textos: cinco achados corrigidos; o limite de dois pedidos em Hoje continua valendo só para o que não expira. |
| V6G-T2 (parte) | 2026-12-22 | este | Claude Opus 5.6 | Versão 0.6.0, Novidades com data prevista de 23/12, página de apresentação com Ecos, laços, rival e quadros; GDD e `CLAUDE.md` atualizados; ganho de armas à vista nas opções. **Verificado:** 8.110 unitários, 642 de integração, e2e `15`, 124 da landing. **Falta:** data e SHA no CHANGELOG no dia, roteiro de 15 minutos, tag do autor. |
| Publicação | 2026-12-22 | este | Claude Opus 5.6 | O autor aprovou os 24 Ecos e mandou publicar no mesmo dia, uma terça, **antes** da janela da §5.3 e avisado do efeito: quem entrar na Temporada desta semana entre o deploy e a meia-noite joga na regra nova; quem já estava termina na antiga. Fases A e B em `4ad75137`; C, D e 0.6.0 em seguida, com backup antes de cada uma. |
