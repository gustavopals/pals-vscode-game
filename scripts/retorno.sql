-- Quantas pessoas voltam ao jogo: só números agregados (v0.8, fase 0).
--
-- O que cada linha quer dizer, e o que estes dados não respondem: docs/retorno-de-jogadores.md.
--
--   psql -X -v ON_ERROR_STOP=1 -U lotg -d lotg -f scripts/retorno.sql
--
-- Também pode ser colado inteiro no terminal do banco. Regras do arquivo:
--   * uma transação READ ONLY, só com SELECT, e cada consulta desiste em 5 segundos;
--   * nunca sai identificador, nome, e-mail, código nem linha de uma pessoa;
--   * grupo com menos de 5 contas sai como 'menos de 5', inclusive quando é zero;
--   * ficam fora as contas em exclusão e as de robô de teste (`sim-cli`).
-- Os dias são os do calendário de Brasília; o dia 1 é o da criação da conta.

begin transaction isolation level repeatable read read only;
set local statement_timeout = '5s';
set local lock_timeout = '1s';
set local idle_in_transaction_session_timeout = '30s';
-- Faz a busca do fim do Ano 1 andar em ordem e parar nele, em vez de ler a partida inteira.
set local enable_bitmapscan = off;
set local jit = off;

-- Só contas criadas neste intervalo entram. Troque as datas para comparar antes e depois de uma versão.
set local retorno.desde = '2000-01-01 00:00 America/Sao_Paulo';
set local retorno.ate = '2100-01-01 00:00 America/Sao_Paulo';

-- 1. Contas novas por semana (de segunda a domingo), nas últimas 26 semanas.
with contas as (
  select date_trunc('week', a.created_at at time zone 'America/Sao_Paulo')::date as semana
  from accounts a
  where a.deleted_at is null
    and a.display_name not like 'Bot %'
    and not exists (
      select 1 from sessions s where s.account_id = a.id and s.device_label like 'sim-cli%'
    )
    and a.created_at >= current_setting('retorno.desde')::timestamptz
    and a.created_at < current_setting('retorno.ate')::timestamptz
),
semanas as (
  select generate_series(0, 25) * -7
    + date_trunc('week', now() at time zone 'America/Sao_Paulo')::date as semana
)
select
  to_char(s.semana, 'YYYY-MM-DD') as semana_de,
  case when count(c.semana) >= 5 then count(c.semana)::text else 'menos de 5' end as contas_novas,
  case when s.semana + 7 > (now() at time zone 'America/Sao_Paulo')::date
    then 'em curso' else 'completa' end as semana
from semanas s
left join contas c on c.semana = s.semana
group by s.semana
order by s.semana desc;

-- 2. Retorno, segundo feudo e Ano 1. `base` é de quantos se fala; `quantas` são as que fizeram.
with contas as materialized (
  select
    a.id,
    a.created_at,
    a.last_seen_at,
    (a.created_at at time zone 'America/Sao_Paulo')::date as dia_1,
    (now() at time zone 'America/Sao_Paulo')::date as hoje
  from accounts a
  where a.deleted_at is null
    and a.display_name not like 'Bot %'
    and not exists (
      select 1 from sessions s where s.account_id = a.id and s.device_label like 'sim-cli%'
    )
    and a.created_at >= current_setting('retorno.desde')::timestamptz
    and a.created_at < current_setting('retorno.ate')::timestamptz
),
-- Dar ordem ou fundar um feudo. Nenhum dos dois se apaga enquanto a conta existe.
ordens as materialized (
  select o.conta, max(o.dia) as ultimo_dia, bool_or(o.dia = 2) as no_dia_2
  from (
    select c.id as conta, (x.em at time zone 'America/Sao_Paulo')::date - c.dia_1 + 1 as dia
    from contas c
    join (
      select account_id, server_time as em from commands
      union all
      select account_id, created_at from games
    ) x on x.account_id = c.id
  ) o
  group by o.conta
),
-- Abrir o jogo: a entrada e a renovação do acesso, de 15 em 15 minutos com a página aberta. A
-- renovação antiga é apagada depois de 30 dias, então só serve para contas recentes.
aberturas as materialized (
  select distinct c.id as conta
  from contas c
  join (
    select s.account_id, s.created_at as em from sessions s
    union all
    select s.account_id, r.created_at from refresh_tokens r join sessions s on s.id = r.session_id
  ) x on x.account_id = c.id
  where c.created_at >= now() - interval '30 days'
    and (x.em at time zone 'America/Sao_Paulo')::date = c.dia_1 + 1
),
retorno as materialized (
  select
    c.*,
    (c.last_seen_at at time zone 'America/Sao_Paulo')::date - c.dia_1 + 1 as ultimo_dia_visto,
    coalesce(o.ultimo_dia, 0) as ultimo_dia_com_ordem,
    coalesce(o.no_dia_2, false) as ordem_no_dia_2,
    x.conta is not null as abriu_no_dia_2
  from contas c
  left join ordens o on o.conta = c.id
  left join aberturas x on x.conta = c.id
),
-- Só feudos pessoais: a partida de Temporada acaba no domingo e não é um segundo feudo.
feudos as materialized (
  select
    g.id,
    g.account_id as conta,
    g.created_at,
    row_number() over (partition by g.account_id order by g.created_at, g.id) as ordem,
    -- Um ano são sete dias reais no ritmo 1.
    g.created_at + interval '7 days' / g.time_scale::float8 <= now() as ano_1_ja_caberia
  from games g
  join contas c on c.id = g.account_id
  where g.season_id is null
),
fundacoes as materialized (
  select
    f.conta,
    max(f.ordem) >= 2 as segundo,
    coalesce(
      (min(f.created_at) filter (where f.ordem = 2) at time zone 'America/Sao_Paulo')::date
        > (min(f.created_at) at time zone 'America/Sao_Paulo')::date,
      false
    ) as segundo_em_outro_dia
  from feudos f
  group by f.conta
),
-- O fim do Ano 1 e a Queda. A busca para no primeiro fecho, sem ler a partida inteira. `yearStarted`
-- cobre as partidas de versões que ainda não fechavam o ano.
anos as materialized (
  select f.id, f.conta, fim.at as fim_em, queda.at as queda_em
  from feudos f
  left join lateral (
    select e.at, e.seq
    from game_events e
    where e.game_id = f.id and e.kind in ('yearEnded', 'yearStarted')
    order by e.seq
    limit 1
  ) fim on true
  left join lateral (
    select e.at
    from game_events e
    where e.game_id = f.id and e.seq < fim.seq and e.kind = 'siegeFell'
    order by e.seq
    limit 1
  ) queda on true
  where f.ano_1_ja_caberia
),
partidas as materialized (
  select
    a.*,
    exists (
      select 1 from commands c
      where c.game_id = a.id
        and c.server_time >= a.fim_em - interval '24 hours' and c.server_time < a.fim_em
    ) as ordem_na_vespera_do_fim,
    exists (
      select 1 from commands c where c.game_id = a.id and c.server_time >= a.fim_em
    ) as ordem_depois_do_fim,
    exists (
      select 1 from commands c
      where c.game_id = a.id
        and c.server_time >= a.queda_em - interval '24 hours' and c.server_time < a.queda_em
    ) as ordem_na_vespera_da_queda,
    exists (
      select 1 from commands c where c.game_id = a.id and c.server_time >= a.queda_em
    ) as ordem_depois_da_queda
  from anos a
),
-- Uma linha por conta ou partida que entra na base de cada medida. Não sai daqui.
medidas (posicao, conta, fez) as (
  select 1, id, ordem_no_dia_2
    from retorno where dia_1 + 1 < hoje
  union all
  select 2, id, abriu_no_dia_2
    from retorno where dia_1 + 1 < hoje and created_at >= now() - interval '30 days'
  union all
  select 3, id, ultimo_dia_visto >= 7
    from retorno where dia_1 + 6 < hoje
  union all
  select 4, id, ultimo_dia_com_ordem >= 7
    from retorno where dia_1 + 6 < hoje
  union all
  select 5, id, ultimo_dia_visto >= 14
    from retorno where dia_1 + 13 < hoje
  union all
  select 6, id, ultimo_dia_com_ordem >= 14
    from retorno where dia_1 + 13 < hoje
  union all
  select 7, conta, segundo from fundacoes
  union all
  select 8, conta, segundo_em_outro_dia
    from fundacoes
  union all
  select 9, conta, fim_em is not null from partidas
  union all
  select 10, conta, ordem_na_vespera_do_fim
    from partidas
  union all
  select 11, conta, ordem_depois_do_fim
    from partidas where fim_em is not null
  union all
  select 12, conta, queda_em is not null
    from partidas where fim_em is not null
  union all
  select 13, conta, ordem_depois_da_queda
    from partidas where queda_em is not null
  union all
  select 14, conta, ordem_depois_da_queda
    from partidas where queda_em is not null and ordem_na_vespera_da_queda
),
nomes (posicao, medida) as (
  values
    (1, 'Contas: deu ordem no dia 2'),
    (2, 'Contas dos últimos 30 dias: abriu o jogo no dia 2'),
    (3, 'Contas: abriu o jogo no dia 7 ou depois'),
    (4, 'Contas: deu ordem no dia 7 ou depois'),
    (5, 'Contas: abriu o jogo no dia 14 ou depois'),
    (6, 'Contas: deu ordem no dia 14 ou depois'),
    (7, 'Contas com feudo: fundou o segundo'),
    (8, 'Contas com feudo: fundou o segundo em outro dia'),
    (9, 'Partidas: o mundo chegou ao fim do Ano 1'),
    (10, 'Partidas: chegou, com ordem nas últimas 24 h do ano'),
    (11, 'Partidas que chegaram: ordem depois do Ano 1'),
    (12, 'Partidas que chegaram: Queda no Ano 1'),
    (13, 'Partidas com Queda no Ano 1: ordem depois dela'),
    (14, 'Idem, só as com ordem nas 24 h antes da Queda')
),
-- O corte é por contas diferentes, também quando se contam partidas.
somas as (
  select
    posicao,
    count(*) as base,
    count(distinct conta) as contas_na_base,
    count(*) filter (where fez) as quantas,
    count(distinct conta) filter (where fez) as contas_que_fizeram
  from medidas
  group by posicao
)
select
  n.medida,
  case when s.contas_na_base >= 5 then s.base::text else 'menos de 5' end as base,
  case when s.contas_que_fizeram >= 5 then s.quantas::text else 'menos de 5' end as quantas,
  case when s.contas_que_fizeram >= 5
    then round(100.0 * s.quantas / s.base)::text || '%' else '' end as porcentagem
from nomes n
left join somas s on s.posicao = n.posicao
order by n.posicao;

commit;
