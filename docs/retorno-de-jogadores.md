# Retorno de jogadores

> Consulta: [`scripts/retorno.sql`](../scripts/retorno.sql). Só lê, só devolve números agregados e não roda sozinha.
> Ensaiada no banco local com contas montadas à mão (`packages/server/test/retorno.test.ts`). Até 2026-12-23, não rodou em
> produção.

## Como rodar

Pelo terminal do banco `lotg-db` no Coolify, cole o arquivo inteiro no `psql`. De outra máquina:

```bash
psql -X -v ON_ERROR_STOP=1 -U lotg -d lotg -f scripts/retorno.sql
```

Para comparar antes e depois de uma versão, troque as datas `retorno.desde` e `retorno.ate`, no começo do arquivo. Elas valem
para a **criação da conta**: tudo o que a conta fez depois entra.

Cada consulta desiste em 5 segundos. No banco local, com 3 mil contas, 600 partidas e 2,4 milhões de eventos, a mais pesada
levou 2 segundos. Se ela desistir, nada foi mudado: o banco só cancelou a leitura.

## Quem entra

- **Ficam fora** as contas em exclusão e as de robô de teste: as que se chamam "Bot …" (a convenção do
  [ADR 0021](decisions/0021-estatisticas-e-ranking.md)) e as que entraram por um aparelho `sim-cli`.
- **Entram** a conta do autor e as criadas à mão para testar. Nada no banco as distingue das de um jogador. Com poucas contas,
  elas pesam.
- **Menos de 5 contas** saem como "menos de 5", mesmo quando a conta é zero. Nas partidas, o corte também é por contas
  diferentes: doze partidas de quatro pessoas ficam escondidas.
- A porcentagem alta deixa ver o resto: "20 de 21" diz que uma conta não voltou, mas não diz qual.

Os dias são os do calendário de Brasília, e o dia 1 é o da criação. Quem cria a conta às 23h50 e joga à 0h10 voltou no dia 2.
Uma conta só entra na base quando o dia medido já terminou.

## O que cada linha quer dizer

| Linha | O que conta |
| --- | --- |
| Contas novas por semana | Contas criadas de segunda a domingo que **ainda existem** |
| Deu ordem no dia 2 | Mandou ao menos uma ordem, aceita ou recusada, ou fundou um feudo no dia seguinte ao da criação |
| Abriu o jogo no dia 2 | Entrou ou manteve a página aberta, mesmo sem ordem. Só contas dos últimos 30 dias |
| Abriu o jogo no dia 7 (ou 14) ou depois | A última visita da conta foi no dia 7 (ou 14) ou mais tarde |
| Deu ordem no dia 7 (ou 14) ou depois | A última ordem foi no dia 7 (ou 14) ou mais tarde |
| Fundou o segundo | Dois feudos pessoais ou mais. A partida de Temporada não conta |
| Fundou o segundo em outro dia | Tira quem só refez a fundação no primeiro dia |
| O mundo chegou ao fim do Ano 1 | De todas as partidas pessoais que já teriam tempo para isso, quantas fecharam o ano |
| Chegou, com ordem nas últimas 24 h do ano | O mesmo, com alguém jogando |
| Ordem depois do Ano 1 | Das que chegaram, quantas tiveram ao menos uma ordem no Ano 2 ou mais tarde |
| Queda no Ano 1 | Das que chegaram, quantas perderam o primeiro Cerco |
| Ordem depois da Queda | Das que caíram, quantas tiveram ao menos uma ordem depois |
| Idem, com ordem nas 24 h antes da Queda | **É a que responde se a Queda expulsa:** só conta quem ainda jogava |

"Deu ordem" é o piso; "abriu o jogo", o teto. A verdade fica entre as duas, porque quem só olha não dá ordem, e uma aba
esquecida também conta como aberta.

## Cuidado ao ler

- **O mundo anda sozinho.** O servidor avança a partida de quem sumiu. "Chegou ao fim do Ano 1" não quer dizer que
  alguém estava lá: use a linha das últimas 24 horas.
- **"Ou depois" favorece conta antiga,** que teve mais tempo para voltar. Compare grupos de idade parecida.
- **Quem exclui a conta some de tudo,** inclusive das semanas passadas: na hora, por causa do filtro, e do banco depois de
  sete dias. O retorno sai um pouco maior do que foi.
- **Conta não é pessoa.** Quem perde o acesso e cria outra conta vale por duas, e a segunda parece nova.
- **Uma ordem depois da Queda** pode ser só a última antes de desistir. A linha não mede quanto tempo a pessoa ficou.

## O que os dados não permitem saber

- **Quem visitou e não criou conta,** nem de onde veio.
- **Se a pessoa voltou só para olhar no dia 2, em conta com mais de 30 dias.** A renovação do acesso, que é o rastro da visita, é
  apagada depois de 30 dias. Da visita mais recente fica a data; das outras, nada.
- **Quanto tempo durou cada visita,** e o que a pessoa leu.
- **Por que alguém parou.**
- **Quantas contas foram excluídas** antes da última semana.

A resposta para alguns desses pontos pediria rastreio novo no jogo. Não foi feito, e não é proposta deste documento.
