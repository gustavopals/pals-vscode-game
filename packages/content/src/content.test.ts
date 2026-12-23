import { describe, expect, it } from 'vitest';

import {
  BLESSING_IDS,
  balance,
  offerings,
  postNames,
  BUILDING_IDS,
  buildings,
  CHRONICLE_PLACEHOLDERS,
  chronicleTemplates,
  coldReliefs,
  craftGuilds,
  cutRewardTemplates,
  DIFFICULTY_IDS,
  enemies,
  ENEMY_IDS,
  EVENT_TYPES,
  expeditionMapTemplate,
  foundingTemplates,
  HERO_ATTRIBUTE_IDS,
  HERO_CLASS_IDS,
  HERO_GENDER_IDS,
  HERO_STATUS_IDS,
  HERO_TRAIT_IDS,
  heroAttributes,
  heroClasses,
  heroNames,
  heroStatuses,
  heroTraits,
  idleVillager,
  injuredLoss,
  injuryTemplates,
  MORALE_BAND_IDS,
  MORALE_TERM_IDS,
  moraleBandTemplates,
  namedHeroes,
  wageArrearsTexts,
  OBJECTIVE_CONDITION_TYPES,
  expeditionModels,
  items,
  objectives,
  PRODUCTION_BUILDING_IDS,
  RAID_SIZE_IDS,
  raidSizes,
  raidTemplates,
  RELIC_IDS,
  RESOURCE_IDS,
  sanctuaryConsolationTemplate,
  sanctuaryReward,
  SCENARIO_IDS,
  SEASON_IDS,
  startingTiles,
  TAVERN_CANDIDATE_IDS,
  tavernCandidates,
  threatMarkTemplates,
  TILE_TYPE_IDS,
  TERRAIN_IDS,
  mapRules,
  mapScenarios,
  mapTexts,
  terrains,
  tileTypes,
  wageArrearsReliefs,
} from './index';
import {
  BalanceSchema,
  BuildingsSchema,
  ChronicleTemplatesSchema,
  CraftGuildsSchema,
  CutRewardTemplatesSchema,
  EnemiesSchema,
  ExpeditionMapTemplateSchema,
  FoundingTemplatesSchema,
  HeroAttributesSchema,
  HeroClassesSchema,
  HeroNamesSchema,
  HeroStatusesSchema,
  HeroTraitsSchema,
  IdleVillagerSchema,
  InjuredLossSchema,
  InjuryTemplatesSchema,
  MapScenariosSchema,
  MapTextsSchema,
  MoraleBandTemplatesSchema,
  ObjectivesSchema,
  RaidSizesSchema,
  RaidTemplatesSchema,
  SanctuaryConsolationTemplateSchema,
  SanctuaryRewardSchema,
  StartingTilesSchema,
  ThreatMarkTemplatesSchema,
  TileTypesSchema,
  WageArrearsReliefsSchema,
  TavernCandidatesSchema,
} from './schemas';

describe('schemas do conteúdo', () => {
  it('valida o balanceamento', () => {
    expect(BalanceSchema.safeParse(balance).error).toBeUndefined();
  });

  it('valida os edifícios', () => {
    expect(BuildingsSchema.safeParse(buildings).error).toBeUndefined();
  });

  it('valida os objetivos', () => {
    expect(ObjectivesSchema.safeParse(objectives).error).toBeUndefined();
  });

  it('valida os modelos de frase da Crônica', () => {
    expect(ChronicleTemplatesSchema.safeParse(chronicleTemplates).error).toBeUndefined();
  });

  it('recusa um marcador desconhecido em um modelo de frase', () => {
    const broken = { ...chronicleTemplates, dayStarted: 'Amanhece em {castelo}.' };
    expect(ChronicleTemplatesSchema.safeParse(broken).success).toBe(false);
  });

  it('recusa um edifício sem custo ou com nível máximo 1', () => {
    const farm = buildings.farm;
    expect(
      BuildingsSchema.safeParse({ ...buildings, farm: { ...farm, baseCost: {} } }).success,
    ).toBe(false);
    expect(
      BuildingsSchema.safeParse({ ...buildings, farm: { ...farm, maxLevel: 1 } }).success,
    ).toBe(false);
  });

  it('recusa um edifício que nasce no nível máximo e um pré-requisito de edifício desconhecido', () => {
    const farm = buildings.farm;
    const parse = (changed: object) =>
      BuildingsSchema.safeParse({ ...buildings, farm: { ...farm, ...changed } }).success;
    expect(parse({})).toBe(true);
    expect(parse({ initialLevel: farm.maxLevel })).toBe(false);
    expect(parse({ initialLevel: -1 })).toBe(false);
    expect(parse({ requires: { castle: 2 } })).toBe(false);
    expect(parse({ requires: { townHall: 0 } })).toBe(false);
  });
});

describe('dificuldades', () => {
  const { difficulties } = balance;
  const factor = (id: (typeof DIFFICULTY_IDS)[number]) =>
    difficulties[id].storageCapacity.num / difficulties[id].storageCapacity.den;

  it('são as três do GDD §12.1, da mais branda à mais dura', () => {
    expect(DIFFICULTY_IDS).toEqual(['peasant', 'lord', 'ironKing']);
    expect(Object.keys(difficulties)).toEqual([...DIFFICULTY_IDS]);
    expect(DIFFICULTY_IDS.map((id) => difficulties[id].label)).toEqual([
      'Camponês',
      'Senhor',
      'Rei de Ferro',
    ]);
  });

  it('os fatores da v0.2 são os do GDD §12.1 (ADR 0013, decisão 19a)', () => {
    expect(difficulties.peasant.storageCapacity).toEqual({ num: 5, den: 4 });
    expect(difficulties.lord.storageCapacity).toEqual({ num: 1, den: 1 });
    expect(difficulties.ironKing.storageCapacity).toEqual({ num: 4, den: 5 });
    expect(DIFFICULTY_IDS.map((id) => difficulties[id].famineDesertion)).toEqual([
      false,
      true,
      true,
    ]);
    // Da mais branda à mais dura, a capacidade nunca cresce.
    expect(factor('peasant')).toBeGreaterThan(factor('lord'));
    expect(factor('lord')).toBeGreaterThan(factor('ironKing'));
  });

  it('só uma é a recomendada, e é Senhor: a que vale para quem não escolhe', () => {
    expect(DIFFICULTY_IDS.filter((id) => difficulties[id].recommended)).toEqual(['lord']);
  });

  /** A primeira frase de cada descrição: a da v0.2, aprovada pelo autor (ADR 0016, item 6). */
  const firstSentence = (text: string) => text.slice(0, text.indexOf('.') + 1);
  /** O que vem depois dela: a frase dos heróis em expedição (v0.3, pendência D-25). */
  const heroSentence = (text: string) => `${text.split('.')[1]!.trim()}.`;
  /** E, onde a Horda cresce por Cerco vencido, a frase que o diz (ADR 0026). */
  const hordeSentence = ' A Horda volta maior contra quem a venceu.';

  it('a frase de cada uma diz o que muda nesta versão, com o número do fator', () => {
    for (const id of DIFFICULTY_IDS) {
      const { description, famineDesertion, siegeGrowth } = difficulties[id];
      // Duas frases: a das três linhas da v0.2 (armazenamento, fome e Conselho) e a dos heróis. A
      // terceira segue a regra do crescimento da Horda.
      const grows = siegeGrowth === 'victories';
      expect(description.endsWith(hordeSentence), id).toBe(grows);
      expect(description.endsWith('.'), id).toBe(true);
      expect(
        description.split('.').filter((part) => part.trim() !== ''),
        id,
      ).toHaveLength(grows ? 3 : 2);
      const first = firstSentence(description);
      expect(first, id).toContain('Conselho');
      expect(first, id).toContain('fome');
      expect(first.includes('ninguém deserta por fome'), id).toBe(!famineDesertion);
      // O percentual escrito é o do fator: mudar um sem o outro quebra aqui.
      const percent = Math.round(Math.abs(factor(id) - 1) * 100);
      if (percent === 0) {
        expect(description, id).not.toMatch(/\d/);
      } else {
        const direction = factor(id) > 1 ? 'a mais' : 'a menos';
        expect(first, id).toContain(`${percent}% ${direction}`);
      }
    }
  });

  it('a frase diz o que o Conselho faz por quem falta (ADR 0016, item 6): as aprovadas pelo autor', () => {
    // Em Camponês e em Senhor a opção que o conselho aplica sozinho nunca tira recurso nem
    // moral (a regra está nos testes das cartas); em Rei de Ferro ele aplica a mais dura.
    // As três continuam palavra por palavra: a v0.3 só acrescentou uma frase depois delas.
    expect(DIFFICULTY_IDS.map((id) => firstSentence(difficulties[id].description))).toEqual([
      'O Celeiro e o Armazém guardam 25% a mais, ninguém deserta por fome e o Conselho, sem resposta sua, decide sem cobrar nada do feudo.',
      'O feudo como foi pensado: a fome longa faz aldeões desertarem e o Conselho, sem resposta sua, decide sem cobrar nada do feudo.',
      'O Celeiro e o Armazém guardam 20% a menos, a fome longa faz aldeões desertarem e o Conselho, sem resposta sua, escolhe o caminho mais duro.',
    ]);
  });

  it('a segunda frase diz o destino dos heróis em expedição, e é a regra de captura da dificuldade (pendência D-25; rascunho)', () => {
    expect(DIFFICULTY_IDS.map((id) => heroSentence(difficulties[id].description))).toEqual([
      'Em expedição, seus heróis só se ferem.',
      'Em expedição, seus heróis podem ser capturados, e um resgate os traz de volta.',
      'Em expedição, seus heróis podem morrer.',
    ]);
    // A frase segue a regra: trocar `heroCapture` sem trocar a frase quebra aqui.
    const says = { injury: /só se ferem/, capture: /capturados/, death: /morrer/ } as const;
    for (const id of DIFFICULTY_IDS) {
      const { description, heroCapture } = difficulties[id];
      const sentence = heroSentence(description);
      expect(sentence, id).toMatch(says[heroCapture]);
      expect(sentence, id).not.toMatch(/\d/);
      for (const other of Object.keys(says) as Array<keyof typeof says>) {
        if (other !== heroCapture) {
          expect(sentence, id).not.toMatch(says[other]);
        }
      }
    }
  });

  it('o schema recusa uma dificuldade a menos, um campo a mais e duas recomendadas', () => {
    const missing = { peasant: difficulties.peasant, lord: difficulties.lord };
    expect(BalanceSchema.safeParse({ ...balance, difficulties: missing }).success).toBe(false);
    const extra = { ...difficulties, lord: { ...difficulties.lord, waveSize: 1 } };
    expect(BalanceSchema.safeParse({ ...balance, difficulties: extra }).success).toBe(false);
    const two = { ...difficulties, peasant: { ...difficulties.peasant, recommended: true } };
    expect(BalanceSchema.safeParse({ ...balance, difficulties: two }).success).toBe(false);
  });
});

describe('ritmos', () => {
  const { paces, calendar } = balance;
  const HOUR_MS = 3_600_000;
  const yearMs = calendar.seasons.reduce((sum, season) => sum + season.days, 0) * calendar.dayMs;

  /** "um ano em 56 horas" ou "um ano em 7 dias", pela conta: ano de jogo ÷ ritmo. */
  function yearInRealTime(timeScale: number): string {
    const hours = yearMs / timeScale / HOUR_MS;
    return hours % 24 === 0 ? `um ano em ${hours / 24} dias` : `um ano em ${hours} horas`;
  }

  it('são os três do ADR 0013, decisão 2: Rápido, Normal e Tranquilo', () => {
    expect(paces.map((pace) => [pace.timeScale, pace.label])).toEqual([
      [3, 'Rápido'],
      [1, 'Normal'],
      [0.5, 'Tranquilo'],
    ]);
  });

  it('só um é o recomendado, e é o Rápido', () => {
    expect(paces.filter((pace) => pace.recommended).map((pace) => pace.timeScale)).toEqual([3]);
  });

  it('a descrição em tempo real bate com a conta: ano de jogo ÷ ritmo', () => {
    expect(paces.map((pace) => pace.description)).toEqual([
      'um ano em 56 horas',
      'um ano em 7 dias',
      'um ano em 14 dias',
    ]);
    for (const pace of paces) {
      expect(pace.description, pace.label).toBe(yearInRealTime(pace.timeScale));
    }
  });

  it('em todo ritmo oferecido o dia de jogo dura um número inteiro de minutos reais', () => {
    for (const pace of paces) {
      expect(Number.isInteger(calendar.dayMs / pace.timeScale / 60_000), pace.label).toBe(true);
    }
  });

  it('cada ritmo diz para quem é, em uma frase sem números', () => {
    for (const pace of paces) {
      expect(pace.hint.endsWith('.'), pace.label).toBe(true);
      expect(pace.hint, pace.label).not.toMatch(/\d/);
    }
    expect(new Set(paces.map((pace) => pace.hint)).size).toBe(paces.length);
  });

  it('o schema recusa ritmo repetido, ritmo que não é positivo e lista sem recomendado', () => {
    const [fast, ...others] = paces;
    if (fast === undefined) {
      throw new Error('O conteúdo não tem ritmos.');
    }
    const parse = (list: unknown) => BalanceSchema.safeParse({ ...balance, paces: list }).success;
    expect(parse([fast, fast, ...others])).toBe(false);
    expect(parse([{ ...fast, timeScale: 0 }, ...others])).toBe(false);
    expect(parse([{ ...fast, recommended: false }, ...others])).toBe(false);
    expect(parse(paces.map((pace) => ({ ...pace, recommended: true })))).toBe(false);
    expect(parse([])).toBe(false);
  });
});

describe('estações (GDD §4.1)', () => {
  const { seasons } = balance.calendar;
  const bySeason = Object.fromEntries(seasons.map((season) => [season.id, season.effects]));
  const value = ({ num, den }: { num: number; den: number }) => num / den;

  it('toda estação tem fator de produção para os quatro recursos, todos positivos', () => {
    for (const season of seasons) {
      expect(Object.keys(season.effects.production), season.id).toEqual([...RESOURCE_IDS]);
      for (const id of RESOURCE_IDS) {
        expect(value(season.effects.production[id]), `${season.id} ${id}`).toBeGreaterThan(0);
      }
      expect(value(season.effects.recruitmentDuration), season.id).toBeGreaterThan(0);
      expect(value(season.effects.constructionDuration), season.id).toBeGreaterThan(0);
      expect(season.effects.firewoodPerVillagerPerHour.num, season.id).toBeGreaterThanOrEqual(0);
    }
  });

  it('os fatores de produção são os da tabela', () => {
    const table = (id: (typeof SEASON_IDS)[number]) =>
      RESOURCE_IDS.map((resource) => value(bySeason[id]!.production[resource]));
    // Comida, madeira, pedra, ouro e ferro (o ferro não é produzido: fator neutro; V4B-T1).
    expect(table('spring')).toEqual([1.2, 1, 1, 1, 1]);
    expect(table('summer')).toEqual([1, 1.15, 1.15, 1, 1]);
    expect(table('autumn')).toEqual([1.3, 1, 1, 1.1, 1]);
    expect(table('winter')).toEqual([0.4, 0.8, 0.8, 1, 1]);
  });

  it('só a primavera apressa o recrutamento e só o inverno atrasa as obras e queima lenha', () => {
    expect(SEASON_IDS.map((id) => value(bySeason[id]!.recruitmentDuration))).toEqual([
      0.8, 1, 1, 1,
    ]);
    expect(SEASON_IDS.map((id) => value(bySeason[id]!.constructionDuration))).toEqual([
      1, 1, 1, 1.5,
    ]);
    expect(SEASON_IDS.map((id) => value(bySeason[id]!.firewoodPerVillagerPerHour))).toEqual([
      0, 0, 0, 0.5,
    ]);
  });

  it('a lenha de um habitante é um número inteiro de milésimos por hora', () => {
    for (const season of seasons) {
      const { num, den } = season.effects.firewoodPerVillagerPerHour;
      expect((1000 * num) % den, season.id).toBe(0);
    }
  });

  it('a estação que queima lenha é a última do ano: o frio nunca atravessa a virada', () => {
    // O motor encerra o frio quando a estação deixa de queimar lenha; com o inverno no fim do
    // ano, isso é sempre a virada para a primavera.
    const burning = seasons.filter((season) => season.effects.firewoodPerVillagerPerHour.num > 0);
    expect(burning.map((season) => season.id)).toEqual(['winter']);
    expect(seasons.at(-1)?.id).toBe('winter');
  });

  it('o frio e a fome só tiram produção: é o que impede os dois de oscilar no mesmo instante', () => {
    const cold = balance.winter.cold.productionMultiplier;
    expect(cold).toEqual({ num: 4, den: 5 });
    expect(value(cold)).toBeLessThanOrEqual(1);
    expect(value(balance.famine.productionMultiplier)).toBeLessThanOrEqual(1);
  });

  it('o schema recusa estação sem efeitos, fator zero e lenha negativa', () => {
    const [spring, ...others] = seasons;
    if (spring === undefined) {
      throw new Error('O conteúdo não tem estações.');
    }
    const parse = (first: unknown) =>
      BalanceSchema.safeParse({
        ...balance,
        calendar: { ...balance.calendar, seasons: [first, ...others] },
      }).success;
    expect(parse(spring)).toBe(true);
    const { effects, ...bare } = spring;
    expect(parse(bare)).toBe(false);
    expect(
      parse({
        ...spring,
        effects: { ...effects, production: { ...effects.production, food: { num: 0, den: 1 } } },
      }),
    ).toBe(false);
    expect(
      parse({
        ...spring,
        effects: { ...effects, firewoodPerVillagerPerHour: { num: -1, den: 2 } },
      }),
    ).toBe(false);
    expect(parse({ ...spring, effects: { ...effects, moraleBonus: 5 } })).toBe(false);
  });
});

describe('edifícios', () => {
  it.each(BUILDING_IDS)(
    '%s tem rótulo, custo e tempo positivos e ao menos 2 níveis (a Academia, um só)',
    (id) => {
      const def = buildings[id];
      expect(def.label.trim()).not.toBe('');
      expect(def.baseDurationMs).toBeGreaterThan(0);
      expect(def.maxLevel).toBeGreaterThanOrEqual(id === 'academy' ? 1 : 2);
      const costs = Object.values(def.baseCost);
      expect(costs.length).toBeGreaterThan(0);
      for (const cost of costs) {
        expect(cost).toBeGreaterThan(0);
      }
    },
  );

  it('todo edifício produtivo declara o recurso e tem taxa base', () => {
    for (const id of PRODUCTION_BUILDING_IDS) {
      expect(buildings[id].produces).not.toBeNull();
      expect(balance.production.perWorkerPerHour[id]).toBeGreaterThan(0);
    }
    const producers = BUILDING_IDS.filter((id) => buildings[id].produces !== null);
    expect(producers).toEqual([...PRODUCTION_BUILDING_IDS]);
  });

  it('os níveis máximos seguem o GDD §6.1', () => {
    expect(BUILDING_IDS.map((id) => [id, buildings[id].maxLevel])).toEqual([
      ['townHall', 8],
      ['farm', 10],
      ['lumberMill', 10],
      ['quarry', 10],
      ['goldMine', 10],
      ['housing', 10],
      ['granary', 8],
      ['warehouse', 8],
      // 5 no GDD, desde a V4E-T1 (era 2: ADR 0014, decisão 11).
      ['watchtower', 5],
      // 6 no GDD, contando a Muralha de Pedra e o Baluarte, desde a V4E-T1 (era 2).
      ['palisade', 6],
      ['tavern', 5],
      // 5 no GDD; 4 nesta versão (ADR 0018, decisão 12).
      ['guild', 4],
      ['market', 5],
      // 6 no GDD, sem teto de versão (V4B-T2).
      ['smithy', 6],
      // 8 no GDD, sem teto de versão (V4C-T1).
      ['barracks', 8],
      ['chapel', 3],
      ['academy', 1],
    ]);
  });

  it('os seis da v0.1 nascem erguidos e sem pré-requisito, com o custo e o prazo de sempre', () => {
    const founders = ['townHall', 'farm', 'lumberMill', 'quarry', 'goldMine', 'housing'] as const;
    for (const id of founders) {
      expect(buildings[id].initialLevel, id).toBe(1);
      expect(buildings[id].requires, id).toEqual({});
    }
    expect(founders.map((id) => buildings[id].baseCost)).toEqual([
      { wood: 150, stone: 100, gold: 100 },
      { wood: 80, gold: 40 },
      { wood: 100, stone: 50 },
      { wood: 120, gold: 30 },
      { wood: 120, stone: 80 },
      { wood: 80, stone: 20 },
    ]);
    expect(founders.map((id) => buildings[id].baseDurationMs / 60_000)).toEqual([
      10, 5, 5, 6, 8, 4,
    ]);
  });

  it('o Celeiro e o Armazém nascem no nível 0 e pedem o Salão no nível 2 (GDD §6.1 e §6.2)', () => {
    for (const id of ['granary', 'warehouse'] as const) {
      expect(buildings[id].initialLevel, id).toBe(0);
      expect(buildings[id].requires, id).toEqual({ townHall: 2 });
      expect(buildings[id].baseCost, id).toEqual({ wood: 160, stone: 80 });
      expect(buildings[id].baseDurationMs, id).toBe(10 * 60_000);
      expect(buildings[id].produces, id).toBeNull();
    }
    expect([buildings.granary.label, buildings.warehouse.label]).toEqual(['Celeiro', 'Armazém']);
  });

  it('a Torre de Vigia nasce no nível 0, pede o Salão no nível 2 e vai até o nível 5 (GDD §6.1 e §6.2)', () => {
    const tower = buildings.watchtower;
    expect(tower.label).toBe('Torre de Vigia');
    expect(tower.article).toBe('a');
    expect(tower.initialLevel).toBe(0);
    expect(tower.maxLevel).toBe(5);
    expect(tower.requires).toEqual({ townHall: 2 });
    expect(tower.baseCost).toEqual({ wood: 120, stone: 120, gold: 50 });
    expect(tower.baseDurationMs).toBe(12 * 60_000);
    expect(tower.produces).toBeNull();
    // O custo da construção cabe no que o Pátio guarda antes de haver Armazém.
    for (const amount of [tower.baseCost.wood ?? 0, tower.baseCost.stone ?? 0]) {
      expect(amount).toBeLessThanOrEqual(balance.storage.baseCapacity);
    }
  });

  it('a Paliçada nasce no nível 0, pede o Salão no nível 3 e vai até o nível 6 (GDD §6.1 e §6.2)', () => {
    const palisade = buildings.palisade;
    expect(palisade.label).toBe('Paliçada');
    expect(palisade.article).toBe('a');
    expect(palisade.initialLevel).toBe(0);
    expect(palisade.maxLevel).toBe(6);
    expect(palisade.requires).toEqual({ townHall: 3 });
    expect(palisade.baseCost).toEqual({ wood: 200, stone: 50 });
    expect(palisade.baseDurationMs).toBe(20 * 60_000);
    expect(palisade.produces).toBeNull();
    // A construção e a melhoria (× 1,6) cabem no que o Pátio guarda antes de haver Armazém.
    const { num, den } = balance.construction.costFactor;
    for (const amount of Object.values(palisade.baseCost)) {
      expect(Math.round((amount * num) / den)).toBeLessThanOrEqual(balance.storage.baseCapacity);
    }
  });

  it('só a Guilda tem um teto que é o desta versão, e a recusa diz isso sem prometer data (a Torre e a Paliçada chegaram ao do GDD na V4E-T1)', () => {
    const noted = BUILDING_IDS.filter((id) => buildings[id].maxLevelNote !== undefined);
    expect(noted).toEqual(['guild']);
    expect(buildings.guild.maxLevelNote).toBe(
      'O nível seguinte chega em uma versão futura do jogo.',
    );
    for (const id of noted) {
      expect(buildings[id].maxLevelNote, id).not.toMatch(/\d|v0|breve|semana|mês/);
    }
    const parse = (maxLevelNote: string) =>
      BuildingsSchema.safeParse({
        ...buildings,
        watchtower: { ...buildings.watchtower, maxLevelNote },
      }).success;
    expect(parse('Os níveis seguintes chegam depois.')).toBe(true);
    expect(parse('os níveis seguintes chegam depois.')).toBe(false);
    expect(parse('Os níveis seguintes chegam depois')).toBe(false);
  });

  it('os edifícios são os oito de antes, a Torre de Vigia, a Paliçada, a Taverna, a Guilda e o Mercado', () => {
    expect(BUILDING_IDS).toEqual([
      'townHall',
      'farm',
      'lumberMill',
      'quarry',
      'goldMine',
      'housing',
      'granary',
      'warehouse',
      'watchtower',
      'palisade',
      'tavern',
      'guild',
      'market',
      'smithy',
      'barracks',
      'chapel',
      'academy',
    ]);
  });
});

describe('Ameaça, Torre de Vigia e Paliçada (GDD §8.2; ADR 0014, decisões 10 e 11)', () => {
  const { threat, calendar } = balance;
  const HOUR = 3_600_000;

  it('vai de 0 a 100: +2 por dia de jogo por tile ativo e +3 por dia no outono', () => {
    // Reequilibrado depois da revisão das Fases D e E: eram +5 (docs/balance-v0.2.md, seção 16).
    expect(threat.max).toBe(100);
    expect(threat.perActiveTilePerDay).toBe(2);
    expect(threat.seasonPerDay).toEqual({ autumn: 3 });
    // No outono os lobos descem a serra, com o Covil limpo ou não (ADR 0018, decisão 14).
    expect(threat.seasonEnemy).toEqual({ autumn: 'wolves' });
  });

  it('a Crônica fala dela ao cruzar 40 e 70: a primeira marca é onde as incursões começam, e a segunda, onde elas ficam médias', () => {
    expect(threat.chronicleMarks).toEqual([40, 70]);
    expect(threat.chronicleMarks[0]).toBe(threat.raidChanceAbove);
    expect(threat.chronicleMarks[1]).toBe(threat.mediumRaidAbove);
  });

  it('as incursões por Ameaça: acima de 40, média a partir de 70, −35 por incursão, 6 h de jogo depois', () => {
    // Reequilibrado depois da revisão das Fases D e E: eram média a partir de 60 e −10.
    expect(threat.raidChanceAbove).toBe(40);
    expect(threat.mediumRaidAbove).toBe(70);
    expect(threat.raidDrop).toBe(35);
    expect(threat.raidLeadMs).toBe(6 * HOUR);
    // O prazo é um número inteiro de dias de jogo: a incursão sorteada em uma virada cai em outra.
    expect(threat.raidLeadMs % calendar.dayMs).toBe(0);
  });

  it('a Torre avisa 1 h real antes no nível 1; no nível 2, 2 h reais antes e diz o tamanho; do 3 ao 5, 3, 4 e 5 h, a composição e as torres', () => {
    expect(threat.watchtowerLevels).toEqual([
      { warningRealMs: 1 * HOUR, revealsRaidSize: false, composition: 'none', towerDamage: 0 },
      { warningRealMs: 2 * HOUR, revealsRaidSize: true, composition: 'none', towerDamage: 0 },
      {
        warningRealMs: 3 * HOUR,
        revealsRaidSize: true,
        composition: 'archetypes',
        towerDamage: 12,
      },
      {
        warningRealMs: 4 * HOUR,
        revealsRaidSize: true,
        composition: 'approximate',
        towerDamage: 24,
      },
      { warningRealMs: 5 * HOUR, revealsRaidSize: true, composition: 'exact', towerDamage: 36 },
    ]);
    // Um item por nível que a Torre pode ter nesta versão.
    expect(threat.watchtowerLevels).toHaveLength(buildings.watchtower.maxLevel);
  });

  it('a Paliçada segura as incursões leves no nível 1 e também as médias no nível 2; maior que isso, passa a metade', () => {
    // Da Muralha de Pedra em diante a regra da v0.2 não muda: o que cresce é a vida das alas.
    expect(threat.palisadeLevels).toEqual([
      { absorbs: 'light' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
      { absorbs: 'medium' },
    ]);
    // Um item por nível que a Paliçada pode ter nesta versão, e o último segura o maior tamanho.
    expect(threat.palisadeLevels).toHaveLength(buildings.palisade.maxLevel);
    expect(threat.palisadeLevels.at(-1)?.absorbs).toBe(RAID_SIZE_IDS.at(-1));
    expect(threat.palisadeBreach).toEqual({ num: 1, den: 2 });
  });

  it('os tamanhos de incursão têm um nome geral, no plural, para a frase da Paliçada', () => {
    expect(RaidSizesSchema.safeParse(raidSizes).error).toBeUndefined();
    expect(raidSizes).toEqual({ light: { plural: 'leves' }, medium: { plural: 'médios' } });
    expect(Object.keys(raidSizes)).toEqual([...RAID_SIZE_IDS]);
  });

  it('em todo ritmo oferecido o aviso da Torre vira um número inteiro de ms de jogo e cabe no prazo da incursão sorteada', () => {
    for (const pace of balance.paces) {
      for (const [index, level] of threat.watchtowerLevels.entries()) {
        const gameMs = level.warningRealMs * pace.timeScale;
        expect(Number.isInteger(gameMs), pace.label).toBe(true);
        // No Rápido o nível 2 avisa no instante do sorteio: 2 h reais são as 6 h de jogo do prazo.
        // Do nível 3 em diante o aviso pode passar do prazo (ADR 0020, decisão 16): a incursão
        // sorteada é avisada na virada que a sorteia, e o que sobra vale para as do roteiro.
        if (index < 2) {
          expect(gameMs, pace.label).toBeLessThanOrEqual(threat.raidLeadMs);
        }
      }
    }
    const second = threat.watchtowerLevels[1]?.warningRealMs ?? 0;
    expect(second * 3).toBe(threat.raidLeadMs);
  });

  it('a obra da Paliçada cabe no aviso do nível 1 da Torre em todo ritmo; no Tranquilo, no inverno, cabe sem folga nenhuma', () => {
    // O aviso serve para agir: quem volta com o alarme ainda ergue a Paliçada a tempo (GDD §8.2).
    // A obra é tempo de jogo e o aviso, tempo real: a folga muda com o ritmo.
    const warningRealMs = threat.watchtowerLevels[0]?.warningRealMs ?? 0;
    const tight: string[] = [];
    for (const pace of balance.paces) {
      for (const season of calendar.seasons) {
        const { num, den } = season.effects.constructionDuration;
        const buildMs = (buildings.palisade.baseDurationMs * num) / den;
        const windowMs = warningRealMs * pace.timeScale;
        expect(buildMs, `${pace.label}, ${season.label}`).toBeLessThanOrEqual(windowMs);
        if (buildMs === windowMs) {
          tight.push(`${pace.label}, ${season.label}`);
        }
      }
    }
    // No inverno a obra leva uma vez e meia (30 min de jogo), e no Tranquilo a hora real do
    // aviso são exatamente 30 min de jogo: só quem dá a ordem no instante do alarme chega a
    // tempo. O nível 2 da Torre avisa com o dobro.
    expect(tight).toEqual(['Tranquilo, Inverno']);
  });

  it('fixa os ids publicados dos terrenos e os pesos da grade', () => {
    expect(TERRAIN_IDS).toEqual([
      'forest',
      'hills',
      'fields',
      'lake',
      'swamp',
      'ruins',
      'ironVein',
      'sanctuary',
    ]);
    expect(Object.keys(terrains)).toEqual([...TERRAIN_IDS]);
    expect(Object.values(terrains).reduce((sum, terrain) => sum + terrain.weight, 0)).toBe(100);
    expect(mapRules).toEqual({ radius: 5, sightedRadius: 3, watchtowerRingsPerLevel: 1 });
    expect(EVENT_TYPES).toContain('mapRevealed');
    expect(chronicleTemplates.mapRevealed).toMatch(/^No \{dia\}º dia \{daEstacao\}, .*\.$/);
    expect(chronicleTemplates.mapRevealed).not.toMatch(/\d/);
    expect(ExpeditionMapTemplateSchema.safeParse(expeditionMapTemplate).error).toBeUndefined();
    expect(expeditionMapTemplate).not.toMatch(/\d/);
    expect(ExpeditionMapTemplateSchema.safeParse('Sem data nem {expedicao}.').success).toBe(false);
    expect(
      ExpeditionMapTemplateSchema.safeParse('No {dia}º dia {daEstacao}, mapa atualizado.').success,
    ).toBe(false);
  });

  it('fixa custo, reparo, prazos, produção e eventos dos postos avançados (D-23 e D-24)', () => {
    expect(balance.outposts).toEqual({
      cost: { wood: 250, stone: 150, gold: 100 },
      repairCost: { wood: 125, stone: 75 },
      durationMs: 45 * 60_000,
      limit: 3,
      townHallLevel: 5,
      ironPerHour: 3,
      productionFactor: { num: 23, den: 20 },
      resources: { forest: 'wood', fields: 'food', hills: 'stone', ironVein: 'iron' },
    });
    for (const type of [
      'outpostStarted',
      'outpostClaimed',
      'outpostDamaged',
      'outpostRepaired',
    ] as const) {
      expect(EVENT_TYPES).toContain(type);
      expect(chronicleTemplates[type]).toContain('{lugar}');
      expect(chronicleTemplates[type]).toMatch(/^No \{dia\}º dia \{daEstacao\}, .*\.$/);
    }
    expect(
      BalanceSchema.safeParse({
        ...balance,
        outposts: { ...balance.outposts, repairCost: { wood: 125, stone: 75, gold: 10 } },
      }).success,
    ).toBe(false);
    expect(
      BalanceSchema.safeParse({
        ...balance,
        outposts: { ...balance.outposts, repairCost: { wood: 0, stone: 75 } },
      }).success,
    ).toBe(false);
  });

  it('valida os cenários de mapa, a Serra do Ferro e a recompensa do Santuário (V5E-T4)', () => {
    expect(SCENARIO_IDS).toEqual(['standard', 'ironRidge']);
    expect(Object.keys(mapScenarios)).toEqual([...SCENARIO_IDS]);
    expect(MapScenariosSchema.safeParse(mapScenarios).error).toBeUndefined();
    expect(SanctuaryRewardSchema.safeParse(sanctuaryReward).error).toBeUndefined();
    expect(MapTextsSchema.safeParse(mapTexts).error).toBeUndefined();
    expect(
      SanctuaryConsolationTemplateSchema.safeParse(sanctuaryConsolationTemplate).error,
    ).toBeUndefined();

    expect(mapScenarios.standard.legacyCost).toBe(0);
    expect(mapScenarios.standard.recommended).toBe(true);
    expect(mapScenarios.ironRidge.legacyCost).toBe(200);
    expect(mapScenarios.ironRidge.recommended).toBe(false);
    expect(mapScenarios.ironRidge.terrainWeights.hills).toBeGreaterThan(
      mapScenarios.standard.terrainWeights.hills,
    );
    expect(mapScenarios.ironRidge.terrainWeights.ironVein).toBeGreaterThan(
      mapScenarios.standard.terrainWeights.ironVein,
    );

    expect(sanctuaryReward.from).toEqual(RELIC_IDS);
    expect(sanctuaryReward.consolationGold).toBe(100);
    expect(EVENT_TYPES).toContain('sanctuaryExplored');
    expect(chronicleTemplates.sanctuaryExplored).toMatch(/^No \{dia\}º dia \{daEstacao\}, .*\.$/);
    expect(chronicleTemplates.sanctuaryExplored).toContain('{reliquia}');
    expect(chronicleTemplates.sanctuaryExplored).not.toMatch(/\d/);
    expect(sanctuaryConsolationTemplate).not.toMatch(/\d/);

    expect(
      MapScenariosSchema.safeParse({
        ...mapScenarios,
        ironRidge: { ...mapScenarios.ironRidge, recommended: true },
      }).success,
    ).toBe(false);
    expect(
      MapScenariosSchema.safeParse({
        ...mapScenarios,
        ironRidge: {
          ...mapScenarios.ironRidge,
          terrainWeights: { ...mapScenarios.ironRidge.terrainWeights, hills: 39 },
        },
      }).success,
    ).toBe(false);
    expect(
      MapScenariosSchema.safeParse({
        ...mapScenarios,
        ironRidge: {
          ...mapScenarios.ironRidge,
          terrainWeights: { ...mapScenarios.ironRidge.terrainWeights, hills: 39, sanctuary: 1 },
        },
      }).success,
    ).toBe(false);
    expect(
      SanctuaryRewardSchema.safeParse({
        ...sanctuaryReward,
        from: Array.from({ length: RELIC_IDS.length }, () => RELIC_IDS[0]),
      }).success,
    ).toBe(false);
    expect(
      MapTextsSchema.safeParse({ ...mapTexts, scenarioLocked: 'Requer 200 de Legado.' }).success,
    ).toBe(false);
  });

  it('o único tile é o Covil de Lobos, ativo desde o primeiro dia, e nele moram lobos', () => {
    expect(TileTypesSchema.safeParse(tileTypes).error).toBeUndefined();
    expect(StartingTilesSchema.safeParse(startingTiles).error).toBeUndefined();
    expect(Object.keys(tileTypes)).toEqual([...TILE_TYPE_IDS]);
    expect(tileTypes.wolfDen).toEqual({ label: 'Covil de Lobos', article: 'o', enemy: 'wolves' });
    expect(startingTiles).toEqual([{ id: 'wolfDen', type: 'wolfDen', threatActive: true }]);
  });

  it('a Fortaleza não soma Ameaça até o Cerco; o Covil e o Acampamento somam o número comum', () => {
    // Resposta do autor de 2026-10-27 (pendência D-43; balance-v0.4.md, seção 13).
    expect(tileTypes.hordeFortress.threatPerDay).toBe(0);
    expect(tileTypes.wolfDen.threatPerDay).toBeUndefined();
    expect(tileTypes.raiderCamp.threatPerDay).toBeUndefined();
    expect(
      TileTypesSchema.safeParse({
        ...tileTypes,
        hordeFortress: { ...tileTypes.hordeFortress, threatPerDay: -1 },
      }).success,
    ).toBe(false);
  });

  it('os lobos têm nome e um jeito de dizer cada tamanho de incursão, para o meio da frase', () => {
    expect(EnemiesSchema.safeParse(enemies).error).toBeUndefined();
    expect(Object.keys(enemies)).toEqual([...ENEMY_IDS]);
    expect(enemies.wolves.label).toBe('lobos');
    expect(Object.keys(enemies.wolves.sizes)).toEqual([...RAID_SIZE_IDS]);
    expect(new Set(Object.values(enemies.wolves.sizes)).size).toBe(RAID_SIZE_IDS.length);
  });

  it('cada marca da Crônica tem a sua frase e a da volta, com sabor, e a frase diz a quanto a Ameaça chegou', () => {
    expect(ThreatMarkTemplatesSchema.safeParse(threatMarkTemplates).error).toBeUndefined();
    expect(Object.keys(threatMarkTemplates).map(Number)).toEqual([...threat.chronicleMarks]);
    const phrases = [
      chronicleTemplates.threatRose,
      ...Object.values(threatMarkTemplates).flatMap(({ first, again }) => [first, again]),
    ];
    expect(new Set(phrases).size).toBe(phrases.length);
    for (const phrase of phrases) {
      expect(phrase).toContain('os vigias de {feudo}');
      expect(phrase).toContain('{ameaca}');
      expect(phrase).toMatch(/^No \{dia\}º dia \{daEstacao\}, /);
    }
    expect(threatMarkTemplates[40]?.first).toContain('contam mais uivos a cada noite');
    // A volta diz que os lobos voltaram: só uma incursão faz a Ameaça cair (achado 1 da revisão).
    for (const { again } of Object.values(threatMarkTemplates)) {
      expect(again).toContain('tornam a');
    }
  });

  it('o schema recusa marcas fora de ordem, Torre que avisa menos e aviso maior que o prazo', () => {
    const parse = (changed: object) =>
      BalanceSchema.safeParse({ ...balance, threat: { ...threat, ...changed } }).success;
    expect(parse({})).toBe(true);
    expect(parse({ chronicleMarks: [70, 40] })).toBe(false);
    expect(parse({ chronicleMarks: [40, 101] })).toBe(false);
    expect(parse({ chronicleMarks: [] })).toBe(false);
    expect(parse({ perActiveTilePerDay: 0 })).toBe(false);
    expect(parse({ seasonPerDay: { harvest: 3 } })).toBe(false);
    expect(parse({ seasonEnemy: { autumn: 'dragons' } })).toBe(false);
    expect(parse({ mediumRaidAbove: 40 })).toBe(false);
    expect(parse({ mediumRaidAbove: 101 })).toBe(false);
    expect(parse({ watchtowerLevels: [] })).toBe(false);
    expect(
      parse({
        watchtowerLevels: [
          { warningRealMs: 2 * HOUR, revealsRaidSize: false, composition: 'none', towerDamage: 0 },
          { warningRealMs: 1 * HOUR, revealsRaidSize: true, composition: 'none', towerDamage: 0 },
        ],
      }),
    ).toBe(false);
    expect(
      parse({
        watchtowerLevels: [
          { warningRealMs: 1 * HOUR, revealsRaidSize: true, composition: 'none', towerDamage: 0 },
          { warningRealMs: 2 * HOUR, revealsRaidSize: false, composition: 'none', towerDamage: 0 },
        ],
      }),
    ).toBe(false);
    expect(parse({ raidLeadMs: 1 * HOUR })).toBe(false);
    // A Paliçada: cada nível segura mais que o anterior, e o que passa é sempre uma parte.
    expect(parse({ palisadeLevels: [] })).toBe(false);
    expect(parse({ palisadeLevels: [{ absorbs: 'medium' }, { absorbs: 'light' }] })).toBe(false);
    // Repetir o tamanho do nível anterior vale (da Muralha de Pedra em diante); segurar menos, não.
    expect(parse({ palisadeLevels: [{ absorbs: 'light' }, { absorbs: 'light' }] })).toBe(true);
    expect(parse({ palisadeLevels: [{ absorbs: 'heavy' }] })).toBe(false);
    expect(parse({ palisadeLevels: [{ absorbs: 'light', hp: 600 }] })).toBe(false);
    expect(parse({ palisadeBreach: { num: 1, den: 1 } })).toBe(false);
    expect(parse({ palisadeBreach: { num: 0, den: 2 } })).toBe(false);
    expect(parse({ palisadeBreach: { num: 1, den: 4 } })).toBe(true);
    expect(RaidSizesSchema.safeParse({ ...raidSizes, light: { plural: 'Leves.' } }).success).toBe(
      false,
    );
    const marks = (first: string, again: string) => ({ first, again });
    expect(
      ThreatMarkTemplatesSchema.safeParse({ 40: marks('Uivos em {castelo}.', 'De novo.') }).success,
    ).toBe(false);
    expect(
      ThreatMarkTemplatesSchema.safeParse({ alta: marks('Uivos em {feudo}.', 'De novo.') }).success,
    ).toBe(false);
    // A marca cruzada de novo não repete a frase da primeira vez, e as duas existem.
    expect(
      ThreatMarkTemplatesSchema.safeParse({ 40: marks('Uivos em {feudo}.', 'Uivos em {feudo}.') })
        .success,
    ).toBe(false);
    expect(ThreatMarkTemplatesSchema.safeParse({ 40: 'Uivos em {feudo}.' }).success).toBe(false);
    expect(StartingTilesSchema.safeParse([...startingTiles, ...startingTiles]).success).toBe(false);
    expect(
      TileTypesSchema.safeParse({ wolfDen: { ...tileTypes.wolfDen, enemy: 'bandits' } }).success,
    ).toBe(false);
  });
});

describe('incursões (GDD §8.2 e §5.7; ADR 0014, decisões 10 e 20)', () => {
  const { raids, threat, calendar } = balance;

  it('a do roteiro: lobos, leve, no início do 16º dia de jogo do ano 1, com os uivos no 10º', () => {
    expect(raids.scripted).toEqual([
      { id: 'wolvesYear1', enemy: 'wolves', size: 'light', atGameDay: 16, howlAtGameDay: 10 },
    ]);
    const [wolves] = raids.scripted;
    // 30 h de jogo: o segundo dia real no ritmo Normal, 10 h reais no Rápido.
    expect(((wolves?.atGameDay ?? 0) - 1) * calendar.dayMs).toBe(30 * 3_600_000);
    // Cabe no ano 1, e o prenúncio vem antes.
    const daysPerYear = calendar.seasons.reduce((sum, season) => sum + season.days, 0);
    for (const raid of raids.scripted) {
      expect(raid.atGameDay).toBeLessThanOrEqual(daysPerYear);
      expect(raid.howlAtGameDay).toBeLessThan(raid.atGameDay);
    }
  });

  it('a leve leva 10% da comida e da madeira e fere 1; a média leva 15% e fere 2', () => {
    expect(Object.keys(raids.damage)).toEqual([...ENEMY_IDS]);
    expect(raids.damage.wolves).toEqual({
      light: { lossRatio: { num: 1, den: 10 }, resources: ['food', 'wood'], injuries: 1 },
      medium: { lossRatio: { num: 3, den: 20 }, resources: ['food', 'wood'], injuries: 2 },
    });
  });

  it('o ferido fica de cama um dia de jogo, e a moral perde 10 por 2 dias de jogo', () => {
    expect(raids.injuryMs).toBe(calendar.dayMs);
    expect(raids.moraleOnLosses).toBe(-10);
    expect(raids.moraleLossDays).toBe(2);
    expect(raids.moraleLabel).toBe('Incursão sofrida');
  });

  it('toda incursão chega em uma virada de dia, e o ferido sara em outra', () => {
    // É o que impede a previsão da moral (que para antes da virada) de adiantar uma incursão
    // que os vigias ainda não avistaram.
    expect(threat.raidLeadMs % calendar.dayMs).toBe(0);
    expect(raids.injuryMs % calendar.dayMs).toBe(0);
  });

  it('a metade que passa pela Paliçada pequena fere ao menos um aldeão na média', () => {
    const { num, den } = threat.palisadeBreach;
    expect(Math.floor((raids.damage.wolves.medium.injuries * num) / den)).toBe(1);
  });

  it('entre duas incursões o ferido sara e a moral se refaz: o prazo delas é maior', () => {
    // No máximo uma incursão marcada por vez, e a seguinte só é sorteada depois: uma incursão
    // nunca encontra os feridos da anterior.
    expect(threat.raidLeadMs).toBeGreaterThan(raids.injuryMs);
    expect(threat.raidLeadMs).toBeGreaterThan(raids.moraleLossDays * calendar.dayMs);
  });

  it('as frases dos lobos contam o aviso, a defesa e o que teria mudado o desfecho', () => {
    expect(RaidTemplatesSchema.safeParse(raidTemplates).error).toBeUndefined();
    expect(Object.keys(raidTemplates)).toEqual([...ENEMY_IDS]);
    const { howl, announced, arrival, outcome, advice } = raidTemplates.wolves;
    // O prenúncio não tem informação nenhuma: nem número, nem tamanho.
    for (const phrase of Object.values(howl)) {
      expect(phrase).toContain('uivos');
      expect(phrase).not.toMatch(/\{(ameaca|bando|quantidade)\}/);
    }
    expect(howl.unwatched).toContain('Sem quem vigie');
    expect(howl.watched).toContain('vigias');
    // Quem não distingue o tamanho não o diz.
    expect(announced.warned).not.toContain('{bando}');
    expect(arrival.unwarned).not.toContain('{bando}');
    expect(arrival.warned).not.toContain('{bando}');
    expect(arrival.unwarned).not.toContain('vigias');
    expect(arrival.warned).toContain('vigias');
    expect(arrival.sized).toContain('vigias');
    // A linha de quem perdeu diz o que teria evitado a perda.
    expect(outcome.held).toContain('Recuaram diante da paliçada');
    expect(advice.build).toBe('Uma paliçada os teria detido.');
    expect(advice.upgrade).toContain('os teria detido');
    const phrases = [
      ...Object.values(howl),
      ...Object.values(announced),
      ...Object.values(arrival),
      ...Object.values(outcome),
      ...Object.values(advice),
    ];
    expect(new Set(phrases).size).toBe(phrases.length);
  });

  it('quem se fere e quem sara têm frase com ofício e sem ofício', () => {
    expect(InjuryTemplatesSchema.safeParse(injuryTemplates).error).toBeUndefined();
    expect(Object.keys(injuryTemplates)).toEqual(['villagerInjured', 'villagerRecovered']);
    expect(injuryTemplates.villagerInjured.worker).toContain('Larga o ofício');
    expect(injuryTemplates.villagerRecovered.worker).toContain('voltou ao ofício');
    expect(injuryTemplates.villagerRecovered.idle).not.toContain('ofício');
    expect(InjuredLossSchema.safeParse(injuredLoss).error).toBeUndefined();
    expect(injuredLoss).toEqual({ one: 'um aldeão ferido', many: '{quantidade} aldeões feridos' });
  });

  it('o schema recusa o roteiro fora de ordem, o estrago que encolhe e a frase sem o que promete', () => {
    const parse = (changed: object) =>
      BalanceSchema.safeParse({ ...balance, raids: { ...raids, ...changed } }).success;
    const [wolves] = raids.scripted;
    expect(parse({})).toBe(true);
    expect(parse({ scripted: [] })).toBe(true);
    expect(parse({ scripted: [{ ...wolves, howlAtGameDay: 16 }] })).toBe(false);
    expect(parse({ scripted: [{ ...wolves, enemy: 'bandits' }] })).toBe(false);
    expect(parse({ scripted: [wolves, wolves] })).toBe(false);
    expect(parse({ scripted: [wolves, { ...wolves, id: 'wolvesAgain' }] })).toBe(false);
    const { light, medium } = raids.damage.wolves;
    expect(parse({ damage: { wolves: { light: medium, medium: light } } })).toBe(false);
    expect(parse({ damage: { wolves: { light } } })).toBe(false);
    expect(
      parse({ damage: { wolves: { light: { ...light, lossRatio: { num: 1, den: 1 } }, medium } } }),
    ).toBe(false);
    expect(parse({ damage: { wolves: { light: { ...light, resources: [] }, medium } } })).toBe(
      false,
    );
    expect(parse({ damage: { wolves: { light: { ...light, injuries: 0 }, medium } } })).toBe(false);
    expect(parse({ injuryMs: 0 })).toBe(false);
    expect(parse({ moraleOnLosses: 10 })).toBe(false);
    expect(parse({ moraleLossDays: 0 })).toBe(false);
    expect(parse({ moraleLabel: 'incursão sofrida.' })).toBe(false);

    const wolvesPhrases = raidTemplates.wolves;
    const phrases = (changed: object) =>
      RaidTemplatesSchema.safeParse({ ...raidTemplates, wolves: { ...wolvesPhrases, ...changed } })
        .success;
    expect(phrases({})).toBe(true);
    expect(
      phrases({
        announced: { ...wolvesPhrases.announced, sized: 'No {dia}º dia {daEstacao}, lobos.' },
      }),
    ).toBe(false);
    expect(phrases({ outcome: { ...wolvesPhrases.outcome, open: 'Nada os deteve.' } })).toBe(false);
    expect(phrases({ outcome: { ...wolvesPhrases.outcome, held: 'recuaram.' } })).toBe(false);
    expect(
      phrases({
        advice: { ...wolvesPhrases.advice, upgrade: 'Uma paliçada maior os teria detido.' },
      }),
    ).toBe(false);
    expect(
      phrases({ arrival: { ...wolvesPhrases.arrival, unwarned: 'Os lobos chegaram a {feudo}.' } }),
    ).toBe(false);
    expect(
      InjuryTemplatesSchema.safeParse({
        ...injuryTemplates,
        villagerInjured: { worker: 'No {dia}º dia {daEstacao}, alguém se feriu.', idle: 'x' },
      }).success,
    ).toBe(false);
  });
});

describe('armazenamento (GDD §5.5)', () => {
  const { storage, difficulties } = balance;
  const stores = Object.entries(storage.buildings);

  it('500 por recurso antes do edifício; Celeiro e Armazém guardam 1.000 e mais 600 por nível', () => {
    expect(storage.baseCapacity).toBe(500);
    expect(storage.buildings.granary).toMatchObject({
      resources: ['food'],
      level1: 1000,
      perLevel: 600,
    });
    expect(storage.buildings.warehouse).toMatchObject({
      resources: ['wood', 'stone', 'iron'],
      level1: 1000,
      perLevel: 600,
    });
    expect(Object.keys(storage.buildings)).toEqual(['granary', 'warehouse']);
  });

  it('o ouro não tem limite, e cada recurso guardado tem um edifício só', () => {
    const stored = stores.flatMap(([, def]) => def.resources);
    // O ferro divide o Armazém com a madeira e a pedra (V4B-T1; ADR 0019, decisão 3).
    expect(stored).toEqual(['food', 'wood', 'stone', 'iron']);
    expect(stored).not.toContain('gold');
    expect(new Set(stored).size).toBe(stored.length);
  });

  it('construir o edifício nunca encolhe o estoque: o nível 1 guarda mais que o começo', () => {
    for (const [id, def] of stores) {
      expect(def.level1, id).toBeGreaterThan(storage.baseCapacity);
      expect(def.perLevel, id).toBeGreaterThan(0);
    }
  });

  it('quem guarda é edifício que se constrói: nasce no nível 0 e não produz nada', () => {
    for (const [id] of stores) {
      const def = buildings[id as (typeof BUILDING_IDS)[number]];
      expect(def.initialLevel, id).toBe(0);
      expect(def.produces, id).toBeNull();
    }
  });

  it('em toda dificuldade e em todo nível o limite é um número inteiro de unidades', () => {
    // O motor arredonda o limite para baixo, em milésimos. Com os fatores de hoje nada é
    // cortado, e a tela mostra o mesmo número que a regra usa.
    for (const id of DIFFICULTY_IDS) {
      const { num, den } = difficulties[id].storageCapacity;
      expect((storage.baseCapacity * num) % den, id).toBe(0);
      for (const [building, def] of stores) {
        const { maxLevel } = buildings[building as (typeof BUILDING_IDS)[number]];
        for (let level = 1; level <= maxLevel; level += 1) {
          const capacity = def.level1 + def.perLevel * (level - 1);
          expect((capacity * num) % den, `${id} ${building} Nv${level}`).toBe(0);
        }
      }
    }
  });

  it('antes do edifício, o recurso fica em um lugar com nome próprio para as frases', () => {
    expect(storage.buildings.granary?.unbuilt).toEqual({ label: 'Despensa', article: 'a' });
    expect(storage.buildings.warehouse?.unbuilt).toEqual({ label: 'Pátio', article: 'o' });
  });

  it('o schema recusa um recurso guardado por dois edifícios e um edifício sem recurso', () => {
    const parse = (buildingsOf: unknown) =>
      BalanceSchema.safeParse({ ...balance, storage: { ...storage, buildings: buildingsOf } })
        .success;
    const { granary, warehouse } = storage.buildings;
    expect(parse({ granary, warehouse })).toBe(true);
    expect(parse({ granary, warehouse: { ...warehouse, resources: ['wood', 'food'] } })).toBe(
      false,
    );
    expect(parse({ granary: { ...granary, resources: [] }, warehouse })).toBe(false);
    expect(parse({ granary, castle: warehouse })).toBe(false);
    expect(
      BalanceSchema.safeParse({ ...balance, storage: { ...storage, baseCapacity: 0 } }).success,
    ).toBe(false);
  });
});

describe('balanceamento', () => {
  it('o ano tem 84 dias de jogo de 2 horas', () => {
    const days = balance.calendar.seasons.reduce((sum, season) => sum + season.days, 0);
    expect(days).toBe(84);
    expect(balance.calendar.dayMs).toBe(7_200_000);
    expect(balance.calendar.seasons.map((season) => season.id)).toEqual([
      'spring',
      'summer',
      'autumn',
      'winter',
    ]);
  });

  it('as frações permitem taxas inteiras em milésimos', () => {
    // O motor calcula taxas em milésimos por hora, em uma conta só com um arredondamento no
    // fim. Com nível, estação, fome e frio, todos juntos, nenhuma taxa é truncada: o
    // arredondamento só age com a mestria e com a moral.
    const { levelBonus, perWorkerPerHour } = balance.production;
    const famine = balance.famine.productionMultiplier;
    const cold = balance.winter.cold.productionMultiplier;
    for (const season of balance.calendar.seasons) {
      for (const building of PRODUCTION_BUILDING_IDS) {
        const resource = buildings[building].produces;
        if (resource === null) {
          throw new Error(`${building} não produz nada.`);
        }
        const { num, den } = season.effects.production[resource];
        for (let level = 1; level <= buildings[building].maxLevel; level += 1) {
          const bonus = levelBonus.den + levelBonus.num * (level - 1);
          const top = perWorkerPerHour[building] * 1000 * bonus * num * famine.num * cold.num;
          const bottom = levelBonus.den * den * famine.den * cold.den;
          expect(top % bottom, `${season.id} ${building} Nv${level}`).toBe(0);
        }
      }
    }
  });

  it('a capacidade inicial é 10 e a penalidade da fome reduz a produção', () => {
    const { capacityPerLevel } = balance.housing;
    const capacity = BUILDING_IDS.reduce(
      (sum, id) => sum + (capacityPerLevel[id] ?? 0) * buildings[id].initialLevel,
      0,
    );
    expect(capacity).toBe(10);
    const { num, den } = balance.famine.productionMultiplier;
    expect(num).toBeLessThan(den);
  });

  it('o reembolso de cancelamento não passa do que foi pago', () => {
    const { num, den } = balance.construction.cancelRefund;
    expect(num).toBeLessThanOrEqual(den);
  });

  it('são duas filas de obras, e a segunda abre com o Salão no nível 4 (GDD §6.1 e §6.3)', () => {
    const { queues, secondQueueTownHallLevel } = balance.construction;
    expect(queues).toBe(2);
    expect(secondQueueTownHallLevel).toBe(4);
    // O nível que abre a fila é um nível a que o Salão chega depois de nascer.
    expect(secondQueueTownHallLevel).toBeGreaterThan(buildings.townHall.initialLevel);
    expect(secondQueueTownHallLevel).toBeLessThanOrEqual(buildings.townHall.maxLevel);
  });

  it('o schema recusa uma terceira fila, que não teria regra de abertura', () => {
    const withQueues = (queues: number) =>
      BalanceSchema.safeParse({
        ...balance,
        construction: { ...balance.construction, queues },
      }).success;
    expect(withQueues(1)).toBe(true);
    expect(withQueues(2)).toBe(true);
    expect(withQueues(3)).toBe(false);
    expect(withQueues(0)).toBe(false);
  });
});

describe('ofícios (GDD §5.4)', () => {
  const { craft } = balance;
  const withCraft = (change: Partial<typeof craft>) =>
    BalanceSchema.safeParse({ ...balance, craft: { ...craft, ...change } }).success;

  it('quem troca de ofício produz metade por um dia de jogo (ADR 0013, decisões 1 e 13)', () => {
    expect(craft.adaptationMultiplier).toEqual({ num: 1, den: 2 });
    expect(craft.adaptationMs).toBe(balance.calendar.dayMs);
  });

  it('em todo ritmo oferecido a adaptação dura um número inteiro de minutos reais', () => {
    // É o prazo que a tela anuncia antes da troca: "produz metade por 40 min".
    for (const pace of balance.paces) {
      expect((craft.adaptationMs / pace.timeScale) % 60_000, pace.label).toBe(0);
    }
  });

  it('a experiência vai de 0 a 100: +4 por dia ocupado, −8 por dia vazio, mestria de +30%', () => {
    expect(craft.experiencePerDay).toBe(4);
    expect(craft.experienceLossPerDay).toBe(8);
    expect(craft.maxExperience).toBe(100);
    expect(craft.masteryBonus).toEqual({ num: 3, den: 10 });
    // Perder é mais rápido que ganhar: largar um ofício custa mais do que um dia de volta.
    expect(craft.experienceLossPerDay).toBeGreaterThan(craft.experiencePerDay);
    // O máximo se alcança em um número inteiro de dias, sem sobra cortada no último.
    expect(craft.maxExperience % craft.experiencePerDay).toBe(0);
  });

  it('ocupado é um trabalhador por nível do edifício; não há limite de postos', () => {
    expect(craft.occupiedWorkersPerLevel).toBe(1);
    expect(Object.keys(craft)).not.toContain('maxWorkers');
  });

  it('o schema recusa adaptação que rende mais que o ofício, prazo zero e experiência parada', () => {
    expect(withCraft({})).toBe(true);
    expect(withCraft({ adaptationMultiplier: { num: 1, den: 1 } })).toBe(true);
    expect(withCraft({ adaptationMultiplier: { num: 3, den: 2 } })).toBe(false);
    expect(withCraft({ adaptationMultiplier: { num: 0, den: 2 } })).toBe(false);
    expect(withCraft({ adaptationMs: 0 })).toBe(false);
    expect(withCraft({ experiencePerDay: 0 })).toBe(false);
    expect(withCraft({ experienceLossPerDay: -8 })).toBe(false);
    expect(withCraft({ maxExperience: 0 })).toBe(false);
    expect(withCraft({ occupiedWorkersPerLevel: 0 })).toBe(false);
    const withoutCraft = Object.fromEntries(
      Object.entries(balance).filter(([key]) => key !== 'craft'),
    );
    expect(BalanceSchema.safeParse(withoutCraft).success).toBe(false);
  });
});

describe('moral (GDD §5.6 e §5.7)', () => {
  const { morale } = balance;
  const withMorale = (change: Partial<typeof morale>) =>
    BalanceSchema.safeParse({ ...balance, morale: { ...morale, ...change } }).success;
  const top = morale.bands[morale.bands.length - 1]?.max ?? 0;

  it('os termos são os do ADR 0013, decisão 19', () => {
    expect(morale.base).toBe(50);
    expect(morale.foodReserve).toEqual({ coverMs: 24 * 3_600_000, bonus: 10 });
    expect(morale.famine).toBe(-20);
    expect(morale.faminePerDay).toBe(-2);
    expect(morale.housingFull).toBe(-10);
    expect(morale.cold).toBe(-20);
    expect(MORALE_TERM_IDS).toEqual([
      'base',
      'foodReserve',
      'famine',
      'famineDays',
      'housingFull',
      'cold',
      'tavern',
      'devout',
      'chapel',
      'effect',
    ]);
  });

  it('o fator na produção é (150 + moral) / 200: × 0,75 no zero, × 1 na base e × 1,25 no máximo', () => {
    const { base, perPoint } = morale.multiplier;
    const factor = (value: number) =>
      (base.num * perPoint.den + perPoint.num * value * base.den) / (base.den * perPoint.den);
    expect(factor(0)).toBe(0.75);
    expect(factor(morale.base)).toBe(1);
    expect(factor(top)).toBe(1.25);
    expect(factor(68)).toBe((150 + 68) / 200);
  });

  it('as faixas são as quatro do GDD e cobrem de 0 a 100 sem buraco', () => {
    expect(morale.bands).toEqual([
      { id: 'desperate', max: 24, label: 'Desesperado' },
      { id: 'restless', max: 49, label: 'Inquieto' },
      { id: 'content', max: 74, label: 'Contente' },
      { id: 'proud', max: 100, label: 'Orgulhoso' },
    ]);
    expect(morale.bands.map((band) => band.id)).toEqual([...MORALE_BAND_IDS]);
    expect(top).toBe(100);
    // A base é "Contente": um feudo sem nada de bom nem de ruim não tem do que reclamar.
    expect(morale.bands.find((band) => morale.base <= band.max)?.id).toBe('content');
  });

  it('colono com 80 ou mais, partida com 25 ou menos, as duas com 20% de chance por virada', () => {
    expect(morale.arrival).toEqual({ minMorale: 80, chance: { num: 1, den: 5 } });
    expect(morale.departure).toEqual({ maxMorale: 25, chance: { num: 1, den: 5 } });
    // Nenhuma moral faz as duas coisas no mesmo dia.
    expect(morale.departure.maxMorale).toBeLessThan(morale.arrival.minMorale);
  });

  it('a fome longa faz desertar depois de 12 h reais, um aldeão a cada 2 h reais, e o piso é de 3 aldeões', () => {
    expect(morale.famineDesertionAfterRealMs).toBe(12 * 3_600_000);
    expect(morale.famineDesertionEveryRealMs).toBe(2 * 3_600_000);
    expect(morale.populationFloor).toBe(3);
    // O feudo nasce acima do piso: a proteção não é o estado inicial.
    expect(balance.initial.villagers).toBeGreaterThan(morale.populationFloor);
    // Só Camponês fica de fora da deserção (GDD §12.1).
    expect(DIFFICULTY_IDS.filter((id) => !balance.difficulties[id].famineDesertion)).toEqual([
      'peasant',
    ]);
  });

  it('a fome que reabre menos de 2 h reais depois de acabar é a mesma fome', () => {
    expect(morale.famineResumeWithinRealMs).toBe(2 * 3_600_000);
  });

  it('a reserva de comida é um número inteiro de dias de jogo, e em todo ritmo um número inteiro de minutos reais', () => {
    // A moral só muda na virada do dia: um prazo que não fecha em dias valeria o dia seguinte.
    const ms = morale.foodReserve.coverMs;
    expect(ms % balance.calendar.dayMs).toBe(0);
    for (const pace of balance.paces) {
      expect((ms / pace.timeScale) % 60_000, pace.label).toBe(0);
    }
  });

  it('os prazos de tempo real da deserção viram um número inteiro de ms de jogo em todo ritmo oferecido', () => {
    const { dayMs } = balance.calendar;
    const realMs = [
      morale.famineDesertionAfterRealMs,
      morale.famineDesertionEveryRealMs,
      morale.famineResumeWithinRealMs,
    ];
    for (const pace of balance.paces) {
      for (const ms of realMs) {
        expect(Number.isInteger(ms * pace.timeScale), pace.label).toBe(true);
      }
    }
    // A conta que o autor fez (ADR 0016, item 2): um aldeão a cada três viradas de dia no
    // Rápido, um por virada no Normal e dois por virada no Tranquilo.
    const turnsPerDeserter = (timeScale: number) =>
      (morale.famineDesertionEveryRealMs * timeScale) / dayMs;
    expect(balance.paces.map((pace) => [pace.timeScale, turnsPerDeserter(pace.timeScale)])).toEqual(
      [
        [3, 3],
        [1, 1],
        [0.5, 0.5],
      ],
    );
  });

  it('no piso, com a pior produção possível, a Fazenda ainda alimenta o feudo: há caminho de volta', () => {
    // Inverno, fome, frio, moral zero, nível 1 e nenhuma experiência: é o fundo do poço. Se
    // três lavradores adaptados não rendessem mais do que três bocas comem, o feudo
    // empobrecido não teria saída (roadmap V2C-T4.6).
    const { base } = morale.multiplier;
    const worst = balance.calendar.seasons.reduce(
      (lowest, season) => {
        const { num, den } = season.effects.production.food;
        return num * lowest.den < lowest.num * den ? { num, den } : lowest;
      },
      { num: 1, den: 1 },
    );
    const famine = balance.famine.productionMultiplier;
    const cold = balance.winter.cold.productionMultiplier;
    const perWorker =
      (balance.production.perWorkerPerHour.farm * worst.num * famine.num * cold.num * base.num) /
      (worst.den * famine.den * cold.den * base.den);
    expect(perWorker).toBeGreaterThan(balance.consumption.foodPerVillagerPerHour);
  });

  it('o schema recusa termo com o sinal trocado, faixas fora de ordem e chance acima de 1', () => {
    expect(withMorale({})).toBe(true);
    expect(withMorale({ famine: 20 })).toBe(false);
    expect(withMorale({ faminePerDay: 0 })).toBe(false);
    expect(withMorale({ housingFull: 10 })).toBe(false);
    expect(withMorale({ cold: 0 })).toBe(false);
    expect(withMorale({ foodReserve: { coverMs: 0, bonus: 10 } })).toBe(false);
    expect(withMorale({ foodReserve: { coverMs: 3_600_000, bonus: -10 } })).toBe(false);
    expect(withMorale({ bands: morale.bands.slice(1) })).toBe(false);
    expect(withMorale({ bands: [...morale.bands].reverse() })).toBe(false);
    expect(withMorale({ bands: morale.bands.map((band) => ({ ...band, max: 50 })) })).toBe(false);
    expect(withMorale({ base: 101 })).toBe(false);
    expect(withMorale({ arrival: { minMorale: 80, chance: { num: 6, den: 5 } } })).toBe(false);
    expect(withMorale({ departure: { maxMorale: 80, chance: { num: 1, den: 5 } } })).toBe(false);
    expect(withMorale({ populationFloor: 0 })).toBe(false);
    expect(withMorale({ famineDesertionAfterRealMs: 0 })).toBe(false);
    expect(withMorale({ famineDesertionEveryRealMs: 0 })).toBe(false);
    expect(withMorale({ famineResumeWithinRealMs: 0 })).toBe(false);
    // O nome antigo, em tempo de jogo, já não existe.
    const stale: object = { famineDesertionAfterMs: 12 * 3_600_000 };
    expect(withMorale(stale)).toBe(false);
    const withoutMorale = Object.fromEntries(
      Object.entries(balance).filter(([key]) => key !== 'morale'),
    );
    expect(BalanceSchema.safeParse(withoutMorale).success).toBe(false);
  });
});

describe('objetivos', () => {
  it('têm ids únicos e condições conhecidas', () => {
    const ids = objectives.map((objective) => objective.id);
    expect(new Set(ids).size).toBe(ids.length);
    const known: readonly string[] = OBJECTIVE_CONDITION_TYPES;
    for (const objective of objectives) {
      expect(known).toContain(objective.condition.type);
    }
  });

  it('os dez da v0.2 saem nesta ordem, e os ids de 1 a 4 são os da v0.1', () => {
    // O id fica gravado em cada partida (`objectives.active` e `completed`): nunca se troca.
    expect(objectives.slice(0, 16).map((objective) => objective.id)).toEqual([
      'allocateFarmers',
      'upgradeHousing',
      'recruitVillagers',
      'townHallLevel2',
      'buildWatchtower',
      'answerFirstCard',
      'buildGranaryOrWarehouse',
      'planAutoStart',
      'buildPalisade',
      'surviveWinterWithoutCold',
      'welcomeFirstHero',
      'buildGuild',
      'sendPatrol',
      'sellSurplus',
      'chooseAtCrossroads',
      'exploreRuins',
    ]);
  });

  it('são 21, e os dez primeiros têm os ids de antes (v0.3, V3F-T2)', () => {
    expect(objectives).toHaveLength(21);
    expect(objectives.slice(0, 10).map((objective) => objective.id)).toEqual([
      'allocateFarmers',
      'upgradeHousing',
      'recruitVillagers',
      'townHallLevel2',
      'buildWatchtower',
      'answerFirstCard',
      'buildGranaryOrWarehouse',
      'planAutoStart',
      'buildPalisade',
      'surviveWinterWithoutCold',
    ]);
    expect(new Set(objectives.map((objective) => objective.id)).size).toBe(21);
  });

  it('os da v0.3: condições, prêmios em item e destinos que o conteúdo conhece', () => {
    const find = (id: string) => objectives.find((objective) => objective.id === id);
    expect(find('welcomeFirstHero')?.condition).toEqual({ type: 'heroCount', count: 1 });
    expect(find('buildGuild')?.condition).toEqual({
      type: 'buildingLevel',
      building: 'guild',
      level: 1,
    });
    expect(find('sendPatrol')?.condition).toEqual({
      type: 'expeditionSent',
      model: 'patrol',
      count: 1,
    });
    expect(find('sellSurplus')?.condition).toEqual({
      type: 'tradeDone',
      direction: 'sell',
      count: 1,
    });
    expect(find('chooseAtCrossroads')?.condition).toEqual({ type: 'crossroadsChosen', count: 1 });
    expect(find('exploreRuins')?.condition).toEqual({
      type: 'expeditionCompleted',
      model: 'ruins',
      count: 1,
    });
    expect(find('welcomeFirstHero')?.item).toBe('huntingSpear');
    expect(find('exploreRuins')?.item).toBe('ashBow');
    expect(items.huntingSpear.rarity).toBe('common');
    expect(items.ashBow.rarity).toBe('uncommon');
    expect(find('chooseAtCrossroads')?.morale).toMatchObject({ amount: 10, durationDays: 1 });
    const modelIds = expeditionModels.map((model) => model.id);
    for (const { condition } of objectives) {
      if (condition.type === 'expeditionSent' || condition.type === 'expeditionCompleted') {
        expect(modelIds).toContain(condition.model);
      }
    }
  });

  it('os cinco da v0.4 seguem o GDD §12.2 e não incluem sazonais (ADR 0020, decisão 24)', () => {
    expect(objectives.slice(16)).toMatchObject([
      {
        id: 'townHallLevel4',
        condition: { type: 'buildingLevel', building: 'townHall', level: 4 },
        reward: {},
      },
      {
        id: 'trainTenSoldiers',
        condition: { type: 'soldiersTrained', count: 10 },
        reward: {},
        weapons: 1,
      },
      { id: 'saveDefenseFormation', condition: { type: 'formationSaved' }, reward: {}, omen: true },
      {
        id: 'simulateFirstBattle',
        condition: { type: 'battleSimulated', count: 1 },
        reward: { gold: 20 },
      },
      {
        id: 'repelFirstRaid',
        condition: { type: 'raidRepelled', count: 1 },
        reward: {},
        commanderXp: 20,
      },
    ]);
    const unlock = objectives[16]!;
    for (const id of ['barracks', 'smithy'] as const) {
      expect(buildings[id].requires.townHall).toBe(4);
      expect(unlock.rewardText).toContain(buildings[id].label);
    }
  });

  it('as recompensas dos primeiros dezesseis continuam as do GDD §12.2', () => {
    expect(objectives.slice(0, 16).map((objective) => objective.reward)).toEqual([
      { gold: 20 },
      { wood: 30 },
      { food: 40 },
      { gold: 50 },
      { stone: 40 },
      {},
      { wood: 60 },
      { gold: 30 },
      { wood: 100 },
      {},
      {},
      { stone: 60 },
      { gold: 50 },
      { wood: 40 },
      {},
      {},
    ]);
    expect(objectives.slice(0, 16).map((objective) => objective.rewardText)).toEqual([
      undefined,
      undefined,
      undefined,
      'desbloqueia o Celeiro, o Armazém e a Torre de Vigia',
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(
      Object.fromEntries(
        objectives.flatMap(({ id, morale }) =>
          morale === undefined ? [] : [[id, [morale.amount, morale.durationDays]]],
        ),
      ),
    ).toEqual({
      answerFirstCard: [10, 1],
      surviveWinterWithoutCold: [15, 1],
      chooseAtCrossroads: [10, 1],
    });
  });

  it('as condições da v0.2: a Torre, a carta, um dos depósitos, a obra automática, a Paliçada e o inverno', () => {
    const condition = (id: string) =>
      objectives.find((objective) => objective.id === id)?.condition;
    expect(condition('buildWatchtower')).toEqual({
      type: 'buildingLevel',
      building: 'watchtower',
      level: 1,
    });
    expect(condition('answerFirstCard')).toEqual({ type: 'cardAnswered', count: 1 });
    expect(condition('buildGranaryOrWarehouse')).toEqual({
      type: 'anyBuildingLevel',
      buildings: ['granary', 'warehouse'],
      level: 1,
    });
    expect(condition('planAutoStart')).toEqual({ type: 'plannedAutoStart' });
    expect(condition('buildPalisade')).toEqual({
      type: 'buildingLevel',
      building: 'palisade',
      level: 1,
    });
    expect(condition('surviveWinterWithoutCold')).toEqual({
      type: 'seasonSurvived',
      season: 'winter',
      count: 1,
    });
  });

  it('o objetivo do inverno é o da estação que queima lenha: só nela o feudo passa frio', () => {
    const burning = balance.calendar.seasons
      .filter((season) => season.effects.firewoodPerVillagerPerHour.num > 0)
      .map((season) => season.id);
    expect(burning).toEqual(['winter']);
  });

  it('nenhum objetivo pede edifício que o feudo não possa erguer', () => {
    for (const { id, condition } of objectives) {
      const asked =
        condition.type === 'anyBuildingLevel'
          ? condition.buildings.map((building) => ({ building, level: condition.level }))
          : condition.type === 'buildingLevel'
            ? [{ building: condition.building, level: condition.level }]
            : [];
      for (const { building, level } of asked) {
        expect(level, id).toBeLessThanOrEqual(buildings[building].maxLevel);
        expect(level, id).toBeGreaterThan(buildings[building].initialLevel);
      }
    }
  });

  it('todo objetivo traz a ação, o porquê e a recompensa', () => {
    for (const objective of objectives) {
      // O título é a ordem, no imperativo e sem ponto; o porquê é uma frase curta.
      expect(objective.title, objective.id).toMatch(/^\p{Lu}\p{Ll}+ .*[^.]$/u);
      expect(objective.hint, objective.id).toMatch(/^\p{Lu}.*\.$/u);
      expect(objective.hint.length, objective.id).toBeLessThanOrEqual(90);
    }
  });

  it('o objetivo 4 promete o que o Salão no nível 2 libera e credita 50 de ouro (ADR 0016, item 7)', () => {
    const fourth = objectives.find((objective) => objective.id === 'townHallLevel2');
    expect(fourth?.condition).toEqual({ type: 'buildingLevel', building: 'townHall', level: 2 });
    expect(fourth?.reward).toEqual({ gold: 50 });
    const unlocked = BUILDING_IDS.filter((id) => buildings[id].requires.townHall === 2);
    expect(unlocked).toEqual(['granary', 'warehouse', 'watchtower']);
    for (const id of unlocked) {
      expect(fourth?.rewardText).toContain(`${buildings[id].article} ${buildings[id].label}`);
    }
  });

  it('o schema recusa objetivo sem recompensa e texto de recompensa que não cabe na frase', () => {
    const [first] = objectives;
    if (first === undefined) {
      throw new Error('O conteúdo não tem objetivos.');
    }
    const parse = (changed: object) =>
      ObjectivesSchema.safeParse([{ ...first, ...changed }]).success;
    expect(parse({})).toBe(true);
    expect(parse({ reward: {} })).toBe(false);
    expect(parse({ reward: {}, rewardText: 'desbloqueia o Celeiro' })).toBe(true);
    expect(parse({ rewardText: 'Desbloqueia o Celeiro' })).toBe(false);
    expect(parse({ rewardText: 'desbloqueia o Celeiro.' })).toBe(false);
    expect(parse({ reward: { gold: 0 } })).toBe(false);
  });

  it('o schema aceita a recompensa em moral e recusa a que tira moral, a sem prazo e a sem nome', () => {
    const [first] = objectives;
    if (first === undefined) {
      throw new Error('O conteúdo não tem objetivos.');
    }
    const morale = { amount: 10, durationDays: 1, label: 'Inverno sem frio' };
    const parse = (changed: object) =>
      ObjectivesSchema.safeParse([{ ...first, reward: {}, ...changed }]).success;
    expect(parse({ morale })).toBe(true);
    expect(parse({ morale, reward: { gold: 20 } })).toBe(true);
    expect(parse({ morale: { ...morale, amount: -10 } })).toBe(false);
    expect(parse({ morale: { ...morale, amount: 0 } })).toBe(false);
    expect(parse({ morale: { ...morale, durationDays: 0 } })).toBe(false);
    expect(parse({ morale: { ...morale, label: '' } })).toBe(false);
    expect(parse({ morale: { ...morale, label: 'Inverno sem frio.' } })).toBe(false);
    expect(parse({ morale: { amount: 10, durationDays: 1 } })).toBe(false);
  });

  it('o schema recusa id repetido, título com ponto e porquê sem ponto', () => {
    const [first, second] = objectives;
    if (first === undefined || second === undefined) {
      throw new Error('O conteúdo não tem dois objetivos.');
    }
    expect(ObjectivesSchema.safeParse([first, second]).success).toBe(true);
    expect(ObjectivesSchema.safeParse([first, { ...second, id: first.id }]).success).toBe(false);
    expect(ObjectivesSchema.safeParse([{ ...first, title: `${first.title}.` }]).success).toBe(
      false,
    );
    expect(ObjectivesSchema.safeParse([{ ...first, hint: 'comida mantém o resto' }]).success).toBe(
      false,
    );
    const morale = { amount: 10, durationDays: 1, label: 'Inverno sem frio' };
    expect(
      ObjectivesSchema.safeParse([
        { ...first, morale },
        { ...second, morale },
      ]).success,
    ).toBe(false);
  });

  it('o schema confere cada condição nova', () => {
    const [first] = objectives;
    if (first === undefined) {
      throw new Error('O conteúdo não tem objetivos.');
    }
    const parse = (condition: object) =>
      ObjectivesSchema.safeParse([{ ...first, condition }]).success;
    expect(parse({ type: 'anyBuildingLevel', buildings: ['granary', 'warehouse'], level: 1 })).toBe(
      true,
    );
    expect(parse({ type: 'anyBuildingLevel', buildings: ['granary'], level: 1 })).toBe(false);
    expect(parse({ type: 'anyBuildingLevel', buildings: ['granary', 'granary'], level: 1 })).toBe(
      false,
    );
    expect(parse({ type: 'anyBuildingLevel', buildings: ['granary', 'stable'], level: 1 })).toBe(
      false,
    );
    expect(parse({ type: 'anyBuildingLevel', buildings: ['granary', 'warehouse'], level: 0 })).toBe(
      false,
    );
    expect(parse({ type: 'cardAnswered', count: 1 })).toBe(true);
    expect(parse({ type: 'cardAnswered', count: 0 })).toBe(false);
    expect(parse({ type: 'cardAnswered' })).toBe(false);
    expect(parse({ type: 'plannedAutoStart' })).toBe(true);
    expect(parse({ type: 'plannedAutoStart', count: 1 })).toBe(false);
    expect(parse({ type: 'seasonSurvived', season: 'winter', count: 1 })).toBe(true);
    expect(parse({ type: 'seasonSurvived', season: 'monsoon', count: 1 })).toBe(false);
    expect(parse({ type: 'seasonSurvived', season: 'winter' })).toBe(false);
    // A condição antiga de contratação não existe; treino entra com os objetivos da v0.4.
    expect(parse({ type: 'heroHired' })).toBe(false);
    expect(parse({ type: 'soldiersTrained', count: 10 })).toBe(true);
    expect(parse({ type: 'soldiersTrained', count: 0 })).toBe(false);
  });
});

describe('Crônica', () => {
  it('todo tipo de evento tem modelo de frase', () => {
    expect(Object.keys(chronicleTemplates).sort()).toEqual([...EVENT_TYPES].sort());
    for (const type of EVENT_TYPES) {
      expect(chronicleTemplates[type].trim()).not.toBe('');
    }
  });

  it('a obra que ergue um edifício do zero tem frases próprias, sem nível', () => {
    expect(FoundingTemplatesSchema.safeParse(foundingTemplates).error).toBeUndefined();
    expect(Object.keys(foundingTemplates)).toEqual([
      'constructionStarted',
      'constructionAutoStarted',
      'constructionCancelled',
    ]);
    for (const [type, template] of Object.entries(foundingTemplates)) {
      expect(EVENT_TYPES, type).toContain(type);
      expect(template, type).toContain('{edificio}');
      expect(template, type).not.toContain('{nivel}');
      expect(template, type).not.toBe(chronicleTemplates[type as keyof typeof foundingTemplates]);
    }
    expect(chronicleTemplates.buildingFounded).toContain('{edificio}');
    expect(chronicleTemplates.buildingFounded).not.toContain('{nivel}');
  });

  it('a recompensa cortada no limite do depósito tem frase própria, com o que foi ao chão', () => {
    expect(CutRewardTemplatesSchema.safeParse(cutRewardTemplates).error).toBeUndefined();
    expect(Object.keys(cutRewardTemplates)).toEqual(['objectiveCompleted']);
    const template = cutRewardTemplates.objectiveCompleted;
    // É a linha de sempre, e mais uma frase: a recompensa prometida continua lá.
    expect(template.startsWith(chronicleTemplates.objectiveCompleted)).toBe(true);
    expect(template).toContain('{recompensa}');
    // A lista entra depois dos dois pontos, como no fecho do dia: não depende de quanto nem de quê.
    expect(template.endsWith(': {perda}.')).toBe(true);
  });

  it('a obra que começa sozinha diz que ninguém a mandou começar, e não repete a frase da ordem', () => {
    for (const template of [
      chronicleTemplates.constructionAutoStarted,
      foundingTemplates.constructionAutoStarted,
    ]) {
      expect(template).toContain('sozinhos');
      expect(template).toContain('com as reservas cheias');
      expect(template).toContain('{edificio}');
    }
    expect(chronicleTemplates.constructionAutoStarted).toContain('{nivel}');
    expect(chronicleTemplates.constructionAutoStarted).not.toBe(
      chronicleTemplates.constructionStarted,
    );
    expect(foundingTemplates.constructionAutoStarted).not.toBe(
      foundingTemplates.constructionStarted,
    );
  });

  it('o depósito cheio diz qual e de quê; o desperdício do dia diz quanto foi ao chão', () => {
    expect(chronicleTemplates.storageFilled).toContain('{deposito}');
    expect(chronicleTemplates.storageFilled).toContain('{recurso}');
    expect(chronicleTemplates.storageFilled).toContain('se perde');
    expect(chronicleTemplates.storageWasted).toContain('{perda}');
    // A frase não depende de quantos recursos nem de quanto: a lista entra depois dos dois pontos.
    expect(chronicleTemplates.storageWasted.endsWith(': {perda}.')).toBe(true);
  });

  it('o frio tem voz própria: não soa como a fome', () => {
    expect(EVENT_TYPES).toContain('coldStarted');
    expect(EVENT_TYPES).toContain('coldEnded');
    expect(chronicleTemplates.coldStarted).toContain('lenha');
    expect(chronicleTemplates.coldStarted).toContain('frio');
    expect(chronicleTemplates.coldStarted).not.toMatch(/fome|despensas|pão/);
    expect(chronicleTemplates.coldEnded).not.toMatch(/fome|despensas|pão/);
    expect(chronicleTemplates.coldStarted).not.toBe(chronicleTemplates.famineStarted);
  });

  it('o fim do frio diz por que ele passou: a lenha voltou ou a estação virou', () => {
    expect(chronicleTemplates.coldEnded).toContain('{alivio}');
    expect(Object.keys(coldReliefs)).toEqual(['firewood', 'thaw']);
    for (const relief of Object.values(coldReliefs)) {
      expect(relief.trim()).not.toBe('');
      // Entra no meio da frase: sem maiúscula e sem ponto.
      expect(relief).toBe(relief.toLowerCase());
      expect(relief).not.toMatch(/[.{}]/);
    }
    expect(coldReliefs.firewood).not.toBe(coldReliefs.thaw);
  });

  it('o ofício dominado diz quem o domina e o que se diz deles, um ofício de cada vez', () => {
    expect(EVENT_TYPES).toContain('craftMastered');
    expect(chronicleTemplates.craftMastered).toContain('{artifices}');
    expect(chronicleTemplates.craftMastered).toContain('{feito}');
    expect(chronicleTemplates.craftMastered).toContain('{feudo}');
    expect(CraftGuildsSchema.safeParse(craftGuilds).error).toBeUndefined();
    expect(Object.keys(craftGuilds)).toEqual([...PRODUCTION_BUILDING_IDS]);
    const guilds = Object.values(craftGuilds);
    expect(new Set(guilds.map((guild) => guild.artisans)).size).toBe(guilds.length);
    expect(new Set(guilds.map((guild) => guild.feat)).size).toBe(guilds.length);
    // "Os pedreiros" já são os da obra: quem tira pedra tem outro nome.
    expect(guilds.map((guild) => guild.artisans)).not.toContain('os pedreiros');
    // As frases entram no meio de outra: o schema recusa maiúscula, ponto e marcador.
    const broken = (guild: { artisans: string; feat: string }) =>
      CraftGuildsSchema.safeParse({ ...craftGuilds, farm: { artisan: 'um lavrador', ...guild } })
        .success;
    expect(broken({ artisans: 'os lavradores', feat: 'colhem bem' })).toBe(true);
    expect(broken({ artisans: 'Os lavradores', feat: 'colhem bem' })).toBe(false);
    expect(broken({ artisans: 'os lavradores', feat: 'colhem bem.' })).toBe(false);
    expect(broken({ artisans: 'os lavradores', feat: 'colhem em {feudo}' })).toBe(false);
    const missing = Object.fromEntries(
      Object.entries(craftGuilds).filter(([building]) => building !== 'farm'),
    );
    expect(CraftGuildsSchema.safeParse(missing).success).toBe(false);
  });

  it('a mudança de faixa da moral tem uma frase por faixa e por sentido, com sabor', () => {
    expect(EVENT_TYPES).toContain('moraleBandChanged');
    expect(MoraleBandTemplatesSchema.safeParse(moraleBandTemplates).error).toBeUndefined();
    expect(Object.keys(moraleBandTemplates)).toEqual([...MORALE_BAND_IDS]);
    const lowest = MORALE_BAND_IDS[0];
    const highest = MORALE_BAND_IDS[MORALE_BAND_IDS.length - 1];
    const phrases: string[] = [];
    for (const id of MORALE_BAND_IDS) {
      const { rose, fell } = moraleBandTemplates[id];
      // Ninguém sobe até a faixa mais baixa nem desce até a mais alta.
      expect(rose === undefined, id).toBe(id === lowest);
      expect(fell === undefined, id).toBe(id === highest);
      for (const phrase of [rose, fell]) {
        if (phrase !== undefined) {
          phrases.push(phrase);
          expect(phrase, id).toContain('{feudo}');
          expect(phrase.startsWith('No {dia}º dia {daEstacao}, '), id).toBe(true);
          // Nenhuma soa a planilha: a moral não aparece em número.
          expect(phrase, id).not.toMatch(/\d|moral|faixa/i);
        }
      }
    }
    expect(new Set(phrases).size).toBe(phrases.length);
    expect(moraleBandTemplates.restless.fell).toContain('o povo de {feudo} anda inquieto');
    // A frase de reserva diz a faixa em minúscula, no meio da frase.
    expect(chronicleTemplates.moraleBandChanged).toContain('{moral}');
    expect(
      MoraleBandTemplatesSchema.safeParse({
        ...moraleBandTemplates,
        proud: { rose: 'O povo de {reino} canta.' },
      }).success,
    ).toBe(false);
  });

  it('quem chega e quem parte: o colono, a partida e a deserção dizem o porquê e quantos ficam', () => {
    for (const type of ['villagerArrived', 'villagerLeft', 'villagerDeserted'] as const) {
      expect(EVENT_TYPES).toContain(type);
      expect(chronicleTemplates[type]).toContain('{quantidade}');
      expect(chronicleTemplates[type]).toContain('{feudo}');
    }
    expect(chronicleTemplates.villagerArrived).toContain('fama de {feudo}');
    expect(chronicleTemplates.villagerArrived).toContain('colono');
    // Quem parte tem ofício (ou não tem nenhum): a frase diz quem foi.
    expect(chronicleTemplates.villagerLeft).toContain('{aldeao}');
    expect(chronicleTemplates.villagerDeserted).toContain('{aldeao}');
    // A partida é pelo ânimo; a deserção, pela fome. As duas não se confundem.
    expect(chronicleTemplates.villagerLeft).not.toMatch(/fome/);
    expect(chronicleTemplates.villagerDeserted).toContain('fome');
    expect(IdleVillagerSchema.safeParse(idleVillager).success).toBe(true);
    const leavers = [idleVillager, ...Object.values(craftGuilds).map((guild) => guild.artisan)];
    expect(new Set(leavers).size).toBe(leavers.length);
    for (const leaver of leavers) {
      expect(leaver.startsWith('um ')).toBe(true);
    }
  });
});

describe('heróis e soldo (GDD §9.1 e Apêndice D; ADR 0017, decisões 3, 5 e 7)', () => {
  const { heroes } = balance;
  const HOUR = 3_600_000;

  it('são quatro classes, com os seis atributos-base inteiros e positivos do ADR 0017', () => {
    expect(HeroClassesSchema.safeParse(heroClasses).error).toBeUndefined();
    expect(HERO_CLASS_IDS).toEqual(['warrior', 'archer', 'mage', 'cleric']);
    expect(HERO_ATTRIBUTE_IDS).toEqual(['health', 'attack', 'defense', 'speed', 'skill', 'will']);
    expect(heroClasses.warrior.attributes).toEqual({
      health: 120,
      attack: 14,
      defense: 16,
      speed: 8,
      skill: 6,
      will: 8,
    });
    expect(heroClasses.archer.attributes).toEqual({
      health: 90,
      attack: 18,
      defense: 9,
      speed: 14,
      skill: 14,
      will: 8,
    });
    expect(heroClasses.mage.attributes).toEqual({
      health: 70,
      attack: 22,
      defense: 6,
      speed: 9,
      skill: 10,
      will: 16,
    });
    expect(heroClasses.cleric.attributes).toEqual({
      health: 100,
      attack: 9,
      defense: 13,
      speed: 9,
      skill: 8,
      will: 16,
    });
    for (const id of HERO_CLASS_IDS) {
      for (const attribute of HERO_ATTRIBUTE_IDS) {
        const value = heroClasses[id].attributes[attribute];
        expect(Number.isInteger(value) && value > 0, `${id}.${attribute}`).toBe(true);
      }
    }
    expect(new Set(HERO_CLASS_IDS.map((id) => heroClasses[id].label)).size).toBe(4);
    expect(
      HERO_CLASS_IDS.map((id) => [heroClasses[id].label, heroClasses[id].labelFeminine]),
    ).toEqual([
      ['Guerreiro', 'Guerreira'],
      ['Arqueiro', 'Arqueira'],
      ['Mago', 'Maga'],
      ['Clérigo', 'Clériga'],
    ]);
  });

  it('o poder é ataque + defesa + vida ÷ 10, e no nível 1 dá os números do ADR 0017', () => {
    expect(heroes.power).toEqual({
      attack: { num: 1, den: 1 },
      defense: { num: 1, den: 1 },
      health: { num: 1, den: 10 },
    });
    const power = (id: (typeof HERO_CLASS_IDS)[number]) =>
      HERO_ATTRIBUTE_IDS.reduce((sum, attribute) => {
        const weight = heroes.power[attribute];
        return weight === undefined
          ? sum
          : sum + (heroClasses[id].attributes[attribute] * weight.num) / weight.den;
      }, 0);
    expect(HERO_CLASS_IDS.map(power)).toEqual([42, 36, 35, 32]);
  });

  it('são os oito traços do Apêndice D, cada um com nome e uma frase sem números', () => {
    expect(HeroTraitsSchema.safeParse(heroTraits).error).toBeUndefined();
    expect(HERO_TRAIT_IDS).toEqual([
      'brave',
      'prudent',
      'greedy',
      'charismatic',
      'devout',
      'veteran',
      'loyal',
      'tracker',
    ]);
    expect(HERO_TRAIT_IDS.map((id) => heroTraits[id].label)).toEqual([
      'Corajoso',
      'Prudente',
      'Ganancioso',
      'Carismático',
      'Devoto',
      'Veterano',
      'Leal',
      'Rastreador',
    ]);
    // A ficha concorda com o nome de quem a carrega: cada traço tem a forma da heroína, igual
    // à outra quando o adjetivo não flexiona.
    expect(HERO_TRAIT_IDS.map((id) => heroTraits[id].labelFeminine)).toEqual([
      'Corajosa',
      'Prudente',
      'Gananciosa',
      'Carismática',
      'Devota',
      'Veterana',
      'Leal',
      'Rastreadora',
    ]);
    expect(HERO_GENDER_IDS).toEqual(['f', 'm']);
    for (const id of HERO_TRAIT_IDS) {
      // A frase do traço vale para os dois: não diz "ele" nem "ela".
      expect(heroTraits[id].text, id).not.toMatch(/\b(ele|ela|dele|dela)\b/i);
    }
    expect(new Set(HERO_TRAIT_IDS.map((id) => heroTraits[id].text)).size).toBe(8);
    for (const id of HERO_TRAIT_IDS) {
      expect(heroTraits[id].text, id).not.toMatch(/\d|%/);
      // Nada do que é de outra versão: nem comandante, nem maldição, nem tile.
      expect(heroTraits[id].text, id).not.toMatch(/comandante|aura|maldiç|tile|relíquia/i);
    }
  });

  it('só os efeitos que a versão usa: o Leal é o único traço que segura o herói sem soldo', () => {
    const loyal = HERO_TRAIT_IDS.filter((id) => heroTraits[id].effects.loyalInArrears === true);
    expect(loyal).toEqual(['loyal']);
    for (const id of HERO_TRAIT_IDS) {
      const expected: Partial<Record<typeof id, string[]>> = {
        loyal: ['loyalInArrears'],
        charismatic: ['tavernPrice'],
        devout: ['morale'],
        // Os dois traços de Postura das expedições (V3D-T1; ADR 0017, "Os oito traços").
        brave: ['expeditionPower', 'harmWeight'],
        prudent: ['expeditionPower', 'dodgesSetbackIn'],
        // O que o desfecho de um nó faz com o saque e com a revelação (V3D-T2).
        greedy: ['greed'],
        tracker: ['revealsOnSetback'],
      };
      expect(Object.keys(heroTraits[id].effects), id).toEqual(expected[id] ?? []);
    }
    // O Carismático barateia a Taverna em um quinto; o Devoto soma 5 de moral (ADR 0017).
    expect(heroTraits.charismatic.effects.tavernPrice).toEqual({ num: 4, den: 5 });
    expect(heroTraits.devout.effects.morale).toBe(5);
    expect(heroTraits.loyal.text).toContain('soldo');
  });

  it('o schema recusa atributo que falta, atributo zero, traço com número na frase e efeito desconhecido', () => {
    const { warrior } = heroClasses;
    const classes = (attributes: object) =>
      HeroClassesSchema.safeParse({ ...heroClasses, warrior: { ...warrior, attributes } }).success;
    expect(classes(warrior.attributes)).toBe(true);
    expect(classes({ ...warrior.attributes, will: 0 })).toBe(false);
    expect(classes({ ...warrior.attributes, attack: 14.5 })).toBe(false);
    expect(classes({ health: 120, attack: 14, defense: 16, speed: 8, skill: 6 })).toBe(false);
    expect(classes({ ...warrior.attributes, luck: 3 })).toBe(false);
    const traits = (changed: object) =>
      HeroTraitsSchema.safeParse({ ...heroTraits, loyal: { ...heroTraits.loyal, ...changed } })
        .success;
    expect(traits({})).toBe(true);
    expect(traits({ text: 'Rende 10% a mais.' })).toBe(false);
    expect(traits({ text: 'sem maiúscula nem ponto' })).toBe(false);
    expect(traits({ effects: { commanderAura: true } })).toBe(false);
    expect(traits({ effects: { loyalInArrears: false } })).toBe(false);
    const seven = Object.fromEntries(Object.entries(heroTraits).filter(([id]) => id !== 'tracker'));
    expect(HeroTraitsSchema.safeParse(seven).success).toBe(false);
  });

  it('cada atributo tem o nome com que entra na conta do poder, em minúscula', () => {
    expect(HeroAttributesSchema.safeParse(heroAttributes).error).toBeUndefined();
    expect(HERO_ATTRIBUTE_IDS.map((id) => heroAttributes[id].label)).toEqual([
      'vida',
      'ataque',
      'defesa',
      'velocidade',
      'perícia',
      'vontade',
    ]);
    expect(
      HeroAttributesSchema.safeParse({ ...heroAttributes, will: { label: 'Vontade.' } }).success,
    ).toBe(false);
  });

  it('o estado de um herói tem rótulo, inclusive em campanha', () => {
    expect(HeroStatusesSchema.safeParse(heroStatuses).error).toBeUndefined();
    expect(HERO_STATUS_IDS).toEqual([
      'idle',
      'expedition',
      'injured',
      'captured',
      'escort',
      'campaign',
    ]);
    expect(heroStatuses.campaign.label).toBe('Em campanha');
    expect(heroStatuses.escort.label).toBe('Em escolta');
    expect(heroStatuses.injured.label).toBe('Em recuperação');
    expect(heroStatuses.captured.label).toBe('Em cativeiro');
    expect(heroStatuses.idle.label).toBe('No feudo');
    expect(heroStatuses.expedition.label).toBe('Em expedição');
  });

  it('o soldo cresce com o nível: 2 de ouro por hora de jogo no nível 1, 20 no nível 10, número a número; e um herói sozinho começa cabendo no feudo', () => {
    // Resposta do autor de 2026-10-07: "o soldo cresce com o nível do herói".
    expect(heroes.wagePerHourByLevel).toEqual([2, 3, 4, 6, 8, 10, 12, 15, 18, 20]);
    expect(heroes.wagePerHourByLevel).toHaveLength(heroes.maxLevel);
    // A forma recusa a tabela que não sobe, a que não tem um número por nível e o soldo que
    // não é inteiro positivo.
    const accepts = (table: number[]) =>
      BalanceSchema.safeParse({ ...balance, heroes: { ...heroes, wagePerHourByLevel: table } })
        .success;
    expect(accepts([2, 3, 4, 6, 8, 10, 12, 15, 18, 20])).toBe(true);
    expect(accepts([2, 3, 4, 6, 8, 10, 12, 15, 18])).toBe(false);
    expect(accepts([2, 3, 4, 6, 8, 10, 12, 15, 18, 20, 22])).toBe(false);
    expect(accepts([2, 3, 3, 6, 8, 10, 12, 15, 18, 20])).toBe(false);
    expect(accepts([2, 3, 4, 6, 8, 10, 12, 15, 18, 17])).toBe(false);
    expect(accepts([0, 3, 4, 6, 8, 10, 12, 15, 18, 20])).toBe(false);
    expect(accepts([2.5, 3, 4, 6, 8, 10, 12, 15, 18, 20])).toBe(false);
    expect(heroes.limitBase).toBe(1);
    expect(heroes.rosterCap).toBe(12);
    expect(heroes.rosterCap).toBeGreaterThanOrEqual(heroes.limitBase);
    // Os prometidos que ainda não chegaram: poucos, e nunca mais do que a lista inteira.
    expect(heroes.arrivingCap).toBe(4);
    expect(heroes.arrivingCap).toBeLessThanOrEqual(heroes.rosterCap);
    // Um herói com nome é prometido uma vez só (`promiseHero`): cabendo todos na lista dos
    // prometidos, o teto dela nunca tira a recompensa de ninguém.
    expect(Object.keys(namedHeroes).length).toBeLessThanOrEqual(heroes.arrivingCap);
    // Um mineiro de nível 1 paga dois heróis de nível 1: o soldo cabe na economia do começo.
    expect(balance.production.perWorkerPerHour.goldMine).toBe(
      2 * (heroes.wagePerHourByLevel[0] ?? 0),
    );
  });

  it('os prazos do atraso são tempo real: 12 h, 24 h, um a cada 2 h, e a janela de 2 h', () => {
    expect(heroes.arrears).toEqual({
      discontentAfterRealMs: 12 * HOUR,
      leaveAfterRealMs: 24 * HOUR,
      leaveEveryRealMs: 2 * HOUR,
      resumeWithinRealMs: 2 * HOUR,
      discontentFactor: { num: 4, den: 5 },
    });
  });

  it('em todo ritmo oferecido os prazos do atraso viram um número inteiro de ms de jogo', () => {
    const deadlines = Object.entries(heroes.arrears).filter(
      (entry): entry is [string, number] => typeof entry[1] === 'number',
    );
    expect(deadlines).toHaveLength(4);
    for (const { timeScale } of balance.paces) {
      for (const [name, realMs] of deadlines) {
        expect(Number.isInteger(realMs * timeScale), `${name}@${timeScale}`).toBe(true);
      }
    }
  });

  it('nível máximo 10, +8% por nível sem compor, e a tabela de experiência é 100 × n^1,5 para baixo', () => {
    expect(heroes.maxLevel).toBe(10);
    expect(heroes.levelBonus).toEqual({ num: 8, den: 100 });
    expect(heroes.xpToNext).toEqual([100, 282, 519, 800, 1118, 1469, 1852, 2262, 2700]);
    expect(heroes.xpToNext).toHaveLength(heroes.maxLevel - 1);
    heroes.xpToNext.forEach((xp, index) => {
      const level = index + 1;
      // 100 × n^1,5 = 100 × √(n³): o inteiro cujo quadrado não passa de 10.000 × n³.
      expect(xp * xp <= 10_000 * level ** 3, `nível ${level}`).toBe(true);
      expect((xp + 1) * (xp + 1) > 10_000 * level ** 3, `nível ${level}`).toBe(true);
      expect(index === 0 || xp > (heroes.xpToNext[index - 1] ?? 0)).toBe(true);
    });
  });

  it('o schema recusa tabela curta, tabela que desce, Descontente que rende mais e teto abaixo do limite', () => {
    const parse = (changed: object) =>
      BalanceSchema.safeParse({ ...balance, heroes: { ...heroes, ...changed } }).success;
    expect(parse({})).toBe(true);
    expect(parse({ xpToNext: heroes.xpToNext.slice(1) })).toBe(false);
    expect(parse({ xpToNext: [100, 282, 519, 800, 1118, 1469, 1852, 2262, 2262] })).toBe(false);
    expect(parse({ maxLevel: 11 })).toBe(false);
    expect(parse({ wagePerHour: 0 })).toBe(false);
    expect(parse({ wagePerHour: 1.5 })).toBe(false);
    expect(parse({ rosterCap: 0 })).toBe(false);
    expect(parse({ limitBase: heroes.rosterCap + 1 })).toBe(false);
    expect(parse({ power: {} })).toBe(false);
    expect(parse({ power: { luck: { num: 1, den: 1 } } })).toBe(false);
    const arrears = (changed: object) => parse({ arrears: { ...heroes.arrears, ...changed } });
    expect(arrears({ discontentFactor: { num: 6, den: 5 } })).toBe(false);
    expect(arrears({ leaveEveryRealMs: 0 })).toBe(false);
    expect(arrears({ leaveAfterRealMs: 6 * HOUR })).toBe(false);
    expect(arrears({ graceRealMs: HOUR })).toBe(false);
  });

  it('a Crônica tem a frase do atraso que abre e fecha, do Descontente, de quem parte e de quem é dispensado', () => {
    for (const type of [
      'wageArrearsStarted',
      'wageArrearsEnded',
      'heroDiscontent',
      'heroLeft',
      'heroDismissed',
    ] as const) {
      expect(EVENT_TYPES).toContain(type);
      expect(chronicleTemplates[type].startsWith('No {dia}º dia {daEstacao}, '), type).toBe(true);
      expect(chronicleTemplates[type], type).toContain('{feudo}');
      // Nenhuma soa a planilha: o soldo não aparece em número.
      expect(chronicleTemplates[type], type).not.toMatch(/\d/);
    }
    for (const type of ['heroDiscontent', 'heroLeft', 'heroDismissed'] as const) {
      expect(chronicleTemplates[type], type).toContain('{heroi}');
    }
    // O herói que chega por carta: a frase diz quem é e de que classe.
    expect(EVENT_TYPES).toContain('heroJoined');
    expect(chronicleTemplates.heroJoined.startsWith('No {dia}º dia {daEstacao}, ')).toBe(true);
    for (const marker of ['{heroi}', '{classe}', '{feudo}']) {
      expect(chronicleTemplates.heroJoined).toContain(marker);
    }
    expect(CHRONICLE_PLACEHOLDERS).toContain('classe');
    expect(chronicleTemplates.heroLeft).toContain('soldo');
    expect(chronicleTemplates.heroDismissed).not.toContain('soldo');
    expect(WageArrearsReliefsSchema.safeParse(wageArrearsReliefs).error).toBeUndefined();
    expect(Object.keys(wageArrearsReliefs)).toEqual(['paid', 'noHeroes']);
    expect(wageArrearsReliefs.paid).toBe(chronicleTemplates.wageArrearsEnded);
    expect(wageArrearsReliefs.noHeroes).not.toBe(wageArrearsReliefs.paid);
    expect(
      WageArrearsReliefsSchema.safeParse({ ...wageArrearsReliefs, paid: 'Pago em {moeda}.' })
        .success,
    ).toBe(false);
  });
});

describe('Taverna (GDD §5.7, §6.1 e §9.1; ADR 0017, decisões 4, 5 e 10)', () => {
  const { tavern, heroes, calendar, storage, difficulties, construction } = balance;
  const HOUR = 3_600_000;

  it('o edifício: nasce no nível 0, pede o Salão no nível 3, custa 180, 60 e 120, leva 15 min e vai ao nível 5', () => {
    const def = buildings.tavern;
    expect(def.label).toBe('Taverna');
    expect(def.article).toBe('a');
    expect(def.initialLevel).toBe(0);
    expect(def.maxLevel).toBe(5);
    expect(def.requires).toEqual({ townHall: 3 });
    expect(def.baseCost).toEqual({ wood: 180, stone: 60, gold: 120 });
    expect(def.baseDurationMs).toBe(15 * 60_000);
    expect(def.produces).toBeNull();
    // O teto é o do GDD: não há frase de "nesta versão".
    expect(def.maxLevelNote).toBeUndefined();
  });

  it('cada nível vendido da Taverna cabe no depósito nas três dificuldades, com o Armazém que o Salão daquele nível deixa erguer', () => {
    const def = buildings.tavern;
    const { num, den } = construction.costFactor;
    const warehouse = storage.buildings.warehouse;
    if (warehouse === undefined) {
      throw new Error('Falta o Armazém no conteúdo.');
    }
    const costs: Array<Record<string, number>> = [];
    for (let target = 1; target <= def.maxLevel; target += 1) {
      const steps = target - 1;
      // arredondar(base × fator^obras), como o motor.
      const cost = Object.fromEntries(
        Object.entries(def.baseCost).map(([resource, base]) => [
          resource,
          Math.floor((2 * base * num ** steps + den ** steps) / (2 * den ** steps)),
        ]),
      );
      costs.push(cost);
      // O Salão que a obra pede: o do pré-requisito, e nunca mais de um nível abaixo do alvo.
      const townHall = Math.max(
        def.requires.townHall ?? 1,
        target - construction.gateLevelsAboveTownHall,
      );
      expect(townHall, `nível ${target}`).toBeLessThanOrEqual(buildings.townHall.maxLevel);
      // O Armazém que esse Salão deixa erguer, e o que ele guarda.
      const level = Math.min(
        buildings.warehouse.maxLevel,
        townHall + construction.gateLevelsAboveTownHall,
      );
      const stored = warehouse.level1 + warehouse.perLevel * (level - 1);
      for (const id of DIFFICULTY_IDS) {
        const factor = difficulties[id].storageCapacity;
        const cap = Math.floor((stored * factor.num) / factor.den);
        for (const resource of warehouse.resources) {
          expect(cost[resource] ?? 0, `nível ${target}, ${id}, ${resource}`).toBeLessThanOrEqual(
            cap,
          );
        }
      }
    }
    // O ouro não tem depósito: nenhum nível fica preso por ele.
    expect(Object.keys(storage.buildings)).toEqual(['granary', 'warehouse']);
    expect(costs).toEqual([
      { wood: 180, stone: 60, gold: 120 },
      { wood: 288, stone: 96, gold: 192 },
      { wood: 461, stone: 154, gold: 307 },
      { wood: 737, stone: 246, gold: 492 },
      { wood: 1180, stone: 393, gold: 786 },
    ]);
  });

  it('os números são os do ADR 0017: candidatos por nível, rotação de 12 dias de jogo, moral e limite por nível', () => {
    expect(tavern.offersByLevel).toEqual([2, 2, 3, 3, 3]);
    expect(tavern.offersByLevel).toHaveLength(buildings.tavern.maxLevel);
    expect(tavern.rotationMs).toBe(12 * calendar.dayMs);
    expect(tavern.rotationMs).toBe(24 * HOUR);
    expect(tavern.moralePerLevel).toBe(5);
    expect(tavern.heroLimitPerLevel).toBe(1);
    // 1 sem Taverna, 6 no nível 5, e a lista de heróis guarda mais do que isso.
    expect(heroes.limitBase + buildings.tavern.maxLevel * tavern.heroLimitPerLevel).toBe(6);
    expect(heroes.rosterCap).toBeGreaterThanOrEqual(6);
  });

  it('o festival custa 100 de comida e 50 de ouro, dá 15 de moral por 24 h de jogo (12 dias de jogo), um por estação', () => {
    expect(tavern.festival).toEqual({
      cost: { food: 100, gold: 50 },
      morale: 15,
      durationMs: 24 * HOUR,
      moraleLabel: 'Festival na Taverna',
    });
    expect(tavern.festival.durationMs / calendar.dayMs).toBe(12);
    // Cabe em qualquer estação, e a comida do custo cabe na despensa de qualquer dificuldade.
    for (const season of calendar.seasons) {
      expect(season.days * calendar.dayMs, season.id).toBeGreaterThanOrEqual(
        tavern.festival.durationMs,
      );
    }
    for (const id of DIFFICULTY_IDS) {
      const { num, den } = difficulties[id].storageCapacity;
      expect(tavern.festival.cost.food ?? 0, id).toBeLessThanOrEqual(
        (storage.baseCapacity * num) / den,
      );
    }
  });

  it('os dez modelos de candidato são os do ADR 0017, na ordem do sorteio, com peso inteiro e preço de 80 a 300', () => {
    expect(TavernCandidatesSchema.safeParse(tavernCandidates).error).toBeUndefined();
    expect(tavernCandidates.map((entry) => entry.id)).toEqual([...TAVERN_CANDIDATE_IDS]);
    expect(
      tavernCandidates.map(({ id, classId, traits, level, weight, price }) => [
        id,
        classId,
        traits.join('+'),
        level,
        weight,
        price,
      ]),
    ).toEqual([
      ['braveWarrior', 'warrior', 'brave', 1, 5, 110],
      ['steadyWarrior', 'warrior', 'prudent', 1, 4, 120],
      ['veteranWarrior', 'warrior', 'veteran+loyal', 2, 1, 300],
      ['trackerArcher', 'archer', 'tracker', 1, 5, 100],
      ['greedyArcher', 'archer', 'greedy', 1, 4, 80],
      ['veteranArcher', 'archer', 'veteran+prudent', 2, 2, 220],
      ['greedyMage', 'mage', 'greedy', 1, 3, 140],
      ['learnedMage', 'mage', 'prudent+charismatic', 1, 2, 200],
      ['devoutCleric', 'cleric', 'devout', 1, 4, 130],
      ['charismaticCleric', 'cleric', 'charismatic', 1, 3, 160],
    ]);
    expect(tavernCandidates.reduce((sum, entry) => sum + entry.weight, 0)).toBe(33);
    for (const entry of tavernCandidates) {
      expect(Number.isInteger(entry.weight), entry.id).toBe(true);
      expect(entry.price, entry.id).toBeGreaterThanOrEqual(80);
      expect(entry.price, entry.id).toBeLessThanOrEqual(300);
      expect(entry.level, entry.id).toBeLessThanOrEqual(heroes.maxLevel);
      // O Veterano chega um nível acima, escrito no modelo.
      expect(entry.level, entry.id).toBe(entry.traits.includes('veteran') ? 2 : 1);
      // O desconto do Carismático dá um preço inteiro em todo modelo.
      const { num, den } = heroTraits.charismatic.effects.tavernPrice ?? { num: 1, den: 1 };
      expect((entry.price * num) % den, entry.id).toBe(0);
    }
    // A rotação é sem reposição: há mais modelos do que candidatos na maior lista.
    expect(tavernCandidates.length).toBeGreaterThan(Math.max(...tavern.offersByLevel));
  });

  it('as frases do soldo em atraso só têm lacunas conhecidas e nenhum número de regra', () => {
    const known = [
      'quantidade',
      'herois',
      'mina',
      'descontente',
      'partida',
      'passo',
      'corte',
      'heroi',
    ];
    for (const [id, text] of Object.entries(wageArrearsTexts)) {
      for (const [, name] of text.matchAll(/\{([^}]*)\}/g)) {
        expect(known, `${id}: {${name}}`).toContain(name);
      }
      expect(text.replace(/\{[^}]*\}/g, ''), id).not.toMatch(/\d/);
      expect(text, id).toMatch(/\.$/);
    }
    expect(wageArrearsTexts.deadlines).toContain('{descontente}');
    expect(wageArrearsTexts.remedy).toContain('n{mina}');
  });

  it('os nomes dos candidatos são únicos, nenhum é de um herói de carta, e sobram para o feudo mais cheio', () => {
    expect(HeroNamesSchema.safeParse(heroNames).error).toBeUndefined();
    const names = heroNames.map((entry) => entry.name);
    expect(new Set(names).size).toBe(names.length);
    for (const named of Object.values(namedHeroes)) {
      expect(names).not.toContain(named.name);
    }
    // Todo herói vivo, todo prometido e todo candidato com um nome diferente, e ainda sobra um.
    expect(names.length).toBeGreaterThan(
      heroes.rosterCap + heroes.arrivingCap + Math.max(...tavern.offersByLevel),
    );
    expect(heroNames.filter((entry) => entry.gender === 'f')).toHaveLength(names.length / 2);
    expect(HERO_GENDER_IDS).toEqual(['f', 'm']);
  });

  it('o schema recusa nome repetido, modelo fora da ordem, preço fora da faixa e três traços', () => {
    const first = heroNames[0];
    expect(HeroNamesSchema.safeParse([...heroNames, first]).success).toBe(false);
    expect(HeroNamesSchema.safeParse([{ name: 'Edda 2', gender: 'f' }]).success).toBe(false);
    const changed = (index: number, patch: object) =>
      TavernCandidatesSchema.safeParse(
        tavernCandidates.map((entry, at) => (at === index ? { ...entry, ...patch } : entry)),
      ).success;
    expect(changed(0, {})).toBe(true);
    expect(changed(0, { price: 79 })).toBe(false);
    expect(changed(0, { price: 301 })).toBe(false);
    expect(changed(0, { weight: 1.5 })).toBe(false);
    expect(changed(0, { traits: [] })).toBe(false);
    expect(changed(0, { traits: ['brave', 'loyal', 'devout'] })).toBe(false);
    expect(changed(0, { traits: ['brave', 'brave'] })).toBe(false);
    expect(TavernCandidatesSchema.safeParse([...tavernCandidates].reverse()).success).toBe(false);
    expect(TavernCandidatesSchema.safeParse(tavernCandidates.slice(1)).success).toBe(false);
  });

  it('o schema recusa lista de candidatos que desce, festival de meio dia e limite acima do teto da lista', () => {
    const parse = (changed: object) =>
      BalanceSchema.safeParse({ ...balance, tavern: { ...tavern, ...changed } }).success;
    expect(parse({})).toBe(true);
    expect(parse({ offersByLevel: [2, 2, 3, 3, 2] })).toBe(false);
    expect(parse({ offersByLevel: [] })).toBe(false);
    expect(parse({ rotationMs: 0 })).toBe(false);
    expect(parse({ moralePerLevel: 0 })).toBe(false);
    expect(parse({ heroLimitPerLevel: 3 })).toBe(false);
    const festival = (changed: object) => parse({ festival: { ...tavern.festival, ...changed } });
    expect(festival({ durationMs: calendar.dayMs + 1 })).toBe(false);
    // "Um por estação" é regra do motor (`festivalHeldThisSeason`), e não um número: o conteúdo
    // não oferece um campo que o motor ignoraria (revisão da Fase C, M-Q5).
    expect(festival({ perSeason: 1 })).toBe(false);
    expect(Object.keys(tavern.festival)).not.toContain('perSeason');
    expect(festival({ morale: 0 })).toBe(false);
    expect(festival({ cost: {} })).toBe(false);
    expect(festival({ moraleLabel: 'festival.' })).toBe(false);
  });

  it('a Crônica tem a frase da contratação, do festival e do fim dele', () => {
    for (const type of ['heroHired', 'festivalHeld', 'festivalEnded'] as const) {
      expect(EVENT_TYPES).toContain(type);
      expect(chronicleTemplates[type].startsWith('No {dia}º dia {daEstacao}, '), type).toBe(true);
      expect(chronicleTemplates[type], type).toContain('{feudo}');
      expect(chronicleTemplates[type], type).not.toMatch(/\d/);
    }
    for (const marker of ['{heroi}', '{classe}', '{preco}']) {
      expect(chronicleTemplates.heroHired).toContain(marker);
    }
    expect(CHRONICLE_PLACEHOLDERS).toContain('preco');
  });
});

describe('nomes de postos e oferendas no Santuário (V6A-T4/T5)', () => {
  it('fixa os ids, custos, frações, sugestões e frases da Crônica', () => {
    expect(BLESSING_IDS).toEqual(['seed', 'road', 'vigil']);
    expect(offerings.costPerLevel).toEqual({ food: 25, gold: 10 });
    expect(offerings.seed.production).toEqual({ num: 21, den: 20 });
    expect(offerings.road.wage).toEqual({ num: 1, den: 2 });
    expect(offerings.vigil.siegeAttack).toEqual({ num: 21, den: 20 });
    expect(postNames.max).toBe(24);
    expect(postNames.suggestions.length).toBeGreaterThanOrEqual(3);
    const seen = new Set<string>();
    for (const group of postNames.suggestions) {
      expect(group).toHaveLength(3);
      for (const name of group) {
        expect(name).toBe(name.trim().normalize('NFC'));
        expect([...name].length).toBeLessThanOrEqual(postNames.max);
        expect(name).toMatch(/^[\p{L}\p{N} '-]+$/u);
        expect(seen.has(name)).toBe(false);
        seen.add(name);
      }
    }
    expect(EVENT_TYPES).toEqual(
      expect.arrayContaining(['outpostNamed', 'offeringMade', 'blessingEnded']),
    );
    expect(chronicleTemplates.outpostNamed).toContain('{lugar}');
    expect(chronicleTemplates.offeringMade).toContain('{recompensa}');
    expect(chronicleTemplates.blessingEnded).toContain('{recompensa}');
  });
});
