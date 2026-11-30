# Roteiro de Teste Manual de 15 Minutos em Produção — v0.5

Roteiro curto para o autor jogar **em produção** (`https://lords.palsincomehub.com`)
no **computador** e no **celular**, sem nenhuma ferramenta de desenvolvedor, após a
publicação da `0.5.0`. Ao terminar, preencha a coluna de evidência manual e a seção
final de [acceptance-v0.5.md](acceptance-v0.5.md).

- **Duração total:** ~15 minutos (~9 minutos no computador + ~6 minutos no celular).
- **Pré-requisito:** acesso normal pelo navegador em `https://lords.palsincomehub.com`
  (preferencialmente com uma conta que já tenha um feudo avançado de versões
  anteriores e possibilidade de abrir ou fundar uma partida com semente).

---

## 1. Computador (~9 minutos)

### Passo 1 — Semente e reprodução do mapa inicial (~2 min)

1. Abra `https://lords.palsincomehub.com` no computador e acesse **Preferências**.
2. Localize o bloco da **Semente do feudo**:
   - **Resultado esperado:** a semente numérica da partida atual aparece com botão de
     copiar e atalho **Nova partida com esta semente** (`#/nova?seed=…`).
3. Acione **Nova partida com esta semente** (ou abra `#/nova` e informe uma semente
   numérica fixa, por exemplo `424242`), observando o cartão de confirmação se já
   houver feudo pessoal ativo.
   - **Resultado esperado:** o formulário pré-preenche a semente informada e permite
     escolher cenário (**Terras do Feudo** desbloqueado; **Serra do Ferro** exigindo
     200 pontos de Legado), ritmo e dificuldade.

### Passo 2 — Mapa hexagonal, teclado e Patrulha (~2,5 min)

1. Abra a aba **Mapa** pela barra lateral ou pelo atalho `#/mapa`.
2. Inspecione a grade hexagonal de 91 hexes (raio 5) e a legenda dos quatro estados de
   névoa (`Oculto`, `Avistado`, `Explorado`, `Dominado`):
   - **Resultado esperado:** o hex central `(0, 0)` aparece como **Pedra Alta**
     (`Dominado`), o anel até raio 3 aparece `Avistado` com terreno visível, e os
     anéis externos (raios 4 e 5) permanecem `Oculto` na fundação.
3. No computador, foque um hex do mapa e use as **setas do teclado** para mover a
   seleção entre hexes vizinhos, `Home` para voltar a Pedra Alta `(0, 0)` e `Enter` ou
   `Espaço` para confirmar a seleção:
   - **Resultado esperado:** o foco percorre os hexes sem travar e o cartão de detalhe
     lateral atualiza coordenadas, terreno, estado de névoa e ações disponíveis.
4. Caso esteja em um feudo com **Guilda** erguida e herói ocioso, selecione um hex
   `Avistado` de fronteira e envie a **Patrulha** pelo cartão do hex (ou pela aba
   **Guilda**):
   - **Resultado esperado:** a expedição de Patrulha parte em direção ao hex não
     explorado mais próximo; ao concluir (5 minutos reais em ritmo 3×), o hex passa a
     `Explorado` e registra se revelou destino ou terreno produtivo.

### Passo 3 — Postos avançados, Capela/relíquias e Votos (~2,5 min)

1. No **Mapa**, selecione um hex `Explorado` de terreno produtivo (`Floresta`,
   `Campos`, `Colinas`) ou de **Veio de Ferro** (se já estiver em um
   feudo com **Salão Nv5** e hex explorado):
   - **Resultado esperado:** o cartão do hex exibe a ação de fundar **Posto avançado**
     (ou o requisito explícito de **Salão Nv5** e hex `Explorado`, com o limite de até
     3 postos e o custo de fundação). Se o feudo já possuir posto erguido, o cartão e
     o detalhamento de taxas em **Hoje** mostram a contribuição do posto (e de ferro
     no Veio de Ferro).
2. Abra a aba **Construções** (e a aba **Guilda** se já tiver relíquias ou **Capela**):
   - **Resultado esperado:** a **Capela** aparece com seu requisito (**Salão Nv5**).
     Em um feudo que já tenha a Capela e relíquias no acervo, engastar ou retirar uma
     relíquia atualiza o nicho imediatamente e exibe o aviso de que a mudança **vale a
     partir da próxima virada de dia**, sem botão nem custo para retirar.
3. Em um feudo no **Ano 2+** (dentro da janela das primeiras 24 h reais do ano),
   verifique o painel **Votos do Ano** na aba **Hoje**:
   - **Resultado esperado:** os Votos podem ser escolhidos em dois passos (seleção de
     até 2 dos 4 Votos e confirmação explícita) e ficam trancados pelo restante do ano.

### Passo 4 — Aba Reino, Legado e Temporada (~2 min)

1. Abra a aba **Reino**.
2. Confira o bloco de **Legado** da conta:
   - **Resultado esperado:** a pontuação acumulada de Legado da conta e o progresso
     para desbloquear o cenário **Serra do Ferro** (200 pontos) aparecem de forma
     legível.
3. Confira o bloco da **Temporada semanal**:
   - **Resultado esperado:** os horários de abertura (segunda 00:00 BRT), fecho de
     inscrição (terça 23:59 BRT) e encerramento (domingo 23:59 BRT) aparecem no fuso
     de Brasília (`America/Sao_Paulo`).
4. Se a inscrição estiver aberta (segunda ou terça BRT) e a conta estiver autenticada,
   entre na Temporada e use o seletor da barra de status (ou `F1` → **Lords: Trocar de
   feudo**) para alternar entre **Meu feudo** e **Temporada**:
   - **Resultado esperado:** a troca alterna recursos, mapa e Crônica entre os dois
     feudos sem misturar estados. Se a Temporada estiver encerrada, o ranking final e
     a Crônica do 1.º colocado ficam disponíveis para leitura.

---

## 2. Celular (~6 minutos)

1. Abra `https://lords.palsincomehub.com` no navegador do celular.
2. Toque na aba **Mapa**:
   - **Resultado esperado:** o mapa hexagonal aparece centralizado e legível em tela
     estreita, sem rolagem horizontal quebrada na página.
3. Toque em 3 hexes diferentes (incluindo **Pedra Alta** e um hex `Avistado` ou
   `Explorado`):
   - **Resultado esperado:** o cartão de detalhe do hex selecionado aparece **abaixo
     do mapa** com terreno, estado de névoa e ações tocáveis com o polegar.
4. Abra a aba **Reino** e, se estiver inscrito na Temporada ativa, alterne entre
   **Meu feudo** e **Temporada** pelo seletor:
   - **Resultado esperado:** o cartão da Temporada, o bloco de Legado e o seletor de
     feudo funcionam por toque sem sobrepor a navegação inferior.
5. Abra **Preferências** → **Sobre** → **Novidades**:
   - **Resultado esperado:** a crônica da versão e a política de privacidade abrem com
     leitura confortável em coluna única.

---

## 3. O que não cabe em 15 minutos por depender de dias de jogo

Os itens abaixo dependem do relógio real da partida ou do calendário semanal e **não
cabem** em uma sessão manual de 15 minutos em produção sem um feudo previamente
avançado (estão cobertos por testes automatizados de motor, servidor e interface):

1. **Atravessar o Ano 1 inteiro até o Ano 2 e os Votos a partir de um feudo novo:**
   1 ano completo dura **56 horas reais** em ritmo 3× (ou **168 horas reais** em 1×).
   Conferir a transição natural da 3.ª onda do Cerco do Inverno para a Primavera do
   Ano 2, a abertura da janela de 24 h reais dos Votos, as incursões de **Trolls** da
   fase 2 da Horda e o crédito de Legado ao fechar o ano exige aguardar o calendário da
   partida (ou inspecionar um feudo que já tenha atravessado a virada anual).
2. **Erguer Salão Nv5, Capela, Guilda Nv4 e concluir expedições lendárias do zero:**
   evoluir o Salão até o nível 5, construir a Capela, elevar a Guilda ao nível 4,
   descobrir o destino no mapa (Vigília Nv2+ ou Patrulha/Rastreador) e completar uma
   expedição lendária (60 minutos de jogo = 20 minutos reais só de marcha em 3×, além
   das obras anteriores) leva várias horas reais de campanha.
3. **Fundar um Posto avançado do zero, sofrer ataque/Queda e repará-lo:** a fundação
   exige **Salão Nv5** e leva 45 minutos de jogo (15 minutos reais em 3×); a
   danificação (`damaged: true`) depende de uma incursão na estação ou da Queda no
   Cerco do Inverno, e o reparo leva mais 30 minutos de jogo (10 minutos reais em 3×).
4. **Ciclo completo da Temporada semanal:** a janela de inscrição só está aberta entre
   **segunda 00:00 BRT e terça 23:59 BRT**, e o congelamento do feudo com publicação
   do ranking final e da Crônica do 1.º colocado ocorre no **domingo às 23:59 BRT**
   (com o Ano 1 em 3× fechando após ~56 horas reais de partida).
