# Roteiro de teste manual de 15 minutos — v0.5

Para o autor, em produção (`https://lords.palsincomehub.com`), no computador e no
celular, sem ferramenta de desenvolvedor. Anote cada resultado em
[acceptance-v0.5.md](acceptance-v0.5.md).

> **Não funde partida nova na sua conta durante o roteiro.** Uma nova partida pessoal
> arquiva o feudo atual. Os passos de criação param antes de confirmar. Reivindicar
> posto, colocar relíquia, firmar Votos e entrar na Temporada são ordens reais, sem
> desfazer: só faça se quiser aquele efeito no seu feudo.

## Computador (cerca de 10 minutos)

| # | Faça | Esperado |
| --- | --- | --- |
| 1 | Abra **Preferências** e veja **Esta partida**. | Mostra a semente e o **Link desta semente**. |
| 2 | Acione **Nova partida com esta semente**, confira o formulário e **cancele**. | A semente vem preenchida; o cenário **Serra do Ferro** aparece com o Legado que exige. Ao cancelar, o feudo continua igual. |
| 3 | Abra **Mapa**. | Grade hexagonal com a névoa em **Desconhecido**, **Avistado**, **Explorado** e, se houver posto, **Reivindicado**. O feudo fica no centro, explorado. |
| 4 | Dê foco ao mapa e use as setas e `Home`. | A seleção anda entre vizinhos e volta ao feudo; a ficha acompanha. |
| 5 | Escolha um hexágono Desconhecido, um Avistado e um Explorado. | O Desconhecido não revela terreno, o Avistado revela só o terreno, o Explorado mostra detalhes e ações. Sem Torre de Vigia, nada indica Acampamento nem Fortaleza. Destino que a Guilda ainda não mostra aparece só como terreno. |
| 6 | Escolha um hexágono Explorado de Floresta, Campos, Colinas ou Veio de Ferro. | Oferece **Reivindicar posto** só quando dá para reivindicar; posto danificado oferece **Reparar posto**, com o custo. |
| 7 | Procure a **Capela** nas obras e as relíquias na **Guilda**. | A Capela diz o que falta para erguer. Com relíquia, a tela avisa que ela vale a partir da próxima virada do dia. |
| 8 | Se houver **Votos do Ano** em Hoje ou no Exército, marque alguns, abra a conferência e **volte sem confirmar**. | Mostra o prazo e pede duas etapas. Nada muda sem confirmar. Fora da janela, passe adiante. |
| 9 | Abra **Reino**. | Mostra os pontos de Legado da conta e o cartão da Temporada com prazos em horário de Brasília. |
| 10 | **Opcional, só segunda ou terça:** entre na Temporada e troque de feudo na barra de status. | Os dois feudos alternam sem misturar recursos, mapa, avisos nem ordens. Depois de quarta 00:00 a entrada aparece encerrada. |

## Celular (cerca de 5 minutos)

| # | Faça | Esperado |
| --- | --- | --- |
| 11 | Entre na mesma conta e abra **Mapa**. | Cabe na largura, sem rolagem horizontal da página. |
| 12 | Toque em três hexágonos. | A ficha mostra cada um, com botões fáceis de tocar. |
| 13 | Abra **Reino** e, com os dois feudos ativos, troque entre eles. | O cartão e o seletor funcionam por toque, sem cobrir outra coisa. |
| 14 | Abra **Sobre** e depois **Novidades**. | Leitura confortável, sem texto cortado. |

## O que não cabe em 15 minutos

Depende de horas ou dias de jogo, e só os testes automatizados cobrem até alguém ver:

- concluir uma expedição lendária e receber a relíquia;
- fechar um ano, abrir a janela de Votos, encontrar Trolls e receber Legado;
- concluir um posto, perdê-lo para uma incursão ou Queda e repará-lo;
- fechar uma Temporada (domingo, 23:59 de Brasília), ver o ranking e ler as Crônicas.
