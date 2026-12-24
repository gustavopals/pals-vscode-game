# Planejamento da v0.8

> Medido em 2026-12-23 sobre a 0.7.3 (estado 53, protocolo 4). É proposta, salvo o que está decidido abaixo.
> **FATO** foi medido ou lido no código. **INFERÊNCIA** é leitura minha. **PROPOSTA** é sugestão.
> Sem finais nem pistas do Sino: o repositório é público.
> Desenho das fases B e C: [a primeira noite](planejamento-v0.8/1-primeira-noite.md), [Grandes Obras](planejamento-v0.8/2-grandes-obras.md) e
> os textos ([lote 1](planejamento-v0.8/textos-v0.8-lote-1.md) e [lote 2](planejamento-v0.8/textos-v0.8-lote-2.md)). Os números deles valem mais do que as previsões
> das seções 2.1 e 2.2.
> **Decidido pelo autor em 2026-12-23:** textos do lote 1 aprovados; portões fechados para quem some no Ano 1; as quatro obras nesta versão; a carta da Casa do
> Vau pode passar na frente; o escrivão se chama Salustiano.

## Em resumo

- **FATO:** nos dias 11 a 20 do ritmo Rápido, a novidade subiu de 8% para **32%**. Nos dias 21 a 30, de 1% para **15%**.
  As metas eram 40% e 20%. O comando não conta as opções do ano; com elas dá **47% e 22%**.
- **FATO:** a segunda partida é o maior buraco. Quem jogou dez dias e recomeça vê só **10%** de novidade nos dez
  primeiros dias. Na primeira vez são 68%.
- **FATO:** no Rápido, perto do dia 14 (Ano 7), as obras acabam. O ouro passa de 30 mil para 180 mil no dia 30.
- **FATO:** a primeira carta chega com 2h40 no Rápido e 8 h no Normal. Na primeira meia hora não há nenhuma.
- **PROPOSTA:** a v0.8 dá ao feudo pronto uma obra que vale terminar e ao jogador um motivo para fundar o segundo.

## 1. O que medi

### 1.1 Método

- Equivale a `pnpm novelty --days 30 --seeds 12`, no 3× e com `--time-scale 1`. São três robôs (Econômico, Explorador e Ousado),
  12 sementes, quatro visitas por dia, em Senhor: **36 partidas por ritmo**. O ± é 95% entre partidas.
- Os números saíram de um script descartável, fora do repositório, que roda um processo por robô com o mesmo `simulate()` e a
  mesma `countArrivals()` do comando. Conferi com `pnpm novelty`: o Econômico, 12 sementes, sai idêntico nos dois ritmos.
  Dias vazios, ouro, obras, Cercos e segunda partida vêm do mesmo script; o comando não os mostra.
- A base antiga usou outros robôs e menos partidas (16 no 3×, 9 no 1×). Compare a ordem de grandeza, não o decimal.

### 1.2 Novidade (FATO)

| Ritmo e dias | Base antiga | 0.7.3, pelo comando | Com as opções do ano | Meta | Novas / chegam |
| --- | ---: | ---: | ---: | ---: | ---: |
| 3×, 1 a 10 | 57% | **68%** (±0,5) | 74% | — | 64,3 / 94,4 |
| 3×, 11 a 20 | 8% | **32%** (±0,6) | 47% | 40% | 29,4 / 93,1 |
| 3×, 21 a 30 | 1% | **15%** (±0,4) | 22% | 20% | 12,9 / 86,4 |
| 1×, 1 a 10 | 89% | **85%** (±1,6) | 85% | — | 34,2 / 40,2 |
| 1×, 11 a 20 | 43% | **64%** (±2,4) | 71% | — | 23,1 / 36,0 |
| 1×, 21 a 30 | 18% | **31%** (±0,8) | 45% | — | 11,4 / 36,8 |

- **A meta foi cumprida?** Depende da régua. O planejamento da v0.7 previa 40% e 20% **com** as opções do ano, e 30% sem
  elas nos dias 11 a 20. Assim, sim. Pelo comando como está, não.
- **Dias sem nada novo, no 3×:** de 5,3 para **0** nos dias 11 a 20, e de 9,0 para **2,8** nos dias 21 a 30. As metas,
  um e três, foram cumpridas.
- **A cadência engana a porcentagem.** Com duas visitas por dia (Econômico, 8 sementes), os dias 11 a 20 dão 62%: chegam
  menos cartas (54 em vez de 91). Olhe também o número de novidades e os dias vazios.
- **A dificuldade não muda a novidade:** Camponês (Explorador, 8 partidas) e Rei de Ferro (Econômico e Explorador, 16)
  ficam a até 2 pontos de Senhor.

### 1.3 O que a medida não vê (FATO, lido em `arrivals.ts`)

Ela conta cartas (nova é o `cardId` inédito na partida), Ecos, cartas de vizinhos e laços. Não conta:

| Fora da conta | Efeito |
| --- | --- |
| **Opções do ano** em cartas velhas | 14 por partida nos dias 11 a 20; 6 nos dias 21 a 30. O evento já traz `yearId` |
| **Folhas do Sino** | O simulador nem abre o mistério: falta o envelope que o servidor dá. Pelo calendário, até 7 folhas nos dias 1 a 10 e 3 nos dias 11 a 20 do 3×; no 1×, 2, 4 e 4 por faixa |
| **Lições da Academia** | Os robôs de referência não a erguem. No 3× cabe uma lição por ano |
| Nome do ano, Feitos, heróis, rotas, relíquias, fala do rival | Uns 4 eventos inéditos por faixa a partir do dia 11, somando nomes e Feitos |

**INFERÊNCIA:** somar as três folhas do Sino leva os dias 11 a 20 de 47% a uns 48%. Não muda nada depois do dia 20.

### 1.4 Onde estão os buracos

**A. A segunda partida (FATO).** Explorador, 8 sementes, todos os pares, 3×. Dez primeiros dias da segunda partida:

| A primeira partida durou | Novidade na segunda | Novas / chegam |
| --- | ---: | ---: |
| (é a primeira) | 68% | 64 / 94 |
| 3 dias | 42% | 39 / 93 |
| 10 dias | **10%** | 9 / 93 |
| 20 dias | 2% | 2 / 93 |

O robô escolhe sempre do mesmo jeito. Uma pessoa que muda as respostas verá um pouco mais.

**B. O feudo pronto (FATO, 3×, medianas de 36 partidas).**

| Dia | 5 | 10 | 15 | 20 | 25 | 30 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ouro parado | 10.408 | 28.957 | 30.270 | 58.473 | 137.765 | 179.618 |
| Soma dos níveis das obras | 83 | 93 | 100 | 101 | 101 | 101 |

- Obras terminadas por faixa de dez dias: **78, 7 e 5**. O primeiro dia inteiro sem obra possível é o 14 (de 6 a 19), no Ano 7.
- Até lá o ouro tem dono: a Paliçada cobra 18 mil e depois 54 mil. Pago o último nível, não há mais nada a comprar.
- No Normal o feudo ainda constrói no dia 30, com 32 mil de ouro. O buraco chega depois, mas chega.
- **O elenco congela na primeira faixa:** 3,3 heróis contratados nos dias 1 a 10 e nenhum depois.
  Os 20 objetivos do Explorador acabam até o dia 3.

**C. O barulho que se repete (FATO, 3×, dias 11 a 20, por partida).**

- **47 incursões repelidas e nenhuma sofrida.** Nos dias 21 a 30, 48 e nenhuma.
- 37 expedições enviadas e 43 caravanas. Na medida da v0.7, a última rota inédita saía no dia 7.
- Em 30 dias, a véspera do Cerco chega 11 vezes, com a mesma carta. O poço desaba 7 vezes; o bardo volta 7.

**D. O Ano 11 (FATO, 3×).** No dia 25 **todas** as 36 partidas passam sem nada novo. No 28, 75%. No 30, todas. Os oito nomes
acabam no Ano 10: caem de 6 novidades por ano para 2. No 1×, seis partidas de 60 dias ficam perto de 30% até o dia 50, com
uma novidade por dia: é o esqueleto dos Anos com nome.

**E. A guerra (FATO, 3×; Quedas / Cercos).**

| Anos | Camponês | Senhor | Senhor, 2 visitas | Rei de Ferro |
| --- | ---: | ---: | ---: | ---: |
| 1 | 0 / 8 | 3 / 36 | 3 / 8 | 10 / 16 |
| 2 a 8 | 0 / 56 | **5 / 252** | 3 / 56 | 40 / 112 |
| 9 e 10 | 0 / 16 | 13 / 72 | 6 / 16 | 27 / 32 |
| 11 e 12 | 2 / 16 | **31 / 72** | 14 / 16 | 24 / 32 |

- Em Senhor, sete anos quase sem risco; depois, o abismo. A onda cresce 10% por ano sem teto
  (`siegeWaveGrowthFactor`), e o feudo tem teto de gente e de obras.
- Em Rei de Ferro, do Ano 6 em diante, 83 Quedas em 112 Cercos.
- No Normal, em quatro anos, 5 Quedas em 144. O GDD §15.2 pede 65 a 80% de Vitória para o jogador Regular.

**F. A primeira meia hora (FATO, Explorador visitando a cada 5 minutos, 3 sementes).**

| | 3× | 1× |
| --- | --- | --- |
| O que há até o minuto 5 | Uma obra, a Promessa e dois objetivos | O mesmo |
| Próximo acontecimento | Minuto 30: começa a segunda obra | Minuto 16: chega gente; depois, 85 |
| Primeira carta | **2h40** | **8 h** |
| Primeiro herói | 8 h | 24 h |

O feudo começa com quatro obras possíveis. Depois de uma hora do robô, nenhuma: falta recurso ou Salão. A cena da
fundação existe, mas é só para ver.

## 2. Ideias candidatas (PROPOSTA)

Novidade prevista é **conta minha**, não ensaio. Custo: P, M ou G. "Leituras" são os textos que o autor precisa ler.

### 2.1 A primeira noite

**Cena.** Você acaba de fundar o feudo, e o pedreiro pergunta onde bater a primeira estaca: perto do poço ou da estrada.
Dez minutos depois a escolha já aparece no panorama, e alguém vem agradecer ou reclamar. Antes de você fechar a aba, o
vigia aponta uma luz acesa no mato, onde não mora ninguém.

- **Faz voltar:** no dia 1. A luz do mato é a pergunta aberta; a resposta vem na primeira carta do Conselho.
- **Tapa:** o buraco F. **Reaproveita:** cena da fundação, panorama, cartas roteirizadas, Ecos (a estaca volta anos depois).
- **Custo:** motor M (três instantes por tempo real dentro do primeiro dia; hoje carta só chega na virada do dia); estado sim;
  4 leituras; arte P.
- **Risco:** mexe no Ano 1, o único que pontua na Temporada. Por isso as escolhas não dão recurso, só marca e texto, e a
  regra entra numa Temporada que ainda não abriu. Quem sai no minuto 3 encontra tudo na volta: nada expira.
- **Como medir:** maior espera sem acontecimento na primeira hora, de 33 para até 10 minutos no 3×. No mundo real, quantas contas
  novas voltam no dia seguinte, em número agregado.

### 2.2 Grandes Obras

**Cena.** Constança, a neta de Dona Perpétua, desenrola na mesa o desenho de uma ponte de verdade. Você escolhe pedra ou
madeira, e quem passa de graça. Dois anos depois ela está no panorama, e o primeiro a atravessar é alguém que você
não esperava.

- **Faz voltar:** no dia 7, pela etapa que termina; no dia 20, porque ainda faltam duas obras.
- **Regra:** quatro obras escritas, uma por vez, do Ano 5 em diante. Cada uma tem proposta, três etapas e inauguração, sempre com
  uma escolha. Leva uns dois anos, custa dezenas de milhares de ouro e muita pedra, e **espera quanto for preciso**.
- **O que dá:** lugar no panorama e no mapa, uma cena por ano e uma opção nova em cartas velhas. Nenhum bônus de produção.
- **Tapa:** o buraco B, e parte do D. Conta: umas 10 novidades por faixa. Pelo comando, os dias 11 a 20 iriam de 32% a uns 38%,
  e os dias 21 a 30, de 15% a uns 23%.
- **Reaproveita:** casas vizinhas, fila dos Ecos, opção do ano, camadas do panorama, regra de obras.
- **Custo:** motor M; estado sim; 20 leituras; arte G (quatro obras em três estágios).
- **Risco:** virar só mais uma barra de progresso. Regra de corte: etapa sem escolha que mude a cena seguinte sai.
- **Como medir:** ouro parado no dia 30 abaixo de 60 mil no 3×; obra em curso em pelo menos 70% dos dias 15 a 30;
  novidade de 22% e no máximo 1,5 dia vazio nos dias 21 a 30 (hoje, 15% e 2,8).

### 2.3 O que o rival quer

**Cena.** No outono, a Torre conta que o rival não olha para a muralha: olha para o celeiro. Você decide se guarda o trigo,
se guarda a muralha ou se manda metade do trigo embora antes da neve. No fim do inverno você venceu o Cerco e perdeu o
celeiro, e a Crônica diz as duas coisas.

- **Faz voltar:** no dia 7 e no dia 20, porque o inverno deixa de ser o mesmo inverno.
- **Regra:** do Ano 3 em diante, o rival tem um alvo por ano, entre quatro: celeiro, muralha, posto avançado e estandarte. O alvo
  aparece no outono. A véspera do Cerco passa a ter quatro versões.
- **Antes disso, um teto:** a Horda para de crescer no tamanho do Ano 8 em Senhor. Em Rei de Ferro, o teto sai de ensaio.
- **Tapa:** os buracos E e C. **Reaproveita:** nomes e fala do rival, presságios, sete momentos do Cerco ilustrado, carta da véspera.
- **Custo:** o teto é P. O alvo é G: motor de guerra, matriz inteira e estado. 12 leituras; arte P.
- **Risco:** o mais alto da lista, porque toda mudança de guerra desloca o balanceamento. Por isso o teto vai sozinho, antes.
- **Como medir:** só com o teto, Quedas em Senhor até 25% em **cada** ano do 3 ao 12 (hoje, de 0% a 56%). Com o alvo, entre 10% e 25%.
  Em Rei de Ferro, entre 40% e 60% do Ano 6 em diante. Nenhum alvo pode mudar a Vitória em mais de 5 pontos.

### 2.4 Terra herdada

**Cena.** Você funda o segundo feudo rio abaixo. Na primeira primavera chega uma carta com um brasão que você conhece: é a
sua antiga casa, hoje nas mãos de outra pessoa. Ela conta o que foi feito da promessa que você deixou no último ano, e
pergunta se ainda pode chamá-lo de senhor.

- **Faz voltar:** depois do fim. É a resposta a "por que recomeçar?".
- **Regra:** opção ao criar partida pessoal, para quem já fechou um ano. Os Anos com nome começam no Ano 1, pelos que a pessoa ainda
  não viveu. O feudo antigo vira a quinta casa vizinha. Nenhum recurso, nenhum bônus, nenhum ponto a mais.
- **Tapa:** o buraco A. Conta: seis novidades por ano em vez de duas. Nos dez primeiros dias, de 10% a uns 27%.
- **Reaproveita:** cartas de vizinhos, brasão, Crônica arquivada, Anos com nome. O servidor passa a lista na criação, como já
  faz com o envelope do Sino.
- **Custo:** motor M; estado sim; servidor P; 8 leituras; arte P.
- **Risco:** a mesma semente deixa de dar as mesmas cartas. Fica fora da Temporada e do link "mesma prova". A lista de cartas vistas
  nunca vem do cliente.
- **Como medir:** repetir a tabela do buraco A; meta de 25% depois de dez dias. No mundo real, quantas contas fundam o segundo feudo.

### 2.5 O livro dos peregrinos

**Cena.** Um peregrino pousa em Pedra Alta e abre um livro: "Em Vila do Corvo, no Ano 6, o Cerco caiu sobre a ala
esquerda, e eles ainda estão de pé." Você pode acender uma vela, mandar um brinde ou deixar um conselho pronto.
Dias depois, a sua Crônica registra que alguém, longe, acendeu uma vela por você.

- **Faz voltar:** no dia 7, quando fecha um ano, e no dia 20, porque a página é sempre de outra pessoa.
- **Regra:** uma página por ano, montada com dados que o jogo já tem. Três gestos fixos. Sem texto livre, recurso, resposta em
  cadeia, busca de jogador ou lista de amigos. **Tapa** o buraco D.
- **Reaproveita:** "Copiar o resultado do ano", frases neutras da Crônica da Temporada, saída do ranking.
- **Custo:** motor nenhum (vive no servidor, fora do estado); banco M; 10 leituras; arte P.
- **Risco:** o nome do feudo é texto do jogador e hoje não tem moderação. E, com pouca gente, o livro fica vazio: nesse caso o
  peregrino não vem, e nada na tela diz que faltou.
- **Como medir:** parte dos anos fechados que recebem um gesto em sete dias. Abaixo de 20% depois de um mês, sai.

### 2.6 Os lobos em uma linha

**Cena.** De manhã, em vez de sete linhas iguais, a Crônica diz: "Os lobos vieram sete vezes e voltaram sete vezes." Duas
vezes por ano a frase é outra: uma loba parou do lado de dentro da cerca. Aí, sim, alguém pergunta o que fazer.

- **Faz voltar:** em qualquer dia, porque menos ruído deixa a novidade aparecer. **Tapa** o buraco C.
- **Reaproveita:** o total que o Relatório de Retorno já faz; hoje a Crônica escreve uma linha por incursão. **Não muda a conta da incursão.**
- **Custo:** Crônica P. As duas cartas por ano pedem motor P e 4 leituras.
- **Risco:** esconder uma incursão que feriu alguém. Só se junta a que foi repelida sem perda.
- **Como medir:** linhas de incursão na Crônica por dia, de 4,7 para no máximo 1.

## 3. O que considerei e reprovei

| Ideia | Por que não |
| --- | --- |
| Aposentadoria de heróis e aprendizes | Boa cena para o elenco parado, mas troca força por novato quando a Horda aperta. Fica para depois do teto da 2.3 |
| Mais uma leva de Anos com nome como tema da versão | Empurra o Ano 11 para a frente e não toca nos buracos A, B, E e F. Serve de manutenção: 6 leituras por nome |
| Mais níveis de obra | Gasta o ouro e não traz decisão nenhuma |
| Recomeço com multiplicador ("prestígio") | Transforma a segunda partida em obrigação e estraga o ranking |
| Recompensa por dia seguido | É castigo por ausência com outro nome |
| Evento com data para acabar | Pressão por prazo. A Temporada já é a semana compartilhada |
| Mercado, aliança ou ataque entre jogadores | Exige duas partidas na mesma transação e proteção a novatos. O pedido era algo leve |
| Chat ou recado livre | Moderação permanente para uma equipe mínima |
| Cartas escritas por IA em produção | Texto sem leitura do autor, sem teste e sem repetição exata da partida |
| Plantas e novos recursos | Mais uma tela e mais uma conta; nenhuma cena |

## 4. Recomendação (PROPOSTA)

**A v0.8 em uma frase:** o feudo pronto ganha uma obra que vale terminar, e o jogador ganha um motivo para fundar o segundo.

| Fase | O que entrega | Estado | Leituras | Por que nesta ordem |
| --- | --- | --- | ---: | --- |
| **0. Régua** | `pnpm novelty` mostra opções do ano, dias vazios e segunda partida; o simulador abre o Sino | Não | 0 | Sem ela não dá para dizer se funcionou |
| **A. Silêncio e teto** | Lobos em uma linha (só a Crônica) e teto da Horda em Senhor | Não¹ | 1 | Barato, e conserta um defeito que piora com o tempo |
| **B. A primeira noite** | 2.1 | Sim | 4 | Todo jogador passa por ela. **Motor, protocolo e servidor prontos em 2026-12-23** ([ADR 0031](decisions/0031-primeira-noite-e-portoes-fechados.md)); falta a tela |
| **C. Grandes Obras** | 2.2, as quatro obras | Sim | 20 | É o coração da versão |
| **D. Terra herdada** | 2.4 | Sim | 8 | Só presta quando há o que reencontrar |
| **E. Peregrinos** | 2.5, como experiência, se o autor quiser | Não² | 10 | Depende de haver gente bastante |

¹ Partida em andamento precisa de um ano de regra. Se `rules.siege` não servir, sobe o estado. ² Só migração do banco.

- **Primeiro corte:** a fase E. As duas últimas obras deixaram de ser corte: o autor quer as quatro.
- **Texto:** 43 leituras com tudo; 33 sem os peregrinos. A v0.7 planejou 66 só para anos, vizinhos e histórias tardias.

**O que NÃO fazer na v0.8**

- Não mexer na força dos heróis nem no alvo do rival (2.3). Primeiro o teto, depois uma medida, e só então a v0.9.
- Não abrir aba nova. As obras moram no Feudo e no panorama; o livro, no Reino.
- Não pôr bônus de produção nas Grandes Obras.
- Não perseguir a porcentagem. Mandar menos cartas velhas a melhora sem dar nada ao jogador.

## 5. Perguntas para o autor

| # | Pergunta | Recomendo |
| --- | --- | --- |
| N-1 | O tema é "Grandes Obras e Terra herdada"? A alternativa é a guerra (2.3), mais cara e mais arriscada | **Sim**, com a guerra na v0.9 |
| N-2 | Podemos mexer no Ano 1, que vale para a Temporada, para a primeira noite? | **Sim**, sem dar recurso e só em semana que ainda não abriu |
| N-3 | Num feudo antigo em Senhor, o Cerco deve ser quase certo, disputado ou fatal? | **Disputado:** de 10 a 25% de Quedas. O teto resolve o fatal; os anos fáceis demais ficam para a v0.9 |
| N-4 | Quer que um feudo apareça no jogo de outro, só com nome e gestos prontos? | **Sim, como experiência**, ligada só por quem quiser |
| N-5 | Autoriza contar, em números agregados, quantas contas voltam no dia 2, chegam ao dia 14 e fundam o segundo feudo? | **Sim, antes da fase B.** Pode mudar a ordem das fases |

## 6. O que não verifiquei

- **Nenhuma pessoa jogou.** Robôs respondem a quase tudo e escolhem sempre do mesmo jeito.
- Não olhei a produção. Não sei quantos jogadores chegam ao dia 14, nem quantos recomeçam.
- Nenhuma ideia foi ensaiada no motor. As previsões são conta de calendário, e as metas de guerra, palpite a calibrar.
- Não medi o ritmo Tranquilo. No Normal, os anos longos param no Ano 8: seis partidas, só o Explorador.
- As amostras de Camponês, Rei de Ferro, duas visitas e segunda partida são pequenas: 8 ou 16 partidas.
- As folhas do Sino e as lições entraram por leitura do código e do calendário, não por simulação.
- Não procurei a causa das Quedas tardias além do crescimento da onda. O teto precisa de ensaio próprio.
