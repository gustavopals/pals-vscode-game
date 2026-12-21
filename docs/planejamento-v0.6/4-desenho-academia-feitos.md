> Relatório de agente (Claude Opus 5.5), 2026-12-21, base `7c1d3e08`. **Insumo do planejamento, não decisão.** Onde divergir do [roadmap](../roadmap-v0.6.md), vale o roadmap.

# Academia e Feitos da v0.6

**Bases:** fatos trazem `arquivo:linha`; o resto é proposta. Os números da matriz vêm do CSV de 2026-12-02 (`matrix-lord.csv, fora do repositório`, Senhor, 50 sementes). Nada foi simulado com Academia.

**Em resumo**
- No Salão 6, quase ninguém usaria a Academia no Ano 1. Proponho **Salão 3**.
- Uma pesquisa por estação, entre três, com validade de um ano: 12 no total.
- O Apêndice E nomeia **10** Feitos, não 30. Seis têm regra. Proponho **18**, com os 12 novos sem pontos.
- A primeira entrega são os Feitos à vista: servem desde o dia 1 e têm o menor risco de balanceamento.

## O que cada frente dá em cada dia

| | Feitos | Academia |
|---|---|---|
| **Dia 1** | "Palavra Dada" em progresso | Quase nada: o Regular chega ao Salão 3 na hora 24 do Rápido e 48 do Normal |
| **Dia 7** | Feitos do Cerco e "Das Cinzas" após uma Queda | Um ciclo quase completo no Normal; três anos no Rápido |
| **Dia 20** | Coleções de vários anos | Nova combinação a cada ano e uma Tradição |

O dia 20 cai no 9º ano do Rápido, no 3º do Normal e no 2º do Tranquilo. A matriz mede no máximo três anos, então **não há dado sobre o dia 20 no Rápido**.

## 1. Academia

### O Salão 6 chega tarde

O GDD pede Salão 6 e cinco níveis (`GAME_DESIGN.md:393`). Partidas com Salão 6 ou mais ao fim do Ano 1:

| Ritmo | Preguiçoso | Regular | Dedicado | Explorador |
|---|---:|---:|---:|---:|
| 3x | 0/50 | **0/50** | 11/50 | 0/50 |
| 1x | 0/50 | 11/50 | 32/50 | 17/50 |
| 0,5x | 29/50 | 38/50 | 13/50 | 25/50 |

- No Rápido, a mediana do Regular chega ao Salão 4 na hora 43 de 56.
- A Temporada usa Rápido e Senhor, e só o Ano 1 pontua (`GAME_DESIGN.md:845-849`).
- Duas ressalvas:
  - Os bots deixam de priorizar o Salão no nível 4 ao preparar o Cerco (`siegePreparation.ts:49`); uma pessoa pode ir além.
  - A Queda pode tirar até dois níveis do Salão (`siegeOutcome.ts:33-43`), então o nível final pode subestimar o pico.

**Proposta: Salão 3.** No Rápido, o Regular chega no meio do verão e ainda decide verão, outono e inverno. O Salão 4 chegaria no fim do outono.

### Laço de jogo

1. Cada estação oferece três pesquisas; o jogador escolhe **uma**.
2. A pesquisa leva **6 h de jogo**: 2 h reais no Rápido, 6 h no Normal, 12 h no Tranquilo. Tem fila própria e não ocupa os pedreiros.
3. O efeito vale do término até a mesma estação voltar. No auge, há quatro ativas.
4. A escolha pode ser feita durante toda a estação, e a da **próxima** pode ser agendada. Sem isso, quem entra uma vez por dia perderia estações de 16 h, ou o inverno de 8 h, no Rápido.
5. Não há troca. Cancelar durante a pesquisa devolve 80%, como nas obras.

**Edifício:** 120 madeira, 80 pedra e 60 ouro, 15 min de jogo. São três níveis, não cinco:

- **Nv1:** abre a pesquisa.
- **Nv2:** pesquisa em 4 h de jogo.
- **Nv3:** guarda uma **Tradição**, uma pesquisa que passa de ano. Há uma vaga só, trocada no inverno.

**Por que anual:** pesquisas permanentes acabariam em três ou quatro anos e acumulariam poder. A renovação mantém a pergunta viva no dia 20.

**Custo por ano:** ×1 no Ano 1, ×1,5 no Ano 2, ×2 do Ano 3 em diante. Isso ajuda pouco a gastar o ouro parado. O Regular do Rápido termina a semana com mediana de 7.793 de ouro.

**Temporada:** todos começam sem pesquisa e com a mesma oferta. Nenhuma vantagem vem da conta. Publique entre o fecho de domingo e a abertura de segunda, para não mudar a regra no meio da prova.

## 2. As 12 pesquisas

**Réguas atuais:**
- Relíquias: Serraria +15%, comida guardada +20%, lenha −50%, moral de batalha +10 (`relics.ts`).
- Posto: +15%, acumulável por posto do mesmo terreno (`GAME_DESIGN.md:529`).
- Voto Comida escassa: ×0,8 (`vows.ts`).

**Regra proposta:** uma pesquisa fica abaixo da relíquia equivalente, porque chega mais cedo e sem expedição.

| Estação e nome | Efeito | Custo (Ano 1) | Serve a | Risco |
|---|---|---|---|---|
| **Primavera** · Arados de ferro | Fazenda +10% | 150 ouro, 60 madeira | Quem visita muito e gasta comida | **Comida** |
| Celeiros profundos | Capacidade de comida +15% | 150 ouro, 60 madeira | Quem visita pouco | **Comida** |
| Mutirão de acolhida | Recrutar leva 25% menos | 150 ouro, 60 madeira | Crescimento rápido | **Comida** (mais bocas) |
| **Verão** · Serras e cunhas | Serraria e Pedreira +8% | 200 ouro, 80 madeira | Muralha e estoque | Baixo |
| Andaimes | Obras iniciadas levam 15% menos | 200 ouro, 80 madeira | Quem tem material e falta tempo | Baixo |
| Mapas de viajantes | Cada expedição explora mais um hexágono | 200 ouro, 80 madeira | Postos e exploração | Baixo |
| **Outono** · Valas e estrepes | Vida da muralha +10% | 250 ouro, 60 pedra | Defesa | **Combate** |
| Toque de reunir | Moral de batalha +5 | 250 ouro, 60 pedra | Exército grande | **Combate** |
| Livro dos corvos | Presságios lidos com a Torre dois níveis acima | 250 ouro, 60 pedra | Quem muda a formação | **Combate** (informação) |
| **Inverno** · Fogões de barro | Lenha −20% | 200 ouro, 40 pedra | População grande | Médio (frio) |
| Pedreiros de inverno | Obras de inverno ×1,25, não ×1,5 | 200 ouro, 40 pedra | Reconstruir após o Cerco | Baixo |
| Enfermaria | Ferimentos novos curam 15% mais rápido | 200 ouro, 40 pedra | Heróis no ano seguinte | Baixo |

**Por que a escolha é real**
- **Primavera:** Arados rende enquanto há espaço; Celeiros só ajuda quem enche o depósito; Mutirão troca comida por braços.
- **Verão:** material, tempo ou território. É o trio mais limpo.
- **Outono:** aguentar, lutar ou saber. O Livro só vale para quem reage. Com Torre Nv3 ele supera o Olho do Vigia, mas não dá força.
- **Inverno:** sobreviver agora, reconstruir ou preparar heróis. O Cerco pode começar 6 h de jogo após a virada (`GAME_DESIGN.md:212`), então nenhuma opção promete ajudar nele.

**Cuidados**
- **Comida:** já houve fome nova de 3 h no Dedicado e 69 h de jogo de desperdício no Regular do Rápido (`docs/balance-v0.5.md:79`, `:342`). Arados pode aumentar o desperdício; Mutirão, a fome.
- **Combate:** no Ano 1 em Senhor, o Regular cai em 31/50 no Rápido e em 2/50 no Normal. Um bônus igual pode ser útil em um ritmo e supérfluo no outro.
- **Medição:** cinco dos sete perfis não usam postos nem relíquias (`docs/balance-v0.5.md:172-176`). Sem um bot que pesquise, a matriz não mede a Academia. Compare cada opção com "sem pesquisa".

## 3. Feitos

### O que existe

- O Apêndice E diz "amostra de 30" e lista **10** (`GAME_DESIGN.md:1652`). Os outros 20 não têm nome nem regra.
- Seis têm regra (`feats.ts:4-19`), avaliada **só na virada do ano** (`yearEnd.ts:15-23`).
- Na busca que fiz no app, eles aparecem na Crônica anual e na contagem da Temporada. Não achei progresso durante o ano.

### Proposta: 18 Feitos

**Seis atuais**, sem mudança.

**Quatro anunciados**, três com ajuste:

| Feito | Regra proposta | Motivo |
|---|---|---|
| Celeiro Cheio | Ano sem fome **nem frio** | Só "sem fome" sai para 46/50 Regulares do Rápido; com frio, no máximo 14/50. No Normal, segue fácil (50/50) |
| Senhor Amado | Moral ≥ 80 por **12 dias de jogo** seguidos | Três dias são 2 h reais no Rápido |
| Cartógrafo | Raio 3 explorado, somando anos | O Explorador do Normal faz mediana de 7 expedições por ano; são 36 hexágonos |
| Rei de Ferro | Vencer o Cerco nessa dificuldade | Sem ajuste; impossível na Temporada, que é em Senhor |

**Oito novos:**

| Feito | Regra | Quando importa |
|---|---|---|
| Palavra Dada | Responder a 3 cartas seguidas sem deixar expirar | Dia 1–2 |
| Nenhum Passo Atrás | Repelir 3 incursões seguidas | Dia 2–7 |
| Por Um Fio | Vencer o Cerco depois de perder uma ala | Dia 3–7 |
| **Das Cinzas** | Vencer o Cerco no ano seguinte a uma Queda | Dia 5–14 |
| Três Invernos | Vencer três Cercos seguidos | Dia 7–21 |
| Relicário | Três relíquias colocadas ao mesmo tempo | Dia 7+ |
| Todos os Juramentos | Vencer com cada Voto que a dificuldade oferece, em anos diferentes | Dia 10+ |
| Três Escolas | Vencer com cada pesquisa de outono, em anos diferentes | Dia 10+ |

"Das Cinzas" é o mais valioso para o retorno: transforma a Queda em meta, no ritmo em que ela é mais comum.

**Cortar:** os 20 sem nome e qualquer Feito de acumular ouro, clicar ou só esperar.

### Descoberta

- **Visíveis, com progresso:** 16, com no máximo três em destaque: os mais próximos de concluir.
- **Rumor:** "Por Um Fio" e "Das Cinzas" aparecem quando a condição começa, para não estragar a surpresa.
- **Aviso na hora** da conquista, não só na virada.
- O progresso não pode revelar o que a névoa esconde.
- Eles não repetem os 21 objetivos: objetivo ensina uma ferramenta; Feito reconhece uma façanha.

### Sem inflação

Hoje cada Feito vale 25 pontos, a Vitória 100 e a Gloriosa mais 50 (`balance.ts:1480-1488`). A pontuação vira Legado (`repository.ts:177`), e a Serra do Ferro custa 200 (`map.ts:61`). Doze Feitos novos a 25 somariam até 300 pontos, o dobro de uma Vitória Gloriosa.

- **Só os seis atuais pontuam.** Os 12 novos valem **zero** em pontuação, Legado e ranking.
- A Temporada continua contando só os seis. Hoje ela conta todos os do evento anual (`leaderboard.ts:126`), então precisa de filtro.
- Feito da casa sai uma vez por partida; Feito do ano pode repetir.
- A recompensa é o registro na Crônica e na coleção, sem recurso nem bônus.

**Divergência encontrada:** o GDD multiplica o Legado por dificuldade, de ×0,5 a ×1,5 (`GAME_DESIGN.md:865`), mas o cálculo atual só aplica Votos (`vows.ts:86-89` do motor).

## 4. Fases

| Fase | Entrega | Valor próprio |
|---|---|---|
| **1. Feitos à vista** | Seis atuais e quatro anunciados, mais Palavra Dada, Nenhum Passo Atrás, Por Um Fio e Das Cinzas; progresso e aviso na hora | Meta desde o dia 1, sem mexer no equilíbrio |
| **2. Academia, primeiras lições** | Edifício Nv1–2, trios de **verão e inverno**, agendamento | Duas decisões por ano, sem combate nem comida |
| **3. Ano completo** | Trios de **primavera e outono**, com matriz por opção | Quatro decisões por ano; plano de Cerco |
| **4. Casa antiga** | Nv3 e Tradição; Três Invernos, Relicário, Todos os Juramentos, Três Escolas | Metas para o dia 20 |

O menor recorte é a fase 1. As fases 1 e 2 já formam uma v0.6 coerente. A fase 3 tem o maior risco e pode esperar os dados da 2.

## Riscos de diversão

- **Bônus invisível:** +8% não se sente. A tela precisa dizer o que mudou ("+210 de madeira nesta estação").
- **Escolha resolvida:** se uma opção passar de cerca de 60% de uso em todos os ritmos, refaça o trio.
- **Salão 3 lotado:** ele já abre Taverna, Mercado, Guilda e Paliçada. A Academia não deve virar objetivo obrigatório ali.
- **Lista de tarefas:** 18 Feitos abertos de uma vez viram cobrança; por isso, três em destaque.
- **Dia 20 sem prova:** falta medir mais anos e ouvir jogadores.

## Decisões do autor

1. **Onde a Academia abre?** Salão 6, 4 ou 3. *Recomendo o 3, porque o 6 a exclui do Ano 1 do Rápido e da Temporada.*
2. **Quanto dura a pesquisa?** Para sempre, um ano, ou um ano com uma Tradição. *Recomendo um ano com uma Tradição, que renova a escolha sem acumular poder.*
3. **Quantos níveis?** Cinco ou três. *Recomendo três, porque não achei efeito honesto para os outros dois.*
4. **Quantos Feitos?** 10, 18 ou 30. *Recomendo 18, porque cada um pede uma façanha diferente.*
5. **Feitos novos pontuam?** 25 pontos, menos pontos ou zero. *Recomendo zero, para manter comparáveis o Legado e as Temporadas.*
6. **Academia na Temporada?** Sim, não, ou só depois da fase 3. *Recomendo sim, publicada na virada da semana, porque todos partem iguais.*
7. **Legado por dificuldade?** Aplicar o GDD ou corrigir o texto. *Recomendo corrigir o texto agora e decidir o multiplicador fora desta frente.*
