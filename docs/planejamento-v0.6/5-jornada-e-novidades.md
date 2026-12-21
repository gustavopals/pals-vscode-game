> Relatório de agente (Claude Opus 5.5), 2026-12-21, base `7c1d3e08`. **Insumo do planejamento, não decisão.** Onde divergir do [roadmap](../roadmap-v0.6.md), vale o roadmap.

# Jornada e engajamento: diagnóstico e propostas para a v0.6

**Método.** Li o GDD, o roadmap, o conteúdo e a tela Hoje. Simulei 20 dias reais com o motor da v0.5 numa cópia temporária, sem tocar no worktree. Usei o bot `explorador`, com 4 sementes e 3 visitas por dia. São médias de bot e servem para ver a forma da curva, não para prever gente.

## 1. Mapa da jornada atual (FATO)

| Momento | Ritmo 3x | Ritmo 1x |
|---|---|---|
| Minuto 1 | Votos, 3 objetivos ativos (`balance.ts:1054`), obras e aldeões | Igual |
| 1ª hora | Só economia; a 1ª carta vem às 2h40 (`balance.ts:1120`) | Só economia; a 1ª carta vem às 8 h |
| Dia 1 | Uivos às 6 h e lobos às 10 h (`balance.ts:1182`); 6 cartas, 10 objetivos | 2 cartas; 14 das 24 horas sem evento relevante |
| Dia 2 | Outono às 32 h: Fortaleza e presságios; 1ª expedição | Edda às 24 h, lobos às 30 h |
| Dia 3 | Cerco por volta de 52 h; o ano fecha em 56 h | Verão; Acampamento |
| Dia 5 | Fecha o Ano 2, com Trolls (`horde.ts:52`) | Outono, Fortaleza, sabotagem |
| Dia 7 | Fecha o Ano 3; relíquias e lendárias já vistas | 1º Cerco e Crônica |
| Dia 10 | Ano 5; 1,5 carta inédita no dia | Ano 2, verão; 2,8 inéditas |
| Dia 14 | Fecha o Ano 6; 0,8 inédita | Fecha o Ano 2; 1,3 inédita |
| Dia 20 | Ano 9; nenhuma inédita | Ano 3, entrando no inverno; 1,5 inédita |

**Quanto conteúdo existe**
- **Cartas:** 59, contra a meta de 60 do GDD (§7.2). Seis são recorrentes (`kingsCollector.ts:9`, `standalone.ts:29,90,153,217`, `war.ts:671`). A lista de vistas zera todo ano (`council.ts:834`).
- **Objetivos:** 21, todos de uma vez só (`objectives.ts:107-260`). Os sazonais ficaram de fora (GDD §12.2).
- **Destinos:** 11 modelos (`ids.ts:265`), com 3 variantes cada. O motor percorre as três antes de repetir uma.
- **Outros:** 6 Feitos (`feats.ts:4-18`), 8 relíquias, 4 Mestres e 4 Votos.

**Onde começa a repetir, no 3x**
- **Cartas:** o bot viu cerca de 45 das 59. Nos dias 1 a 5, 28 das 31 cartas eram inéditas. Nos dias 11 a 20, só 6,5 de 64, ou seja, **10%**.
- **Objetivos:** acabam por volta do dia 6. Depois disso, nada na tela Hoje aponta uma meta.
- **Destinos:** o último inédito aparece no dia 7. Seguem cerca de 4,5 expedições por dia para lugares conhecidos.
- **No 1x** o desgaste é mais lento: os destinos novos vão até o dia 13, e 24% das cartas dos dias 14 a 20 ainda são inéditas.

**Os vazios**
1. **Do dia 8 em diante, no 3x.** O feudo segue movimentado, com 1 a 6 horas por dia sem evento, mas quase nada é inédito. Falta novidade, não atividade.
2. **Primeiras 8 horas no 1x.** Não há nenhuma história antes da primeira carta.
3. **Volta curta.** Com menos de 4 horas de ausência, a tela diz "Nada de novo desde a sua última visita" (`components/Today.tsx:579`; limite em `returnReport.ts:35`), mesmo que algo tenha acontecido.
4. **Heróis sem passado.** O estado guarda nível, traços, itens e chegada (`engine/src/types.ts:321-349`), mas não feitos nem relações. Os relatórios de expedição ficam só nos 3 últimos (`balance.ts:1286`).
5. **Entre partidas** só passam os pontos de Legado.

## 2. Novidades candidatas (PROPOSTA)

**A. Ecos: cartas que lembram**
- **Fantasia:** "A menina que abriguei no Ano 1 voltou, e agora comanda uma caravana."
- **Laço:** uma escolha grava um marcador; 1 a 3 anos depois chega uma carta que cita a decisão e muda conforme ela.
- **Vazio:** cartas repetidas a partir do dia 8.
- **Por que voltar:** curiosidade de saber no que deu.
- **Profundidade:** escolher entre o ganho de agora e a relação futura.
- **Risco:** muito texto para o autor aprovar; o eco não pode virar castigo surpresa.
- **Tamanho:** M, quase todo conteúdo.
- **Reaproveita:** marcadores, variantes de texto e continuações. Falta o requisito "anos desde a escolha".

**B. Laços e rixas entre heróis**
- **Fantasia:** "Edda e Rolf não se falam desde o Pântano."
- **Laço:** jornadas juntas somam convivência. Em marcos fixos, uma carta pede que o senhor decida: reconciliar, separar ou deixar que disputem. O resultado é um laço com efeito pequeno e visível.
- **Vazio:** expedições repetidas e heróis sem passado.
- **Por que voltar:** apego.
- **Profundidade:** montar a equipe por afinidade ou por força.
- **Risco:** virar conta de otimização; por isso, no máximo um laço por herói.
- **Tamanho:** M.
- **Reaproveita:** equipe, relatórios e cartas com herói.

**C. O Senhor da Guerra tem nome**
- **Fantasia:** um rival que volta, com cicatriz e provocação.
- **Laço:** cada ano traz um comandante com nome e temperamento, e os presságios dão pistas dele. Se vence ou escapa, volta citando o último Cerco. Se cai, vem um sucessor.
- **Vazio:** Cercos parecidos nos anos seguintes.
- **Por que voltar:** acerto de contas e curiosidade sobre o próximo.
- **Profundidade:** preparar-se para o temperamento ou manter a formação de sempre.
- **Risco:** mexer no balanceamento. Primeiro só história, depois pesos.
- **Tamanho:** P só com texto; M com temperamento.
- **Reaproveita:** memória da Horda, presságios e a unidade que já existe sem nome (`enemies.ts:152`).

**D. O mistério do Sino Submerso**
- **Fantasia:** um sino toca sob o lago nas noites sem vento.
- **Laço:** seis pistas ao longo de três ou mais anos, vindas de destinos, cartas e do Santuário. O jogador junta as pistas e escolhe uma de três interpretações; cada uma abre um final.
- **Vazio:** dias 5 a 20.
- **Por que voltar:** a pergunta fica aberta.
- **Profundidade:** gastar expedições com pistas ou com saque; interpretar.
- **Risco:** a resposta se espalha; a semente deve escolher a verdade. A verdade fica oculta no servidor.
- **Tamanho:** G.
- **Reaproveita:** hexágonos, marcadores e nós de descoberta.

**E. Promessa do Ano**
- **Fantasia:** anunciar ao povo como este ano será lembrado.
- **Laço:** na primavera, escolher uma de três ambições, como "ninguém passa frio" ou "limpar as estradas". O progresso aparece na tela Hoje. Cumprir dá título e frase na Crônica; falhar só não dá.
- **Vazio:** o fim dos objetivos, por volta do dia 6.
- **Por que voltar:** meta escolhida por quem joga.
- **Profundidade:** cada promessa puxa a economia para um lado.
- **Risco:** confundir com Votos e Feitos. Voto é dificuldade, Feito é registro, Promessa é intenção.
- **Tamanho:** M.
- **Reaproveita:** condições dos objetivos e a virada do ano.

**F. Aposentadoria e aprendizes**
- **Fantasia:** a velha guerreira pendura a espada e treina a sobrinha.
- **Laço:** um herói de nível alto pode se aposentar por escolha do jogador. Vira conselheiro e abre opções em cartas; um aprendiz herda um traço e o sobrenome.
- **Vazio:** elenco parado depois do dia 10.
- **Por que voltar:** ver a linhagem crescer.
- **Profundidade:** força agora ou futuro da casa.
- **Risco:** perder alguém querido; nunca automático.
- **Tamanho:** M.
- **Reaproveita:** heróis de carta, traços e limite da Taverna.

**G. Três casas vizinhas**
- **Fantasia:** uma viúva astuta, um barão falido e uma abadia que sabe demais.
- **Laço:** vizinhos simulados mandam cartas, pedem ajuda e lembram a resposta. A relação muda preços, avisos e reforços.
- **Vazio:** mundo sem gente fora dos muros, sobretudo após o Ano 2.
- **Por que voltar:** acompanhar histórias alheias.
- **Profundidade:** ajudar um desagrada outro.
- **Risco:** escopo; exige rotina anual própria.
- **Tamanho:** G. Em versão só de cartas, M.
- **Reaproveita:** Conselho, Mercado e caravanas.

**H. Anos marcados**
- **Fantasia:** o Ano do Cometa, o Ano das Duas Colheitas.
- **Laço:** a virada sorteia, às vezes, um evento raro anunciado desde o primeiro dia, com uma regra leve e uma carta própria.
- **Vazio:** anos iguais entre si.
- **Por que voltar:** descobrir que ano será este.
- **Profundidade:** replanejar o ano.
- **Risco:** desigualdade no ranking. Na Temporada, a semente já é igual para todos.
- **Tamanho:** M.
- **Reaproveita:** sorteio na virada e fatores de produção.

**I. Gabinete de Curiosidades**
- **Fantasia:** uma estante de objetos estranhos, cada um com sua história.
- **Laço:** destinos conhecidos rendem objetos sem poder. Conjuntos de três revelam um relato e podem abrir uma opção de carta ou uma pista de D.
- **Vazio:** 4,5 expedições repetidas por dia.
- **Por que voltar:** completar uma história, não uma barra.
- **Profundidade:** escolher destino pelo relato ou pelo ganho; baixa sozinha, boa junto de D.
- **Risco:** virar lista de tarefas; sem raridade e sem repetidos.
- **Tamanho:** M.
- **Reaproveita:** recompensas de nó e a regra de "próximo que falta" das relíquias.

**J. Livro da Casa**
- **Fantasia:** a estante com a história de todos os seus feudos.
- **Laço:** no fim do ano, o jogador escolhe uma cena para guardar. O Livro fica na conta. Uma partida nova começa com uma lembrança: um nome, um brasão ou uma carta que cita o feudo antigo.
- **Vazio:** herança entre partidas.
- **Por que voltar:** autoria e memória.
- **Profundidade:** decidir o que merece ser lembrado.
- **Risco:** levar vantagem para a Temporada; a herança deve ser só narrativa.
- **Tamanho:** M (servidor e app).
- **Reaproveita:** Crônicas e a conta de Legado.

## 3. Ranking por diversão x custo (PROPOSTA)

| Ordem | Novidade | Por quê |
|---|---|---|
| 1 | **A. Ecos** | Ataca o maior vazio medido com pouca regra nova |
| 2 | **C. Rival com nome** | A versão de texto é pequena e muda o tom do Cerco |
| 3 | **B. Laços e rixas** | Dá sentido às expedições repetidas |
| 4 | **E. Promessa do Ano** | Repõe a meta que some por volta do dia 6 |
| 5 | **D. Sino Submerso** | Melhor motivo para o dia 20, mas caro; começar por um arco |
| Depois | J, I, F, H, G | J ganha valor quando já houver histórias; G é candidata a tema de versão |

**Como se combinam com o que já está decidido**
- **Pontuação ao vivo + E:** a pontuação diz quanto vale o ano; a Promessa diz sobre o que ele é.
- **Copiar resultado + C e E:** o texto ganha uma história ("prometi estradas limpas e derrubei o Corvo-Rei").
- **Cartógrafo e batizar postos + D e A:** explorar encontra pistas, e as cartas podem citar o posto pelo nome.
- **Oferenda + D:** o Santuário é o lugar natural de uma pista.
- **Academia:** evitar que ela, Oferenda, Votos e Promessa peçam escolha na mesma visita. Sugiro Votos na virada, Promessa na primeira semana de jogo, Oferenda no verão e Academia ao longo do ano.
- **Feitos completos + B e A:** alguns Feitos podem contar histórias, não só números.

**Dois ajustes pequenos**
- Trocar o "Nada de novo" das voltas curtas por uma linha do que aconteceu e outra do que está por vir.
- Pôr uma cena curta na primeira hora, porque no 1x a primeira carta só chega às 8 h.

## 4. O que evitar, como chamar de volta e como medir

**Evitar (PROPOSTA)**
- Sequência diária, bônus por entrar todo dia ou recompensa que expira para pressionar.
- Sorteio pago, raridade artificial e contagem regressiva sem função na história.
- Laço que se desfaz, ou vizinho que se ofende, porque a pessoa ficou fora.
- Aviso novo para cada novidade. O limite atual é de 3 por hora (`policy.ts:25`) e deve continuar.

**Dar motivo respeitando a pausa (PROPOSTA)**
- Terminar a visita com uma pergunta aberta, não com uma ameaça: "Rolf quer falar com você quando voltar."
- História importante espera pelo jogador. Ecos, laços e pistas não expiram com perda.
- Mostrar em "Antes de partir" uma única linha do que está a caminho.

**Medir com o que o servidor já guarda**
- **FATO:** `commands` tem tipo, conteúdo e hora; `game_events` tem os eventos; `chronicles` e `legacy_ledger` têm os anos. O `ops.sql` já calcula sessões por intervalo de 30 minutos (linhas 88 e 151).
- **FATO:** `accounts.last_seen_at` guarda só a última visita. Quem abre e não dá ordem não aparece como sessão.
- **PROPOSTA:** acompanhar, sempre agregado:
  1. contas com ordem nos dias 1, 3, 7, 14 e 20;
  2. proporção de cartas inéditas por dia de partida;
  3. cartas respondidas contra expiradas, comparando Ecos e comuns;
  4. partidas que chegam aos Anos 2, 4 e 6;
  5. sessões por dia, como **alerta**: se subirem muito sem melhorar a permanência, o jogo está cobrando presença.
- **Meta sugerida:** no 3x, passar de 10% para pelo menos 30% de cartas inéditas ou com texto alterado pela memória nos dias 11 a 20.

## Decisões que só o autor toma

1. **Foco da v0.6:** (a) A, C, B e E; (b) só A e C; (c) incluir D. **Recomendo (a)**, com D na versão seguinte, porque cobre cartas, Cerco, heróis e metas sem depender do item mais caro.
2. **Volume de texto:** (a) 12 Ecos; (b) 24; (c) 40. **Recomendo (b)**, em dois lotes, para caber na sua leitura.
3. **Rival:** (a) só história; (b) temperamento muda a Horda. **Recomendo (a) primeiro**, porque os Cercos do 3x já têm muitas Quedas medidas nos bots.
4. **Laços:** (a) só narrativos; (b) efeito pequeno. **Recomendo (b)**, para que montar a equipe seja uma decisão.
5. **Herança entre partidas:** (a) só narrativa; (b) com vantagem. **Recomendo (a)**, para manter o ranking justo.
6. **Prazo das cartas de história:** (a) 24 h como as outras; (b) esperam sem prazo. **Recomendo (b)**, fora do limite de 2 cartas na mesa, para não travar o Conselho.
