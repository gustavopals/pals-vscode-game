# A primeira noite

> Fase B da [v0.8](../planejamento-v0.8.md). Textos prontos em [textos-v0.8-lote-1.md](textos-v0.8-lote-1.md).
> **FATO** foi medido ou lido no código em 2026-12-23. O resto é desenho.
> **Decidido pelo autor em 2026-12-23:** os textos do lote 1 estão aprovados, e quem some no Ano 1 fica de portões fechados (seção 6).
> **Feito em 2026-12-23 (V8B):** conteúdo, motor (estado 55), protocolo e servidor, na [ADR 0031](../decisions/0031-primeira-noite-e-portoes-fechados.md). Falta a tela.

## Em resumo

Quatro cenas curtas entre a fundação e a primeira carta do Conselho. O pedreiro pergunta onde bater a primeira estaca, alguém
reage, o vigia aponta uma luz no mato, e a luz explica-se duas horas depois. Do outro lado, também havia quem
estranhasse uma luz onde não mora ninguém: a nossa.

- **FATO:** hoje, no ritmo Rápido, passam 33 minutos seguidos sem acontecer nada na primeira hora, e a primeira carta leva 2h40.
- As cenas não expiram, não dão recurso, moral nem ponto e não contam como carta respondida.
- A estaca volta no Ano 3. A luz volta no Ano 4 e fica no panorama para sempre.

## 1. Os primeiros 30 minutos

Os prazos das cenas são em **tempo real**, iguais em todo ritmo. O resto do feudo segue o ritmo dele.

| Minuto | O que acontece | O que o jogador decide | O que muda no panorama |
| --- | --- | --- | --- |
| 0 | Os portões se abrem, e o pedreiro pergunta pela primeira estaca | Junto ao poço ou à beira da estrada | A estaca aparece no lugar escolhido, na hora |
| 8 depois da resposta | O lugar já tem dono, fila ou mula | Uma de duas respostas, conforme o lugar | Um banco, uma bandeirola mais alta ou a mula |
| 18 | O vigia aponta uma luz no mato | Mandar alguém, acender outra ou esperar | **Anoitece** no panorama, a qualquer hora do dia, e a luz fica acesa |
| 2 h depois da resposta | A luz diz quem é | Combinar um sinal ou convidar para a sopa | A luz passa a ser de alguém e fica |

O que já acontece ao redor, por ritmo (tempos calculados do conteúdo):

| | Rápido (3×) | Normal (1×) | Tranquilo (0,5×) |
| --- | ---: | ---: | ---: |
| Primeira melhoria das Habitações pronta | 1 min 20 s | 4 min | 8 min |
| Chega o primeiro aldeão recrutado | 5 min 20 s | 16 min | 32 min |
| Vira o primeiro dia de jogo | 40 min | 2 h | 4 h |
| A luz se explica (com respostas na hora) | 2 h 18 | 2 h 18 | 2 h 18 |
| Primeira carta do Conselho | 2 h 40 | 8 h | 16 h |

**O que fica aberto.** No minuto 18 ele responde à luz e lê que a resposta ainda não veio. É a pergunta que ele leva ao fechar
a aba. Quanto mais lento o ritmo, mais a cena ajuda: no Tranquilo, ela preenche 16 horas que hoje são vazias.

**Se fechar a aba no minuto 3:**

- **Já respondeu à estaca:** na volta, acha a reação do minuto 11 e a luz do minuto 18, uma de cada vez, na ordem.
- **Não respondeu:** o pedreiro ainda espera, sentado na estaca, e a luz está acesa. A reação vem 8 minutos depois de ele responder.
- **Voltou no Ano 2:** é igual. Nenhum texto diz "hoje" nem conta dias. Não responder nunca não tem preço.

**O que não compete com o que ensina.** As cenas ficam no cartão da fundação, que já existe, abaixo do panorama. Não abrem
janela, não tomam o foco e não entram no número de decisões pendentes. "Agora não" reduz a cena a uma linha em Hoje. Os três objetivos continuam
no lugar deles, e "Ver por onde começar" continua sendo o primeiro botão.

## 2. A luz no mato

Quem acende é **Brígida**, que cria abelhas e faz velas. Queima uma por noite para saber quanto dura e quanto cobrar. Perdeu
o sono porque apareceu uma luz do lado de cá, onde não mora ninguém. A curiosidade é paga com uma virada, e não com um prêmio: os
dois lados estavam com medo da mesma coisa.

O modo de responder muda como ela chega (três entradas). O que se combina com ela muda o que volta no Ano 4.

## 3. Como a primeira escolha volta

| Escolha | Volta em | Quando, no 3× / 1× / 0,5× | O que aconteceu |
| --- | --- | --- | --- |
| Estaca junto ao poço | Eco, 2 anos depois | dia 5 / 14 / 28 | A estaca deu folha |
| Estaca na estrada | Eco, 2 anos depois | o mesmo | A estaca sumiu debaixo dos avisos |
| Sinal combinado com Brígida | Eco, 3 anos depois | a partir do dia 7 / 21 / 42 | Uma noite, a vela não se acende |
| Sopa com Brígida | Eco, 3 anos depois | o mesmo | A cadeira dela amanhece ocupada por um enxame |

São Ecos comuns: usam a fila que existe e as contas dela (só ganho, preço à vista, uma opção sem custo). As marcas da primeira
noite são as mais antigas da partida, então esses Ecos passam na frente dos outros e os empurram uma estação.
A resposta da segunda cena só muda o panorama e a Crônica, e a tela não promete lembrança.

## 4. A regra, para quem constrói

- **Estado.** `firstNight: null` ou `{ scenes: [{ id, arrivedAtMs, optionId, answeredAtMs }] }`, com `id` em `stake`, `visitor`, `light` e
  `answer`. A partida nova nasce com `stake` aberta. O próximo instante é **calculado**, não guardado: `visitor` é
  a resposta da estaca mais 8 min; `light`, a fundação mais 18 min; `answer`, a resposta da luz mais 2 h. Tudo por `realToGameMs`.
- **Ordem nova:** `answerFirstNight { scene, optionId }`. Não usa `answerStory`, porque ela conta nos Feitos e nos números do ano.
  Recusas: cena que não chegou, já respondida e opção inválida.
- **Eventos:** `firstNightArrived` e `firstNightAnswered`, com a frase da Crônica. A resposta grava a marca em `council.marks`.
- **Ordem do instante:** depois das caravanas e antes das planejadas. Só mexe no próprio campo e emite evento, então nada depois dele
  muda. O próximo instante entra em `nextEventAt`; em repouso, nenhuma cena vencida fica por chegar.
- **Sorteio:** nenhum. Também não cria identidade.
- **Névoa:** a visão mostra as cenas que chegaram e as respostas. Não diz que outra virá, nem quando. A consulta de 30 s que o app já faz basta.
- **Panorama:** só na tela. Com a cena da luz aberta, a hora da cena é `night`; depois, ela volta ao relógio do jogador. A estaca e a luz
  entram na chave do desenho e no texto para leitor de tela.
- **Migração:** partida em andamento recebe `null` e nunca tem primeira noite. O número do estado é o próximo livre: a segunda leva
  da Academia já usa o 54.
- **Temporada:** `seasons` ganha a coluna `first_night`, falsa nas linhas que existem. O servidor novo grava verdadeiro ao **abrir** uma
  Temporada, e a entrada passa o valor ao motor. Quem entra na terça joga a mesma prova de quem entrou na segunda.
- **Protocolo:** campo e ordem novos, opcionais. Não sobe a versão. O GDD §12.3 e um ADR registram a exceção ao Ano 1.

## 5. Aceite

1. A mesma semente, com e sem a regra e com as mesmas ordens de jogo, dá o mesmo Ano 1: recursos, moral, cartas, geradores e pontuação. Só mudam `firstNight`, as
   marcas e as linhas da Crônica.
2. Avançar de uma vez ou em pedaços dá o mesmo estado, inclusive com o corte entre a resposta e a cena seguinte.
3. Uma partida sem nenhuma resposta fecha três anos com a estaca e a luz abertas e nada mais.
4. Temporada aberta antes da versão: quem entra depois recebe `null`.
5. No celular de 360 px, os objetivos aparecem sem rolar mais que hoje com a cena da estaca aberta, ou ela nasce recolhida.
6. O autor joga os primeiros 30 minutos num feudo novo, no 3×, sem mexer no relógio.

**Medida.** Maior espera sem acontecimento nos primeiros 30 minutos: até **12 minutos** em qualquer ritmo (os 12 vão do minuto 18 ao 30). A
meta de 10 minutos na hora inteira pediria mais duas cenas; prefiro quatro boas. No mundo real, contas novas que voltam no dia
seguinte, em número agregado, se o autor autorizar a contagem (N-5).

**Limite.** Na segunda partida a noite é a mesma. Quem já a viveu pode responder de outro jeito ou dispensá-la com um clique.

## 6. Quem some no Ano 1: portões fechados

> **Decidido pelo autor em 2026-12-23: opção A, "Portões fechados".** A opção B, "Queda mansa" (a Queda do Ano 1 cobraria menos), foi recusada: ele ainda
> voltaria para uma Queda e uma lista de ataques. Frases no [lote 2](textos-v0.8-lote-2.md), parte 2.

**FATO.** Robô Explorador, Senhor, ritmo Rápido, 8 sementes. Jogou um pouco e sumiu por 72 horas:

| Jogou antes de sumir | Ataques na ausência | Desses, sofridos | Depois de 24 h fora | Cerco |
| --- | ---: | ---: | ---: | --- |
| 1 hora | 10 a 12 | todos | 7 a 9 | **8 Quedas em 8** |
| 8 horas | 12 a 14 | 5 a 8 | 9 a 10 | **8 Quedas em 8** |
| 24 horas | 10 a 14 | nenhum | 8 a 10 | **8 Quedas em 8** |

A Queda é certa mesmo para quem jogou um dia inteiro e repeliu todos os ataques. O GDD §2 promete que "quem volta encontra um relatório, não um
castigo". No Normal, as mesmas 72 horas trazem três ataques e nenhum Cerco, porque o ano dura sete dias.

**A regra.** No Ano 1 de uma partida pessoal, depois de **24 horas reais sem nenhuma ordem** (o
mesmo prazo das cartas), o feudo fecha os portões. Ataque que chega dá meia-volta, sem perda, e não conta como repelido. Se a primeira
onda do Cerco viria com os portões fechados, não há Cerco naquele ano: sem Queda, sem Vitória e sem os pontos dela. Produção, fome e frio não
mudam. Qualquer ordem reabre tudo na hora.

- _Preço:_ médio. O jogo já sabe ter um ano sem Cerco (partida migrada tarde). O motor não vê visitas, só ordens, e por isso o prazo conta
  delas; pede um campo com o instante da última.
- _Abuso:_ quem parar de jogar 24 horas para fugir da Queda também perde os 100 pontos da Vitória.

**Limites:** nunca na Temporada, que é a mesma prova para todos, e nunca do Ano 2 em diante. **Medida:** repetir a tabela; ataques depois
de 24 h e Quedas iguais a zero, e nenhuma mudança em quem dá ao menos uma ordem por dia.

### Medido depois de pronto (2026-12-23)

`pnpm absence`, com o mesmo robô, dificuldade e ritmo, 8 sementes por linha. As sementes são outras, então a linha "sem" fica perto da
tabela de cima, mas não igual. As colunas dão o menor e o maior valor entre as sementes.

| Portões | Jogou antes | Ataques | Sofridos | Depois de 24 h, no Ano 1 | Depois de 24 h, já no Ano 2 | Meia-volta | Quedas |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| sem | 1 h | 11 a 12 | 11 a 12 | 4 a 6 | — | 0 | 8 em 8 |
| sem | 8 h | 12 a 13 | 3 a 9 | 4 a 6 | — | 0 | 8 em 8 |
| sem | 24 h | 10 a 14 | 0 | 1 a 2 | — | 0 | 8 em 8 |
| **com** | 1 h | 5 a 7 | 5 a 7 | **0** | 2 a 4 | 4 a 6 | **0 em 8** |
| **com** | 8 h | 7 a 8 | 2 a 5 | **0** | 4 a 5 | 5 a 7 | **0 em 8** |
| **com** | 24 h | 8 a 11 | 0 | **0** | 6 a 8 | 2 | **0 em 8** |

- **Quedas: zero.** Ataques no Ano 1 depois de 24 horas: zero.
- **FATO: ainda há ataques depois de 24 horas, todos no Ano 2.** No Rápido o Ano 1 dura 56 horas, e quem some por 72 acorda no Ano 2, onde a
  regra não vale. É o limite decidido acima, não um defeito.
- **Quem dá ordens todo dia:** com uma ou quatro visitas por dia, os portões nunca fecharam, e as 16 partidas saíram iguais, evento por
  evento, às sem a regra.

**Conferido por dentro.** Fome, frio, produção, objetivos e Feitos seguem o de sempre. O ano sem Cerco fecha como o da partida migrada tarde. Não
existe no motor uma mecânica de adubo que a ausência pudesse afetar.
