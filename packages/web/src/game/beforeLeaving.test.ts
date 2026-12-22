import type { ViewState } from '@lotg/protocol';
import { describe, expect, it } from 'vitest';

import {
  activeConstruction,
  armyIdleView,
  autumnView,
  caravanView,
  coldView,
  craftsView,
  denClearedView,
  expeditionCrossroadsView,
  expeditionReturningView,
  expeditionTravelingView,
  guildArrearsView,
  FOOD_RUNS_OUT_AHEAD,
  guildPaidView,
  heroCapturedView,
  heroInjuredView,
  impoverishedView,
  initialView,
  marketDayView,
  palisadeRaisedView,
  proudView,
  tavernOpenView,
  queuesView,
  raidAftermathView,
  threatIncomingView,
  threatWatchedView,
  unlockedView,
  winterWith,
  withFoodAhead,
  withoutTheClass,
  withPlanned,
  withWage,
  withQueues,
  withResource,
  withUpgrade,
} from '../test-helpers';
import {
  beforeLeaving,
  defenseCommand,
  type LeavingItem,
  LEAVING_HORIZON_SECONDS,
  leavingItems,
  MAX_LEAVING_ITEMS,
  storageCommand,
} from './beforeLeaving';
import { CROSSROADS_NEAR_SECONDS, sendable } from '../ui/expeditions';

const HOUR = 3600;
type Firewood = NonNullable<ViewState['winter']>['firewood'];

/**
 * Um feudo sem nada a preparar: ninguém livre, comida e depósitos com folga e uma obra planejada
 * que começa sozinha quando a madeira chegar. Cada teste estraga uma coisa só.
 */
const prepared = withPlanned(unlockedView, [
  {
    building: 'farm',
    autoStart: true,
    waiting: { reason: 'resources', text: 'espera 59 de madeira', etaSeconds: 2 * HOUR },
  },
]);

const ids = (items: LeavingItem[]) => items.map((item) => item.id);
const only = (view: ViewState): LeavingItem => {
  const items = beforeLeaving(view);
  expect(ids(items)).toHaveLength(1);
  return items[0] as LeavingItem;
};

describe('antes de partir', () => {
  it('com tudo em ordem, não há o que preparar', () => {
    expect(beforeLeaving(prepared)).toEqual([]);
  });

  describe('comida', () => {
    const hungry = (seconds: number) =>
      withResource(prepared, 'food', {
        perHour: -5,
        depletesInSeconds: seconds,
        fullInSeconds: null,
      });

    it('com a tropa comendo mais do que o campo dá, explica e oferece dispensar', () => {
      const view = hungry(9 * HOUR);
      const text = 'A tropa come 80 por hora, e o campo dá 30.';
      expect(only({ ...view, army: { ...view.army, hungerText: text } })).toMatchObject({
        id: 'food',
        text: `A comida acaba em 9 h: saldo de −5/h. ${text}`,
        command: { id: 'lords.disbandSoldiers', label: 'Dispensar soldados' },
      });
    });

    it('acaba antes de um dia: diz em quanto tempo, o saldo e leva à Fazenda', () => {
      expect(only(hungry(9 * HOUR))).toEqual({
        id: 'food',
        severity: 'warning',
        text: 'A comida acaba em 9 h: saldo de −5/h.',
        command: { id: 'lords.allocateWorkers', arg: 'farm', label: 'Alocar na Fazenda' },
      });
    });

    it('acaba antes de uma ausência comum: é urgente', () => {
      expect(only(hungry(3 * HOUR))).toMatchObject({
        severity: 'danger',
        text: 'A comida acaba em 3 h: saldo de −5/h.',
      });
      expect(only(hungry(8 * HOUR - 1)).severity).toBe('danger');
      expect(only(hungry(8 * HOUR)).severity).toBe('warning');
    });

    it('com um dia ou mais de comida, nada a dizer', () => {
      expect(beforeLeaving(hungry(24 * HOUR))).toEqual([]);
      expect(beforeLeaving(hungry(36 * HOUR))).toEqual([]);
      expect(only(hungry(24 * HOUR - 1)).id).toBe('food');
    });

    it('a fome em andamento é o primeiro item, com o tempo que já dura', () => {
      const [first] = beforeLeaving(impoverishedView);
      expect(first).toEqual({
        id: 'food',
        severity: 'danger',
        text: 'A fome já dura 40 h: saldo de comida de −3/h.',
        command: { id: 'lords.allocateWorkers', arg: 'farm', label: 'Alocar na Fazenda' },
      });
    });
  });

  describe('a fome e o frio que acabam sozinhos', () => {
    // O feudo empobrecido logo depois da ordem certa: dois na Fazenda e um na Serraria, ainda
    // em adaptação. O servidor já prevê o fim da fome e do frio em duas horas.
    const { famine, winter } = impoverishedView;
    if (famine === null || winter === null || winter.cold === null) {
      throw new Error('O golden do feudo empobrecido deixou de ter fome e frio.');
    }
    const recovering: ViewState = {
      ...impoverishedView,
      population: { ...impoverishedView.population, free: 0 },
      famine: { ...famine, endsInSeconds: 2 * HOUR },
      winter: { ...winter, cold: { ...winter.cold, endsInSeconds: 2 * HOUR } },
    };
    const workers = { id: 'lords.openPanel', arg: 'fief', label: 'Ver os trabalhadores' };

    it('não são urgentes nem pedem mais gente: dizem o prazo e levam aos trabalhadores', () => {
      const [food, firewood] = beforeLeaving(recovering);
      expect(food).toEqual({
        id: 'food',
        severity: 'warning',
        text: 'A fome já dura 40 h, mas acaba sozinha em 2 h. Não é preciso mexer na Fazenda.',
        command: workers,
      });
      expect(firewood).toEqual({
        id: 'firewood',
        severity: 'warning',
        text: 'O frio já dura 4 h, mas passa sozinho em 2 h. Não é preciso mexer na Serraria.',
        command: workers,
      });
    });

    it('só a fome com fim previsto: o frio continua urgente, com o botão da Serraria', () => {
      const onlyFood: ViewState = { ...recovering, winter };
      const [food, firewood] = beforeLeaving(onlyFood);
      expect(food?.severity).toBe('warning');
      expect(firewood).toMatchObject({
        severity: 'danger',
        command: { id: 'lords.allocateWorkers', arg: 'lumberMill' },
      });
    });
  });

  describe('comida, do outro lado da virada de estação', () => {
    const farm = { id: 'lords.allocateWorkers', arg: 'farm', label: 'Alocar na Fazenda' };
    /** A comida cresce com a estação de agora: o prazo da linha não tem o que dizer. */
    const growing = withResource(prepared, 'food', { perHour: 9, depletesInSeconds: null });
    const season = prepared.calendar.nextSeason.label;

    it('cresce agora e acaba depois da virada: a estação, o saldo que vem, o prazo e a Fazenda', () => {
      expect(only(withFoodAhead(growing, FOOD_RUNS_OUT_AHEAD, HOUR))).toEqual({
        id: 'food',
        severity: 'warning',
        text: `${season} em 1 h: o saldo de comida passa a −18,5/h, e ela acaba em 8 h.`,
        command: farm,
      });
    });

    it('acaba antes de uma ausência comum: é urgente; a um dia ou mais, nada a dizer', () => {
      const within = (seconds: number | null) =>
        withFoodAhead(growing, { ...FOOD_RUNS_OUT_AHEAD, depletesInSeconds: seconds }, HOUR);
      expect(only(within(8 * HOUR - 1)).severity).toBe('danger');
      expect(only(within(24 * HOUR - 1)).severity).toBe('warning');
      expect(beforeLeaving(within(24 * HOUR))).toEqual([]);
      // A comida atravessa a estação que vem: a previsão não tem prazo.
      expect(beforeLeaving(within(null))).toEqual([]);
    });

    it('caindo devagar agora e depressa depois da virada: vale o prazo da previsão', () => {
      // Pela taxa do outono seriam 40 h; a virada, daqui a uma hora, muda a conta.
      const slow = withResource(prepared, 'food', { perHour: -1, depletesInSeconds: 40 * HOUR });
      expect(beforeLeaving(withFoodAhead(slow, null, HOUR))).toEqual([]);
      expect(
        only(withFoodAhead(slow, { ...FOOD_RUNS_OUT_AHEAD, depletesInSeconds: 5 * HOUR }, HOUR)),
      ).toEqual({
        id: 'food',
        severity: 'danger',
        text: `${season} em 1 h: o saldo de comida passa a −18,5/h, e ela acaba em 5 h.`,
        command: farm,
      });
    });

    it('acabando antes da virada, o prazo é o de agora', () => {
      const soon = withResource(prepared, 'food', { perHour: -5, depletesInSeconds: 3 * HOUR });
      expect(only(withFoodAhead(soon, FOOD_RUNS_OUT_AHEAD, 10 * HOUR)).text).toBe(
        'A comida acaba em 3 h: saldo de −5/h.',
      );
    });
  });

  describe('lenha', () => {
    /** O outono do golden, a quatro horas do inverno, sem mais nada a preparar. */
    const autumn = withPlanned({ ...autumnView, constructions: prepared.constructions }, [
      {
        building: 'farm',
        autoStart: true,
        waiting: { reason: 'resources', text: 'espera 59 de madeira', etaSeconds: 2 * HOUR },
      },
    ]);
    const firewood = (item: LeavingItem | undefined) => item?.id === 'firewood';

    it('inverno a menos de um dia e lenha que não chega: a conta e a Serraria', () => {
      expect(beforeLeaving(autumn).find(firewood)).toEqual({
        id: 'firewood',
        severity: 'warning',
        text: 'Inverno em 4 h: 18 habitantes vão queimar 9 madeira/h, e faltam 156 de madeira para a estação inteira.',
        command: { id: 'lords.allocateWorkers', arg: 'lumberMill', label: 'Alocar na Serraria' },
      });
    });

    /** A mesma visão com a estação da lenha trocada: o prazo até ela e campos da conta. */
    const withFirewoodAhead = (
      view: ViewState,
      secondsUntil: number,
      patch: Partial<Firewood> = {},
    ): ViewState => {
      const ahead = view.calendar.nextFirewoodSeason;
      if (ahead === null) {
        throw new Error('O teste esperava uma estação de lenha à frente.');
      }
      return {
        ...view,
        calendar: {
          ...view.calendar,
          nextFirewoodSeason: { ...ahead, secondsUntil, firewood: { ...ahead.firewood, ...patch } },
        },
      };
    };

    it('inverno longe, ou com lenha que basta: nada a dizer', () => {
      expect(beforeLeaving(withFirewoodAhead(autumn, 24 * HOUR)).some(firewood)).toBe(false);
      expect(
        beforeLeaving(withFirewoodAhead(autumn, 4 * HOUR, { missing: 0 })).some(firewood),
      ).toBe(false);
      // No golden dos ofícios o inverno está longe e a Serraria dá conta.
      expect(beforeLeaving(craftsView).some(firewood)).toBe(false);
    });

    it('ritmo Rápido: o inverno a menos de um dia com o outono no meio também entra na lista', () => {
      // Fim do verão no ritmo 3: a próxima estação é o outono, que não queima nada, mas o
      // inverno chega em menos de 19 horas de relógio. A conta é a do servidor.
      const summer: ViewState = {
        ...prepared,
        calendar: {
          ...prepared.calendar,
          nextSeason: {
            ...prepared.calendar.nextSeason,
            id: 'autumn',
            label: 'Outono',
            secondsUntil: 2 * HOUR + 40 * 60,
            firewood: null,
          },
          nextFirewoodSeason: {
            id: 'winter',
            label: 'Inverno',
            secondsUntil: 18 * HOUR + 40 * 60,
            firewood: {
              perHour: 27,
              winterTotal: 216,
              winterProduction: 0,
              stock: 60,
              gathered: 0,
              reserved: 0,
              missing: 156,
              text: 'O Inverno vai queimar 216 de madeira com 18 habitantes. A Serraria repõe 0 e há 60 em estoque: faltam 156 de madeira.',
            },
          },
        },
        population: { ...prepared.population, villagers: 18 },
      };
      expect(only(summer)).toEqual({
        id: 'firewood',
        severity: 'warning',
        text: 'Inverno em 18 h: 18 habitantes vão queimar 27 madeira/h, e faltam 156 de madeira para a estação inteira.',
        command: { id: 'lords.allocateWorkers', arg: 'lumberMill', label: 'Alocar na Serraria' },
      });
      // A mais de um dia, ou com a conta fechada, nada a dizer.
      expect(beforeLeaving(withFirewoodAhead(summer, 24 * HOUR))).toEqual([]);
      expect(beforeLeaving(withFirewoodAhead(summer, 18 * HOUR, { missing: 0 }))).toEqual([]);
    });

    it('no inverno, a madeira com prazo para acabar: o prazo, a lareira e o que falta', () => {
      const lit = winterWith({ stock: 90, missing: 59, depletesInSeconds: 10 * HOUR });
      expect(beforeLeaving(lit).find(firewood)).toEqual({
        id: 'firewood',
        severity: 'warning',
        text: 'A lenha acaba em 10 h: a lareira queima 9 madeira/h e faltam 59 de madeira para o resto da estação.',
        command: { id: 'lords.allocateWorkers', arg: 'lumberMill', label: 'Alocar na Serraria' },
      });
      const soon = winterWith({ stock: 40, missing: 109, depletesInSeconds: 4 * HOUR });
      expect(beforeLeaving(soon).find(firewood)?.severity).toBe('danger');
    });

    it('no inverno, com lenha até a primavera, a madeira caindo não é alarme', () => {
      const enough = winterWith({ stock: 400, missing: 0, depletesInSeconds: 20 * HOUR });
      expect(beforeLeaving(enough).some(firewood)).toBe(false);
    });

    it('com uma obra automática que vai levar madeira da lareira, o item aparece e diz quanto ela leva', () => {
      // A conta do servidor já desconta a obra: sem ela, estes 125 dariam para o inverno.
      const lit = winterWith({ stock: 125, missing: 70, depletesInSeconds: 9 * HOUR });
      const { winter } = lit;
      if (winter === null) {
        throw new Error('O teste esperava o inverno.');
      }
      const reserved: ViewState = {
        ...lit,
        winter: { ...winter, firewood: { ...winter.firewood, reserved: 80 } },
      };
      expect(beforeLeaving(reserved).find(firewood)).toEqual({
        id: 'firewood',
        severity: 'warning',
        text: 'A lenha acaba em 9 h: a lareira queima 9 madeira/h e faltam 70 de madeira para o resto da estação. As obras que começam sozinhas levam 80 do estoque.',
        command: { id: 'lords.allocateWorkers', arg: 'lumberMill', label: 'Alocar na Serraria' },
      });
      // No outono, a mesma coisa na previsão do inverno.
      const ahead = withFirewoodAhead(autumn, 4 * HOUR, { reserved: 60, missing: 216 });
      expect(beforeLeaving(ahead).find(firewood)?.text).toBe(
        'Inverno em 4 h: 18 habitantes vão queimar 9 madeira/h, e faltam 216 de madeira para a estação inteira. As obras que começam sozinhas levam 60 do estoque.',
      );
    });

    it('o frio em andamento é urgente e diz há quanto tempo', () => {
      expect(beforeLeaving(coldView).find(firewood)).toEqual({
        id: 'firewood',
        severity: 'danger',
        text: 'O frio já dura 50 min: a lareira pede 9 madeira/h e faltam 149 de madeira para o resto da estação.',
        command: { id: 'lords.allocateWorkers', arg: 'lumberMill', label: 'Alocar na Serraria' },
      });
    });
  });

  describe('depósitos', () => {
    it('cheio em menos de 8 h: o prazo, o que acontece e a obra do depósito', () => {
      const filling = withUpgrade(
        withResource(prepared, 'wood', { fullInSeconds: 3 * HOUR }),
        'warehouse',
        { blockedCode: null, blockedReason: null },
      );
      expect(only(filling)).toEqual({
        id: 'storage:warehouse',
        severity: 'warning',
        text: 'Pátio: madeira no limite em 3 h. O que passar disso vai ao chão.',
        command: { id: 'lords.build', arg: 'warehouse', label: 'Construir Armazém' },
      });
    });

    it('a 8 h ou mais de encher, nada a dizer', () => {
      expect(beforeLeaving(withResource(prepared, 'wood', { fullInSeconds: 8 * HOUR }))).toEqual(
        [],
      );
    });

    it('a madeira e a pedra dividem o depósito: um item, um botão', () => {
      const both = withResource(
        withResource(prepared, 'wood', { fullInSeconds: 3 * HOUR }),
        'stone',
        { fullInSeconds: 5 * HOUR },
      );
      const item = only(both);
      expect(item.id).toBe('storage:warehouse');
      expect(item.text).toBe(
        'Pátio: madeira no limite em 3 h e pedra no limite em 5 h. O que passar disso vai ao chão.',
      );
    });

    it('com a obra do depósito travada, o botão leva ao feudo, onde está o motivo', () => {
      // No golden o Armazém ainda não pode ser erguido: faltam recursos.
      const item = only(withResource(prepared, 'wood', { fullInSeconds: 3 * HOUR }));
      expect(item.command).toEqual({
        id: 'lords.openPanel',
        arg: 'fief',
        label: 'Ver os depósitos',
      });
    });

    it('um depósito que já existe é ampliado, não construído', () => {
      const filling = withResource(craftsView, 'food', { fullInSeconds: 2 * HOUR });
      expect(beforeLeaving(filling).find((item) => item.id === 'storage:granary')).toMatchObject({
        text: 'Celeiro: comida no limite em 2 h. O que passar disso vai ao chão.',
        command: { id: 'lords.build', arg: 'granary', label: 'Ampliar Celeiro' },
      });
    });

    it('cheio e perdendo: quanto vai ao chão por hora, um item por depósito', () => {
      const items = beforeLeaving(proudView);
      expect(items.filter((item) => item.id.startsWith('storage:'))).toEqual([
        {
          id: 'storage:granary',
          severity: 'warning',
          text: 'Despensa no limite: 64,8/h de comida vão ao chão.',
          command: { id: 'lords.build', arg: 'granary', label: 'Construir Celeiro' },
        },
        {
          id: 'storage:warehouse',
          severity: 'warning',
          text: 'Pátio no limite: 67,3/h de madeira e 35/h de pedra vão ao chão.',
          command: { id: 'lords.build', arg: 'warehouse', label: 'Construir Armazém' },
        },
      ]);
    });

    it('com a obra do depósito em curso e pronta antes de ele encher, está preparado', () => {
      const building = withQueues(withResource(prepared, 'wood', { fullInSeconds: 3 * HOUR }), [
        activeConstruction({ building: 'warehouse', label: 'Armazém', targetLevel: 1 }),
      ]);
      expect(beforeLeaving(building)).toEqual([]);
      // Se a obra só termina depois de o depósito encher, o aviso fica, com o prazo dela.
      const late = withQueues(withResource(prepared, 'wood', { fullInSeconds: 600 }), [
        activeConstruction({ building: 'warehouse', label: 'Armazém', targetLevel: 1 }),
      ]);
      expect(only(late)).toEqual({
        id: 'storage:warehouse',
        severity: 'warning',
        text: 'Pátio: madeira no limite em 10 min. O que passar disso vai ao chão. A obra de Armazém termina em 42 min.',
        command: { id: 'lords.openPanel', arg: 'fief', label: 'Ver os depósitos' },
      });
    });
  });

  describe('obras', () => {
    const idle = { ...prepared, constructions: unlockedView.constructions };

    it('pedreiros livres e nada planejado: planejar', () => {
      expect(only(idle)).toEqual({
        id: 'queue',
        severity: 'info',
        text: 'Os pedreiros estão livres e nenhuma obra começa sozinha.',
        command: { id: 'lords.planConstruction', label: 'Planejar obras' },
      });
    });

    it('planejadas só manuais: ligar o início automático', () => {
      expect(only(withPlanned(idle, [{ building: 'farm' }]))).toEqual({
        id: 'queue',
        severity: 'info',
        text: 'Os pedreiros estão livres e a obra planejada não começa sozinha.',
        command: { id: 'lords.toggleAutoStart', label: 'Ligar o início automático' },
      });
      expect(only(withPlanned(idle, [{ building: 'farm' }, { building: 'housing' }])).text).toBe(
        'Os pedreiros estão livres e nenhuma das 2 obras planejadas começa sozinha.',
      );
    });

    it('uma fila livre de duas, sem automática: a fila parada é dita', () => {
      const [first] = queuesView.constructions.queues;
      const oneFree = withPlanned(withQueues(queuesView, [first ?? null, null]), []);
      expect(beforeLeaving(oneFree).find((item) => item.id === 'queue')?.text).toBe(
        'Há uma fila de obras livre e nenhuma obra começa sozinha.',
      );
    });

    it('filas ocupadas, obra que termina antes de uma ausência comum e nada depois', () => {
      const busy = withQueues(idle, [activeConstruction()]);
      expect(only(busy)).toEqual({
        id: 'queue',
        severity: 'info',
        text: 'A obra de Serraria termina em 42 min e nenhuma começa depois dela.',
        command: { id: 'lords.planConstruction', label: 'Planejar obras' },
      });
      const long = withQueues(idle, [activeConstruction({ secondsRemaining: 8 * HOUR })]);
      expect(beforeLeaving(long)).toEqual([]);
    });

    it('com uma automática à espera de algo que chega, está preparado', () => {
      expect(beforeLeaving(queuesView).some((item) => item.id === 'queue')).toBe(false);
    });

    it('automática que esperar não resolve: diz o que a trava', () => {
      const stuck: ViewState = {
        ...queuesView,
        constructions: {
          ...queuesView.constructions,
          planned: queuesView.constructions.planned.filter(
            (plan) => plan.waiting?.etaSeconds === null,
          ),
        },
      };
      expect(beforeLeaving(stuck).find((item) => item.id === 'queue')).toEqual({
        id: 'queue',
        severity: 'info',
        text: 'Salão do Senhor Nv4 → Nv5 não começa sozinha (não cabe no Pátio: construa o Armazém).',
        command: { id: 'lords.openPanel', arg: 'fief', label: 'Ver as planejadas' },
      });
    });

    it('sem obra nenhuma a oferecer, não há o que planejar', () => {
      const nothing: ViewState = {
        ...idle,
        constructions: { ...idle.constructions, available: [] },
      };
      expect(beforeLeaving(nothing)).toEqual([]);
    });
  });

  describe('aldeões livres', () => {
    const withFree = (free: number): ViewState => ({
      ...prepared,
      population: { ...prepared.population, free },
    });

    it('quem está sem ofício é o último item', () => {
      expect(only(withFree(3))).toEqual({
        id: 'idle',
        severity: 'info',
        text: '3 aldeões livres, sem ofício.',
        command: { id: 'lords.allocateWorkers', label: 'Alocar trabalhadores' },
      });
      expect(only(withFree(1)).text).toBe('1 aldeão livre, sem ofício.');
    });
  });

  describe('a incursão que os vigias avistaram (GDD §8.2)', () => {
    // Leva à aba Feudo, com a página e o foco no painel da Ameaça.
    const SEE = { id: 'lords.openPanel', arg: 'threat', label: 'Ver a defesa' };

    it('abre a lista: o aviso, o prazo e o que a Paliçada faz a este ataque, nas frases do servidor', () => {
      const [first] = beforeLeaving(threatIncomingView);
      expect(first).toEqual({
        id: 'raid',
        severity: 'warning',
        text: 'Lobos a caminho. Os vigias contam uma matilha grande. Chegada em 16 min. Sem Paliçada, nada segura este ataque.',
        // O Salão ainda está no nível 2 e a Torre no teto: nenhuma das duas obras pode começar.
        command: SEE,
      });
    });

    it('com a obra da Paliçada liberada, o botão é ela', () => {
      const [first] = beforeLeaving(palisadeRaisedView);
      expect(first).toMatchObject({
        id: 'raid',
        text: 'Lobos a caminho. Os vigias contam uma matilha grande. Chegada em 16 min. A Paliçada Nv1 não segura um ataque deste tamanho: ele passa, mas com metade do estrago.',
        command: { id: 'lords.build', arg: 'palisade', label: 'Melhorar Paliçada' },
      });
    });

    it('sem incursão à vista não há item: com a Torre e sem ela', () => {
      for (const view of [threatWatchedView, raidAftermathView, initialView, craftsView]) {
        expect(ids(leavingItems(view))).not.toContain('raid');
      }
    });

    describe('o botão da defesa (ADR 0016, item 9)', () => {
      /** A obra de um edifício pode ser ordenada agora: está na lista e nada a trava. */
      const orderable = (view: ViewState, building: 'palisade' | 'watchtower') =>
        view.constructions.available.some(
          (upgrade) => upgrade.building === building && upgrade.blockedReason === null,
        );

      it('a Paliçada, quando a obra dela pode começar: é o que muda o desfecho', () => {
        // Sem Torre e com o Salão no nível 3, as duas obras estão liberadas.
        expect(orderable(craftsView, 'watchtower')).toBe(true);
        expect(defenseCommand(craftsView)).toEqual({
          id: 'lords.build',
          arg: 'palisade',
          label: 'Construir Paliçada',
        });
        expect(defenseCommand(palisadeRaisedView)).toEqual({
          id: 'lords.build',
          arg: 'palisade',
          label: 'Melhorar Paliçada',
        });
      });

      it('com a Paliçada travada pelo Salão, o painel da Ameaça, mesmo com a Torre ao alcance', () => {
        // Nos dois goldens a Torre pode subir de nível agora, e a Paliçada espera o Salão.
        for (const view of [threatWatchedView, raidAftermathView]) {
          expect(orderable(view, 'watchtower')).toBe(true);
          expect(orderable(view, 'palisade')).toBe(false);
          expect(defenseCommand(view)).toEqual(SEE);
        }
      });

      it('com a Paliçada travada por recurso, o painel da Ameaça: a Torre gastaria a madeira que falta', () => {
        const short = withUpgrade(craftsView, 'palisade', { blockedReason: 'Faltam 80 madeira.' });
        expect(orderable(short, 'watchtower')).toBe(true);
        expect(defenseCommand(short)).toEqual(SEE);
      });

      it('com as duas travadas, com a Paliçada em obras ou no teto, o painel da Ameaça', () => {
        expect(defenseCommand(initialView)).toEqual(SEE);
        const underway = withQueues(craftsView, [
          activeConstruction({ building: 'palisade', label: 'Paliçada', targetLevel: 1 }),
        ]);
        expect(defenseCommand(underway)).toEqual(SEE);
        // No teto desta versão a Paliçada sai da lista de obras; a Torre continua nela.
        const top: ViewState = {
          ...craftsView,
          constructions: {
            ...craftsView.constructions,
            available: craftsView.constructions.available.filter(
              (upgrade) => upgrade.building !== 'palisade',
            ),
          },
        };
        expect(orderable(top, 'watchtower')).toBe(true);
        expect(defenseCommand(top)).toEqual(SEE);
      });

      it('nunca ordena a Torre de Vigia, em nenhum dos goldens', () => {
        const views = [
          initialView,
          craftsView,
          unlockedView,
          threatWatchedView,
          threatIncomingView,
          raidAftermathView,
          palisadeRaisedView,
        ];
        for (const view of views) {
          expect(defenseCommand(view).arg).not.toBe('watchtower');
        }
      });
    });
  });

  describe('a Ameaça que pode marcar uma incursão na ausência (GDD §8.2)', () => {
    type Watched = Extract<ViewState['threat'], { known: true }>;
    const watched = threatWatchedView.threat;
    if (!watched.known) {
      throw new Error('O golden deixou de trazer a Ameaça à vista.');
    }
    /** O feudo preparado de resto, com os vigias vendo a Ameaça, nenhuma incursão à vista. */
    const threatened = (changes: Partial<Watched> = {}): ViewState => ({
      ...prepared,
      threat: {
        ...watched,
        text: 'Ameaça 85 de 100.',
        level: 85,
        nextLevel: 90,
        raidChancePercent: 50,
        nextRiseInSeconds: 40 * 60,
        incoming: null,
        ...changes,
      },
    });

    it('com a chance acima de zero e a Paliçada que ainda pode crescer: as frases do servidor e o botão da defesa', () => {
      const view = threatened();
      expect(view.threat.defense.text).toBe('Sem Paliçada, nada segura um ataque.');
      expect(beforeLeaving(view)).toEqual([
        {
          id: 'threat',
          severity: 'warning',
          text: 'Ameaça 85 de 100. A próxima virada do dia, em 40 min, tem 50% de chance de marcar uma incursão. Sem Paliçada, nada segura um ataque.',
          command: defenseCommand(view),
        },
      ]);
    });

    it('com uma Paliçada que segura parte dos ataques, o item informa, sem alerta', () => {
      const defense = {
        ...watched.defense,
        palisadeLevel: 1,
        text: 'Paliçada Nv1: segura ataques leves, sem perda nem ferido; os médios passam, mas com metade do estrago.',
        next: 'Paliçada Nv2: passa a segurar também os ataques médios, sem perda nem ferido.',
      };
      expect(only(threatened({ defense }))).toMatchObject({
        id: 'threat',
        severity: 'info',
        text: `Ameaça 85 de 100. A próxima virada do dia, em 40 min, tem 50% de chance de marcar uma incursão. ${defense.text}`,
      });
    });

    it('nada a dizer com a chance em zero, nem com a Paliçada no teto: não há o que preparar', () => {
      expect(beforeLeaving(threatened({ raidChancePercent: 0 }))).toEqual([]);
      const top = {
        ...watched.defense,
        palisadeLevel: 2,
        text: 'Paliçada Nv2: segura ataques leves e médios, sem perda nem ferido. A Muralha de Pedra chega em uma versão futura.',
        next: null,
      };
      expect(beforeLeaving(threatened({ defense: top }))).toEqual([]);
    });

    it('sem a Torre não há item: a lista não conta o que a névoa esconde', () => {
      // `initialView` e `craftsView` não têm Torre, e a Paliçada deles está no nível 0.
      for (const view of [initialView, craftsView, unlockedView]) {
        expect(view.threat.known).toBe(false);
        expect(ids(leavingItems(view))).not.toContain('threat');
      }
    });

    it('com a incursão à vista, o item é o dela, e não os dois', () => {
      expect(ids(leavingItems(threatIncomingView))).toContain('raid');
      expect(ids(leavingItems(threatIncomingView))).not.toContain('threat');
    });
  });

  it('a caravana sem escolta com risco e carga grande é alerta, e sobe antes do corte dos cinco', () => {
    const [caravan] = caravanView.market.caravans;
    if (caravan === undefined) {
      throw new Error('o golden deixou de ter caravana');
    }
    const withCaravan = (view: ViewState, riskPercent: number): ViewState => ({
      ...view,
      market: {
        ...view.market,
        caravans: [{ ...caravan, escortName: null, arrivesInSeconds: HOUR, amount: 400 }],
        caravanOffer: { ...view.market.caravanOffer, riskPercent, maxUnits: 500 },
      },
    });
    const severity = (view: ViewState) =>
      leavingItems(view).find((entry) => entry.id === 'caravan')?.severity;
    expect(severity(withCaravan(caravanView, 10))).toBe('warning');
    // Sem risco, ou com a carga pequena, é só informação.
    expect(severity(withCaravan(caravanView, 0))).toBe('info');
    const small = withCaravan(caravanView, 10);
    small.market.caravans[0]!.amount = 50;
    expect(severity(small)).toBe('info');

    // Com a lista cheia (fome, frio, depósitos, obras), o alerta da caravana entra no lugar de
    // um item de "info", e a lista continua do mais grave ao menos.
    const crowded = withCaravan(
      withResource(
        {
          ...impoverishedView,
          resources: impoverishedView.resources.map((row) => {
            const full = proudView.resources.find((entry) => entry.id === row.id);
            return row.id === 'stone' && full !== undefined ? full : row;
          }),
        },
        'food',
        { full: true, wastingPerHour: 12 },
      ),
      10,
    );
    const shown = beforeLeaving(crowded);
    expect(shown).toHaveLength(MAX_LEAVING_ITEMS);
    expect(ids(shown)).toContain('caravan');
    expect(shown.filter((entry) => entry.severity === 'info').length).toBeLessThan(
      beforeLeaving(withCaravan(crowded, 0)).filter((entry) => entry.severity === 'info').length,
    );
  });

  it('o feudo recém-fundado: planejar uma obra e dar ofício aos cinco', () => {
    // A comida dura 36 horas: ainda não é assunto.
    expect(ids(beforeLeaving(initialView))).toEqual(['queue', 'idle']);
  });

  it('a ordem é a da urgência, e a lista para em cinco', () => {
    // Fome, frio, os dois depósitos cheios, pedreiros livres e três aldeões sem ofício.
    const everything: ViewState = {
      ...impoverishedView,
      resources: impoverishedView.resources.map((row) => {
        const full = proudView.resources.find((entry) => entry.id === row.id);
        return row.id === 'stone' && full !== undefined ? full : row;
      }),
    };
    const worst = withResource(everything, 'food', {
      full: true,
      wastingPerHour: 12,
    });
    const items = beforeLeaving(worst);
    expect(ids(items)).toEqual([
      'food',
      'firewood',
      'storage:granary',
      'storage:warehouse',
      'queue',
    ]);
    expect(items).toHaveLength(MAX_LEAVING_ITEMS);
    expect(items.map((item) => item.severity)).toEqual([
      'danger',
      'danger',
      'warning',
      'warning',
      'info',
    ]);
    // O sexto, os aldeões livres, ficou de fora: é o menos urgente.
    expect(worst.population.free).toBeGreaterThan(0);
    // A lista inteira, sem o limite, é de onde o Relatório de Retorno tira as ações dele.
    expect(ids(leavingItems(worst))).toEqual([...ids(items), 'idle']);
    // O que o relatório já trouxe com o mesmo botão não se repete, e não ocupa uma das cinco
    // linhas: o que estava de fora entra.
    expect(ids(beforeLeaving(worst, ['queue']))).toEqual([
      'food',
      'firewood',
      'storage:granary',
      'storage:warehouse',
      'idle',
    ]);
    expect(ids(beforeLeaving(initialView, ['queue', 'idle']))).toEqual([]);
    expect(ids(beforeLeaving(initialView, ['card:x']))).toEqual(['queue', 'idle']);
  });

  it('o botão de um depósito: a obra, quando nada a trava; senão, o caminho para o aviso dele', () => {
    const see = { id: 'lords.openPanel', arg: 'fief', label: 'Ver os depósitos' };
    // Antes do Salão Nv2 o Celeiro nem é oferecido sem bloqueio.
    expect(storageCommand(initialView, 'granary')).toEqual(see);
    const able = withUpgrade(unlockedView, 'granary', { blockedReason: null });
    expect(storageCommand(able, 'granary')).toEqual({
      id: 'lords.build',
      arg: 'granary',
      label: 'Construir Celeiro',
    });
    // Com a obra do depósito já em curso, não há o que pedir de novo.
    const underway = withQueues(able, [
      activeConstruction({ building: 'granary', label: 'Celeiro' }),
    ]);
    expect(storageCommand(underway, 'granary')).toEqual(see);
  });

  it('todo item tem uma ação', () => {
    for (const view of [
      initialView,
      impoverishedView,
      proudView,
      coldView,
      autumnView,
      queuesView,
      threatIncomingView,
      palisadeRaisedView,
      raidAftermathView,
    ]) {
      for (const item of beforeLeaving(view)) {
        expect(item.command.label).not.toBe('');
        expect(item.command.id.startsWith('lords.')).toBe(true);
      }
    }
  });
});

describe('antes de partir: as expedições (roadmap da v0.3, V3D-T4)', () => {
  const guildItems = (view: ViewState) =>
    leavingItems(view).filter((item) => item.id === 'crossroads' || item.id === 'expedition');
  const [waitingExpedition] = expeditionCrossroadsView.guild.expeditions;
  if (waitingExpedition === undefined || waitingExpedition.crossroads === null) {
    throw new Error('Sem equipe na encruzilhada.');
  }
  const waitingCrossroads = waitingExpedition.crossroads;
  /** A mesma visão com as equipes à espera trocadas: cada uma com o seu prazo, em segundos. */
  const waitingFor = (...deadlines: number[]): ViewState => ({
    ...expeditionCrossroadsView,
    guild: {
      ...expeditionCrossroadsView.guild,
      expeditions: deadlines.map((decidesInSeconds, index) => ({
        ...waitingExpedition,
        id: `expedition-${index + 2}`,
        label: index === 0 ? waitingExpedition.label : `Jornada ${index + 1}`,
        crossroads: { ...waitingCrossroads, decidesInSeconds },
      })),
    },
  });

  it('estado de risco: uma equipe espera na encruzilhada, e o item diz o prazo e o que a Postura fará', () => {
    const [item] = guildItems(expeditionCrossroadsView);
    expect(item).toEqual({
      id: 'crossroads',
      // Cinco horas: a Postura está lá para decidir, e ainda há tempo. É alerta, não perigo.
      severity: 'warning',
      text: 'A equipe de “Floresta Antiga” espera na encruzilhada: a espera acaba em 11 h. Sem resposta, a Postura Equilibrada escolhe: Seguir o riacho.',
      command: {
        id: 'lords.chooseExpeditionPath',
        arg: 'expedition-2',
        label: 'Escolher caminho',
      },
    });
  });

  it('o prazo de verdade (seis horas) é alerta; só o prazo perto, abaixo do limiar da tela, é perigo (revisão, A4)', () => {
    // O prazo cheio de uma encruzilhada e o de uma ausência comum: nenhum dos dois é "perto".
    expect(guildItems(waitingFor(6 * HOUR))[0]?.severity).toBe('warning');
    expect(guildItems(waitingFor(CROSSROADS_NEAR_SECONDS))[0]?.severity).toBe('warning');
    expect(guildItems(waitingFor(CROSSROADS_NEAR_SECONDS - 1))[0]?.severity).toBe('danger');
    expect(guildItems(waitingFor(40 * 60))[0]).toMatchObject({
      severity: 'danger',
      text: expect.stringContaining('a espera acaba em 40 min'),
    });
    // O limiar é de apresentação, do app, e fica abaixo do prazo que o servidor dá.
    expect(CROSSROADS_NEAR_SECONDS).toBeLessThan(waitingCrossroads.decidesInSeconds);
  });

  it('várias equipes à espera são uma linha só, com o prazo da primeira; o botão pergunta qual (revisão, A5)', () => {
    const items = guildItems(waitingFor(3 * HOUR, 40 * 60, 5 * HOUR));
    expect(items).toEqual([
      {
        id: 'crossroads',
        severity: 'danger',
        text: '3 equipes esperam na encruzilhada: a primeira espera acaba em 40 min (“Jornada 2”). Sem resposta, a Postura de cada uma decide.',
        // Sem argumento: a lista do comando pergunta qual equipe.
        command: { id: 'lords.chooseExpeditionPath', label: 'Escolher caminho' },
      },
    ]);
  });

  it('a linha das encruzilhadas vem depois da incursão, da fome, do frio e do soldo, e antes dos alertas; nada disso fica de fora das cinco linhas (revisão, A5 e A16)', () => {
    // Três equipes à espera, a comida acabando e um depósito cheio.
    const hungry = withResource(waitingFor(3 * HOUR, 4 * HOUR, 5 * HOUR), 'food', {
      stock: 5,
      perHour: -5,
      depletesInSeconds: HOUR,
    });
    const order = ids(leavingItems(hungry));
    expect(order.filter((id) => id === 'crossroads')).toHaveLength(1);
    expect(order.indexOf('food')).toBeLessThan(order.indexOf('crossroads'));
    // O soldo em atraso também passa na frente; os depósitos e as obras vêm depois.
    const everything = ids(
      leavingItems({
        ...hungry,
        guild: { ...hungry.guild, wage: guildArrearsView.guild.wage },
        resources: hungry.resources.map((row) =>
          row.id === 'stone' ? { ...row, full: true, wastingPerHour: 4 } : row,
        ),
      }),
    );
    expect(everything.slice(0, 4)).toEqual(['food', 'wage', 'crossroads', 'storage:warehouse']);
  });

  it('o que o Relatório de Retorno já trouxe, encruzilhada por encruzilhada, a lista não repete', () => {
    expect(ids(beforeLeaving(expeditionCrossroadsView, ['crossroads:expedition-2']))).not.toContain(
      'crossroads',
    );
    expect(ids(beforeLeaving(expeditionCrossroadsView, ['card:x']))).toContain('crossroads');
  });

  it('fora do estado de risco: a equipe em viagem, sem encruzilhada, não gera item', () => {
    expect(guildItems(expeditionTravelingView)).toEqual([]);
    expect(guildItems(expeditionReturningView)).toEqual([]);
  });

  it('estado de risco: herói no feudo, pronto, com destino que pode partir', () => {
    expect(guildItems(heroInjuredView)).toEqual([
      {
        id: 'expedition',
        severity: 'info',
        text: 'Rolf está livre, sem jornada: Patrulha dos Arredores pode partir.',
        command: {
          id: 'lords.sendExpedition',
          arg: 'patrol',
          label: 'Enviar em Patrulha dos Arredores',
        },
      },
    ]);
    // A equipe é a menor que serve, a que a visão sugere: um herói só, com os dois livres.
    expect(guildItems(denClearedView)[0]?.text).toMatch(/^Edda está livre, sem jornada: /);
  });

  it('fora do estado de risco: sem a Guilda, com os lugares ocupados ou sem ninguém pronto, não há sugestão de envio', () => {
    // Heróis no feudo, mas sem a Guilda dos Aventureiros: não há para onde ir.
    expect(guildItems(guildPaidView)).toEqual([]);
    // Rolf está no feudo, mas o único lugar da Guilda está ocupado.
    expect(guildItems(expeditionTravelingView)).toEqual([]);
    // Todos fora: ninguém pronto.
    expect(guildItems(expeditionCrossroadsView).map((item) => item.id)).toEqual(['crossroads']);
    // Só a heroína em recuperação no feudo: ela não pode partir.
    const onlyInjured: ViewState = {
      ...heroInjuredView,
      guild: {
        ...heroInjuredView.guild,
        heroes: heroInjuredView.guild.heroes.filter((hero) => hero.injury !== null),
      },
    };
    expect(guildItems(onlyInjured)).toEqual([]);
  });

  it('fora do estado de risco: gente pronta, mas nenhum destino aceita a equipe que há (revisão, A1)', () => {
    // Dois heróis prontos e destinos de um herói só: a contagem diria que há expedição a partir.
    const view = withoutTheClass(withoutTheClass(denClearedView, 'patrol'), 'oldForest');
    expect(guildItems(view)).toEqual([]);
  });

  it('todo item das expedições tem uma ação que é um comando', () => {
    for (const view of [expeditionCrossroadsView, heroInjuredView, heroCapturedView]) {
      for (const item of guildItems(view)) {
        expect(item.command.id).toMatch(/^lords\.(chooseExpeditionPath|sendExpedition)$/);
        expect(item.command.label).not.toBe('');
      }
    }
  });
});

describe('antes de partir: a equipe, o ouro e o Mercado (roadmap da v0.3, V3F-T3.1)', () => {
  const market = marketDayView.market;
  const withMarket = (view: ViewState): ViewState => ({ ...view, market });
  /** O mesmo Mercado, sem excedente vendável hoje: o volume esgotou ou o feudo guarda o que tem. */
  const withoutSurplus = (view: ViewState): ViewState => ({
    ...view,
    market: {
      ...market,
      prices: market.prices.map((row) => ({ ...row, surplusSellable: 0, remainingToday: 0 })),
    },
  });
  const wageOf = (view: ViewState) => leavingItems(view).find((item) => item.id === 'wage');

  describe('o ouro que não paga o soldo', () => {
    // Cinco horas de ouro para a equipe: abaixo do horizonte de um dia.
    const short = withWage(guildPaidView, { coveredForSeconds: 5 * HOUR });

    it('com Mercado e excedente vendável, o botão é a venda, com o que ela rende', () => {
      const item = wageOf(withMarket(short));
      // Menos de 8 h de ouro é perigo; entre 8 h e um dia, alerta.
      expect(item?.severity).toBe('danger');
      expect(
        wageOf(withMarket(withWage(guildPaidView, { coveredForSeconds: 12 * HOUR })))?.severity,
      ).toBe('warning');
      expect(item?.text).toMatch(
        /^O ouro paga a equipe por mais 5 h: depois disso o soldo atrasa\. /,
      );
      // A maior venda do dia, na conta do servidor: quantidade × preço de venda.
      const best = [...market.prices].sort(
        (a, b) => b.surplusSellable * b.sell - a.surplusSellable * a.sell,
      )[0];
      expect(item?.text).toContain(
        `Vender ${best?.surplusSellable} de ${best?.label.toLowerCase()} rende `,
      );
      expect(item?.command).toEqual({
        id: 'lords.openPanel',
        arg: 'market',
        label: 'Vender excedente',
      });
    });

    it('estado de risco: sem excedente vendável, ou sem Mercado, o botão continua sendo a Mina', () => {
      expect(wageOf(withoutSurplus(short))?.command.id).toBe('lords.allocateWorkers');
      expect(wageOf(withoutSurplus(short))?.text).not.toContain('Vender');
      expect(wageOf(short)?.command.id).toBe('lords.allocateWorkers');
      expect(wageOf(short)?.text).not.toContain('Vender');
    });

    it('estado de risco: o atraso aberto também ganha a venda, e continua perigo', () => {
      const item = wageOf(withMarket(guildArrearsView));
      expect(item?.severity).toBe('danger');
      expect(item?.command.label).toBe('Vender excedente');
      expect(wageOf(guildArrearsView)?.command.id).toBe('lords.allocateWorkers');
    });

    it('com o ouro cobrindo mais que o horizonte ou sem prazo, nada a dizer', () => {
      const long = withWage(guildPaidView, { coveredForSeconds: 30 * HOUR });
      expect(wageOf(withMarket(long))).toBeUndefined();
      expect(
        wageOf(withMarket(withWage(guildPaidView, { coveredForSeconds: null }))),
      ).toBeUndefined();
    });
  });

  describe('o depósito que enche', () => {
    const filling = (view: ViewState, seconds: number) =>
      withResource(view, 'wood', { fullInSeconds: seconds, full: false, wastingPerHour: 0 });
    const storage = (view: ViewState) =>
      leavingItems(view).find((item) => item.id === 'storage:warehouse');

    it('cheio em 3 h com o Mercado de pé: quanto cabe hoje, e o botão vende', () => {
      const wood = market.prices.find((row) => row.resource === 'wood');
      const item = storage(withMarket(filling(prepared, 3 * HOUR)));
      expect(item?.text).toBe(
        `Pátio: madeira no limite em 3 h. O que passar disso vai ao chão. No Mercado cabem hoje ${wood?.surplusSellable} de madeira.`,
      );
      expect(item?.command).toEqual({
        id: 'lords.openPanel',
        arg: 'market',
        label: `Vender: cabem ${wood?.surplusSellable} hoje`,
      });
    });

    it('estado de risco: sem o excedente do dia, sem Mercado ou fora do prazo, é a obra do depósito ou nada', () => {
      const noSale = storage(withoutSurplus(filling(withMarket(prepared), 3 * HOUR)));
      expect(noSale?.command.label).not.toMatch(/^Vender/);
      expect(noSale?.text).not.toContain('Mercado');
      expect(storage(filling(prepared, 3 * HOUR))?.command.label).not.toMatch(/^Vender/);
      // Cheio só daqui a 9 h: a ausência comum acaba antes.
      expect(storage(withMarket(filling(prepared, 9 * HOUR)))).toBeUndefined();
    });

    it('cheio e perdendo, com Mercado: a perda é dita e a venda é oferecida', () => {
      const item = leavingItems(withMarket(proudView)).find((entry) =>
        entry.id.startsWith('storage:'),
      );
      expect(item?.text).toContain('vão ao chão');
      expect(item?.text).toContain('No Mercado cabem hoje');
      expect(item?.command.label).toMatch(/^Vender: cabem \d/);
    });
  });

  describe('herói livre com expedição disponível', () => {
    const idle = (view: ViewState) => leavingItems(view).find((item) => item.id === 'expedition');

    it('nomeia quem a visão sugere e o destino, com o botão no destino', () => {
      const [destination] = sendable(heroInjuredView.guild);
      const item = idle(heroInjuredView);
      expect(item?.command).toEqual({
        id: 'lords.sendExpedition',
        arg: destination?.modelId,
        label: `Enviar em ${destination?.label}`,
      });
      expect(item?.text).toBe(`Rolf está livre, sem jornada: ${destination?.label} pode partir.`);
    });

    it('estado de risco: o herói sem destino que o aceite, ou o lugar ocupado, não gera item', () => {
      expect(
        idle(withoutTheClass(withoutTheClass(denClearedView, 'patrol'), 'oldForest')),
      ).toBeUndefined();
      expect(idle(expeditionTravelingView)).toBeUndefined();
      expect(idle(guildPaidView)).toBeUndefined();
    });
  });

  describe('o candidato da Taverna que sai na rotação', () => {
    const tavern = (patch: Partial<ViewState['tavern']>): ViewState => ({
      ...tavernOpenView,
      tavern: { ...tavernOpenView.tavern, ...patch },
    });
    const item = (view: ViewState) => leavingItems(view).find((entry) => entry.id === 'tavern');

    it('com a rotação antes do horizonte, diz quando e quem pode sair; é só informação', () => {
      const found = item(tavernOpenView);
      expect(found?.severity).toBe('info');
      expect(found?.command).toEqual({
        id: 'lords.openPanel',
        arg: 'tavern',
        label: 'Ver a Taverna',
      });
      expect(found?.text).toContain('A Taverna troca os candidatos em ');
      for (const offer of tavernOpenView.tavern.offers) {
        expect(found?.text).toContain(`${offer.name} (${offer.classLabel})`);
      }
    });

    it('estado de risco: sem candidato, sem Taverna, sem rotação ou com a rotação além do horizonte, nada', () => {
      expect(item(tavern({ offers: [] }))).toBeUndefined();
      expect(item(tavern({ level: 0 }))).toBeUndefined();
      expect(item(tavern({ nextRotationInSeconds: null }))).toBeUndefined();
      expect(item(tavern({ nextRotationInSeconds: LEAVING_HORIZON_SECONDS }))).toBeUndefined();
      expect(item(tavern({ nextRotationInSeconds: LEAVING_HORIZON_SECONDS - 1 }))).toBeDefined();
    });

    it('estado de risco: o candidato que não pode ser contratado agora não é lembrado', () => {
      // O feudo no limite de heróis: a visão traz o motivo em cada candidato, e a ordem seria
      // recusada. Com um só contratável, só ele entra na frase.
      const offers = tavernOpenView.tavern.offers;
      const blocked = offers.map((offer) => ({
        ...offer,
        blockedReason: 'O feudo já abriga todos os heróis que a Taverna sustenta.',
      }));
      expect(item(tavern({ offers: blocked }))).toBeUndefined();
      const [first, ...rest] = offers;
      if (first === undefined || rest.length === 0) {
        throw new Error('A visão de exemplo precisa de dois candidatos.');
      }
      const one = item(tavern({ offers: [first, ...blocked.slice(1)] }));
      expect(one?.text).toContain(`${first.name} (${first.classLabel}) pode sair da lista`);
      for (const other of rest) {
        expect(one?.text).not.toContain(other.name);
      }
    });
  });

  describe('o teto e a ordem por gravidade', () => {
    it('o corte mantém os mais graves e tira a informação primeiro', () => {
      const crowded: ViewState = {
        ...proudView,
        tavern: tavernOpenView.tavern,
        guild: { ...proudView.guild, wage: guildArrearsView.guild.wage },
        resources: proudView.resources.map((row) =>
          row.id === 'food' ? { ...row, perHour: -5, depletesInSeconds: HOUR, full: false } : row,
        ),
      };
      const all = leavingItems(crowded);
      expect(all.length).toBeGreaterThan(MAX_LEAVING_ITEMS);
      const kept = beforeLeaving(crowded);
      expect(kept).toHaveLength(MAX_LEAVING_ITEMS);
      const serious = all.filter((entry) => entry.severity !== 'info');
      expect(serious.length).toBeLessThanOrEqual(MAX_LEAVING_ITEMS);
      for (const entry of serious) {
        expect(kept.map((x) => x.id)).toContain(entry.id);
      }
      // A informação da Taverna é a primeira a cair.
      expect(kept.map((x) => x.id)).not.toContain('tavern');
    });
  });
});

describe('a guerra em "Antes de partir" (V4E-T4)', () => {
  it('a muralha danificada vira o item "Reparar…", com a frase do servidor', () => {
    const items = leavingItems(palisadeRaisedView);
    const wall = items.find((item) => item.id === 'wall');
    expect(wall?.command).toEqual({ id: 'lords.repairWall', label: 'Reparar…' });
    expect(wall?.text).toContain(palisadeRaisedView.threat.defense.wall.repairOffer.text);
  });

  it('a muralha inteira, o reparo em curso e a falta de Paliçada não geram o item', () => {
    const offer = palisadeRaisedView.threat.defense.wall.repairOffer;
    const patch = (repairOffer: typeof offer): ViewState => ({
      ...palisadeRaisedView,
      threat: {
        ...palisadeRaisedView.threat,
        defense: {
          ...palisadeRaisedView.threat.defense,
          wall: { ...palisadeRaisedView.threat.defense.wall, repairOffer },
        },
      },
    });
    const ids = (view: ViewState) => leavingItems(view).map((item) => item.id);
    expect(ids(patch({ ...offer, stone: 0, gold: 0 }))).not.toContain('wall');
    expect(ids(patch({ ...offer, repairingInSeconds: 60 }))).not.toContain('wall');
    expect(ids(threatIncomingView)).not.toContain('wall');
  });

  it('a incursão à vista com soldados e sem Defesa ativa pede para ativar uma formação', () => {
    const view: ViewState = {
      ...armyIdleView,
      threat: palisadeRaisedView.threat,
      army: { ...armyIdleView.army, built: true, total: 5, formations: [] },
    };
    const items = leavingItems(view);
    const raid = items.find((item) => item.id === 'raid');
    expect(raid?.severity).toBe('danger');
    expect(raid?.text).toContain('Nenhuma formação guarda o feudo');
    expect(raid?.command).toMatchObject({ id: 'lords.openPanel', arg: 'army' });
    // O item da incursão já absorve a falta de Defesa ativa: não repete 'army-defense'.
    expect(items.find((item) => item.id === 'army-defense')).toBeUndefined();
  });

  it('a incursão à vista inclui outpostRiskText quando há posto avançado em risco', () => {
    const threat = threatIncomingView.threat;
    if (!threat.known || threat.incoming === null) {
      throw new Error('A visão de exemplo precisa de incursão à vista.');
    }
    const riskText = 'Se a defesa ceder, o posto avançado em Veio de Ferro (-3,0) será danificado.';
    const view: ViewState = {
      ...threatIncomingView,
      threat: { ...threat, incoming: { ...threat.incoming, outpostRiskText: riskText } },
    };
    const raid = leavingItems(view).find((item) => item.id === 'raid');
    expect(raid?.text).toContain(riskText);
    const withoutRisk = leavingItems(threatIncomingView).find((item) => item.id === 'raid');
    expect(withoutRisk?.text).not.toContain(riskText);
  });
});
