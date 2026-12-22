import { balance } from '@lotg/content';
import { describe, expect, it } from 'vitest';

import approved from './__measured__/baseline.json';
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
import { witness } from './measure-diff';
import { reportSample } from './measurements';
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
    expect(PROFILES).toContain(EXPLORER_PROFILE);
    // O Ousado, o Especulador e o Militar são conhecidos, mas só rodam a pedido e não têm faixa.
    expect(KNOWN_PROFILES).toEqual([
      ...PROFILES,
      BOLD_PROFILE,
      SPECULATOR_PROFILE,
      MILITARY_PROFILE,
    ]);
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
    for (const cell of matrix.cells) {
      const { hired, heroes, departed } = cell.measure.guild;
      if (cell.profile.id === 'explorador') {
        if (cell.key === 'year/3/explorador' || cell.key === 'week/0.5/explorador') {
          expect(hired.max, cell.key).toBeGreaterThan(0);
          continue;
        }
        expect(hired.min, cell.key).toBeGreaterThan(0);
        expect(heroes.min, cell.key).toBeGreaterThan(1);
      } else {
        expect(hired, cell.key).toEqual({ min: 0, max: 0 });
        // A estrangeira dá um herói; o capitão veterano do lote 2 pode dar um segundo.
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

  it('localiza a semente extrema da população', () => {
    const first = matrix.cells[0];
    if (!first) throw new Error('Falta a célula');
    const maximum = first.measure.villagers.max;
    const seed = witness(
      {
        path: ['bands', 'lord', first.key, 'villagers', 'max'],
        before: maximum + 1,
        after: maximum,
      },
      [matrix],
    );
    expect(seed).toBe(matrix.runs.find((r) => r.summary.villagers === maximum)?.seed);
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

  it('confere as linhas e as medidas das três primeiras sementes', () => {
    expect(reportSample(matrix)).toStrictEqual(approved.report);
  });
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
    expect(rows).toEqual(approved.report.goal);
    // A meta é do Regular: o Explorador visita com a mesma cadência e não entra nela.
    expect(goal).not.toContain('| Explorador |');
    expect(text).toContain('Todas as partidas dentro das faixas.');
  });

  it('traz a linha de base no formato histórico, uma linha por célula', () => {
    const lines = text.split('\n').filter((line) => line.includes('measured('));
    expect(lines).toHaveLength(matrix.cells.length);
  });

  it('cada janela traz o progresso: a hora de cada marco, o fim das obras e a menor população', () => {
    const [week, year] = text.split('## Um ano de jogo');
    const header =
      '| Ritmo | Perfil | Salão Nv2 (h) | Salão Nv3 (h) | Salão Nv4 (h) | Celeiro (h) | Armazém (h) | Torre de Vigia (h) | Paliçada (h) | Fim das obras (h) | Obras que começaram sozinhas | População mínima | Objetivos concluídos | Último objetivo (h) |';
    expect(week).toContain(`### Progresso: 7 dias reais\n\n${header}`);
    expect(year).toContain(`### Progresso: um ano de jogo\n\n${header}`);
  });

  it('cada janela traz os lobos: as incursões, os feridos, o que levaram e a Ameaça no fim', () => {
    const [week, year] = text.split('## Um ano de jogo');
    const header =
      '| Ritmo | Perfil | Incursões sofridas | Incursões repelidas | Anunciadas pela Torre | Feridos | Comida levada | Madeira levada | Ameaça no fim |';
    expect(week).toContain(`### Lobos: 7 dias reais\n\n${header}`);
    expect(year).toContain(`### Lobos: um ano de jogo\n\n${header}`);
    const lazy = matrix.cells.find((entry) => entry.key === 'year/3/preguicoso');
    expect(lazy?.measure.raids.suffered.min).toBeGreaterThan(0);
  });

  it('cada janela traz o desperdício de cada recurso: a parte da produção e a sequência', () => {
    const [week] = text.split('## Um ano de jogo');
    expect(week).toContain(
      '### Desperdício por recurso: 7 dias reais\n\n| Ritmo | Perfil | Comida perdida (% da produção) | Madeira perdida (% da produção) | Pedra perdida (% da produção) | Comida (h de jogo) | Madeira (h de jogo) | Pedra (h de jogo) |',
    );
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
    expect(report).toContain('rode `pnpm balance:measure --apply`');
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
    const fine = {
      ...run.summary,
      villagers: 20,
      surplus: { wood: 1, stone: 1, gold: 1 },
      famineHours: 0,
      coldHours: 0,
      wasteStreakGameHours: { food: 0, wood: 0, stone: 0 },
      townHall: 5,
    };
    const band = {
      villagers: { min: 7, max: 44 },
      townHallMin: 3,
      surplusMax: { wood: 3435, stone: 100, gold: 100 },
      famineHoursMax: 0,
      coldHoursMax: 0,
      wasteStreakMax: 0,
    };
    const piled = { ...fine, surplus: { ...fine.surplus, wood: 50_000 } };
    const empty = { ...fine, villagers: 3 };
    expect(violationsOf(cell.key, band, [fine, fine, fine], seeds)).toEqual([]);
    expect(violationsOf(cell.key, band, [fine, piled, { ...piled, villagers: 3 }], seeds)).toEqual([
      'week/3/regular: excedente parado de madeira: 50000, acima do limite de 3435 (2 de 3 sementes, a primeira pedra-alta-002)',
      'week/3/regular: população 3, fora da faixa de 7 a 44 (1 de 3 sementes, a primeira pedra-alta-003)',
    ]);
    expect(violationsOf(cell.key, band, [empty, empty, empty], seeds)).toEqual([
      'week/3/regular: população 3, fora da faixa de 7 a 44 (3 de 3 sementes, a primeira pedra-alta-001)',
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
    // As mecânicas medidas saem preenchidas; as reservadas, vazias até a tarefa de cada uma.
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
      // Os lobos: em toda partida há ao menos a incursão do roteiro.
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
    expect(lazyYear[header.indexOf('town_hall_3_hour')]).toBe('');
    expect(lazyYear[header.indexOf('town_hall_4_hour')]).toBe('');
    expect(lazyYear[header.indexOf('exhausted_hour')]).toBe('');
    expect(lazyYear[header.indexOf('objectives_done')]).toBe(
      String(approved.report.firstObjectives['year/3/preguicoso']),
    );
    expect(lazyYear[header.indexOf('objectives_done_hour')]).toBe('');
    const short = lines.find((line) => line.startsWith('week,0.5,regular,'))?.split(',');
    expect(short?.[header.indexOf('objectives_done')]).toBe(
      String(approved.report.firstObjectives['week/0.5/regular']),
    );
    expect(short?.[header.indexOf('objectives_done_hour')]).toBe('');
  });

  it('a semente muda o resultado: o Conselho sorteia, e as 50 sementes trabalham', () => {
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
