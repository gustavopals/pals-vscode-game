> Relatório de agente (Claude Opus 5.5), 2026-12-21, base `7c1d3e08`. **Insumo do planejamento, não decisão.** Onde divergir do [roadmap](../roadmap-v0.6.md), vale o roadmap.

O protótipo está pronto e as 29 capturas estão em disco: panorama, mapa, carta, quatro retratos e seis selos, em claro e escuro, a 1280 e 390 px. O worktree `v6-plano` não foi alterado.

- **Protótipo:** `maquete/index.html` (247 KB, sem recurso externo)
- **Capturas:** `(capturas fora do repositório)`. Comece por `feudo-1280-escuro.png`, `feudo-1280-escuro-cerco.png`, `mapa-1280-claro.png`, `conselho-1280-claro.png`, `guilda-1280-escuro.png` e `cronica-390-escuro.png`.
- **Fonte editável:** `maquete/fonte/` (`montar.mjs` gera o HTML e `fotos.mjs` refaz as capturas)

## 1. Diagnóstico (FATO)

Caminhos relativos a `packages/web/src/`.

| Tela | O que é pobre |
|---|---|
| Feudo | O cabeçalho é só texto (`components/Header.tsx:137-169`). A estação é uma linha cinza (`:150`). Um feudo do dia 1 e um do dia 20 têm a mesma cara. |
| Mapa | Cada terreno é uma cor chapada com um ícone de interface: floresta é uma seta, campo é um traço, lago é um pulso (`ui/hexmap.ts:62-71`, `components/HexMap.tsx:150-172`). |
| Guilda | Todos os heróis usam o mesmo ícone; a ficha é nome e linhas de texto (`components/HeroesPanel.tsx:86-104`). |
| Conselho | A tipografia é boa, mas não há imagem (`components/CouncilCard.tsx:90-108`). |
| Cerco | O clímax do ano parece um formulário (`components/SiegePanel.tsx:111-127`). |
| Crônica e Feitos | O resumo do ano é um parágrafo com ícone (`components/YearChronicle.tsx:46-58`). |
| Boas-vindas | Título, frase e campos (`components/Welcome.tsx:156-161`); a página de apresentação promete mais do que essa tela mostra. |

**O que deve ficar:**
- a bancada de editor e as tabelas de números;
- a carta como folha de leitura (`styles.css:1010-1075`);
- a navegação por teclado do mapa;
- a regra de nada ser dito só pela cor;
- os três temas.

**Restrições encontradas:**
- O modo discreto só muda a barra de status, o título da aba, os avisos e os contadores (`ui/format.ts:768`, `workbench/Workbench.tsx:318`). As abas não mudam.
- O app não tem animação (`styles.css:1401`), e o GDD §13.7 diz "animações são zero por padrão".
- A visão manda classe e traços do herói só como rótulo, e a carta sem o id do modelo (`packages/protocol/src/view.ts:530-539` e `:387-408`). Também não existe aparência ou gênero do herói.

## 2. Direção visual (PROPOSTA)

1. **O editor é a moldura; o feudo é o documento aberto.** A arte vive só dentro da aba. Barras, árvore e tabelas ficam sóbrias.
2. **A imagem informa.** Fumaça é paz, corvos são fome, tochas são Cerco. O texto sempre repete o que a imagem diz.
3. **O arco é a assinatura.** O logotipo e as janelas da página de apresentação já o usam; retratos, cartas e quadros do ano passam a usar.
4. **O que se conhece ganha tinta.** No mapa, explorado é pintado, avistado é só traço, desconhecido é névoa.
5. **Uma luz só por cena.** A hora define o lado iluminado, a sombra e as janelas acesas.
6. **Pouco movimento, lento, e nunca necessário para entender.**

| Modo normal | Modo discreto |
|---|---|
| Panorama, brasão, retratos, lacre, ilustrações, selos, letra Fraunces, movimento | Tudo isso some |
| Mapa pintado | Grade de hoje, com ícones |
| Feitos em selos | Feitos em lista |

Custos, prazos e botões são iguais nos dois modos.

## 3. Melhorias (PROPOSTA)

Os KB são comprimidos. "Medido" é o gzip do código da maquete; o resto é estimativa. Hoje o app compilado no repositório principal tem cerca de 146 KB de JS e 14,5 KB de CSS comprimidos.

| # | Melhoria | Onde entra | Tam. | KB | Por que voltar a olhar |
|---|---|---|---|---|---|
| 1 | **Panorama do feudo**: 4 estações, 4 horas, paz/fome/Cerco, 3 portes | Topo do Feudo; versão baixa em Hoje | G | 14 medido, mais 3 de paletas | A cena muda entre visitas, e cada obra aparece nela |
| 2 | **Mapa ilustrado**: 8 terrenos, sede, covil, acampamento, posto, equipe a caminho | `HexMap.tsx` | M | 5 medido | Explorar vira colorir o reino |
| 3 | **Retratos por peças**: classe veste, traço marca, nome dá o rosto, ferimento aparece | Guilda, Taverna, relatórios | M | 5 medido | O jogador reconhece e se apega à equipe |
| 4 | **Carta com moldura, lacre e cena**: 8 cenas por tema, não uma por carta | `CouncilCard.tsx` | M | 2 a 3 por cena, sob demanda | Cada carta parece um acontecimento |
| 5 | **Brasão do feudo**, criado do nome e repetido nas bandeiras | Cabeçalho, Reino, Crônica | P | 1 a 2 | Identidade que dá para mostrar |
| 6 | **Selos dos Feitos**: metal quando ganho, gravação a seco quando falta | Crônica e Reino | P | 3 | O espaço vazio pede para ser preenchido |
| 7 | **O ano em quatro quadros**: o feudo no fim de cada estação | Crônica do Ano | M | 1 (reusa o 1) | Lembrança do ano |
| 8 | **Cena do Cerco**: a muralha em três alas, com brechas e a onda atual | `SiegePanel.tsx` | G | 5 a 7 | O clímax ganha imagem |
| 9 | **Miniaturas das obras** por faixa de nível | `ConstructionsPanel.tsx` | P | 3 | Mostra o que o custo compra |
| 10 | **Movimento leve**: bandeira, fumaça, tocha, neve | CSS do panorama | P | menos de 1 | O feudo parece vivo |

A maquete cobre a 8 só pelo panorama em Cerco; o corte por alas não foi desenhado. Em 5, o gerador de brasões também não existe: há um exemplo fixo.

**Ordem sugerida:** 5, 6 e 2 (pouco risco), depois 1, 3 e 4, e por fim 7, 9, 10 e 8. Se só couber uma, faça a 1.

**Cuidados para produzir:**
- A maquete calcula cores em JavaScript e usa estilo embutido. No app, as cores vão para variáveis em `themes.css`, com classes.
- O panorama cheio tem de 2.500 a 3.100 formas e leva de 5 a 9 ms para gerar o texto do SVG nesta máquina. Ele não pode ser refeito a cada segundo com o relógio: só quando estação, hora, situação ou nível mudar.
- Retratos e cartas pedem campos novos na visão (`classId`, ids de traço, aparência, tema da carta). São adições e não sobem o protocolo.
- Falta confirmar se a visão informa o nível de edifícios já no máximo, porque a lista de obras traz só o que ainda dá para melhorar.
- Tela nova exige refazer as capturas da página de apresentação.

## 4. Conferência (FATO)

- Renderizei tudo com o Playwright em modo headless e olhei as telas nas duas larguras e nos dois temas, mais Cerco, fome, dia 1 e modo discreto.
- Corrigi, entre outros: árvores e pedreira feias, cores genéricas, noite de inverno azul demais, texto cortado na árvore lateral, ornamento sobre o texto da carta em 390 px, espaço vazio na carta e selos com cara de medalha pronta.
- As 144 combinações do panorama geram sem valor inválido. Não houve erro de página, rolagem lateral nem acesso à rede.
- O menor contraste de texto medido foi 5,5:1.

**Não verificado:**
- As animações em movimento: as capturas usam movimento reduzido.
- O alto contraste, que não está na maquete.
- Firefox, Safari e celular real.
- O mapa em modo discreto: a maquete mostra só um aviso no lugar dele.
- O Node 22: parte dos scripts, inclusive a rodada final de capturas, rodou no Node 26 do sistema.

## 5. Decisões do autor

| # | Decisão | Recomendação |
|---|---|---|
| 1 | O estilo da maquete é o do jogo? | **Sim**: vetor em camadas, luz única, arco. A pintura por IA fica só na página de apresentação. |
| 2 | O modo discreto deve esconder toda a arte? | **Sim.** Hoje ele não toca nas abas. |
| 3 | Panorama ligado por padrão? | **Sim**, com botão de recolher que fica lembrado. |
| 4 | Qual hora a cena mostra? | **A do relógio do jogador**, só como enfeite. No ritmo Rápido o dia de jogo dura 40 min e a luz correria demais. |
| 5 | Permitir movimento? Muda o GDD §13.7. | **Sim**, só no panorama, desligável, e nenhum no discreto ou com movimento reduzido. |
| 6 | Usar Fraunces nos títulos do app? Já está no repositório (OFL) e pesa 67 KB. | **Sim**, só no modo normal e carregada depois. |
| 7 | Quem define o rosto do herói? | **O servidor**, com um campo de aparência fixo. Deduzir gênero pelo nome erra. |
| 8 | Mostrar Feitos ainda não ganhos? | **Sim**, com a regra à vista. O desenho paralelo propõe 18 Feitos; o molde dos selos serve, a cerca de 0,4 KB cada. |
