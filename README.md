<div align="center">

# Lords of the Guild

**Um feudo para governar nas pausas do café. O mundo continua andando com a aba fechada.**

[![CI](https://github.com/gustavopals/pals-vscode-game/actions/workflows/ci.yml/badge.svg)](https://github.com/gustavopals/pals-vscode-game/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Node.js 22](https://img.shields.io/badge/Node.js-22-417E38?style=flat-square&logo=nodedotjs&logoColor=white)
[![Versão: v0.4.0](https://img.shields.io/badge/vers%C3%A3o-v0.4.0-C19A55?style=flat-square)](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.4.0)
![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-6eaf96?style=flat-square)

[O jogo](#o-jogo) · [Jogue](#jogue) · [Simulador](#experimente) · [Engenharia](#engenharia) · [Roadmap](#roadmap) · [Privacidade](#privacidade) · [Documentação](#documentacao)

</div>

![Arte conceitual de Pedra Alta: um castelo e sua vila entre a luz dourada do outono e as montanhas cobertas de neve.](docs/assets/readme/hero.png)

<a id="o-jogo"></a>

## Seu próximo reino cabe em uma aba do navegador

**Lords of the Guild** é um jogo medieval de estratégia e gerenciamento assíncrono, jogado no navegador, em uma página com a aparência de um editor de código. Você assume Pedra Alta, distribui o trabalho dos aldeões, melhora edifícios e decide como transformar uma pequena vila em um feudo que não passe fome.

A proposta é simples: sessões de **2 a 10 minutos**, decisões que continuam produzindo efeitos durante sua ausência e uma Crônica que conta a história do seu reino quando você volta.

> **Já dá para jogar:** o jogo está no ar em **[lords.palsincomehub.com](https://lords.palsincomehub.com)**. As versões [v0.1.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.1.0) ("Fundação online"), [v0.2.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.2.0) ("Estações e Conselho"), [v0.3.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.3.0) ("A Guilda") e [v0.4.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.4.0) ("Guerra e Cerco") estão fechadas e publicadas, e as Fases A a G da v0.5 ("Mundo e Legado", estado 46, protocolo 4) já foram implementadas e publicadas por fase ([registro de mudanças](CHANGELOG.md)). Motor determinístico, simulador local, API online e app web com aparência de editor ([ADR 0008](docs/decisions/0008-cliente-web-com-aparencia-de-editor.md)) contam com testes automatizados, inclusive em navegador real. As imagens deste README continuam sendo **artes conceituais**, criadas com IA para apresentar o universo do jogo: não são capturas da interface.

### Quatro estações. Uma história para contar.

![Arte conceitual da mesma vila em quatro estações: primavera verde, verão dourado, outono acobreado e inverno nevado.](docs/assets/readme/seasons.png)

| 🌱 Primavera | ☀️ Verão | 🍂 Outono | ❄️ Inverno |
| :---: | :---: | :---: | :---: |
| Construir e crescer | Explorar com a Guilda | Abastecer e preparar | Resistir ao cerco |

Esse é o ciclo completo de um ano em Pedra Alta: **as estações têm efeito** na produção e nos prazos, e no inverno a lareira queima madeira, sem a qual vem o frio; o estoque tem limite ampliado pelo Celeiro e pelo Armazém; os aldeões têm moral e ofício; o Conselho do Feudo traz 59 cartas com dilemas e prazo; a Taverna e a Guilda dos Aventureiros reúnem heróis, expedições com encruzilhadas, a Capela e oito relíquias; o Mercado negocia recursos e envia caravanas, e os Mestres reforçam os edifícios; o Ferreiro e o Quartel armam cinco tipos de tropa em formações para enfrentar incursões, sabotar a Fortaleza, atacar o Acampamento e resistir às três ondas do **Cerco do Inverno** na Hora da Vigília; o mapa hexagonal revela terrenos, o Santuário e postos avançados (inclusive no Veio de Ferro); o fecho anual gera a Crônica do Ano em Markdown, soma **Legado** na conta, abre o Ano 2 com Trolls e **Votos**, permite compartilhar a **semente** e disputa a **Temporada semanal** com ranking e leitura de Crônicas.

<a id="jogue"></a>

## Jogue agora, sem instalar nada

1. Abra **[lords.palsincomehub.com](https://lords.palsincomehub.com)**.
2. Escolha o seu nome e o nome do feudo e clique em **Jogar agora**. Não há e-mail, senha nem formulário. Dá para escolher ali a dificuldade e o ritmo, ou deixar os que vêm marcados.
3. Ponha os aldeões para trabalhar, comece uma obra, confira "Antes de partir" na aba Hoje e feche a aba. O servidor continua a conta; quando você voltar depois de algumas horas, o Relatório de Retorno diz o que prosperou, o que custou e o que ainda dá para decidir.

Para mostrar o jogo a quem ainda não joga, há uma página de apresentação: **[lordsoftheguild.palsincomehub.com](https://lordsoftheguild.palsincomehub.com)**.

O que vale saber antes:

- **A interface é uma bancada de editor.** Barra de atividades, árvore lateral, abas, barra de status e paleta de comandos (`F1` ou `Ctrl+K`). Dá para jogar inteiro pelo teclado; há temas claro, escuro e de alto contraste.
- **O ritmo é escolhido ao fundar o feudo**: Rápido (3×, o recomendado: o dia de jogo dura 40 minutos reais), Normal (1×) ou Tranquilo (0,5×). A dificuldade também: Camponês, Senhor ou Rei de Ferro. As duas escolhas não mudam depois. Prazos e taxas aparecem sempre em tempo real. A comida, a lenha e os lobos também andam com a aba fechada.
- **O Conselho espera 24 horas reais** por uma resposta, em qualquer ritmo; depois decide sozinho, pela opção que a dificuldade marca em cada carta, e essa opção nunca custa nada.
- **A conta mora neste navegador.** Ela é anônima e fica no armazenamento do site: limpar os dados de navegação apaga o acesso. Para jogar em outro navegador ou outra máquina, gere um **Código do Reino** (paleta: "Lords: Conta: gerar Código do Reino") e guarde-o; no outro navegador, use "Usar Código do Reino", nas boas-vindas.
- **O vínculo com o GitHub continua desligado.** O código existe, mas só foi testado com um GitHub simulado; por isso o app não mostra esses botões.
- **Sem conexão**, o app mostra o último estado conhecido em modo leitura e volta sozinho quando o servidor responde. Nenhuma ordem fica guardada para depois.
- **Os testes automáticos rodam em Chromium.** O playtest externo com outras pessoas e a verificação manual em Firefox, Safari, celular físico e leitor de tela continuam pendentes ([aceitação da v0.5](docs/acceptance-v0.5.md)).

<a id="experimente"></a>

## Veja uma semana acontecer em segundos

O simulador permite conhecer as regras do jogo **sem Docker, servidor ou navegador**. Um bot econômico administra o feudo, e o motor calcula os acontecimentos entre as sessões.

Você precisa de **Node.js 22.12+** e **pnpm 9.15.9**, fixado no projeto. Com `nvm` e Corepack disponíveis (se o `nvm use` disser que a versão não está instalada, rode `nvm install`):

```bash
git clone https://github.com/gustavopals/pals-vscode-game.git
cd pals-vscode-game
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm verify
```

Simule sete dias, com duas visitas ao feudo por dia:

```bash
pnpm -s sim -- --seed pedra-alta-golden --days 7 --strategy economico --sessions-per-day 2 > semana.csv
```

O terminal mostra o resumo da partida; `semana.csv` recebe **168 retratos horários** da economia, população e construções. A mesma semente e as mesmas opções reproduzem o mesmo resultado na mesma versão do motor e do conteúdo.

O simulador roda por padrão no **ritmo Normal do GDD**, em que sete dias reais são um ano de jogo: é nele que o GDD escreve os números. `--time-scale 3` joga no ritmo Rápido, em que o mesmo ano passa em 56 horas.

Trecho do resumo dessa simulação, com o conteúdo de 2026-10-02 (o balanceamento de fechamento da v0.2 ainda pode mudar os números):

```text
Partida: Senhor · Normal: um ano em 7 dias
População: 69 de 75 vagas (mínima 7)
Objetivos: 10 de 10 concluídos, o último na hora 168
Fome: nenhuma
Frio: nenhum
Moral: 60 no fim, mínima 40 (10 h com o povo inquieto ou desesperado)
Conselho: 22 cartas (2 continuações) · 20 respondidas, 0 expiradas · 4 efeitos escondidos
Comandos: 138 aceitos, 0 recusados
```

O resumo inteiro traz também os níveis, a hora de cada marco, os estoques, a Ameaça e as incursões, a fila de obras ociosa e o desperdício.

Quer investigar o equilíbrio? Mude `--sessions-per-day` para `1` e compare os arquivos, ou rode a matriz de balanceamento (`pnpm -s sim -- --matrix > matriz.csv 2> matriz.md`: três perfis de visita, três ritmos e 50 sementes). O [guia do simulador](packages/sim-cli/README.md) explica os bots, cada coluna do CSV e as faixas verificadas nos testes.

<a id="engenharia"></a>

## Por trás do reino

O desafio técnico é fazer o tempo passar de forma consistente: uma hora calculada de uma vez precisa produzir o mesmo estado e os mesmos eventos que uma hora dividida em várias visitas.

| Decisão | Como aparece no código |
| --- | --- |
| **Motor puro e determinístico** | Estado, comandos e tempo explícitos; sem rede, relógio do sistema ou dependência do navegador. [Contrato público](packages/engine/src/index.ts) e [testes de pureza](packages/engine/src/purity.test.ts). |
| **Economia sem deriva de arredondamento** | Recursos em unidades inteiras de milésimos, com acumuladores. [Implementação](packages/engine/src/economy.ts) e [testes de propriedades com fast-check](packages/engine/src/economy.property.test.ts). |
| **Balanceamento separado das regras** | Números e textos em `content`, validados por schemas; comportamento em `engine`. [Conteúdo](packages/content/src) e [testes de balanceamento](packages/sim-cli/src/balance.test.ts). |
| **Partidas reproduzíveis** | Cenário de sete dias e snapshots de referência ajudam a detectar mudanças de comportamento. [Teste de cenário](packages/engine/src/scenario.test.ts). |
| **Sorteios que não dependem de quando se olha** | Gerador com semente e fluxos nomeados, gravado com a partida; só a passagem do tempo sorteia, nunca a tela. [Sorteios](packages/engine/src/random.ts). |
| **Partidas antigas continuam** | O estado tem versão, e cada partida é migrada uma vez, a partir de uma fronteira, sem recalcular o passado com regras novas. [Migrações](packages/engine/src/migrations.ts). |
| **Servidor autoritativo** | O cliente manda ordens e recebe uma visão pronta; nunca manda estado, relógio nem resultado. Toda ordem é idempotente por `commandId`. [Servidor](packages/server/README.md). |
| **Contratos documentados e verificados** | Autenticação, comandos idempotentes, cache e exclusão de conta têm decisões registradas e testes de integração contra PostgreSQL real. [ADRs](docs/decisions/README.md) · [arquitetura](docs/architecture.md). |

### Um núcleo, dois caminhos de execução

A arquitetura conecta o mesmo motor ao simulador e ao servidor. Tudo o que está no diagrama está implementado; o servidor e o app estão em produção.

```mermaid
flowchart LR
    subgraph local["Execução local"]
        Sim["Simulador CLI"] --> Engine["Motor determinístico"]
        Engine --> Content["Conteúdo e schemas"]
    end
    subgraph server["Servidor"]
        API["API · Fastify"] <--> DB[("PostgreSQL")]
    end
    subgraph client["Navegador"]
        Web["App web · Preact<br/>aparência de editor"] <--> SDK["SDK HTTP"]
    end
    SDK <--> API
    Sim -. "modo remoto" .-> API
    API --> Engine
    classDef ready fill:#173e37,stroke:#6eaf96,color:#fff
    class Sim,Engine,Content,API,DB,SDK,Web ready
```

O desenho completo, com a implantação, o caminho de um comando, o funcionamento do tempo e a lista de divergências em relação ao GDD, está em [docs/architecture.md](docs/architecture.md).

**Base atual:** TypeScript, pnpm workspaces, Zod, Fastify, PostgreSQL com Drizzle, Preact, Vite, Vitest, fast-check, Playwright (testes em navegador real), ESLint, Prettier, Docker, Caddy e workflows de GitHub Actions.

<details>
<summary><strong>Explore a organização do monorepo</strong></summary>

```text
packages/
  engine/       Regras puras, economia e avanço do tempo
  content/      Números, textos e schemas do jogo
  sim-cli/      Bot econômico, simulações, relatórios CSV e carga contra a API
  protocol/     Tipos e schemas zod da API /v1: comandos, visão, erros
  server/       Servidor autoritativo: contas, partidas, comandos, jobs e migrações
  client-sdk/   Cliente HTTP tipado, usado pelo app web e pelo simulador
  web/          App web em Preact: bancada com aparência de editor
  landing/      Página de apresentação: HTML e CSS estáticos, em domínio próprio
deploy/         Dockerfile (API, app e página de apresentação), Caddyfiles, migrações, Compose de desenvolvimento
tests/          Cenários do servidor e testes em navegador (e2e)
docs/           Arquitetura, decisões (ADRs), roteiro manual e medição de desempenho
```

O ESLint impede que `engine`, `content` e `protocol` importem `fastify`, `pg` ou módulos do Node, preservando a independência do núcleo; o app web não importa o motor nem o servidor.

</details>

<details>
<summary><strong>Comandos e ambiente de desenvolvimento</strong></summary>

| Comando | O que faz |
| --- | --- |
| `pnpm verify` | Executa lint, checagem de tipos e toda a suíte unitária |
| `pnpm verify:fast` | Portão rápido local: lint, tipos e `test:fast` (sem os 5 arquivos pesados da matriz) |
| `pnpm test` / `pnpm test:fast` / `pnpm test:matrix` | Executa a suíte unitária completa / rápida / os 5 arquivos pesados (`balance`, `migrations`, `migration-replays`, `matrix`, `coverage`) |
| `pnpm test:guards` / `pnpm test:changed` | Executa as 11 sentinelas entre pacotes / os testes unitários afetados pelo diff contra `main` |
| `pnpm --filter @lotg/engine test` | Executa apenas os testes do motor |
| `pnpm typecheck` | Confere os tipos em todos os pacotes |
| `pnpm lint` / `pnpm format` | Verifica / aplica a formatação do código |
| `pnpm build` | Compila os pacotes que têm build (servidor, app web e página de apresentação) |
| `pnpm dev:up` / `pnpm dev:down` | Sobe / encerra os bancos locais, preservando volumes |
| `pnpm dev:logs` | Acompanha os logs dos contêineres |
| `pnpm dev:api` | Sobe a API no host com recarga automática; aplica as migrações no arranque |
| `pnpm dev:web` | Sobe o app web em `http://localhost:5173`, com `/v1` repassado para a API |
| `pnpm dev:landing` | Sobe a página de apresentação em `http://localhost:5174` ([como ela é feita](packages/landing/README.md)) |
| `pnpm db:migrate` | Aplica as migrações no banco de dev sem subir a API |
| `pnpm db:psql` | Abre o PostgreSQL de desenvolvimento |
| `pnpm test:integration` | Executa testes de integração com `TEST_DATABASE_URL` definido |
| `pnpm test:e2e` | Testes em Chromium contra a API real e o `db_test` (antes: `pnpm dev:up` e `pnpm exec playwright install chromium`) |
| `pnpm test:e2e:landing` | Testes em Chromium da página de apresentação, em tela de computador e de celular; não precisa da API nem do banco (antes: `pnpm exec playwright install chromium`) |
| `pnpm -s sim -- --matrix > matriz.csv 2> matriz.md` | Matriz de balanceamento: três perfis de visita, três ritmos e 50 sementes, contra as faixas de `bands.ts` ([rodadas](docs/balance-v0.2.md)) |
| `pnpm -s sim -- --remote http://localhost:3000 --bots 50 --minutes 2` | Bots contra a API, com p50 e p95 por endpoint ([resultados](docs/perf-v0.1.md)) |
| `pnpm secrets:gen` | Cria `deploy/.env` e gera segredos ausentes, preservando os existentes |
| `pnpm docker:build` / `pnpm docker:build:web` / `pnpm docker:build:landing` | Constrói a imagem de produção da API / do app web / da página de apresentação |

Para chegar ao jogo rodando na sua máquina, com Docker e Compose v2 instalados:

```bash
pnpm dev:up        # db (5432) e db_test (5433)
pnpm secrets:gen   # cria deploy/.env com os segredos de desenvolvimento
pnpm dev:api       # http://localhost:3000/v1/health (deixe rodando)
pnpm dev:web       # em outro terminal: http://localhost:5173
```

O [Compose de desenvolvimento](deploy/docker-compose.dev.yml) publica as portas somente em `127.0.0.1`:

| Serviço | Porta | Persistência |
| --- | --- | --- |
| `db` — banco `lotg`, usuário/senha `lotg` | 5432 | Volume `lotg_db_dev` |
| `db_test` — banco `lotg_test` | 5433 | `tmpfs`, descartado ao reiniciar |
| `pgweb` — ferramenta opcional | 8081 | Inspeção do banco |

```bash
docker compose -f deploy/docker-compose.dev.yml --profile tools up -d pgweb
```

A API roda no host durante o desenvolvimento ([ADR 0001](docs/decisions/0001-api-no-host-em-dev.md)). O perfil `full` sobe a mesma API na imagem de produção, na porta 3000:

```bash
docker compose -f deploy/docker-compose.dev.yml --profile full up -d
```

O app em desenvolvimento fala com a API pela própria origem ([como o app é organizado](packages/web/README.md)). A suíte de integração do servidor roda contra o `db_test`:

```bash
TEST_DATABASE_URL=postgres://lotg:lotg@localhost:5433/lotg_test pnpm test:integration
```

Configurações estão em [deploy/.env.example](deploy/.env.example). `GAME_TIME_SCALE` é o ritmo de quem cria uma partida sem escolher (padrão 3). `JWT_SECRET` e `RECOVERY_CODE_SECRET` são independentes; a rotação do segundo invalida os Códigos do Reino emitidos. No WSL2, mantenha o repositório no sistema de arquivos Linux. `docker compose down -v` apaga os volumes do banco.

Para atualizar snapshots de referência intencionalmente, use `UPDATE_GOLDEN=1 pnpm test` e revise o diff antes de commitar.

</details>

<details>
<summary><strong>Implantação</strong></summary>

A produção roda em um servidor com Coolify, em três recursos: PostgreSQL, a API (alvo `runtime` do `deploy/Dockerfile`) e o app (alvo `web`, um Caddy servindo arquivos estáticos). O proxy da plataforma cuida do TLS e manda `/v1` para a API e o resto para o app, na mesma origem ([ADR 0009](docs/decisions/0009-implantacao-no-coolify.md)). A página de apresentação é um quarto recurso, em domínio próprio (alvo `landing`, [ADR 0012](docs/decisions/0012-pagina-de-apresentacao.md)).

O passo a passo para implantar do zero, atualizar, reverter, fazer backup e restaurar, com o registro dos ensaios já feitos, está em **[deploy/README.md](deploy/README.md)**. Cada `push` no `main` é implantado sozinho pelo job `deploy` da CI (API, app e página de apresentação), depois de todos os outros jobs passarem; o deploy manual continua valendo.

</details>

<a id="roadmap"></a>

## A jornada de Pedra Alta

| Etapa | Situação |
| --- | --- |
| **Fundação técnica** — monorepo, ferramentas, Docker e workflow de CI | Implementada |
| **Motor e playtest local** — economia, construção, população, objetivos e simulador | Implementados |
| **Servidor online · v0.1** — contas, API e persistência | Implementado |
| **Cliente · v0.1** — app web com aparência de editor ([ADR 0008](docs/decisions/0008-cliente-web-com-aparencia-de-editor.md)) | Implementado |
| **Implantação · v0.1** — servidor público, backup e operação ([ADR 0009](docs/decisions/0009-implantacao-no-coolify.md)) | No ar; backup fora do servidor pendente |
| **Fechamento · v0.1** — critérios de aceitação, versão e release | Fechada em 2026-10-01 ([v0.1.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.1.0)), com o playtest do autor; o que não foi verificado está na [aceitação](docs/acceptance-v0.1.md) |
| **Playtest com outras pessoas** — previsto para a v0.1 e para a v0.2 | Não realizado; continua pendente |
| **Estações e Conselho · v0.2** — estações com efeito, armazenamento, moral, Conselho, Torre, Paliçada e lobos | Fechada em 2026-10-05 ([v0.2.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.2.0), [aceitação](docs/acceptance-v0.2.md)) |
| **Guilda · v0.3** — heróis, Taverna, expedições com encruzilhadas, Mercado, caravanas e Mestres | Fechada em 2026-10-15 ([v0.3.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.3.0), [aceitação](docs/acceptance-v0.3.md)) |
| **Guerra e Cerco · v0.4** — ferro, Ferreiro, Quartel, formações, Conselho de Guerra, Muralha, Horda, sabotagem, Acampamento, Cerco, Crônica do Ano, Reino e Novidades | Fechada em 2026-11-17 ([v0.4.0](https://github.com/gustavopals/pals-vscode-game/releases/tag/v0.4.0), [aceitação](docs/acceptance-v0.4.md)) |
| **Mundo e Legado · v0.5** — Capela e relíquias, Ano 2 com Trolls e Votos, semente e Legado, mapa hexagonal, postos avançados e Temporadas semanais | Implementada nas Fases A–G (estado 46, protocolo 4) e em fechamento na Fase H ([roadmap](docs/roadmap-v0.5.md), [relatório](docs/relatorio-v0.5.md), [aceitação](docs/acceptance-v0.5.md)) |
| **Polimento e Multiplayer · v0.6–v1.0** — Academia, Feitos completos, som opcional, acessibilidade auditada, inglês e interação entre feudos | Planejados |

Os roadmaps ([MVP](MVP-ROADMAP.md), [v0.2](docs/roadmap-v0.2.md), [v0.3](docs/roadmap-v0.3.md), [v0.4](docs/roadmap-v0.4.md) e [v0.5](docs/roadmap-v0.5.md)) detalham tarefas e critérios de aceite, e o [registro de mudanças](CHANGELOG.md) resume o que cada versão entrega e os seus limites. O [Game Design Document](GAME_DESIGN.md) apresenta a visão completa, incluindo a evolução futura para a v0.6 e o multiplayer.

<a id="privacidade"></a>

## Privacidade

> Texto aprovado pelo autor em 2026-10-01. Descreve o que o código faz hoje (GDD §14.14).

- **O que o servidor guarda.** O nome de exibição que você escolheu, o rótulo do navegador, as datas de acesso e os hashes das credenciais (nunca o token nem o Código do Reino em claro). O progresso do feudo, as ordens dadas e a Crônica ficam vinculados à conta. O identificador do GitHub só seria guardado com o vínculo, que está desligado na v0.1.
- **O que fica no navegador.** As credenciais da sessão, as preferências e o último estado do feudo (para o modo sem conexão), no armazenamento local do site. Limpar os dados de navegação os apaga; sem Código do Reino, isso também apaga o acesso à conta.
- **Exclusão.** Excluir a conta pelo app bloqueia o acesso na hora e não tem volta. Os dados saem do banco na primeira limpeza depois de sete dias; cópias de segurança podem guardá-los por até 14 dias depois de geradas.
- **Nada de terceiros.** O app não carrega anúncios, rastreadores nem scripts de outros sites; fala só com a própria origem, por HTTPS.

<a id="documentacao"></a>

## Conheça as escolhas do projeto

- **[Game Design Document](GAME_DESIGN.md)** — experiência, sistemas, regras e escopo de cada versão.
- **[Plano de execução](docs/roadmap-v0.5.md)** — entregas, regime rápido e registro da v0.5 (planos anteriores: [MVP](MVP-ROADMAP.md), [v0.2](docs/roadmap-v0.2.md), [v0.3](docs/roadmap-v0.3.md) e [v0.4](docs/roadmap-v0.4.md)); o que espera decisão ou ação do autor está em [docs/pendencias-v0.5.md](docs/pendencias-v0.5.md).
- **[Arquitetura](docs/architecture.md)** — o que foi construído, como o tempo funciona e as divergências aceitas em relação ao GDD.
- **[Decisões de arquitetura](docs/decisions/README.md)** — contexto e justificativas dos contratos técnicos.
- **[Implantação e operação](deploy/README.md)** — a instalação em produção, backup, reversão e ensaios.
- **[Guia do simulador](packages/sim-cli/README.md)** — rode partidas, leia os relatórios e investigue o balanceamento.
- **[Registro de mudanças](CHANGELOG.md)** — o que cada versão entrega.

## Licença

[MIT](LICENSE) © 2026 Gustavo Pals. Os ícones do app são os Codicons (CC BY 4.0). O jogo não é afiliado a nenhum editor de código.

---

<div align="center">

**Um projeto de [@gustavopals](https://github.com/gustavopals)**

Game design, simulação determinística e uma experiência pensada para o cotidiano de quem programa.

<sub>Ilustrações conceituais geradas com IA · <a href="docs/assets/readme/ARTWORK.md">Prompts e arquivos das artes</a></sub>

</div>
