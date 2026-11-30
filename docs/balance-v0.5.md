# Balanceamento da v0.5

## 2026-11-19 · Semana do Rápido após a Fase C

Sete dias reais a 3× cobrem três anos de jogo. A partir do Ano 2, as ondas
crescem 10% por ano anterior, a Horda usa a memória da última formação do ano
anterior no primeiro plano de ondas e a segunda onda pode trazer Trolls.
O primeiro desvio observado em relação a `642b842e` foi no presságio das ondas
no outono do Ano 2. [ADR 0022, D-13 a D-15](decisions/0022-regras-da-v0.5.md).

A rodada usou `runMatrix({ difficulty, timeScales: [3] })` e guardou a janela
`week` da saída de `formatMatrix`, com os quatro perfis padrão e as 50 sementes
fixas `pedra-alta-001` a `pedra-alta-050`. São 600 partidas de 168 h reais,
200 por dificuldade, em Node 22.22.3, motor 0.4.0, estado 44 e conteúdo
`ccbe256a2b38cf38`. A medição segue o
[fechamento da v0.4, §23.1](balance-v0.4.md#231-base-método-e-regressões).

Cada linha registra os valores brutos de `MEASURED` antes e depois. Na ordem da
tabela, a população é a faixa final, o Salão é o menor nível final, fome e frio
são os máximos em horas reais, os estoques são os máximos finais em unidades
(madeira, pedra e ouro) e o desperdício é a maior sequência em horas de jogo.

| Dificuldade | Perfil em `week/3/*` | Antes (`642b842e`) | Depois (Fase C) |
| --- | --- | --- | --- |
| Camponês | Preguiçoso | `[28, 39], 4, 0, 0, 4250, 4250, 15495, 66` | `[28, 39], 4, 0, 0, 4250, 4250, 15495, 66` |
| Camponês | Regular | `[5, 32], 4, 8, 8, 4568, 5748, 25364, 54` | `[6, 26], 5, 8, 8, 3810, 4198, 30491, 57` |
| Camponês | Dedicado | `[3, 6], 5, 0, 6, 6131, 2956, 37602, 15` | `[3, 9], 4, 0, 6, 5949, 3146, 37440, 15` |
| Camponês | Explorador | `[3, 22], 4, 8, 14, 3241, 4660, 21126, 54` | `[4, 28], 4, 8, 9, 2803, 5750, 21136, 54` |
| Senhor | Preguiçoso | `[17, 35], 2, 0, 0, 3400, 3400, 10885, 126` | `[17, 35], 2, 0, 0, 3400, 3400, 10885, 126` |
| Senhor | Regular | `[6, 55], 5, 13, 10, 3288, 4000, 34496, 69` | `[5, 53], 4, 9, 14, 3043, 5200, 36325, 42` |
| Senhor | Dedicado | `[3, 12], 5, 0, 6, 4856, 3764, 52843, 21` | `[3, 17], 5, 0, 9, 4929, 4968, 46980, 24` |
| Senhor | Explorador | `[5, 35], 4, 13, 9, 4000, 4600, 17595, 69` | `[4, 24], 4, 13, 9, 4194, 4000, 24048, 51` |
| Rei de Ferro | Preguiçoso | `[16, 44], 2, 10, 0, 3200, 3200, 24932, 126` | `[16, 44], 2, 10, 0, 3200, 3200, 24932, 126` |
| Rei de Ferro | Regular | `[5, 33], 4, 8, 7, 3680, 3680, 31659, 63` | `[6, 34], 4, 8, 7, 2325, 3229, 46108, 63` |
| Rei de Ferro | Dedicado | `[5, 24], 5, 2, 4, 3340, 3624, 67526, 15` | `[5, 30], 5, 2, 5, 3509, 3663, 84446, 30` |
| Rei de Ferro | Explorador | `[6, 33], 4, 9, 7, 3400, 3680, 35374, 63` | `[5, 34], 4, 12, 7, 3330, 3446, 32757, 63` |

As faixas antigas reprovavam 7 partidas em Camponês, 12 em Senhor e 8 em Rei
de Ferro. As 600 partidas ficaram dentro das novas faixas, com zero ordens
recusadas. As três linhas do Preguiçoso coincidiram com a medição anterior.
A folga continua em 10% na população e 5% nos tetos, com o Salão no mínimo medido.

Em Senhor, o Regular da semana do Rápido passa de 13 para 9 h de fome,
de 10 para 14 h de frio e de 69 para 42 h de jogo seguidas desperdiçando
um recurso. Continua acima da meta de 8 h. A contagem de partidas com
Ameaça final de 80 ou mais nessa janela segue em 12 de 200, conferida
contra `642b842e` com as mesmas sementes.

---

## 2026-11-30 · Fechamento da v0.5 com bots atualizados (V5H-T1)

**Base anterior:** `96d8f7b2` (estado 46, Fase G) / `d412a37b` (correções de risco V5H-T2b, sem alterar bots nem regras econômicas). **Candidato:** `bb70fb66` (bots com Capela, relíquias, Votos anuais, postos avançados e expedições lendárias; sem mudar motor, conteúdo, `SLACK`, sementes nem metas). **Ambiente:** Node `v24.15.0`, motor `0.4.0`, estado `v46`, `contentHash` `353136e056ff42a6`.

### 1. Comandos e conferência da base anterior

Rodadas completas uma por vez com `nice -n 19`, guardando CSV e Markdown em `/home/g_pals/.cache/lotg-v5h/verif/`:

```bash
nice -n 19 pnpm -s sim -- --matrix --difficulty lord > /home/g_pals/.cache/lotg-v5h/verif/matrix-lord.csv 2> /home/g_pals/.cache/lotg-v5h/verif/matrix-lord.md
nice -n 19 pnpm -s sim -- --matrix --difficulty peasant > /home/g_pals/.cache/lotg-v5h/verif/matrix-peasant.csv 2> /home/g_pals/.cache/lotg-v5h/verif/matrix-peasant.md
nice -n 19 pnpm -s sim -- --matrix --difficulty ironKing > /home/g_pals/.cache/lotg-v5h/verif/matrix-ironKing.csv 2> /home/g_pals/.cache/lotg-v5h/verif/matrix-ironKing.md
```

Para medir a queda de população por semente (§4) e o antes/depois do Cerco sem tocar `main` nem outros worktrees, a base `96d8f7b2` também rodou integralmente em Senhor (`base-96d8f7b2-lord.{csv,md}`): saiu com **código 0** (0 violações em 1.200 registros contra o `MEASURED` anterior). Nos três perfis opcionais (`ousado`, `especulador`, `militar`), rodaram 10 sementes em Senhor (`--seeds 10`) apenas para mapear o uso das novas mecânicas. Zero ordens foram recusadas pelo motor em todas as rodadas.

### 2. Antes e depois por célula (`MEASURED`)

Das **72 células** (24 por dificuldade, 50 sementes cada), **46 mudaram** (16 em Camponês, 14 em Senhor, 16 em Rei de Ferro) e **26 ficaram idênticas** (`week/0.5/*` exceto `dedicado` em Camponês e Rei de Ferro; `year/3/{preguicoso,regular,explorador}`; `week/1/preguicoso` e `year/1/preguicoso`; e `week/3/preguicoso` em Senhor). A ordem das colunas é a de `measured(...)`: `[popMín, popMáx], SalãoMín, fome, frio, madeira, pedra, ouro, sequênciaDesperdício`.

> [!WARNING]
> **Os números da classe (b) marcados abaixo entram em `MEASURED` apenas como medição (guarda de regressão), nunca como aprovação.** `SLACK` segue intacto (10% na população, 5% nos tetos, Salão no mínimo medido).

#### Senhor (`lord`) — 14 de 24 células alteradas

| Célula | Antes (`96d8f7b2`) | Depois (`bb70fb66`) | Classe e destaques |
| --- | --- | --- | --- |
| `week/3/regular` | `[5, 53], 4, 9, 14, 3043, 5200, 36325, 42` | `[8, 32], 4, 9, 15, 3400, 3856, 25049, 69` | **(b)/(c)** frio 14→15 h, desperdício 42→69 h, pop máx 53→32 |
| `week/3/dedicado` | `[3, 17], 5, 0, 9, 4929, 4968, 46980, 24` | `[3, 15], 5, 3, 6, 4415, 4847, 52542, 18` | **(b)/(c)** fome nova 0→3 h (`035`, `039`) |
| `week/3/explorador` | `[4, 24], 4, 13, 9, 4194, 4000, 24048, 51` | `[5, 34], 4, 14, 9, 3792, 3758, 32430, 33` | **(b)/(c)** fome 13→14 h (`001`); soldo atraso 3,6→24 h (`046`) |
| `week/1/regular` | `[13, 51], 5, 0, 0, 2305, 1511, 8116, 6` | `[14, 52], 5, 0, 0, 3400, 1606, 7529, 7` | **(a)** desperdício 6→7 h (segue ≤ 8 h) |
| `week/1/dedicado` | `[5, 53], 5, 0, 0, 1812, 1813, 14557, 2` | `[5, 43], 5, 0, 0, 2479, 1352, 13821, 3` | **(a)/(b)** 16/50 sementes caem >20% em civis; 1ª Queda (`013`) |
| `week/1/explorador` | `[5, 53], 4, 0, 0, 2339, 2116, 8789, 9` | `[5, 52], 4, 0, 0, 3154, 2182, 9014, 10` | **(a)/(b)** desperdício 9→10 h; Quedas 2→3 (`013`, `014`) |
| `year/3/dedicado` | `[13, 49], 5, 0, 6, 1100, 1676, 6146, 15` | `[13, 54], 5, 3, 6, 1294, 1577, 6576, 18` | **(b)/(c)** fome nova 0→3 h (`035`), desperdício 15→18 h |
| `year/1/regular` | `[13, 51], 5, 0, 0, 2305, 1511, 8116, 6` | `[14, 52], 5, 0, 0, 3400, 1606, 7529, 7` | **(a)** espelha `week/1/regular` |
| `year/1/dedicado` | `[5, 53], 5, 0, 0, 1812, 1813, 14557, 2` | `[5, 43], 5, 0, 0, 2479, 1352, 13821, 3` | **(a)/(b)** espelha `week/1/dedicado` |
| `year/1/explorador` | `[5, 53], 4, 0, 0, 2339, 2116, 8789, 9` | `[5, 52], 4, 0, 0, 3154, 2182, 9014, 10` | **(a)/(b)** espelha `week/1/explorador` |
| `year/0.5/preguicoso` | `[41, 49], 4, 0, 0, 3400, 1721, 6622, 8` | `[43, 52], 4, 0, 0, 3400, 2306, 6870, 8` | **(a)** Capela Nv1 (50/50) eleva população e sobra de pedra |
| `year/0.5/regular` | `[14, 57], 4, 0, 0, 2680, 2154, 17124, 2.5` | `[7, 58], 4, 0, 3, 2609, 2246, 16044, 3` | **(b)/(c)** frio novo 0→3 h no Tranquilo, pop mín 14→7, atraso 35,9 h, 11 objetivos (`016`) |
| `year/0.5/dedicado` | `[4, 43], 4, 0, 0, 1359, 1922, 15569, 2` | `[4, 51], 4, 0, 0, 1948, 1888, 16925, 0.5` | **(a)/(b)** 14/50 caem >20% em civis; 1ª Queda (`013`) |
| `year/0.5/explorador` | `[5, 61], 4, 0, 0, 2681, 2350, 17350, 3.5` | `[5, 59], 4, 0, 0, 3197, 2342, 14921, 4` | **(a)** desperdício 3,5→4 h; vitórias no Cerco 47→49 |

*Idênticas em Senhor (10):* `week/3/preguicoso`, `week/1/preguicoso`, `year/1/preguicoso`, `week/0.5/{preguicoso,regular,dedicado,explorador}`, `year/3/{preguicoso,regular,explorador}`.

#### Camponês (`peasant`) — 16 de 24 células alteradas

| Célula | Antes (`96d8f7b2`) | Depois (`bb70fb66`) | Classe e destaques |
| --- | --- | --- | --- |
| `week/3/preguicoso` | `[28, 39], 4, 0, 0, 4250, 4250, 15495, 66` | `[28, 39], 4, 0, 0, 4250, 4250, 15481, 75` | **(b)** desperdício 66→75 h (`020`, 4/50 sementes) |
| `week/3/regular` | `[6, 26], 5, 8, 8, 3810, 4198, 30491, 57` | `[5, 44], 4, 8, 8, 2750, 4870, 40752, 39` | **(b)** pop mín 6→5, Salão mín 5→4 (2/50, `021`) |
| `week/3/dedicado` | `[3, 9], 4, 0, 6, 5949, 3146, 37440, 15` | `[3, 9], 4, 0, 6, 5386, 3453, 35129, 15` | **(a)** deslocamento de estoques |
| `week/3/explorador` | `[4, 28], 4, 8, 9, 2803, 5750, 21136, 54` | `[3, 41], 3, 8, 9, 2754, 5000, 22334, 54` | **(b)** pop mín 4→3, Salão mín 4→3 (`029`) |
| `week/1/regular` | `[14, 35], 5, 0, 0, 1328, 1585, 5909, 8` | `[14, 44], 5, 0, 0, 1998, 1241, 6125, 7` | **(a)** desperdício melhora 8→7 h |
| `week/1/dedicado` | `[6, 49], 5, 0, 0, 2447, 2247, 14607, 2` | `[4, 44], 5, 0, 0, 2137, 1893, 12471, 2` | **(b)** pop mín 6→4 (`020`) |
| `week/1/explorador` | `[4, 44], 4, 0, 0, 3500, 1965, 6218, 8` | `[4, 39], 4, 0, 0, 3500, 1731, 5621, 8` | **(a)** pop máx 44→39 |
| `week/0.5/dedicado` | `[42, 47], 4, 0, 0, 1162, 784, 1927, 0` | `[42, 48], 4, 0, 0, 1162, 784, 1927, 0` | **(a)** 1 semente ergue Capela |
| `year/3/dedicado` | `[7, 53], 4, 0, 6, 1882, 1591, 5854, 15` | `[7, 50], 4, 0, 6, 1533, 1428, 6458, 15` | **(a)** deslocamento de estoques |
| `year/1/regular` | `[14, 35], 5, 0, 0, 1328, 1585, 5909, 8` | `[14, 44], 5, 0, 0, 1998, 1241, 6125, 7` | **(a)** espelha `week/1/regular` |
| `year/1/dedicado` | `[6, 49], 5, 0, 0, 2447, 2247, 14607, 2` | `[4, 44], 5, 0, 0, 2137, 1893, 12471, 2` | **(b)** espelha `week/1/dedicado` |
| `year/1/explorador` | `[4, 44], 4, 0, 0, 3500, 1965, 6218, 8` | `[4, 39], 4, 0, 0, 3500, 1731, 5621, 8` | **(a)** espelha `week/1/explorador` |
| `year/0.5/preguicoso` | `[42, 48], 4, 0, 0, 3391, 2010, 5709, 7` | `[43, 52], 4, 0, 0, 4250, 1837, 4672, 8` | **(a)** madeira 3391→4250, desperdício 7→8 h |
| `year/0.5/regular` | `[14, 56], 5, 0, 0, 2765, 2292, 15533, 2.5` | `[14, 55], 5, 0, 0, 2964, 2170, 15750, 2` | **(a)** deslocamento de estoques |
| `year/0.5/dedicado` | `[4, 44], 5, 0, 0, 1725, 2114, 13840, 0` | `[4, 34], 5, 0, 30, 1753, 1650, 11080, 0` | **(b)** **frio novo 0→30 h** e **atraso 47,3 h** no Tranquilo (`018`) |
| `year/0.5/explorador` | `[4, 54], 5, 0, 0, 2582, 2327, 15346, 3` | `[4, 59], 5, 0, 0, 3016, 2271, 16895, 3.5` | **(a)** deslocamento de estoques e desperdício 3→3,5 h |

*Idênticas em Camponês (8):* `week/1/preguicoso`, `year/1/preguicoso`, `week/0.5/{preguicoso,regular,explorador}`, `year/3/{preguicoso,regular,explorador}`.

#### Rei de Ferro (`ironKing`) — 16 de 24 células alteradas

| Célula | Antes (`96d8f7b2`) | Depois (`bb70fb66`) | Classe e destaques |
| --- | --- | --- | --- |
| `week/3/preguicoso` | `[16, 44], 2, 10, 0, 3200, 3200, 24932, 126` | `[16, 45], 2, 10, 0, 3200, 3200, 26940, 126` | **(a)** Capela em 9/50 sementes |
| `week/3/regular` | `[6, 34], 4, 8, 7, 2325, 3229, 46108, 63` | `[7, 36], 4, 8, 7, 2888, 3506, 40104, 36` | **(a)** desperdício cai 63→36 h |
| `week/3/dedicado` | `[5, 30], 5, 2, 5, 3509, 3663, 84446, 30` | `[6, 31], 5, 2, 4, 3534, 3618, 103321, 21` | **(a)** frio cai 5→4 h, ouro sobe 84k→103k |
| `week/3/explorador` | `[5, 34], 4, 12, 7, 3330, 3446, 32757, 63` | `[3, 32], 4, 12, 11, 3680, 3680, 49652, 33` | **(b)** **frio 7→11 h (`028`), pop mín 5→3 (`045`)** |
| `week/1/regular` | `[14, 44], 3, 0, 0, 1410, 1547, 5995, 9` | `[15, 44], 3, 0, 0, 1526, 1678, 5724, 6` | **(a)** desperdício cai 9→6 h |
| `week/1/dedicado` | `[10, 43], 4, 0, 0, 1623, 1688, 11073, 1` | `[10, 35], 4, 0, 0, 2083, 1473, 9227, 2` | **(a)** desperdício 1→2 h, pop máx 43→35 |
| `week/1/explorador` | `[5, 53], 4, 0, 0, 1727, 1531, 8932, 9` | `[5, 45], 4, 0, 0, 2094, 1616, 6869, 9` | **(a)** deslocamento de estoques |
| `week/0.5/dedicado` | `[42, 49], 4, 0, 0, 866, 704, 1827, 0` | `[42, 49], 4, 0, 0, 866, 704, 1880, 0` | **(a)** 3/50 sementes erguem Capela |
| `year/3/dedicado` | `[19, 53], 4, 2, 4, 1106, 1749, 5483, 15` | `[19, 49], 4, 2, 4, 1194, 1614, 5280, 15` | **(a)** deslocamento de estoques |
| `year/1/regular` | `[14, 44], 3, 0, 0, 1410, 1547, 5995, 9` | `[15, 44], 3, 0, 0, 1526, 1678, 5724, 6` | **(a)** espelha `week/1/regular` |
| `year/1/dedicado` | `[10, 43], 4, 0, 0, 1623, 1688, 11073, 1` | `[10, 35], 4, 0, 0, 2083, 1473, 9227, 2` | **(a)** espelha `week/1/dedicado` |
| `year/1/explorador` | `[5, 53], 4, 0, 0, 1727, 1531, 8932, 9` | `[5, 45], 4, 0, 0, 2094, 1616, 6869, 9` | **(a)** espelha `week/1/explorador` |
| `year/0.5/preguicoso` | `[40, 46], 4, 0, 0, 3180, 1971, 6233, 8.5` | `[41, 50], 4, 0, 0, 2720, 1760, 5899, 8.5` | **(a)** Capela Nv1 (50/50) |
| `year/0.5/regular` | `[9, 56], 4, 0, 0, 1938, 1949, 17517, 2` | `[15, 59], 4, 0, 0, 1294, 1714, 17862, 2` | **(a)** pop mín sobe 9→15 |
| `year/0.5/dedicado` | `[4, 51], 4, 0, 0, 1864, 1556, 16202, 0` | `[5, 53], 4, 0, 0, 2076, 1750, 18014, 0` | **(a)** pop mín sobe 4→5 |
| `year/0.5/explorador` | `[5, 57], 5, 0, 9, 2551, 1962, 15895, 3` | `[5, 55], 5, 0, 0, 2860, 1821, 17464, 3` | **(a)** frio cai 9→0 h |

*Idênticas em Rei de Ferro (8):* `week/1/preguicoso`, `year/1/preguicoso`, `week/0.5/{preguicoso,regular,explorador}`, `year/3/{preguicoso,regular,explorador}`.

#### Cerco em Senhor (antes `96d8f7b2` → depois `bb70fb66`, 50 sementes)

| Célula (`lord`) | Cercos | Vitórias (Antes → Depois) | Gloriosas | Quedas | Ondas vencidas / enfrentadas |
| --- | ---: | --- | --- | --- | --- |
| `week/3/regular` | 150 | **58 → 53 (−5)** | 8 → 8 | **92 → 97 (+5)** | 296/388 → 288/385 |
| `week/3/dedicado` | 150 | **116 → 113 (−3)** | 49 → 48 | **34 → 37 (+3)** | 396/430 → 383/420 |
| `week/3/explorador` | 150 | 76 → 80 (+4) | 21 → 21 | 74 → 70 (−4) | 327/401 → 332/402 |
| `year/3/dedicado` | 50 | 39 → 44 (+5) | 32 → 32 | 11 → 6 (−5) | 136/147 → 141/147 |
| `week/1/regular` | 50 | 46 → 48 (+2) | 17 → 20 | 4 → 2 (−2) | 145/149 → 148/150 |
| `week/1/dedicado` | 50 | **50 → 49 (−1)** | 36 → 37 | **0 → 1 (+1)** | 150/150 → 149/150 |
| `week/1/explorador` | 50 | **48 → 47 (−1)** | 24 → 26 | **2 → 3 (+1)** | 146/148 → 145/148 |
| `year/0.5/regular` | 50 | 39 → 40 (+1) | 22 → 27 | 11 → 10 (−1) | 135/146 → 135/145 |
| `year/0.5/dedicado` | 50 | **50 → 49 (−1)** | 43 → 40 | **0 → 1 (+1)** | 150/150 → 149/150 |
| `year/0.5/explorador` | 50 | 47 → 49 (+2) | 37 → 40 | 3 → 1 (−2) | 147/150 → 149/150 |

*(Demais células do Cerco em Senhor — `preguicoso` e `year/3/{regular,explorador}` — permaneceram idênticas em vitórias e quedas; `year/0.5/preguicoso` caiu de 33/83 para 30/80 ondas vencidas.)* Em `week/3/dedicado`, como o Ano 1 melhorou (`39 → 44` vitórias), os **Anos 2–3 pioraram de 77 para 69 vitórias (−8)** sob efeito do Voto `scarceFood`.

### 3. Uso das mecânicas novas da v0.5 por perfil

A tabela resume o uso observado em Senhor (50 sementes nos quatro perfis padrão; 10 sementes nos três opcionais) e destaca explicitamente o que **não** é usado.

| Perfil | Capela | Relíquias (colocadas) | Lendárias (`ancestralVault` / `hermitsRefuge`) | Postos (reivind. / repar.) | Votos assumidos (`years_with_vows_chosen`) |
| --- | --- | --- | --- | --- | --- |
| **Preguiçoso** (50) | Só Nv1 ao chegar a Salão Nv5 (`1/50` `week/3`; `50/50` `year/0.5`; `0` em `week/1`, `year/3`, `week/0.5`) | **Não usa (0)** | **Não usa (0 / 0)** | **Não usa (0 / 0)** | **Não usa (0)**: confirma sempre `[]` |
| **Regular** (50) | Nv1 em `50/50` (`week/3`, `week/1`, `year/0.5`); `0` em `year/3` e `week/0.5` | **Não usa (0)** | **Não usa (0 / 0)** | **Não usa (0 / 0)** | Só `scarceFood`: `45/50` em `week/3` (74 anos), `1/50` em `year/0.5`, `0` em `week/1`/`year/3` |
| **Dedicado** (50) | Nv1 em `50/50` (`week/3`, `week/1`), `49/50` (`year/3`), `44/50` (`year/0.5`) | **Não usa (0)** | **Não usa (0 / 0)** | **Não usa (0 / 0)** | Só `scarceFood`: `37/50` em `week/3` (52 anos), `29/50` em `year/3` (para o Ano 2), `0` em `week/1`/`year/0.5` |
| **Explorador** (50) | Nv1–3 (`50/50` `week/3`, `49/50` `week/1` e `year/0.5`; `0` `year/3`/`week/0.5`) | `6/50` `week/3` (19), `0/50` `week/1`, `19/50` `year/0.5` (31) | `week/3`: 36 / 43; `week/1`: 0 / 1; `year/0.5`: 46 / 62 | `week/3`: `48/50` (133 / 19); `week/1`: `47/50` (125 / 0); `year/0.5`: `49/50` (145 / 1) | Só `scarceFood`: `34/50` em `week/3` (49 anos), `0` nas demais |
| **Ousado** (10) | Nv1–3 (`10/10` `week/3` e `year/0.5`, `9/10` `week/1`) | `4/10` `week/3` (15), `0/10` `week/1`, `5/10` `year/0.5` (9) | `week/3`: 99 / 106; `week/1`: 0 / 0; `year/0.5`: 20 / 22 | `week/3`: `10/10` (28 / 3); `week/1`: `9/10` (22 / 0); `year/0.5`: `10/10` (30 / 0) | `cunningHorde` + `mortalHeroes` em `10/10` em todas as janelas (0 em Rei de Ferro) |
| **Especulador** (10) | Nv1 (`10/10` `week/3` e `week/1`, `8/10` `year/0.5`) | **Não usa (0)** | **Não usa (0 / 0)** | **Não usa (0 / 0)** | Só `scarceFood`: `10/10` em `week/3` (16 anos), `0` nas demais |
| **Militar** (10) | Nv1 (`10/10` `week/3`, `week/1`, `year/0.5`) | **Não usa (0)** | **Não usa (0 / 0)** | **Não usa (0 / 0)** | `cunningHorde` em `10/10` em todas as janelas (0 em Rei de Ferro) |

**Quem NÃO usa cada mecânica (lacunas estruturais dos bots):**

- **Postos avançados:** `preguicoso`, `regular`, `dedicado`, `especulador` e `militar` têm `cuidarDosPostos` na lista, mas registram **zero** reivindicações em todas as 3 dificuldades. Os hexágonos do anel 1 nascem *avistados* (`sighted`), não *explorados* (`explored`); sem enviar expedições ou Patrulhas, nenhum desses cinco perfis jamais explora um terreno reivindicável (inclusive o `militar` nunca reivindica um Veio de Ferro).
- **Relíquias e expedições lendárias:** os mesmos cinco perfis registram **zero** relíquias e zero envios lendários (as relíquias só vêm de expedições lendárias, da Caçada do Lobo Branco ou da exploração do Santuário `0,4`), e portanto nunca ampliam a Capela acima do Nv1. Mesmo o `explorador` no ritmo Normal (1 ano) quase não chega às lendárias (`0/50` relíquias colocadas em Senhor, `1/50` em Camponês, `2/50` em Rei de Ferro).
- **Votos:** `preguicoso` nunca escolhe nenhum Voto (`0/50`); **nenhum dos sete perfis escolhe o Voto `noWalls` (Sem muralhas)**; `cunningHorde` e `mortalHeroes` ficam restritos aos perfis opcionais `militar` e `ousado` (fora da matriz padrão).

### 4. Queda de população civil: `pedra-alta-005` e levantamento nas 50 sementes

#### Caso `pedra-alta-005` (`economico`, 7 dias, 4 visitas/dia, ritmo 1×, Senhor)

- **Antes (`96d8f7b2`):** **24 aldeões civis** + **40 soldados** = **64 habitantes** (de 65 vagas); Salão Nv6, Habitações Nv7, Fazenda Nv7, Armazém Nv4, Paliçada Nv4, Quartel Nv4, Capela Nv0, **1 Mestre na Fazenda** (hora 139), 13 objetivos, Vitória Gloriosa (0 soldados mortos, 19 milicianos).
- **Agora (`bb70fb66`):** **7 aldeões civis** (−70,8%) + **46 soldados** = **53 habitantes** (de 55 vagas); Salão Nv5, Habitações Nv6, Fazenda Nv6, Armazém Nv2, Paliçada Nv3, **Quartel Nv5**, **Capela Nv1**, **sem Mestre**, 12 objetivos, Vitória Gloriosa (2 soldados mortos, 7 milicianos). Sem postos, sem relíquias e sem Votos ativos (`vows=""`).
- **Cadeia causal hora a hora:**
  1. As horas 0–96 são idênticas (Salão Nv5 na hora 93). Na visita da hora **96** (Outono dia 1), `obraMaisBarata` inicia a **Capela Nv1** (200 madeira, 300 pedra, 200 ouro; pronta na hora 97).
  2. O desvio de 200/300/200 atrasa Habitações Nv6 em 1 h (hora 99 → 100), eleva a moral em +5 (80→85, 90→95, 75→80) e altera a sequência de treino: na hora 109–110, em vez de 5 soldados (`sol=11`), o bot treina **10** (`sol=16`, civis 48→38) e na hora 122 chega a `sol=26` no Quartel Nv3 (cap 30).
  3. Com menos de 10 vagas livres no Quartel (`30 − 26 = 4 < 10`), `hasRoomForBatch` torna-se falso e `prepareSiege` passa a priorizar **Quartel Nv4** (hora 128) e **Quartel Nv5** (hora 140, cap 50) no lugar de Salão Nv6 (hora 127 na base), Habitações Nv7 (hora 136), Fazenda Nv7 (hora 138) e do Mestre (hora 139).
  4. Na entrada do inverno (hora 144), a base tem 44 civis + 20 soldados (chega a 24 civis + 40 soldados e para no teto do Quartel Nv4). Com a Capela mantendo a moral em 90 (maior rendimento por lavrador) e Quartel Nv5 (teto 50), `treinarNoInverno` — que zera `keepMaterials` no inverno — converte mais **8 civis em soldados** nas horas 163–164 (`15 → 7` civis, `40 → 48` soldados), deixando o feudo com apenas 7 civis (madeira e ouro em saldo negativo até a hora 168).

#### Quantas das 50 sementes caem mais de 20% na população civil (Senhor, `96d8f7b2` → `bb70fb66`)

| Célula (`lord`) | Queda > 20% | Queda > 50% | Alta > 20% | Iguais | Média antes → depois | Pior queda (semente: antes → depois) |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| `week/3/regular` | **11/50** | 3/50 | 14/50 | 6/50 | 14,7 → 15,0 | `pedra-alta-030`: 53 → 12 (−77,4%) |
| `week/3/dedicado` | **8/50** | 2/50 | 19/50 | 10/50 | 6,2 → 6,8 | `pedra-alta-046`: 9 → 3 (−66,7%) |
| `week/3/explorador` | **5/50** | 1/50 | 23/50 | 7/50 | 11,3 → 13,9 | `pedra-alta-036`: 24 → 10 (−58,3%) |
| `week/1/regular` (= `year/1`) | **5/50** | 0/50 | 5/50 | 25/50 | 26,1 → 25,9 | `pedra-alta-001`: 26 → 15 (−42,3%) |
| `week/1/dedicado` (= `year/1`) | **16/50** | **6/50** | 7/50 | 17/50 | 24,1 → 21,6 | `pedra-alta-018`: 27 → 7 (−74,1%); `005`: 24 → 7 (−70,8%) |
| `week/1/explorador` (= `year/1`) | **5/50** | 2/50 | 8/50 | 22/50 | 25,9 → 26,0 | `pedra-alta-021`: 42 → 15 (−64,3%) |
| `year/3/dedicado` | **7/50** | 1/50 | 6/50 | 24/50 | 29,5 → 28,6 | `pedra-alta-037`: 36 → 17 (−52,8%) |
| `year/0.5/regular` | **10/50** | 2/50 | 5/50 | 9/50 | 37,5 → 35,1 | `pedra-alta-016`: 15 → 7 (−53,3%) |
| `year/0.5/dedicado` | **14/50** | **10/50** | 15/50 | 19/50 | 15,4 → 14,7 | `pedra-alta-047`: 41 → 4 (−90,2%) |
| `year/0.5/explorador` | **8/50** | 2/50 | 10/50 | 17/50 | 26,0 → 26,1 | `pedra-alta-039`: 38 → 15 (−60,5%) |

*(Zero quedas > 20% em todas as células de `preguicoso`, em `week/0.5/*` e em `year/3/{regular,explorador}`.)* Nas 6 sementes com queda > 50% de `week/1/dedicado` (`001`, `002`, `005`, `016`, `018`, `029`), cinco repetem exatamente o padrão de `005` (Salão trava no Nv5 em vez de Nv6, Quartel sobe ao Nv5 e o treino drena civis).

### 5. Separação das três classes (sem misturar)

#### Classe (a) — Linha de base deslocada

Deslocamentos de estoques finais, populações superiores, atrasos/adiantamentos de obras sem piora de escassez ou objetivos, e melhorias:

- `bands.ts` (`MEASURED`): regravado célula a célula nas três dificuldades; `bands.test.ts` (3 expectativas de cálculo de faixa), `matrix.test.ts` (8 expectativas de formatação/3 sementes), `balance.test.ts:746` (`week/1/regular` civis 13–51 → 14–52, faixa 12–58) e `coverage.test.ts:187,197,198` (cadeia do Celeiro Comum sobe de 34→37 aberturas e 25→26 continuações/desfechos) atualizados com justificativa no comentário.
- Melhorias notáveis na mesma rodada: `ironKing/year/0.5/explorador` cai de 9 para 0 h de frio; `lord/year/3/dedicado` sobe de 39 para 44 vitórias no Cerco; `lord/week/3/explorador` sobe de 76 para 80 vitórias e corta a sequência de desperdício de 51 para 33 h.

#### Classe (b) — Piora real para o jogador (com causa investigada em semente)

> [!CAUTION]
> **Todas as pioras abaixo são reais para o jogador e NÃO estão aprovadas.** Entram em `MEASURED` apenas como registro numérico.

| Piora medida (Antes → Depois) | Semente investigada | Causa raiz observada |
| --- | --- | --- |
| **Frio novo no Tranquilo + atraso de soldo + pop mín + 11 objetivos:** `lord/year/0.5/regular` frio `0→3 h`, pop mín `14→7`, atraso `0→35,9 h`, obj `12→11` | `lord/year/0.5/regular` `pedra-alta-016` | **Capela Nv1 (h 217) + `treinarNoInverno`**: Capela drena madeira (167 vs 438 na h 300) e soma +5 moral (75→80); na h 300 `comprarLenha` zera o ouro (455→0, atraso `300,13..336 = 35,9 h`) e `treinarNoInverno` converte 8 civis em soldados (`15→7`, `40→48`), deixando 0 lenhadores/mineiros; madeira zera em `332,82` (3 h de frio) e perde o objetivo do inverno sem frio. |
| **Frio severo novo no Tranquilo + atraso de soldo:** `peasant/year/0.5/dedicado` frio `0→30 h`, atraso `0→47,3 h`, obj `13→12` | `peasant/year/0.5/dedicado` `pedra-alta-018` | **Capela Nv1 (h 197) + `treinarNoInverno`**: entra no treino da h 288 com madeira 253 e ouro 58 (vs 592 e 1004 na base); ao treinar 5 soldados (`10→5` civis, todos na Fazenda), ouro zera em `288,66` (47,3 h de atraso) e madeira zera em `305,11` (**30 h de frio**). |
| **Fome nova em `dedicado` no Ano 1:** `lord/year/3/dedicado` e `week/3/dedicado` fome `0→3 h` | `lord/year/3/dedicado` `pedra-alta-035` | **Capela Nv1 (h 37) + `trainForSiege` + `recrutar`**: +5 moral altera obras e treino para 29 soldados na h 48 (vs 13 na base), comida entra no inverno em 903 (vs 1458); `recrutar` gasta comida para 9 civis na h 49 (334 restantes) com consumo de −121/h → fome em `51,74..54,00` (3 h). |
| **Fome nova em `dedicado` no Ano 2:** `lord/week/3/dedicado` fome `0→1 h` | `lord/week/3/dedicado` `pedra-alta-039` | **Voto `scarceFood` (h 54, −20% comida no Ano 2)**: mesmo efetivo da base (13 civis, 52 soldados), mas entra no inverno do Ano 2 com 460 de comida (vs 1979 na base) → fome em `108,67..110,00` (1 h). |
| **Desperdício de comida +64%:** `lord/week/3/regular` `42→69 h` de jogo seguidas | `lord/week/3/regular` `pedra-alta-044` | **Voto `scarceFood` (h 60 e h 120) + Capela**: no Ano 3 (`h=122..144`, 23 h reais = 69 h de jogo), a alocação sob `scarceFood` mantém mais lavradores e atrasa o gasto de comida do verão (na base a comida recua para 3197 na h 137 e quebra a sequência em 33 h). |
| **Frio no Rápido (+1 h):** `lord/week/3/regular` frio `14→15 h` | `lord/week/3/regular` `pedra-alta-043` | **Capela Nv1 (diverge na h 97, `vows=""`)**: reduz folga de madeira nos invernos dos Anos 2–3, antecipando o frio em 0,15 h no Ano 2 e 0,66 h no Ano 3 (`162,91` vs `163,57`). |
| **Frio no Rápido (+4 h) por postos:** `ironKing/week/3/explorador` frio `7→11 h` | `ironKing/week/3/explorador` `pedra-alta-028` | **`cuidarDosPostos` sem `keepsFirewood`**: na h 156 (inverno do Ano 3), reivindica **2 postos seguidos** (`−500` madeira) porque checa apenas `firewoodReserve(current) === 0` antes do gasto, e não se a sobra pós-gasto cobre a lareira; madeira zera em `162,39` (+5,6 h de frio e +2 h de fome). |
| **Fome no Explorador (+1 h):** `lord/week/3/explorador` fome `13→14 h` | `lord/week/3/explorador` `pedra-alta-001` | **Postos avançados (h 84 e h 96, −500m/−300p/−200o) + Capela** (`vows=""`): desvio de recursos no Ano 2 antecipa o início da fome (`105,80` vs `106,17` e `109,54` vs `110,15`) e derruba 1 onda do Cerco (`6/9 → 5/8`). |
| **Soldo em atraso no limiar de 24 h:** `lord/week/3/explorador` `3,6→24 h` | `lord/week/3/explorador` `pedra-alta-046` | **Voto `scarceFood` (h 60) + posto (h 84, −100 ouro, danificado h 109, reparado h 132)**: −20% comida exige mais lavradores e tira braços da Mina; ouro esgota por **24,0 h** (`108,02..132,00`, vs `3,1 h` na base), no limite exato da partida de herói. |
| **Piora no Cerco (Quedas +5/+3 no Rápido e 1ª Queda no Normal/Tranquilo):** `lord/week/3/regular` 58→53, `week/3/dedicado` 116→113, `week/1/explorador` 48→47, `week/1` e `year/0.5/dedicado` 50→49 | `lord/week/3/regular` `002` (9→7, `vows=2`); `lord/week/1/explorador` `014` (`glorious→fall`, 3 postos) | Em `002`, `scarceFood` em dois anos entra no inverno do Ano 3 com 1877 de comida (vs 3214) e perde a onda 2; em `014`, 3 postos (inclusive na h 144, dia 1 do inverno, −750 madeira/−450 pedra/−300 ouro) tiram preparo do Cerco e convertem Gloriosa em Queda. Em `ironKing/week/3/explorador` `045`, 3 postos + 5 lendárias derrubam Cerco de `W1/F2` para `W0/F3` e população de 17 para **3**. |
| **Quedas adicionais em Camponês (Salão/pop/desperdício):** `week/3/regular` Salão 5→4, `week/3/explorador` Salão 4→3, `week/1/dedicado` pop mín 6→4, `week/3/preguicoso` desperdício 66→75 h | `peasant` `021`, `029`, `020` | Mesmo tripé Capela + `scarceFood` (50/50 no Regular, 39/50 no Explorador) + treino sem piso civil; no `preguicoso`, 8/50 sementes erguem Capela e deslocam o estoque de comida no Ano 2–3. |

*(Perdas de aldeões por moral/fome na amostra de `balance.test.ts` mantiveram exatamente as mesmas 9 ocorrências em Senhor; nenhuma perda nova apareceu.)*

#### Classe (c) — Invariantes e metas que deixaram de valer (**testes mantidos vermelhos**)

Nenhum teste abaixo foi afrouxado nem recebeu aprovação inventada. Permanecem falhando na suíte para decisão do autor e correção posterior (em bots ou conteúdo, conforme escolha):

1. **`balance.test.ts:96` (`a estrangeira entrega o primeiro herói a todo feudo… e ninguém parte por soldo`)**
   - *Quebra:* `year/0.5/regular` (`016`) passa de `0` para **`35,9 h`** de atraso de soldo (rompendo *"atrasos restritos à semana do Rápido"* e ultrapassando as 24 h de partida de herói não-Leal); `week/3/explorador` (`046`) chega a **`24 h`** (era `3,6 h`); `week/3/dedicado` (`001`) sobe de `1,1` para `4,3 h`.
   - *Causa:* `treinarNoInverno` drena os últimos mineiros/lenhadores após Capela Nv1 (`016`), e `scarceFood` + posto esvaziam o cofre do Explorador (`046`).
   - *Proposta:* introduzir piso mínimo de civis (para lenha e soldo) em `siegeTrainingPolicy`/`treinarNoInverno` e exigir saldo/reserva de comida mais conservadora antes de aceitar `scarceFood`.
2. **`balance.test.ts:175` (`a Taverna: todo perfil a ergue, só o Explorador contrata…`)**
   - *Quebra:* `explorerArrears` sobe de 4 para **6 sementes** em Senhor chegando a **`24 h`** em `046` (`008: 4,7`, `030: 11,8`, `038: 3,6`, `040: 3,3`, `041: 5,8`, `046: 24`); `heroes('week/3/explorador').min` cai de **`6` para `4`**; e a desigualdade `gold('week/3/explorador') < gold('week/3/regular')` inverte (`32.430` vs `25.049`).
   - *Causa:* `scarceFood` + custos de postos/lendárias apertam o ouro do Explorador nas sementes ruins (reduzindo contratações e atrasando soldo) e encolhem o ouro final do Regular.
   - *Proposta:* não reivindicar postos quando o ouro restante não cobre 24 h de soldo + reserva de inverno, e revisar o critério de `votosEconomicos` (não aceitar `scarceFood` apenas por Celeiro cheio no rescaldo).
3. **`balance.test.ts:333` (`registra a escassez e as partidas de aldeões no Rápido`)**
   - *Quebra:* escassez vaza para fora do Rápido (`lord/year/0.5/regular` `016`: **0 → 3 h de frio**); `dedicado` perde o zero de fome (`lord/week/3/dedicado` e `lord/year/3/dedicado` `035`: **0 → 3 h de fome**, mais `039`: 1 h); `lord/week/3/regular` frio sobe **14 → 15 h** (`043`) e `lord/week/3/explorador` fome sobe **13 → 14 h** (`001`).
   - *Causa:* Capela Nv1 + `treinarNoInverno` sem piso civil (`016`, `035`, `043`), `scarceFood` (`039`) e postos no Ano 2 (`001`).
   - *Proposta:* adicionar reserva mínima de civis (lenha + comida + soldo) em `siegeTrainingPolicy`, usar `keepsFirewood` (custo real de 250 de madeira) em `cuidarDosPostos` (também corrige `ironKing/028`), e endurecer o gatilho de `votosEconomicos`.
4. **`balance.test.ts:492` (`os bots percorrem os objetivos das três versões que a equipe alcança`)**
   - *Quebra:* `lord/year/0.5/regular` (`016`) cai para **`11` objetivos** (abaixo do piso `≥ 12` de Normal/Tranquilo), porque as 3 h de frio impedem o objetivo do inverno sem frio.
   - *Causa:* consequência direta da quebra em `lord/year/0.5/regular` (`016`, Capela + `treinarNoInverno` drenando lenhadores).
   - *Proposta:* mesma correção de piso de lenhadores/civis em `treinarNoInverno` (restaura 0 h de frio e devolve ≥ 12 objetivos em `016`).
5. **`balance.test.ts:550` (`a Torre de Vigia chega cedo para quem segue os objetivos`)**
   - *Quebra:* todos os marcos da Torre permanecem intactos, mas a guarda de saturação de Ameaça (`finals.filter(v => v >= 80).length` nos 1.000 registros de ≥ 1 ano) sobe de **`88` para `89`** (regra sem tolerância).
   - *Causa:* mudanças de ritmo/resultado de Cerco e incursões nos Anos 2–3 após Capela/`scarceFood`/postos deslocam uma partida adicional para Ameaça final ≥ 80.
   - *Proposta:* após corrigir `scarceFood`, `cuidarDosPostos` e piso civil do treino, remedir a contagem exata e, persistindo o deslocamento de 1/1.000 sem regressão de Torre, submeter ao autor a atualização da referência.
6. **`balance.test.ts:751` (`a meta de desperdício é cumprida no Normal e no Tranquilo; no Rápido, não (R1–R3)`)**
   - *Quebra:* Normal (≤ 7 h) e Tranquilo (≤ 3 h) continuam dentro da meta de 8 h, mas `week/3/regular` piora de **`42 h` para `69 h`** seguidas desperdiçando comida (`044`, +64%), violando a guarda *"o que ficou fora não pode piorar calado"*.
   - *Causa:* `votosEconomicos` assume `scarceFood` nos Anos 2 e 3 (`044`), alterando alocação e ciclo de gasto/venda de comida no verão do Ano 3.
   - *Proposta:* restringir ou desativar `scarceFood` em `votosEconomicos` (ou limitar sua aceitação quando há excesso/instabilidade de estoque) e revisar a venda de comida excedente no verão.
7. **`coverage.test.ts:141` (`mantém todo o catálogo no relatório e explicita os ramos que o Regular não abre`)**
   - *Quebra:* `hordeSpy` cai para **`9` ocorrências** em 50 sementes do Normal (abaixo do piso `≥ 10` para cartas sorteadas comuns; não foi adicionada a `measuredRare`).
   - *Causa:* a Capela Nv1 no Regular Normal altera o estado de obras/recursos no fim do ano e desloca o conjunto de cartas elegíveis em algumas sementes (enquanto a cadeia do Celeiro Comum sobe de 34→37).
   - *Proposta:* verificar após o ajuste da política da Capela/treino se `hordeSpy` volta a ≥ 10; se permanecer estruturalmente em 9 por elegibilidade sazonal, propor ao autor incluir `hordeSpy` na lista de raras medidas ou ajustar o peso da carta em `@lotg/content`.
