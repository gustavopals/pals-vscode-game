> Relatório de agente (Claude Opus 5.5), 2026-12-21, base `7c1d3e08`. **Insumo do planejamento, não decisão.** Onde divergir do [roadmap](../roadmap-v0.6.md), vale o roadmap.

**Veredito:** as quatro cabem na primeira fase. Só a Oferenda cria uma decisão nova. As outras dão meta, vínculo e convite, e sozinhas não sustentam o dia 20. Nada foi editado nem executado. Os valores marcados **[P]** são propostas sem medição.

## Fatos que mudam o desenho

- **A conta do ano já existe.** Ela soma população máxima ×1, batalha vencida 10, expedição 5, carta 1, Cerco 100 (+50 se Glorioso) e Feito 25 (`yearEnd.ts:28-37`, `balance.ts:1480-1488`).
- **Patrulha rende ponto fácil.** Cada envio vale 5, e a Patrulha dura 15 min de jogo (`patrol.ts:34`). Trinta e seis Patrulhas dão 180 pontos, mais que a Vitória. Mostrar os pontos ao vivo e premiar o mapa vai expor isso.
- **O raio 3 tem 37 hexágonos, e só a sede nasce explorada** (GDD:520). Cada Patrulha abre um, e o Rastreador abre outro (`mapTurn.ts:94-127`).
- **Fechar o raio 3 é meta longa.** O bot Explorador faz de 5 a 13 expedições no ano Normal em Senhor (CSV de 02/12). Cinco dos sete perfis não exploram nada que sirva a um posto (`balance-v0.5.md:174`).
- **O Santuário fica no anel 4** (`map.ts:123`). Pela Patrulha, ele só vem depois do raio 3 inteiro, mas a Torre Nv1 já o deixa **Avistado** (GDD:525).
- **O link atual leva só a semente** (`router.ts:95-99`). Ritmo e cenário também mudam a jornada (GDD:521 e 840).
- **O jogador passa por muitos anos.** No Rápido o ano dura 56 h (GDD:196): o dia 7 é a virada para o Ano 4, e o dia 20 cai no Ano 9. No Normal, o dia 20 cai no Ano 3.

## 1. Pontuação do ano ao vivo

**Tela (Hoje, uma linha):**
> **Renome do Ano 2: 87.** O ano passado fechou em 214. *Falta uma sabotagem para o Feito Sabotador.*

"Ver a conta", na aba Reino, abre as parcelas recolhidas. Os números são exemplos.

**Regra [P]:**
- Usar a mesma função de `endYear`, sem Cerco nem Feitos ainda não conquistados.
- Chamar de "até aqui", nunca de "se fechasse hoje": antes do Cerco, isso pareceria fracasso.
- Mostrar um só próximo Feito, o mais perto de fechar.
- Comparar com `stats.yearScore`, que já guarda o ano anterior (`yearEnd.ts:39`).
- Contar para pontos só as primeiras 12 expedições do ano, no máximo 60.

**Não mostrar:**
- projeção final ou chance de vitória;
- pontos ao lado de cada botão;
- Regicida e Sabotador antes do outono;
- a porcentagem da Finta;
- posição estimada na Temporada.

**Bordas:**
- **Ano 1:** sem comparação, "Os escribas abriram a primeira página."
- **Queda:** o Renome não diminui. "O feudo caiu; o que foi feito continua escrito."
- **Ano recém-aberto:** mostrar o resultado do ano fechado até a primeira visita.
- **Partida migrada:** os contadores já existem. Se faltar o ano anterior, omitir a comparação.
- **Temporada:** só a própria conta. O teto não pode mudar no meio da semana.
- **Celular:** a linha quebra e as parcelas ficam recolhidas.

**Diverte** porque cada visita move uma marca. **Pode irritar** se virar lista de tarefas.
**Menor recorte:** a linha, o ano anterior e um Feito.

## 2. Copiar resultado do ano

**Tela (Crônica do Ano e aviso da virada):** botão "Copiar o feito dos escribas".
> Pedra Alta fechou o Ano 1 com 268 de Renome. Vitória Gloriosa; Feitos: Primeiro Inverno, Muralha Intacta. Sem Votos. Rápido, Senhor.
> Governe a mesma terra: [link]

**Regra [P]:**
- Só para ano fechado, com os dados do `yearEnded`.
- O link preenche semente, ritmo, dificuldade e cenário, e quem recebe confirma.
- O texto não leva nome do jogador nem identificador da conta.

**Bordas:**
- **Queda:** texto digno. "Pedra Alta caiu no inverno e ainda está de pé."
- **Ano 2 em diante:** dizer "a jornada começa no Ano 1", porque a semente não reproduz o feudo do autor.
- **Temporada:** sem semente até o ranking fechar (a visão já a esconde, `repository.ts:322`).
- **Serra do Ferro:** avisar que exige 200 de Legado (`map.ts:61`).
- **Quem já tem feudo:** deixar claro que aceitar arquiva o atual (`Settings.tsx`, "Esta partida").
- **Celular ou cópia negada:** mostrar o texto selecionável.

**Diverte** pelo desafio pronto. **Pode irritar** se o link prometer igualdade e abrir outro ritmo.
**Menor recorte:** copiar texto e link completo, sem imagem nem página pública.

## 3. Cartógrafo e postos batizados

**Tela (Mapa):**
> **Terras conhecidas: 14 de 37.** A névoa recua a cada patrulha.

Ao fechar: "Não há mais névoa ao redor de Pedra Alta. **Cartógrafo.**" Depois, o contador passa a "de 91".

**Regra do Feito [P]:**
- Contar Explorado e Reivindicado até a distância 3, incluindo a sede.
- Conceder **uma vez por partida**, no ano em que o raio 3 se completa. Sem essa trava, daria 25 pontos todo ano.
- Registrar na Crônica, sem pontos, as marcas de 7 e 19, que equivalem aos anéis 1 e 2 cheios.

**Batismo [P]:**
> Como o povo chamará este posto? *Vigia do Corvo · Marco do Norte · escrever outro*

- De 1 a 24 caracteres, grátis, já durante a obra.
- Trocar o nome não reescreve a Crônica. Vazio volta a "Floresta (2,-1)".
- O nome aparece no mapa, no aviso de risco, no dano e no reparo.

**Bordas:**
- **Mapa migrado já completo:** o Feito sai no próximo fecho de ano.
- **Queda:** a névoa não volta. O posto fica danificado e mantém o nome.
- **Virada do ano:** o contador continua.
- **Temporada:** as Crônicas são lidas por outros (GDD:845) e não há moderação de nomes (D-29). Mostrar o terreno a terceiros e o nome só ao dono.
- **Celular:** contador acima da grade, batismo na ficha.

**Diverte** porque explorar ganha fim e a perda ganha nome. **Pode irritar** pela repetição de até 36 envios.
**Menor recorte:** contador, Feito único e nome com três sugestões. As marcas de 7 e 19 podem sair.

## 4. Oferenda no Santuário

**Tela (ficha do hexágono):**
> O altar aceita uma oferenda por ano. O que Pedra Alta pedirá?

| Bênção [P] | Efeito até a virada do ano | Comparação | Serve a quem |
|---|---|---|---|
| **da Semente** | Comida produzida ×11/10 | Posto e Coração de Carvalho dão ×23/20 em um recurso; Comida escassa tira 20% | cresce ou aceitou Comida escassa |
| **da Estrada** | Soldo dos heróis −20% | Parente do Selo do Rei Antigo, que corta à metade o ouro de duas cartas | mantém muitos heróis |
| **da Vigília** | +5 de moral do exército, só no Cerco | Metade do Chifre dos Ancestrais (+10 em toda batalha) | teme o inverno |

**Regra [P]:**
- **Custo:** 50 de comida e 25 de ouro por nível do Salão. No Nv3, 150 e 75; o festival custa 100 e 50.
- **Início:** vale na próxima virada de dia, como as relíquias, e não se troca.
- **Sem repetição:** a bênção do ano anterior fica indisponível. No Rápido haverá nove escolhas em 20 dias, e sem isso a favorita vira rotina.
- **Acesso:** basta o Santuário **Avistado** pela Torre Nv1. A relíquia continua exigindo Explorado.

**Equilíbrio:**
- A Semente vale pouco com o Celeiro cheio, e o Regular já desperdiça comida (`balance-v0.5.md:262`).
- A Estrada quase nada dá a quem tem um herói.
- A Vigília é a mais perigosa, porque o Cerco vale 100 a 150 pontos.
- **Critério [P]:** medir cada bênção sozinha. Se uma subir a vitória em mais de 5 pontos percentuais ou vencer em todos os perfis, reduzir.
- Semente com Comida escassa dá ×0,88: alivia o Voto, sem anulá-lo.

**Bordas:**
- **Ano 1:** abre com a Torre.
- **Depois do Cerco:** a Vigília sai da lista.
- **Fim do ano:** avisar quantos dias restam.
- **Queda:** a bênção segue até a virada. O novo ano libera outra.
- **Migrada:** uma oferenda no ano corrente, se o Santuário já estiver avistado.
- **Temporada:** mesmas opções e custos para todos, só a partir de uma semana nova.
- **Celular:** três cartões empilhados e uma confirmação.

**Pode irritar** se parecer obrigação com prazo: não oferecer não gera alerta nem perda.
**Menor recorte:** três bênçãos, um custo, uma ficha, sem animação nem sorteio.

## Dia 1, dia 7 e dia 20

| Entrega | Dia 1 | Dia 7 | Dia 20 | O que falta para voltar |
|---|---|---|---|---|
| Renome | Primeira meta | Superar o ano anterior | Fraco se só repetir | Recorde pessoal e "desde a última visita" |
| Copiar | Nada, sem ano fechado | Forte | Bom a cada virada | Alguém responder ao desafio |
| Cartógrafo e nomes | Contador; postos só no Salão Nv5 | Forte | Nomes ficam; Feito pode ter acabado | Algo novo a achar nos anéis 4 e 5 |
| Oferenda | Escolha simples após a Torre | Combina com Votos | Melhor das quatro, pela não repetição | Novas bênçãos ou situações que mudem a melhor |

**Lacuna principal:** nenhuma cria um acontecimento inesperado entre visitas. Isso cabe à frente de mecânicas novas. Aqui, o reforço barato é o recorde pessoal.

## Cabe em uma sessão curta?

**Sim, com um limite: só uma linha nova fixa na aba Hoje.** Ela já reúne decisões, Votos, "Antes de partir", objetivos e Relatório (`Today.tsx:569-605`).

- **Hoje:** a linha do Renome, depois dos objetivos. A Oferenda aparece em "Antes de partir" uma vez por ano, só com a janela de Votos respondida ou fechada.
- **Mapa:** contador, batismo e Oferenda.
- **Crônica:** copiar.
- **Reino:** parcelas.

Em uma visita comum, o acréscimo é ler uma linha. Oferenda, batismo e cópia são raros.

## Decisões do autor

1. **Pontos de expedição:** (a) sem teto; (b) teto de 12 por ano; (c) Patrulha não pontua. **Recomendo (b)**, porque preserva a exploração e fecha o atalho antes de exibi-lo.
2. **Acesso à Oferenda:** (a) Santuário Avistado; (b) Explorado. **Recomendo (a)**, porque (b) esconderia a novidade da maioria.
3. **Repetir a bênção:** (a) livre; (b) nunca em anos seguidos. **Recomendo (b)**, porque mantém a escolha viva no dia 20.
4. **Bênçãos e custo:** (a) aprovar os valores para medir; (b) trocar a Vigília por efeito econômico. **Recomendo (a)**, com o limite de 5 pontos percentuais.
5. **Cartógrafo:** (a) uma vez por partida; (b) todo ano com o mapa completo. **Recomendo (a)**, porque Feito repetido sem esforço infla o Legado.
6. **Nomes de postos na Temporada:** (a) visíveis a todos; (b) só ao dono; (c) lista fixa. **Recomendo (b)**, porque não há moderação.
7. **Link do desafio:** (a) só semente; (b) semente, ritmo, dificuldade e cenário. **Recomendo (b)**, porque só assim o desafio é comparável.
8. **Publicação:** (a) qualquer dia; (b) sábado ou domingo, com os Anos 1 da Temporada já fechados. **Recomendo (b)**, para não mudar a regra durante a prova.
