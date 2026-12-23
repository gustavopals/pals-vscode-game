# ADR 0031 — A primeira noite e os portões fechados

- **Data:** 2026-12-23
- **Estado:** regra e textos aprovados pelo autor em 2026-12-23; motor, protocolo e servidor na V8B. Tela pendente.
- **Escopo:** GDD §1.1, §8.2, §11.6, §12.3 e §14.11; estado 55, protocolo 4. Desenho em
  [1-primeira-noite.md](../planejamento-v0.8/1-primeira-noite.md).

## Contexto

No ritmo Rápido, a primeira hora tinha 33 minutos seguidos sem nada acontecer. E quem jogava um pouco e sumia por três dias
voltava, no Ano 1, para uma Queda certa e uma lista de ataques, contra o que o GDD §1.1 promete.

## Decisão

### A primeira noite

1. **Quatro cenas em tempo real**, iguais em todo ritmo (`realToGameMs`): a estaca na fundação, a reação 8 minutos depois da
   resposta, a luz aos 18 minutos e quem a acende 2 horas depois de responder a ela. Não expiram, não dão recurso, moral nem
   ponto, e não contam como carta respondida.
2. **O instante seguinte é calculado, não guardado.** O estado tem só as cenas que chegaram e as respostas.
3. **As escolhas voltam por Ecos comuns:** a estaca no Ano 3 e Brígida no Ano 4, por quatro marcas em `council.marks`. A reação e o
   modo de responder à luz não deixam marca, porque a tela não promete lembrança.
4. **Lugar na ordem:** depois das caravanas e antes das planejadas. Só mexe no próprio campo. Não sorteia nem cria identidade.
5. **A linha da estaca sai no primeiro avanço**, ou com a resposta: a criação não emite evento.

### Os portões fechados

6. **Fecham no primeiro instante depois de 24 horas reais sem ordem aceita**, só no Ano 1 e só na partida pessoal. Quem dá uma ordem a
   cada 24 horas exatas nunca os vê fechados. Fundar conta como ordem; olhar e ordem recusada não contam. Toda ordem aceita
   conta, menos a resposta à primeira noite: ela não tem preço, e não pode trazer o Cerco para quem acabou de voltar. Com o Cerco
   já marcado, a visão avisa o que a primeira ordem traz (`siegeWarning`).
7. **Ataque dá meia-volta:** sem batalha, perda, ferido, relatório ou conta de repelido. A Ameaça desce como depois de qualquer ataque,
   para a ausência não acumular outro atrás dele. A Crônica conta o primeiro, e o Relatório soma os demais.
8. **Primeira onda com portões fechados: não há Cerco no ano.** Sem Vitória, Queda nem pontos; o ano fecha como `none`, que já existia
   para a partida migrada tarde. Presságios, plano das ondas e Fortaleza somem, a milícia preparada também. Reabrir no mesmo
   inverno não traz o Cerco de volta.
9. **Cerco começado vai até o fim.** O prazo que vence no meio dele espera o resultado.
10. **O Ano 2 abre os portões sozinho.** O fechamento fica guardado para o Relatório até a próxima ordem; depois `gates` vira `null`.
11. **A Temporada nunca tem portões.** A primeira noite ela tem, se foi **aberta** com a regra: a coluna `seasons.first_night` é falsa
    nas linhas que já existiam.

### Partida em andamento

12. **`firstNight: null`.** A noite da fundação já passou.
13. **`gates` conta da fronteira** (`context.boundaryMs`) na partida pessoal do Ano 1; nas demais, `null`. O estado antigo não guarda
    quando foi a última ordem, e inventar uma mudaria o passado:
    - nada fecha para trás: um ataque que já custou algo continua como foi;
    - quem está ausente ainda recebe a proteção, contada da fronteira.

    O preço é fechar até 24 horas mais tarde do que se o instante real fosse conhecido.

## Alternativas recusadas

- **Queda mansa** (a Queda do Ano 1 cobraria menos): recusada pelo autor. Ele ainda voltaria para uma Queda.
- **Migrar já fechado:** protegeria quem não estava ausente e daria portões retroativos.
- **Contar visitas em vez de ordens:** o motor não vê visitas, e a aba aberta consulta sozinha.

## Consequências e verificação

- As duas regras são pedidas ao criar (`firstNight` e `gates`, desligadas por padrão). Robôs, goldens e medidas antigas não mudam.
- **No ritmo Rápido o Ano 1 dura 56 horas.** Quem some por mais tempo entra no Ano 2 ausente, e ali os ataques voltam a valer. Medido em
  `pnpm absence`: 2 a 8 ataques no Ano 2 em 72 horas, nenhuma Queda. É o limite que o autor escolheu.
- **Quem para de jogar para fugir da Queda** também perde os pontos da Vitória.
- Mede-se com `pnpm absence`; tabela na seção 6 do desenho.
- Provas: `firstNight.test.ts`, `gates.test.ts` e `migrations-v55.test.ts` no motor; `firstNight.test.ts` no servidor.
