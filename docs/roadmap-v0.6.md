# Roadmap da v0.6 — "Histórias que voltam"

> **Versão 0.1 do plano** (2026-12-21), sobre o `main` `7c1d3e08`: v0.5.0 publicada, estado
> **46**, protocolo **4**. **Só o que está em "Já decidido" (§3) está aprovado**; o autor responde
> à §4. "Proposta" marca regra, nome ou número que ainda não existe. Insumos em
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
A Renome ─► B Rosto do feudo ─► C Memória ─► D Laços ─► E Academia ─► F Ano completo ─► G Fechamento
```

| Fase | O que entrega | Estado | Tam. |
| --- | --- | --- | --- |
| **A. Renome** | Pontuação do ano ao vivo, copiar resultado, Cartógrafo, postos com nome, Oferenda; brasão do feudo e selos dos Feitos | 47 | G |
| **B. Rosto do feudo** | Panorama vivo, mapa ilustrado, retratos dos heróis, cartas com cena | — | G |
| **C. Memória** | Ecos (primeiro lote), rival com nome, Promessa do Ano, volta curta que conta algo | 48 | G |
| **D. Laços** | Laços e rixas entre heróis, segundo lote de Ecos, o ano em quatro quadros | 49 | M |
| **E. Academia** | Edifício, pesquisas de verão e inverno, agendamento | 50 | G |
| **F. Ano completo** | Pesquisas de primavera e outono, Tradição, Feitos de longo prazo, cena do Cerco | 51 | G |
| **G. Fechamento** | Bots, matriz, medição de anos longos, revisão de risco, documentos, 0.6.0 | — | M |

**Por que esta ordem.** A Fase A é a escolhida pelo autor. A B vem logo depois porque o panorama
é o que mais muda a primeira impressão e não toca regra. C e D atacam o vazio medido do dia 8 em
diante. A Academia fica para depois porque é a mecânica mais cara e quase nada muda no dia 1; se
o tempo apertar, **A a D já formam uma v0.6 inteira** e E e F viram a versão seguinte.

## 3. Já decidido pelo autor (2026-12-21)

- Foco: diversão rápida primeiro, depois Academia e Feitos completos.
- A primeira fase tem as quatro entregas: pontuação ao vivo, copiar resultado, Cartógrafo com
  postos batizados, Oferenda no Santuário.
- Cópia externa de backup: agora não.
- Novidades, profundidade e gráficos mais trabalhados, para o dia 1 e o dia 20.

## 4. Decisões do autor

Vale a regra da D-1 da v0.5, se o autor a mantiver: **sem resposta, vale a recomendada**.

| # | Pergunta | Recomendação |
| --- | --- | --- |
| E-1 | Manter o regime da v0.5 e "sem resposta vale a recomendada"? | Sim. |
| E-2 | Escopo e ordem da §2. | A → G, com corte possível depois da D. |
| E-3 | O estilo da maquete é o do jogo? | Sim: vetor em camadas, luz única, arco. A pintura por IA fica só na página de apresentação. |
| E-4 | Movimento leve no panorama (muda o GDD §13.7, que diz zero por padrão)? | Sim, só ali, desligável, nenhum no discreto nem com movimento reduzido. |
| E-5 | O modo discreto esconde toda a arte? | Sim; hoje ele não muda as abas. |
| E-6 | Pontos de expedição. Cada uma vale 5 e a Patrulha é curta: 36 dão 180, mais que os 100 da Vitória. | Só as 12 primeiras do ano pontuam. Vale também para o ranking, por isso entra no fim de semana (§5.3). |
| E-7 | Cartógrafo e Feitos novos dão pontos? | **Não.** Só os seis atuais pontuam; os novos são coleção e Crônica. Evita inflar pontuação, Legado e ranking. |
| E-8 | Quantos Feitos? O GDD anuncia 30 e só define **10**, seis já no jogo. | 18: os dez do GDD e oito novos ([relatório 4](planejamento-v0.6/4-desenho-academia-feitos.md)). |
| E-9 | Oferenda: bênçãos da Semente (comida ×11/10), da Estrada (soldo −20%) e da Vigília (+5 de moral no Cerco). | Aprovar para medir. Reduzir a que subir a Vitória em mais de 5 pontos percentuais. |
| E-10 | Oferenda: quando abre e se repete. | Com o Santuário avistado; nunca a mesma bênção em dois anos seguidos. |
| E-11 | Nome do posto na Temporada, cujas Crônicas outros leem, sem moderação (D-29). | O nome aparece só para o dono; na Crônica de terceiros vai o terreno. |
| E-12 | Ecos: quantos textos o autor topa ler? | 24, em dois lotes de 12. |
| E-13 | O rival muda a Horda ou é só história? | Só história nesta versão; temperamento depois de medir. |
| E-14 | Laços têm efeito? | Pequeno e visível, no máximo um por herói. |
| E-15 | Cartas de história têm prazo? | Não expiram, e não ocupam as duas vagas da mesa. |
| E-16 | Academia: onde abre? No Salão 6 do GDD, 0 de 50 Regulares chegam lá no Ano 1 do 3×. | Salão 3, três níveis. |
| E-17 | Quanto dura uma pesquisa? | Um ano; o Nv3 guarda uma Tradição, que passa de ano. |
| E-18 | O GDD multiplica o Legado pela dificuldade e o jogo não. | Corrigir o GDD agora. |
| E-19 | O mistério do Sino Submerso (várias pistas, três finais). | v0.7: é o melhor motivo para o dia 20 e o mais caro. |

## 5. Contratos transversais

### 5.1 Estado (uma versão por fase publicada)

| Versão | Forma nova (nomes propostos) |
| --- | --- |
| 47 | `map.outposts[].name`; `offering: { year, blessingId } \| null` e a bênção do ano anterior. Feitos da casa em `stats`, já aberto. |
| 48 | Marcadores de escolha com o ano; `horde.warlord`; `promise`. |
| 49 | `guild.bonds`. |
| 50 | `buildings.academy`; `research`. |
| 51 | Tradição e contadores dos Feitos de vários anos. |

Cada passo segue a receita do README do motor: não importa `content`, não sorteia, não emite.

### 5.2 Regras que evitam retrabalho

- **Protocolo 4, por adição.** Carta de história **não** ganha `kind` novo em `pendingDecisions`
  (subiria o protocolo): sai em campo próprio da visão, como os Votos.
- **Uma conta só.** `endYear` e a visão usam a mesma função pura de pontuação, com teste de
  paridade. A visão nunca soma um Feito que o jogador ainda não pode saber: 25 pontos a mais
  denunciam o segredo, mesmo sem o nome.
- **Modificador entra como fração antes do piso da taxa**, nunca sobre ganho já arredondado, e
  toda fonte nova (Oferenda, pesquisa) prova `advanceTo(t2)` ≡ `advanceTo(t1)` + `advanceTo(t2)`.
- **Sorteio** só em evento marcado, em fluxo próprio. O rosto do herói sai da semente e do
  identificador, calculado na visão, sem sorteio nem estado.
- **Decisões espaçadas.** Votos na virada, Promessa na primavera, Oferenda depois dos Votos,
  Academia ao longo do ano. Nunca duas novas na mesma visita sem o jogador procurar.
- **Texto livre** (nome de posto): 1 a 24 caracteres, letras, números, espaço, hífen e apóstrofo;
  sem controle nem marca de direção; escapado no Markdown da Crônica.

### 5.3 Justiça na Temporada

Quem entra até terça fecha o Ano 1 (56 h) até sexta às 08:00. Regra que muda pontuação ou força
é publicada **entre sábado e domingo às 23:00 de Brasília**, com o job horário já rodado: nenhuma
prova em disputa muda no meio, sem versão de regra por Temporada. Falhou a janela, espera a
seguinte. Fase só visual (B) publica qualquer dia.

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

## 6. Tarefas

Tamanhos: P até meio dia de agente, M um dia, G mais de um. Toda mecânica traz dado em `content`,
recusa legível, evento na Crônica, explicação na visão e teste.

### Fase A — Renome (estado 47)

| Tarefa | Entrega | Arquivos principais | Testes | Pronto quando |
| --- | --- | --- | --- | --- |
| **V6A-T1** Conta do ano (M) | Função pura compartilhada; teto de expedições (E-6); `yearProgress` na visão com parcelas e um próximo Feito. Linha em Hoje: "Renome do Ano 2: 87. O ano passado fechou em 214"; parcelas recolhidas no Reino; recorde pessoal. Diz "até aqui", nunca "se fechasse hoje". | `engine/{yearEnd,yearStats,view}.ts`, `content/{balance,feats}.ts`, `protocol/view.ts`, `web` Hoje e Reino | paridade com `endYear`, visão igual quando só o oculto difere, `yearEnd`, `vows` | A conta ao vivo no último instante é a do fecho. |
| **V6A-T2** Copiar resultado (M) | Texto com pontos, Cerco, Feitos, Votos e link com semente, ritmo, dificuldade e cenário; quem recebe confirma, com aviso de que aceitar arquiva o feudo atual. Na Temporada, sem semente antes do fecho. | `web` `YearChronicle`, `router`, `Welcome`, paleta; `leaderboard` se faltar dado | `router`, `season`, e2e `19-semente`, `22-temporada` | O link abre a mesma prova; trocar de feudo não mistura os dados. |
| **V6A-T3** Feitos à vista (M) | Cartógrafo (raio 3, 37 hexágonos, uma vez por partida), Celeiro Cheio, Senhor Amado, Rei de Ferro, Palavra Dada, Nenhum Passo Atrás, Por Um Fio, Das Cinzas. Progresso, até três em destaque, aviso na hora. Zero ponto (E-7). | `content/feats.ts`, `engine/{yearEnd,yearStats,moraleTurn}.ts`, `mapView` | `yearEnd`, `hexmap`, ranking conta só os seis, `landing/page` | "Terras conhecidas: 14 de 37" no Mapa e o Feito sai no momento certo. |
| **V6A-T4** Estado 47 e postos com nome (M) | Passo 46→47; ordem `nameOutpost`, três sugestões ou texto; nome no mapa, risco, dano e reparo; terceiros veem o terreno. | `migrations/v47.ts`, `outposts*`, `chronicle.ts` do servidor | `fixtures`, `migrations`, injeção de Markdown, Crônica de terceiro | Crônica antiga não muda. |
| **V6A-T5** Oferenda (G) | Três bênçãos, custo por nível do Salão, ano conferido na ordem, uma por ano, sem repetir a anterior, vale na próxima virada de dia. | novos `offerings.ts`, `offeringOrders.ts`; `economy`, `advance`, `battle`, Mapa | divisão exata, virada, ordem preparada no ano velho, duas abas | Nenhuma das três domina nas três dificuldades. |
| **V6A-T6** Brasão e selos (M) | Gerador de brasão a partir do nome e da semente (sem revelar a semente da Temporada); selo de cada Feito, em metal ou a seco; tudo some no discreto. | `web` novos `art/`, Reino, Crônica, cabeçalho | `theme`, `bundle`, capturas nos três temas e 390 px | Dois feudos têm brasões diferentes. |
| **V6A-T7** Fechamento da v0.5 (P) | CHANGELOG da 0.5.0 com data e SHA; `CLAUDE.md`, considerando o PR #10. | documentos | formato | Nada diz "em andamento" sobre a v0.5. |

### Fase B — Rosto do feudo (sem estado)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6B-T1** Base da arte (M) | Variáveis de cor nos três temas, molde do arco, luz por hora, chave de movimento, discreto. Confirmar se a visão informa o nível de todo edifício, inclusive no máximo; se não, acrescentar. | contraste, CSP sem `style`, peso por aba |
| **V6B-T2** Panorama (G) | Quatro estações, quatro horas, paz, fome e Cerco, portes pelo nível real dos edifícios, postos e danos à vista; recolhível e lembrado; versão baixa em Hoje. | não refaz no tique; capturas das combinações principais |
| **V6B-T3** Mapa ilustrado (M) | Explorado é pintado, avistado é traço, desconhecido é névoa; posto, dano e equipe a caminho. | névoa: o desenho não revela mais que a visão; teclado intacto; e2e `20`, `21` |
| **V6B-T4** Retratos (M) | Peças por classe, traço, ferimento e aparência definida no servidor; sem deduzir gênero pelo nome. | mesmo herói, mesmo rosto em qualquer navegador |
| **V6B-T5** Cartas com cena (M) | Moldura, lacre e oito cenas por tema, carregadas sob demanda; miniaturas das obras. | carta sem tema cai na moldura simples; 390 px |
| **V6B-T6** Página de apresentação (P) | Capturas e textos refeitos. | `page`, smoke |

### Fase C — Memória (estado 48)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6C-T1** Motor dos Ecos (M) | Escolha marcada com o ano; requisito "anos desde a escolha"; carta de história sem prazo, fora das duas vagas. | névoa dos marcadores; replay; partida migrada sem marcador não quebra |
| **V6C-T2** Ecos, lote 1 (M) | 12 cartas que citam uma decisão antiga e mudam conforme ela; aviso de que o conselho vai lembrar, sem dizer como. O eco nunca castiga de surpresa. | cobertura do Conselho; leitura do autor (D-30) |
| **V6C-T3** O rival (M) | O Senhor da Guerra ganha nome, brasão e fala; se vence ou escapa, volta citando o último Cerco; se cai, vem sucessor. Só história (E-13). | números do Cerco idênticos aos de antes |
| **V6C-T4** Promessa do Ano (M) | Na primavera, uma de três ambições; progresso no Renome; cumprida, dá título e frase na Crônica. Não cumprir não custa nada. | não confunde com Votos nem Feitos na tela |
| **V6C-T5** Primeira hora e volta curta (P) | Cena curta na fundação (no 1× a primeira carta só chega às 8 h) e, em ausência de menos de 4 h, uma linha do que houve e outra do que vem. | `returnReport`, e2e de retorno |

### Fase D — Laços (estado 49)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6D-T1** Laços e rixas (G) | Jornadas juntas somam convivência; em marcos, o jogador reconcilia, separa ou deixa disputar; efeito pequeno, um por herói. Ausência nunca desfaz laço. | divisão exata, herói que parte ou morre, previsão não revela marco |
| **V6D-T2** Ecos, lote 2 (M) | Mais 12, incluindo os que citam herói, laço, posto pelo nome e rival. | cobertura |
| **V6D-T3** O ano em quatro quadros (M) | O feudo no fim de cada estação, na Crônica do Ano. O retrato de cada estação precisa ser gravado; anos já fechados mostram só o inverno. | tamanho do dado gravado |

### Fase E — Academia, primeiras lições (estado 50)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6E-T1** Edifício (M) | Salão 3, três níveis, pelo caminho da Capela. | `migrations`, `fixtures`, planejadas |
| **V6E-T2** Pesquisa (G) | Uma por estação entre três, 6 h de jogo, fila própria, próxima agendável, vale até a estação voltar. | viradas, exclusão, replay, `nextPollMs` |
| **V6E-T3** Verão e inverno (G) | Seis pesquisas sem comida nem combate. A tela diz o que mudou ("+210 de madeira nesta estação"). | divisão exata com Oferenda, relíquia e posto juntos |

### Fase F — Ano completo (estado 51)

| Tarefa | Entrega | Testes e aceite |
| --- | --- | --- |
| **V6F-T1** Primavera e outono (G) | Seis pesquisas de comida e combate, cada uma medida contra "sem pesquisa". | matriz por opção; nenhuma acima de ~60% de escolha em todos os ritmos |
| **V6F-T2** Tradição e Feitos de longo prazo (M) | Nv3; Três Invernos, Relicário, Todos os Juramentos, Três Escolas. | anos longos |
| **V6F-T3** Cena do Cerco (G) | Três alas, brechas e a onda atual, só com o que a visão já mostra. | névoa; relatório sem mudança |

### Fase G — Fechamento

- **V6G-T1** Bots de todos os perfis usam Oferenda, Promessa e Academia, e mais de dois exploram;
  matriz remedida; **rodada nova de nove anos no 3×**, que hoje não existe (a matriz para no Ano 3).
- **V6G-T2** Revisão independente do risco, **antes** da publicação de A, C, D e E, não só no fim.
- **V6G-T3** GDD, arquitetura, READMEs, aceite, roteiro de 15 minutos, versão 0.6.0. Tag do autor.

## 7. Como saber se funcionou

Só com o que o servidor já guarda, sempre agregado, sem medição nova de pessoa:

| Medida | Hoje | Meta |
| --- | --- | --- |
| Cartas inéditas ou mudadas pela memória, dias 11 a 20, 3× (bot) | 10% | ≥ 30% |
| Contas com alguma ordem nos dias 1, 3, 7, 14 e 20 | medir antes da Fase A | subir |
| Partidas que chegam aos Anos 2, 4 e 6 | medir antes da Fase A | subir |
| Sessões por dia | medir antes da Fase A | **alerta**, não meta: se subir sem permanência, o jogo está cobrando presença |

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
| Regra nova no meio da Temporada | Janela de fim de semana (§5.3). |
| Desenho entrega segredo do mapa ou da Horda | A arte só lê a visão; teste de visão igual quando só o oculto difere. |
| Arte trava no app por CSP ou estilo embutido | V6B-T1 antes de qualquer tela. |

## 9. Fora da v0.6

Mistério do Sino Submerso e coleção de curiosidades (v0.7); aposentadoria de heróis, anos marcados,
casas vizinhas e livro da linhagem (candidatos à v0.7); temperamento do rival na Horda; Necromante,
Caçada ao Dragão, plantas, Inverno longo; cenários e classes pelo Legado; som, inglês, auditoria
completa de acessibilidade; cópia externa de backup (decisão de 2026-12-21); interação entre feudos.
O GDD §16 chama a v0.6 de "Polimento": corrigir ao aprovar este plano.

## 10. Registro de execução

| Tarefa | Data | Commit | Agente | Resultado |
| --- | --- | --- | --- | --- |
