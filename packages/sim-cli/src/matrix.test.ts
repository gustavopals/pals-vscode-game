import { balance } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import { identityLine } from './identity';
import {
  BOLD_PROFILE,
  SPECULATOR_PROFILE,
  speculationTable,
  EXPLORER_PROFILE,
  formatMatrix,
  gameYearsIn,
  KNOWN_PROFILES,
  playsCrossroadsVisit,
  MATRIX_SEEDS,
  matrixCsv,
  MILITARY_PROFILE,
  PROFILES,
  runMatrix,
  shareText,
  violationsOf,
  windowRealHours,
  YEAR_GAME_HOURS,
} from './matrix';
import { MECHANIC_COLUMN_NAMES, RESERVED_COLUMNS } from './report';
import { strategies } from './simulate';

// Três sementes bastam para conferir a forma da matriz; as 50 são jogadas em balance.test.ts.
const seeds = MATRIX_SEEDS.slice(0, 3);
const matrix = await runMatrix({ seeds });

describe('matriz de balanceamento: o que é jogado', () => {
  it('a lista de sementes é fixa: pedra-alta-001 a pedra-alta-050', () => {
    expect(MATRIX_SEEDS).toHaveLength(50);
    expect(MATRIX_SEEDS[0]).toBe('pedra-alta-001');
    expect(MATRIX_SEEDS[9]).toBe('pedra-alta-010');
    expect(MATRIX_SEEDS[49]).toBe('pedra-alta-050');
    expect(new Set(MATRIX_SEEDS).size).toBe(50);
  });

  it('os perfis são 1, 2 e 4 sessões por dia real e o da Guilda, cada um com um bot que existe', () => {
    expect(
      PROFILES.map((profile) => [profile.id, profile.sessionsPerDay, profile.strategy]),
    ).toEqual([
      ['preguicoso', 1, 'preguicoso'],
      ['regular', 2, 'economico'],
      ['dedicado', 4, 'economico'],
      ['explorador', 2, 'explorador'],
    ]);
    for (const profile of PROFILES) {
      expect(strategies).toHaveProperty(profile.strategy);
    }
  });

  it('o perfil explorador está na rodada padrão, com faixa, e mede o que o Regular não mede: a contratação (roadmap da v0.3, V3C-T2)', async () => {
    // Entrou em PROFILES com a primeira política da Guilda (contratar na Taverna): a mesma
    // cadência de visitas do Regular, com outro bot.
    expect(PROFILES).toContain(EXPLORER_PROFILE);
    // O Ousado (revisão da Fase D, M-R2) é conhecido, mas só roda a pedido e não tem faixa.
    expect(KNOWN_PROFILES).toEqual([
      ...PROFILES,
      BOLD_PROFILE,
      SPECULATOR_PROFILE,
      MILITARY_PROFILE,
    ]);
    // O Especulador (revisão da Fase E, R6) também: mede a arbitragem e a especulação sazonal.
    // E o Militar (V4C-T1.8), o jogador que ergue o Ferreiro e treina Espadachins.
    expect(PROFILES).not.toContain(SPECULATOR_PROFILE);
    expect(PROFILES).not.toContain(MILITARY_PROFILE);
    expect(PROFILES).not.toContain(BOLD_PROFILE);
    expect(EXPLORER_PROFILE).toEqual({
      id: 'explorador',
      label: 'Explorador',
      sessionsPerDay: 2,
      strategy: 'explorador',
      // Em metade das partidas o jogador volta quando a equipe para em uma encruzilhada.
      crossroadsVisits: 'half',
    });
    expect(seeds.map((_, index) => playsCrossroadsVisit(EXPLORER_PROFILE, index))).toEqual(
      seeds.map((_, index) => index % 2 === 0),
    );
    for (const profile of PROFILES.filter((entry) => entry.id !== 'explorador')) {
      expect(playsCrossroadsVisit(profile, 0), profile.id).toBe(false);
    }
    expect(strategies).toHaveProperty(EXPLORER_PROFILE.strategy);

    const explorer = await runMatrix({ seeds, profiles: [EXPLORER_PROFILE] });
    expect(explorer.cells.map((cell) => cell.key)).toEqual([
      'week/3/explorador',
      'week/1/explorador',
      'week/0.5/explorador',
      'year/3/explorador',
      'year/1/explorador',
      'year/0.5/explorador',
    ]);
    expect(explorer.cells.every((cell) => cell.band !== null)).toBe(true);
    expect(explorer.runs).toHaveLength(6 * seeds.length);
    // Jogado sozinho ou na rodada padrão, mede o mesmo.
    const inMatrix = matrix.runs.filter((run) => run.profile.id === 'explorador');
    expect(explorer.runs.map((run) => run.summary)).toEqual(inMatrix.map((run) => run.summary));
    // O Regular não contrata; o Explorador, sim, em toda célula, sem perder ninguém.
    for (const cell of matrix.cells) {
      const { hired, heroes, departed } = cell.measure.guild;
      if (cell.profile.id === 'explorador') {
        // Desde a V4E-T2 uma das três sementes do ano do Rápido não contrata: as incursões do
        // roteiro da guerra a pegam antes da Taverna (docs/balance-v0.4.md, seção 9). Na terceira
        // junção (seção 22), também na semana do Tranquilo (meio ano de jogo) uma das três
        // sementes termina sem contratar por falta de folga de ouro.
        if (cell.key === 'year/3/explorador' || cell.key === 'week/0.5/explorador') {
          expect(hired.max, cell.key).toBeGreaterThan(0);
          continue;
        }
        expect(hired.min, cell.key).toBeGreaterThan(0);
        expect(heroes.min, cell.key).toBeGreaterThan(1);
      } else {
        expect(hired, cell.key).toEqual({ min: 0, max: 0 });
        // A estrangeira dá um herói; o capitão veterano do lote 2 (V4E-T1) pode dar um segundo.
        expect(heroes.min, cell.key).toBeGreaterThanOrEqual(1);
        expect(heroes.max, cell.key).toBeLessThanOrEqual(2);
      }
      expect(departed, cell.key).toEqual({ min: 0, max: 0 });
    }
    const text = formatMatrix(explorer);
    expect(text).toContain('| Explorador (2/dia, explorador) |');
    expect(text).toContain('### Guilda: 7 dias reais');
    expect(text).toContain(
      '| Ritmo | Perfil | Heróis no fim | Contratados | Partiram sem soldo | Soldo em atraso (h) | Primeiro herói (h) | Taverna (nível) | Taverna pronta (h) | Festivais | Excedente de ouro |',
    );
    expect(matrixCsv(explorer).split('\n')[1]).toContain(
      'week,3,explorador,explorador,2,lord,pedra-alta-001,',
    );
  });

  it('a janela de 7 dias reais é a mesma em todo ritmo; a de um ano de jogo sai do calendário', () => {
    expect(YEAR_GAME_HOURS).toBe(168);
    expect([3, 1, 0.5].map((timeScale) => windowRealHours('week', timeScale))).toEqual([
      168, 168, 168,
    ]);
    expect([3, 1, 0.5].map((timeScale) => windowRealHours('year', timeScale))).toEqual([
      56, 168, 336,
    ]);
    expect([3, 1, 0.5].map((timeScale) => gameYearsIn(168, timeScale))).toEqual([3, 1, 0.5]);
    expect(() => windowRealHours('year', 5)).toThrow(/33,6 h reais/);
  });

  it('joga cada janela em cada ritmo que o conteúdo oferece, com cada perfil e cada semente', () => {
    const paces = balance.paces.map((pace) => pace.timeScale);
    expect(matrix.cells.map((cell) => cell.key)).toEqual(
      (['week', 'year'] as const).flatMap((window) =>
        paces.flatMap((timeScale) =>
          PROFILES.map((profile) => `${window}/${timeScale}/${profile.id}`),
        ),
      ),
    );
    expect(matrix.runs).toHaveLength(2 * paces.length * PROFILES.length * seeds.length);
    for (const run of matrix.runs) {
      expect(run.summary.hours).toBe(run.realHours);
      expect(run.realHours).toBe(windowRealHours(run.window, run.timeScale));
    }
    expect(matrix.cells.every((cell) => cell.seeds === 3)).toBe(true);
  });

  it('cada célula traz o menor e o maior valor entre as sementes', () => {
    for (const cell of matrix.cells) {
      const runs = matrix.runs.filter(
        (run) =>
          run.window === cell.window &&
          run.timeScale === cell.timeScale &&
          run.profile.id === cell.profile.id,
      );
      const villagers = runs.map((run) => run.summary.villagers);
      expect(cell.measure.villagers).toEqual({
        min: Math.min(...villagers),
        max: Math.max(...villagers),
      });
      const wood = runs.map((run) => run.summary.surplus.wood);
      expect(cell.measure.surplus.wood).toEqual({ min: Math.min(...wood), max: Math.max(...wood) });
    }
  });

  it('em outra dificuldade a rodada é jogada, medida e conferida contra as faixas dela', async () => {
    const hard = await runMatrix({ seeds: seeds.slice(0, 1), difficulty: 'ironKing' });
    expect(hard).toMatchObject({ difficulty: 'ironKing', difficultyLabel: 'Rei de Ferro' });
    expect(hard.cells.every((cell) => cell.band !== null && cell.violations.length === 0)).toBe(
      true,
    );
    // As faixas são as de Rei de Ferro, não as de Senhor: o Armazém guarda 20% a menos.
    const stone = (result: typeof hard) =>
      result.cells.find((cell) => cell.key === 'week/3/regular')?.band?.surplusMax.stone;
    expect(stone(hard)).toBeLessThan(stone(matrix) ?? 0);
    expect(formatMatrix(hard)).toContain('· dificuldade Rei de Ferro (ironKing) · 1 semente');
    expect(formatMatrix(hard)).toContain('Todas as partidas dentro das faixas.');
    expect(matrixCsv(hard).split('\n')[1]).toContain(',ironKing,pedra-alta-001,');
  });

  it('um ritmo fora do conteúdo pode ser medido, sem faixa', async () => {
    const odd = await runMatrix({ seeds: seeds.slice(0, 1), timeScales: [2] });
    expect(odd.cells.map((cell) => cell.paceLabel)).toEqual(
      Array.from({ length: 2 * PROFILES.length }, () => 'Ritmo 2×'),
    );
    expect(odd.cells.every((cell) => cell.band === null)).toBe(true);
    expect(odd.cells[PROFILES.length]).toMatchObject({
      window: 'year',
      realHours: 84,
      gameYears: 1,
    });
    expect(formatMatrix(odd)).toContain('Nenhuma faixa definida para esta rodada.');
    expect(formatMatrix(odd)).toContain('| sem faixa |');
  });
});

describe('relatório da matriz', () => {
  const text = formatMatrix(matrix);

  it('identifica a rodada: motor, estado, conteúdo, dificuldade e sementes', () => {
    expect(text.split('\n')[2]).toBe(
      `${identityLine()} · dificuldade Senhor (lord) · 3 sementes (pedra-alta-001 a pedra-alta-003)`,
    );
  });

  it('tem duas tabelas separadas, cada uma com o seu denominador', () => {
    const [week, year] = text.split('## Um ano de jogo');
    expect(week).toContain('## 7 dias reais');
    expect(week).toContain('| Ritmo | Perfil | Anos de jogo | População |');
    expect(week).not.toContain('Horas reais');
    expect(year).toContain('| Ritmo | Perfil | Horas reais | População |');
    expect(year).not.toContain('Anos de jogo');
    expect(week).toContain('| Rápido 3× | Regular (2/dia, economico) | 3 |');
    expect(week).toContain('| Tranquilo 0,5× | Preguiçoso (1/dia, preguicoso) | 0,5 |');
    expect(year).toContain('| Rápido 3× | Dedicado (4/dia, economico) | 56 |');
    expect(year).toContain('| Tranquilo 0,5× | Regular (2/dia, economico) | 336 |');
  });

  it('cada recurso tem a sua coluna de excedente, e as faixas cobradas vêm ao lado', () => {
    expect(text).toContain('| Excedente de madeira | Excedente de pedra | Excedente de ouro |');
    expect(text.match(/Faixas cobradas:/g)).toHaveLength(2);
    expect(text).toContain(
      '| Desperdício de comida | Desperdício de madeira | Desperdício de pedra | Desperdiçando (h) |',
    );
    expect(text).toContain(
      '| Desperdiçando (h) | Maior sequência desperdiçando (h de jogo) | Recusas | Faixa |',
    );
    expect(text).toContain(
      // Com a política mínima de guerra (V4C-T1.8) o soldado sai da população: a faixa da
      // população desce e o ouro parado também (o treino gasta ouro).
      // Remedida de propósito com a Muralha, a Torre Nv3+ e as cartas do lote 2 (V4E-T1;
      // docs/balance-v0.4.md, seção 8): o Salão fecha a semana no 7 e o ouro parado cai.
      // V4E-T2 (incursões-batalha; docs/balance-v0.4.md, seção 9): a população sobe e o ouro parado também.
      // D-39 (docs/balance-v0.4.md, seção 10): a faixa do ouro parado desce.
      // Revisão da V4E-T3 (seção 12): a pedra e o ouro parados sobem um pouco.
      // Junção da Vigília, da Fortaleza e dos objetivos: medida exata em balance-v0.4.md, seção 16.
      // Segunda junção (docs/balance-v0.4.md, seção 19): 13 cartas adicionais do lote 2 e sabotagem.
      // Terceira junção (docs/balance-v0.4.md, seção 22): preparo do Cerco, ondas por ano e três cercos na semana.
      // R1–R3 (§23): mesma folga sobre os novos 50 resultados, inclusive a escassez medida.
      // Fase C (docs/balance-v0.5.md): 50 sementes nos três anos da semana do Rápido.
      // V5H-T1 (2026-11-30, docs/balance-v0.5.md): bots da v0.5 com Capela e Voto `scarceFood`;
      // faixa reflete `MEASURED` (frio 15 h e desperdício 69 h entram como medição, nunca aprovação).
      '| Rápido 3× | Regular | 7 a 36 | ≥ 4 | ≤ 10 | ≤ 16 | ≤ 3.570 | ≤ 4.049 | ≤ 26.302 | ≤ 73 | 0 |',
    );
    expect(text).toContain('Todas as partidas dentro das faixas.');
    expect(text).not.toContain('**fora**');
  });

  it('traz a meta de desperdício do perfil Regular, célula a célula, com o veredito', () => {
    const [, section] = text.split('## Meta de desperdício');
    const goal = (section ?? '').split('## Linha de base')[0] ?? '';
    expect(goal).toContain('com 2 sessões por dia, nenhum recurso passa de 8 h de jogo seguidas');
    expect(goal).toContain(
      '| Janela | Ritmo | Perfil | Comida (h de jogo) | Madeira (h de jogo) | Pedra (h de jogo) | Meta | Veredito |',
    );
    const rows = goal.split('\n').filter((line) => line.includes('| Regular |'));
    // A meta é do Regular: o Explorador visita com a mesma cadência e não entra nela.
    expect(goal).not.toContain('| Explorador |');
    // V4G-T5.3: três sementes jogadas com treino, reservas e Quedas; a meta de 8 h
    // permanece. O relatório deve expor inclusive o aumento do desperdício de comida (§21).
    expect(rows).toEqual([
      // Com o Mercado (V3E-T1; docs/balance-v0.3.md, seção 11): o Regular vende o que iria ao
      // chão, e as sequências das três sementes encurtam na semana do Rápido (eram até 33 h) e
      // no ano do Tranquilo (eram até 5,5 h); no Normal uma semente passa de 3 para 7 h.
      // Com as caravanas (V3E-T2; seção 12) a semana do Rápido encurta mais um pouco (27 e 21 h,
      // eram 30 e 24) e o ano do Tranquilo volta a 4,5 h na madeira (eram 3).
      // Com os objetivos 11 a 16 (V3F-T2; seção 15) a Guilda entra na fila: na semana do Rápido
      // a madeira fica em 27 h nas três sementes e a pedra chega a 24; no Normal a madeira cai
      // para até 3 h; e no ano do Rápido a pedra passa a ir ao chão por 3 a 6 h.
      // Com a política mínima de guerra (V4C-T1.8; docs/balance-v0.4.md, seção 5.1) o treino
      // gasta comida, e a comida vai menos ao chão na semana do Rápido (9 a 21 h); no Normal a
      // madeira passa a ir ao chão por 2 a 4 h.
      // Com a Muralha, a Torre Nv3+ e as cartas do lote 2 (V4E-T1; docs/balance-v0.4.md, seção
      // 8) a semana do Rápido passa a perder comida por 21 a 24 h, e a pedra por até 24 h.
      // V4E-T2 (incursões-batalha; docs/balance-v0.4.md, seção 9): na semana do Rápido a comida vai ao chão por 15 a 21 h e a madeira por até 33 h;
      // no Normal a madeira, por 4 a 8 h; no ano do Rápido só a madeira, por 6 h.
      // D-39 (docs/balance-v0.4.md, seção 10): na semana do Rápido a madeira, por 27 a 30 h, e a
      // pedra por 18 a 24; no Normal a pedra por até 1 h; o ano do Rápido não perde nada.
      // Fortaleza sem Ameaça até o Cerco (resposta do autor de 2026-10-27; docs/balance-v0.4.md, seção 13): a semana do Rápido volta à madeira de 27 a 30 h e à pedra de 18 a 24, e
      // no Normal a comida vai ao chão por até 1 h.
      // Segunda junção (docs/balance-v0.4.md, seção 19): novos sorteios de cartas.
      // Terceira junção (docs/balance-v0.4.md, seção 22): preparo do Cerco e ondas por ano.
      // R1–R3 (§23): o Normal passa a caber na meta; o ano do Rápido passa dela.
      // V5H-T1 (2026-11-30, docs/balance-v0.5.md): nas três sementes, Capela e `scarceFood` levam
      // comida da semana do Rápido de 27 para 30 h e madeira de 18 para 9 h; vereditos inalterados.
      '| 7 dias reais | Rápido 3× | Regular | 12 a 27 | 0 a 27 | 3 a 18 | ≤ 8 | **acima** |',
      '| 7 dias reais | Normal 1× | Regular | 0 | 0 | 0 | ≤ 8 | dentro |',
      '| 7 dias reais | Tranquilo 0,5× | Regular | 0 | 0 | 0 a 2 | ≤ 8 | dentro |',
      '| Um ano de jogo | Rápido 3× | Regular | 3 a 15 | 0 | 3 | ≤ 8 | **acima** |',
      '| Um ano de jogo | Normal 1× | Regular | 0 | 0 | 0 | ≤ 8 | dentro |',
      '| Um ano de jogo | Tranquilo 0,5× | Regular | 0 | 0 a 2 | 0 a 2 | ≤ 8 | dentro |',
    ]);
    // A rodada fica dentro das faixas mesmo com as células do Rápido acima da meta de 8 h.
    expect(text).toContain('Todas as partidas dentro das faixas.');
  });

  it('traz a linha de base no formato de bands.ts, uma linha por célula', () => {
    const lines = text.split('\n').filter((line) => line.includes('measured('));
    expect(lines).toHaveLength(matrix.cells.length);
    // Com as cartas do Conselho as sementes já não dão a mesma partida: a população é uma faixa.
    expect(lines[1]).toBe(
      // Remedida na resposta do autor à D-39 (docs/balance-v0.4.md, seção 10) e com a
      // Fortaleza sem Ameaça até o Cerco (resposta do autor de 2026-10-27; docs/balance-v0.4.md, seção 13),
      // e na junção da Fase E (a Vigília e os objetivos 17 a 21; seção "Junção da Fase E").
      // Segunda junção (docs/balance-v0.4.md, seção 19): 13 cartas e sabotagem.
      // Terceira junção (docs/balance-v0.4.md, seção 22): preparo do Cerco e ondas por ano nas três sementes.
      // As três sementes deste teste, com os lotes/vagas e o preparo de R1–R3 (§23).
      // V5H-T1 (2026-11-30): bots da v0.5 (Capela e Voto `scarceFood`) nas três sementes.
      // v0.6 (2026-12-22): histórias, Promessa e laços (docs/balance-v0.6.md).
      "  'week/3/regular': measured([9, 22], 4, 0, 2, 1137, 2761, 6405, 27),",
    );
  });

  it('cada janela traz o progresso: a hora de cada marco, o fim das obras e a menor população', () => {
    const [week, year] = text.split('## Um ano de jogo');
    const header =
      '| Ritmo | Perfil | Salão Nv2 (h) | Salão Nv3 (h) | Salão Nv4 (h) | Celeiro (h) | Armazém (h) | Torre de Vigia (h) | Paliçada (h) | Fim das obras (h) | Obras que começaram sozinhas | População mínima | Objetivos concluídos | Último objetivo (h) |';
    expect(week).toContain(`### Progresso: 7 dias reais\n\n${header}`);
    expect(year).toContain(`### Progresso: um ano de jogo\n\n${header}`);
    // No ritmo 3 o Regular, seguindo os objetivos, ergue o Celeiro na hora 15, a Torre de Vigia
    // na 20 e a Paliçada na 25; conclui os dez objetivos na hora 56, a virada do primeiro ano.
    // Com o Salão chegando ao nível 8 em Senhor (ADR 0016, item 1) há mais obra por fazer: das
    // três sementes, uma esgota as obras na hora 154 da semana e as outras duas terminam a
    // semana ainda construindo (eram as três, entre as horas 121 e 151, com o Salão parado no
    // nível 7). No primeiro ano (56 h reais) ainda há o que construir. O Preguiçoso chega à
    // Torre nas horas 50 e 51 e ergue a Paliçada na hora 54, a tempo dos dez objetivos.
    // Com a Taverna (V3C-T2) há cinco obras a mais na lista, e elas passam na frente do Salão
    // quando são as mais baratas: o Salão chega ao nível 4 uma hora depois (35), e nenhuma das
    // três sementes esgota as obras dentro da semana.
    // Com o Mercado (V3E-T1) fora da corrida das obras e erguido por política própria, os
    // marcos ficam onde estavam, e uma das três sementes volta a esgotar as obras na hora 154.
    // Com os objetivos 11 a 16 (V3F-T2; docs/balance-v0.3.md, seção 15) os marcos ficam onde
    // estavam, as três sementes esgotam as obras na hora 154 da semana, e a lista de dezesseis
    // não fecha: o Regular conclui treze na semana e doze no ano, e o Preguiçoso, onze.
    expect(week).toContain(
      // V4E-T1 (docs/balance-v0.4.md, seção 8): a Paliçada sai na hora 25 ou 26 e as obras novas
      // seguram o fim das obras até a hora 143 em uma semente.
      // V4E-T2 (incursões-batalha; docs/balance-v0.4.md, seção 9): o Salão Nv4 sai na hora 42, a Paliçada na 26 ou 27, e as três sementes
      // esgotam as obras entre as horas 156 e 165.
      // D-39 (as do roteiro dos dias 25 e 37 leves e sem ferido; docs/balance-v0.4.md, seção 10):
      // o Salão Nv4 volta à hora 35, uma semente esgota as obras na 154 e as outras não.
      // Fortaleza sem Ameaça até o Cerco (resposta do autor de 2026-10-27; docs/balance-v0.4.md, seção 13): uma semente esgota as obras na hora 142, e uma
      // conclui treze objetivos.
      // Segunda junção (docs/balance-v0.4.md, seção 19): fim das obras 165 a — e 13 objetivos concluídos.
      // Terceira junção (docs/balance-v0.4.md, seção 22): as Quedas do Cerco reabrem obras; nenhuma semente esgota as obras na semana.
      // V5H-T1 (2026-11-30): com Capela e `scarceFood` nas três sementes, automáticas 58 a 66,
      // população mínima 5 a 7 e 12 a 13 objetivos (a semente 002 cai no Cerco do Ano 3).
      '| Rápido 3× | Regular | 11 | 24 | 43 | 15 | 37 | 20 | 26 | — | 57 a 65 | 4 a 7 | 13 | — |',
    );
    expect(year).toContain(
      // Segunda junção (docs/balance-v0.4.md, seção 19): obras que começaram sozinhas 32 a 34.
      // Terceira junção (docs/balance-v0.4.md, seção 22): obras que começaram sozinhas 31 a 33.
      '| Rápido 3× | Regular | 11 | 24 | 43 | 15 | 37 | 20 | 26 | — | 32 a 33 | 7 | 11 a 12 | — |',
    );
    // A V4E-T2 deixou o Preguiçoso do ano do Rápido no Salão Nv1, sem Torre e com quatro
    // objetivos (pendência D-39). Com a resposta do autor (as do roteiro dos dias 25 e 37 leves
    // e sem ferido) ele volta ao Salão Nv3 na hora 53 e à Torre na 50 em duas das três
    // sementes, e conclui de nove a onze objetivos.
    expect(year).toContain(
      // Junção da Vigília, da Fortaleza e dos objetivos: medida exata em balance-v0.4.md, seção 16.
      // Terceira junção (docs/balance-v0.4.md, seção 22): Salão Nv3 na hora 54, Paliçada na 56 e de 11 a 15 obras automáticas.
      '| Rápido 3× | Preguiçoso | 29 | 55 a — | — | 32 | 33 | 50 a 51 | 52 a — | — | 14 a 15 | 7 | 10 a 11 | — |',
    );
    const cell = matrix.cells.find((entry) => entry.key === 'week/3/regular');
    expect(cell?.measure.milestones).toMatchObject({
      townHall4: { min: 43, max: 43 },
      granary: { min: 15, max: 15 },
      watchtower: { min: 20, max: 20 },
      palisade: { min: 26, max: 26 },
    });
    // Com a política mínima de guerra (V4C-T1.8) uma das três sementes esgota as obras uma
    // hora depois.
    // Desde a D-39 só uma das três esgota as obras (na hora 154).
    // Segunda junção (docs/balance-v0.4.md, seção 19): uma das três esgota na hora 165 (165 a —).
    // Terceira junção (docs/balance-v0.4.md, seção 22): nenhuma esgota após três cercos.
    expect(cell?.measure.exhaustedAtHour).toEqual({ min: null, max: null });
    // V5H-T1 (2026-11-30): nas três sementes, população mínima sobe para 5 a 7 e objetivos ficam em 12 a 13.
    expect(cell?.measure.villagersMin).toEqual({ min: 5, max: 7 });
    // Uma semente conclui treze com a Fortaleza sem Ameaça até o Cerco (seção 13).
    // Segunda junção (docs/balance-v0.4.md, seção 19): as três sementes concluem treze objetivos.
    expect(cell?.measure.objectivesDone).toEqual({ min: 12, max: 13 });
    expect(cell?.measure.objectivesAllDoneAtHour).toEqual({ min: null, max: null });
    const lazy = matrix.cells.find((entry) => entry.key === 'year/3/preguicoso');
    expect(lazy?.measure.milestones.townHall4).toEqual({ min: null, max: null });
    expect(lazy?.measure.milestones.watchtower).toEqual({ min: 50, max: 51 });
    // Na junção da Fase E (objetivos 17 a 21) a Paliçada sai uma hora antes na melhor semente.
    // Terceira junção (docs/balance-v0.4.md, seção 22): a Paliçada sai na hora 56 na melhor semente.
    expect(lazy?.measure.milestones.palisade).toEqual({ min: 52, max: null });
    expect(lazy?.measure.exhaustedAtHour).toEqual({ min: null, max: null });
    expect(lazy?.measure.objectivesDone).toEqual({ min: 10, max: 11 });
    expect(lazy?.measure.objectivesAllDoneAtHour).toEqual({ min: null, max: null });
  });

  it('cada janela traz os lobos: as incursões, os feridos, o que levaram e a Ameaça no fim', () => {
    const [week, year] = text.split('## Um ano de jogo');
    const header =
      '| Ritmo | Perfil | Incursões sofridas | Incursões repelidas | Anunciadas pela Torre | Feridos | Comida levada | Madeira levada | Ameaça no fim |';
    expect(week).toContain(`### Lobos: 7 dias reais\n\n${header}`);
    expect(year).toContain(`### Lobos: um ano de jogo\n\n${header}`);
    // No ritmo 3 a semana são três anos de jogo: o Regular sofre a incursão do roteiro (e, em
    // uma semente, outra antes da Paliçada no nível 2) e repele as outras, umas seis por ano; a
    // Ameaça termina entre 39 e 60. Até a Ameaça ser reequilibrada (revisão das Fases D e E)
    // eram de 7 a 10 sofridas e de 39 a 44 repelidas, com a Ameaça entre 90 e 100.
    expect(week).toContain(
      // V4E-T2 (incursões-batalha; docs/balance-v0.4.md, seção 9): o Regular sofre três (a dos lobos e as duas primeiras do roteiro da guerra,
      // antes da Defesa ativa e da Paliçada) e repele 17.
      // D-39: as duas do roteiro não ferem, e o único ferido é o dos lobos.
      // Revisão da V4E-T3 (D-45a; docs/balance-v0.4.md, seção 12): com o Covil ativo as
      // sorteadas voltam a ser de lobos; o Acampamento e a Fortaleza somam Ameaça, e cada
      // incursão a baixa: repelidas 27 a 31, Ameaça no fim 67 a 89.
      // Fortaleza sem Ameaça até o Cerco (resposta do autor de 2026-10-27; docs/balance-v0.4.md, seção 13): repelidas 25 a 29, Ameaça no fim 57 a 74.
      // Junção da Vigília, da Fortaleza e dos objetivos: medida exata em balance-v0.4.md, seção 16.
      // Segunda junção (docs/balance-v0.4.md, seção 19): novas incursões e sorteios.
      // Terceira junção (docs/balance-v0.4.md, seção 22): preparo do Cerco e três cercos na semana.
      // V5H-T1 (2026-11-30): nas três sementes, incursões repelidas passam de 25–28 para 26–28.
      '| Rápido 3× | Regular | 3 a 5 | 25 a 29 | 28 a 30 | 1 a 3 | 139 a 319 | 43 a 55 | 35 a 70 |',
    );
    const cell = matrix.cells.find((entry) => entry.key === 'week/3/regular');
    expect(cell?.measure.raids).toMatchObject({
      suffered: { min: 3, max: 5 },
      repelled: { min: 26, max: 28 },
      threatFinal: { min: 57, max: 85 },
    });
    // O Preguiçoso do primeiro ano no ritmo 3 chega à Torre na hora 50, perto do fim do ano:
    // a Paliçada sai nas últimas horas do ano.
    const lazy = matrix.cells.find((entry) => entry.key === 'year/3/preguicoso');
    // Na V4E-T2 ele nem chegava à Torre; desde a resposta do autor à D-39 chega em duas das
    // três sementes. Com o Acampamento e a Fortaleza (V4E-T3) há mais incursões no fim do
    // ano, e os vigias anunciam no máximo duas (docs/balance-v0.4.md, seção 12).
    expect(lazy?.measure.raids.announced).toEqual({ min: 1, max: 2 });
    // Com a Paliçada pronta só na hora 56 (a última do ano), nenhuma incursão é repelida nas três sementes.
    expect(lazy?.measure.raids.repelled).toEqual({ min: 0, max: 1 });
    expect(lazy?.measure.raids.suffered.min).toBeGreaterThan(0);
  });

  it('cada janela traz o desperdício de cada recurso: a parte da produção e a sequência', () => {
    const [week] = text.split('## Um ano de jogo');
    expect(week).toContain(
      '### Desperdício por recurso: 7 dias reais\n\n| Ritmo | Perfil | Comida perdida (% da produção) | Madeira perdida (% da produção) | Pedra perdida (% da produção) | Comida (h de jogo) | Madeira (h de jogo) | Pedra (h de jogo) |',
    );
    // Cada recurso por si, nunca somados: o Preguiçoso do ritmo 3 perde mais da metade do que
    // colhe e do que corta, e o Regular, bem menos. Com os 50 de ouro do objetivo 4 (ADR 0016,
    // item 7) o Preguiçoso termina a semana com mais gente e o Salão um nível acima, e perde
    // mais do que produz: eram de 35% a 37% da comida e até 17% da pedra.
    // REGRESSÃO MEDIDA com a Taverna (V3C-T2; docs/balance-v0.3.md, seção 4): a moral que ela
    // soma traz mais gente, e o Regular do ritmo 3 passou a perder de 7% a 15% da comida e até
    // 28% da madeira (eram até 6% e até 9%), com sequências de até 33 h de jogo.
    expect(week).toContain(
      // V4E-T2 (incursões-batalha; docs/balance-v0.4.md, seção 9): a madeira passa a ir ao chão pela metade, com sequências de até 123 h.
      // D-39 (docs/balance-v0.4.md, seção 10): as sequências encurtam (até 63 h).
      // Fortaleza sem Ameaça até o Cerco (resposta do autor de 2026-10-27; docs/balance-v0.4.md, seção 13): a pedra, de 32% a 49%, com sequências de 36 a 51 h.
      // Junção da Vigília, da Fortaleza e dos objetivos: medida exata em balance-v0.4.md, seção 16.
      // Terceira junção (docs/balance-v0.4.md, seção 22): três Quedas no Cerco mudam a produção e o estoque do Preguiçoso.
      '| Rápido 3× | Preguiçoso | 18% a 24% | 34% a 56% | 36% a 53% | 54 a 63 | 48 a 123 | 45 a 126 |',
    );
    // Com o Mercado (V3E-T1; docs/balance-v0.3.md, seção 11) o Regular do ritmo 3 perde de 14% a
    // 17% da comida e até 11% da madeira nestas três sementes, com sequências de até 30 h. Com
    // as caravanas (V3E-T2; seção 12), de 13% a 17% e sequências de até 27 h. Com os objetivos
    // 11 a 16 (V3F-T2; seção 15), de 13% a 16%, e a pedra passa a ir ao chão em toda semente.
    expect(week).toContain(
      // Com a política mínima de guerra (V4C-T1.8) o treino gasta comida e o caminho de obras
      // muda: a comida vai de 2% a 15% ao chão, a madeira de 15% a 16%, e a pedra deixa de ir
      // nestas três sementes.
      // V4E-T1 (docs/balance-v0.4.md, seção 8): a pedra volta a ir ao chão e a comida passa a 14%-16%.
      // V4E-T2 (incursões-batalha; docs/balance-v0.4.md, seção 9): a comida vai menos ao chão (5% a 10%) e a madeira, até 18%.
      // D-39 (docs/balance-v0.4.md, seção 10): a comida de 2% a 14%, a madeira de 13% a 22%.
      // Fortaleza sem Ameaça até o Cerco (resposta do autor de 2026-10-27; docs/balance-v0.4.md, seção 13): a madeira de 11% a 21%, a pedra de 10% a 18%.
      // Junção da Vigília, da Fortaleza e dos objetivos: medida exata em balance-v0.4.md, seção 16.
      // Segunda junção (docs/balance-v0.4.md, seção 19): comida 1% a 14%, madeira 19% a 22%, pedra 13% a 14%.
      // Terceira junção (docs/balance-v0.4.md, seção 22): o preparo do Cerco aumenta a produção de comida e as Quedas reduzem o Celeiro.
      // V5H-T1 (2026-11-30): com Capela e `scarceFood` nas três sementes, comida 10% a 29% (até 30 h),
      // madeira 0% a 1% (até 9 h) e pedra 1% a 17% (até 21 h).
      '| Rápido 3× | Regular | 10% a 33% | 0% a 14% | 2% a 13% | 12 a 27 | 0 a 27 | 3 a 18 |',
    );
    expect(week).toContain('| Tranquilo 0,5× | Regular | 0% | 0% | 0% a 3% | 0 | 0 | 0 a 2 |');
  });

  it('diz o que saiu da faixa, marca a célula e aponta o que fazer', () => {
    const [first, ...rest] = matrix.cells;
    if (first === undefined) {
      throw new Error('Matriz vazia.');
    }
    const problem = 'week/3/preguicoso: população 2, fora da faixa de 18 a 22 (3 de 3 sementes)';
    const report = formatMatrix({
      ...matrix,
      cells: [{ ...first, violations: [problem] }, ...rest],
    });
    expect(report).toContain(`**Fora da faixa:**\n\n- ${problem}\n`);
    expect(report).toContain('| **fora** |');
    expect(report).toContain('é uma regressão: o ajuste é nos números de `@lotg/content`');
    expect(report).toContain('copie a linha de base abaixo para `MEASURED`');
    expect(report).not.toContain('Todas as partidas dentro das faixas.');
  });
});

describe('problemas de uma célula', () => {
  it('o mesmo problema em várias sementes sai uma vez, com a contagem e a primeira semente', () => {
    const cell = matrix.cells.find((entry) => entry.key === 'week/3/regular');
    const run = matrix.runs.find(
      (entry) => entry.window === 'week' && entry.timeScale === 3 && entry.profile.id === 'regular',
    );
    if (cell?.band === null || cell === undefined || run === undefined) {
      throw new Error('Célula week/3/regular sem faixa.');
    }
    const fine = run.summary;
    const piled = { ...fine, surplus: { ...fine.surplus, wood: 50_000 } };
    const empty = { ...fine, villagers: 3 };
    expect(violationsOf(cell.key, cell.band, [fine, fine, fine], seeds)).toEqual([]);
    expect(
      violationsOf(cell.key, cell.band, [fine, piled, { ...piled, villagers: 3 }], seeds),
    ).toEqual([
      // V5H-T1 (2026-11-30): faixa de week/3/regular em MEASURED (madeira ≤ 3570, população 7 a 36).
      'week/3/regular: excedente parado de madeira: 50000, acima do limite de 3570 (2 de 3 sementes, a primeira pedra-alta-002)',
      'week/3/regular: população 3, fora da faixa de 7 a 36 (1 de 3 sementes, a primeira pedra-alta-003)',
    ]);
    expect(violationsOf(cell.key, cell.band, [empty, empty, empty], seeds)).toEqual([
      'week/3/regular: população 3, fora da faixa de 7 a 36 (3 de 3 sementes, a primeira pedra-alta-001)',
    ]);
  });
});

describe('CSV da matriz', () => {
  const lines = matrixCsv(matrix).trimEnd().split('\n');

  it('tem uma linha por partida, com as colunas das mecânicas no fim', () => {
    expect(lines).toHaveLength(1 + matrix.runs.length);
    expect(lines[0]).toBe(
      'window,time_scale,profile,strategy,sessions_per_day,difficulty,seed,real_hours,game_years,' +
        'villagers,capacity,town_hall,famine_hours,queue_idle_hours,planned_idle_hours,' +
        'free_villager_hours,waste_streak_game_hours,' +
        'waste_streak_food,waste_streak_wood,waste_streak_stone,' +
        'wasted_food_percent,wasted_wood_percent,wasted_stone_percent,' +
        'villagers_min,town_hall_2_hour,town_hall_3_hour,town_hall_4_hour,granary_hour,' +
        'warehouse_hour,watchtower_hour,palisade_hour,exhausted_hour,auto_started,' +
        'objectives_done_hour,villagers_lost,' +
        'food,wood,stone,gold,iron,commands_accepted,commands_refused,' +
        `refused_by_code,${MECHANIC_COLUMN_NAMES.join(',')},` +
        'chapel,relics_placed,relics_removed,vow_decisions,years_with_vows_chosen,' +
        'outposts_claimed,outposts_repaired,ancestral_vault_sent,hermits_refuge_sent,first_formation_hour',
    );
    expect(MECHANIC_COLUMN_NAMES).toEqual([
      'wasted_food',
      'wasted_wood',
      'wasted_stone',
      'cold',
      'morale',
      'cards_seen',
      'cards_answered',
      'cards_expired',
      'threat',
      'wolf_losses',
      'raids_suffered',
      'raids_repelled',
      'villagers_injured',
      'objectives_done',
      // A Guilda (roadmap da v0.3, V3B-T2.2): reservadas, sempre depois das da v0.2.
      'heroes',
      'wages_paid',
      'wage_arrears_hours',
      'heroes_departed',
      'expeditions_sent',
      'outcomes_full_success',
      'outcomes_success',
      'outcomes_setback',
      'outcomes_disaster',
      'crossroads_by_player',
      'crossroads_by_stance',
      'hero_idle_hours',
      'traded_food',
      'traded_wood',
      'traded_stone',
      'market_volume_used_percent',
      'caravans_sent',
      'caravans_ambushed',
      'masters',
      'omens',
      'fortress_day',
      'siege_result',
      'waves_won',
      'militia_called',
    ]);
    const columns = lines[0]?.split(',').length;
    expect(lines.every((line) => line.split(',').length === columns)).toBe(true);
    expect(lines[1]?.startsWith('week,3,preguicoso,preguicoso,1,lord,pedra-alta-001,168,3,')).toBe(
      true,
    );
    // As colunas das mecânicas: o desperdício por recurso, o frio e a moral são medidos (o
    // total, as horas e a menor moral da partida); as outras saem vazias até a tarefa de cada
    // uma. Hoje as reservadas são as da Guilda.
    // Com as expedições medidas (V3D-T1), o Mercado (V3E-T1), as caravanas (V3E-T2) e os
    // Mestres (V3E-T3), fica o soldo pago.
    expect(RESERVED_COLUMNS).toHaveLength(1);
    const header = (lines[0] ?? '').split(',');
    for (const line of lines.slice(1)) {
      const cells = line.split(',');
      for (const { name } of RESERVED_COLUMNS) {
        expect(cells[header.indexOf(name)], name).toBe('');
      }
      for (const name of ['wasted_food', 'wasted_wood', 'wasted_stone', 'cold', 'morale']) {
        expect(cells[header.indexOf(name)], name).toMatch(/^\d+$/);
      }
      // Os lobos: o total da partida, em toda linha (em toda partida há ao menos a do roteiro).
      for (const name of ['wolf_losses', 'raids_suffered', 'raids_repelled', 'villagers_injured']) {
        expect(cells[header.indexOf(name)], name).toMatch(/^\d+$/);
      }
      expect(
        Number(cells[header.indexOf('raids_suffered')]) +
          Number(cells[header.indexOf('raids_repelled')]),
      ).toBeGreaterThan(0);
      // Um marco a que a partida não chegou sai vazio (não zero): hora nenhuma.
      for (const name of ['town_hall_4_hour', 'granary_hour', 'exhausted_hour']) {
        expect(cells[header.indexOf(name)], name).toMatch(/^\d*$/);
      }
    }
    const lazyYear = lines.find((line) => line.startsWith('year,3,preguicoso,'))?.split(',') ?? [];
    // Na V4E-T2 o Preguiçoso do ano do Rápido não chegava ao Salão Nv3; com a resposta do autor
    // à D-39 chega de novo, na hora 53, nesta semente; com o Acampamento e a Fortaleza somando
    // Ameaça (V4E-T3) deixou de chegar, e com a Fortaleza sem Ameaça até o Cerco (resposta do
    // autor de 2026-10-27; docs/balance-v0.4.md, seção 13) volta à hora 53; na terceira junção, chega na hora 54.
    expect(lazyYear[header.indexOf('town_hall_3_hour')]).toBe('');
    expect(lazyYear[header.indexOf('town_hall_4_hour')]).toBe('');
    expect(lazyYear[header.indexOf('exhausted_hour')]).toBe('');
    // Os objetivos: os concluídos na partida e a hora do último, vazia enquanto falta algum. O
    // Preguiçoso do ano do Rápido cumpre os dez da v0.2 e o primeiro herói, e a lista de
    // dezesseis (V3F-T2) não fecha. Com o Salão Nv3 de volta (Fortaleza sem Ameaça até o Cerco;
    // docs/balance-v0.4.md, seção 13), onze nesta semente (eram nove).
    expect(lazyYear[header.indexOf('objectives_done')]).toBe('11');
    expect(lazyYear[header.indexOf('objectives_done_hour')]).toBe('');
    // Na semana do ritmo Tranquilo o inverno ainda não chegou: dos dez da v0.2 falta um, e o
    // primeiro herói e a Guilda já caíram.
    const short = lines.find((line) => line.startsWith('week,0.5,regular,'))?.split(',');
    expect(short?.[header.indexOf('objectives_done')]).toBe('11');
    expect(short?.[header.indexOf('objectives_done_hour')]).toBe('');
  });

  it('a semente muda o resultado: o Conselho sorteia, e as 50 sementes trabalham', () => {
    // Até a Fase C nada do que os bots alcançam sorteava (a moral só sorteia com 80 ou mais, ou
    // com 25 ou menos), e as partidas de uma célula eram todas iguais. Com o Conselho, a carta
    // que chega primeiro depende da semente, e a resposta do bot mexe um pouco no feudo: há
    // mais resultados diferentes do que células, e nenhuma célula tem tantos quanto sementes
    // (as cartas de hoje são poucas e pesam pouco).
    const withoutSeed = new Set(
      lines.slice(1).map((line) =>
        line
          .split(',')
          .filter((_, index) => index !== 6)
          .join(','),
      ),
    );
    expect(withoutSeed.size).toBeGreaterThan(matrix.cells.length);
    expect(withoutSeed.size).toBeLessThanOrEqual(lines.length - 1);
  });
});

describe('as expedições na matriz (revisão da Fase D, M-D2 e M-R2)', () => {
  it('a célula do Explorador soma as expedições das sementes, por destino, e separa as encruzilhadas das partidas com e sem a visita extra', async () => {
    const result = await runMatrix({
      seeds: MATRIX_SEEDS.slice(0, 4),
      profiles: [EXPLORER_PROFILE],
      timeScales: [3],
    });
    const week = result.cells.find((cell) => cell.key === 'week/3/explorador');
    const totals = week?.expeditions;
    expect(totals?.runs).toBe(4);
    expect(totals?.sent).toBeGreaterThan(0);
    // Os envios por destino somam os envios da célula.
    expect(Object.values(totals?.byModel ?? {}).reduce((sum, model) => sum + model.sent, 0)).toBe(
      totals?.sent,
    );
    // Metade das partidas tem a visita extra, e é nelas que o jogador decide.
    expect(totals?.crossroadsWithVisit.runs).toBe(2);
    expect(totals?.crossroadsWithoutVisit.runs).toBe(2);
    expect(totals?.crossroadsWithVisit.extraVisits).toBeGreaterThan(0);
    expect(totals?.crossroadsWithVisit.player).toBeGreaterThan(0);
    // Com duas sessões por dia e o prazo de 12 h reais (resposta do autor de 2026-10-06; eram 6 h,
    // e então o jogador não decidia nenhuma sem a visita extra), a Postura ainda decide a maior
    // parte do que sobra, mas uma sessão do dia cai às vezes dentro do prazo.
    expect(totals?.crossroadsWithoutVisit.player).toBeGreaterThanOrEqual(0);
    expect(totals?.crossroadsWithoutVisit.posture).toBeGreaterThan(0);
    expect((totals?.crossroads.player ?? 0) + (totals?.crossroads.posture ?? 0)).toBe(
      (totals?.crossroadsWithVisit.player ?? 0) +
        (totals?.crossroadsWithVisit.posture ?? 0) +
        (totals?.crossroadsWithoutVisit.player ?? 0) +
        (totals?.crossroadsWithoutVisit.posture ?? 0),
    );
    const report = formatMatrix(result);
    expect(report).toContain('### Expedições: 7 dias reais');
    expect(report).toContain('Encruzilhadas: jogador ÷ todas');
    expect(report).toContain('Floresta Antiga: envios · P/S/R/D');
  });

  it('o Ousado roda a pedido, sem faixa, e manda a Patrulha até ela revelar um caminho', async () => {
    const result = await runMatrix({
      seeds: MATRIX_SEEDS.slice(0, 2),
      profiles: [BOLD_PROFILE],
      timeScales: [3],
    });
    expect(result.cells.every((cell) => cell.band === null && cell.violations.length === 0)).toBe(
      true,
    );
    const week = result.cells.find((cell) => cell.key === 'week/3/ousado');
    expect(week?.expeditions.byModel.patrol?.sent ?? 0).toBeGreaterThan(0);
    expect(formatMatrix(result)).toContain('Nenhuma faixa definida para esta rodada.');
  });

  it('o Especulador roda a pedido, sem faixa: a arbitragem do dia dá prejuízo, e a matriz diz o ouro por fonte e por destino (revisão da Fase E, R6)', async () => {
    const result = await runMatrix({
      seeds: MATRIX_SEEDS.slice(0, 3),
      profiles: [SPECULATOR_PROFILE],
      timeScales: [3],
    });
    expect(result.cells.every((cell) => cell.band === null && cell.violations.length === 0)).toBe(
      true,
    );
    const week = result.cells.find((cell) => cell.key === 'week/3/especulador');
    const market = week?.market;
    if (market === undefined) {
      throw new Error('a célula do especulador sumiu');
    }
    // Comprou madeira ou pedra para revender por caravana, e perdeu ouro com isso.
    const paid = market.boughtGold.wood + market.boughtGold.stone;
    const got = market.caravanGoldBy.wood + market.caravanGoldBy.stone;
    expect(market.bought.wood + market.bought.stone).toBeGreaterThan(0);
    expect(market.caravanUnits.wood + market.caravanUnits.stone).toBeGreaterThan(0);
    expect(got).toBeLessThan(paid);
    // Ele não vende no balcão: o ouro que entra, fora a Mina, vem das caravanas.
    expect(market.goldIn.counter).toBe(0);
    expect(market.goldIn.caravans).toBeGreaterThan(0);
    expect(market.goldOut.purchases).toBeCloseTo(market.goldSpent, 0);
    expect(market.goldOut.works).toBeGreaterThan(0);
    expect(market.goldOut.wages).toBeGreaterThan(0);
    const text = formatMatrix(result);
    expect(text).toContain('### Ouro por fonte e por destino: 7 dias reais');
    expect(text).toContain(
      'Fontes por partida (Mina · balcão · caravanas · saque · prêmios e cartas)',
    );
    expect(text).toContain('### Especulação: 7 dias reais');
    expect(text).toContain('Arbitragem do dia, madeira e pedra');
    expect(text).toContain('Nenhuma faixa definida para esta rodada.');
    // Sem especulador na rodada, a tabela da especulação não sai; a do ouro, sim.
    expect(speculationTable([])).toBeNull();
  });

  it('shareText: a parte, o todo e o percentual; sem nenhuma, um traço', () => {
    expect(shareText(3, 12)).toBe('3 de 12 (25%)');
    expect(shareText(0, 0)).toBe('—');
  });
});
