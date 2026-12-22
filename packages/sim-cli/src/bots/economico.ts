import { cuidarDosPostos, reliquiasDoFeudo, votosEconomicos } from './legacy';
import {
  prepareSiege,
  respondPreparedSiege,
  treinarNoInverno,
  trainForSiege,
} from './siegePreparation';
import {
  alocarPorDemanda,
  alocarPorDemandaFor,
  ampliarEstoque,
  comprarLenha,
  erguerMercado,
  erguerPalicada,
  erguerQuartel,
  erguerTorre,
  guardarLenha,
  alocarMestre,
  mandarCaravana,
  obraMaisBarata,
  planejarAutomaticas,
  recrutar,
  fazerPromessa,
  responderCartas,
  responderHistorias,
  montarFormacao,
  seguirObjetivos,
  venderExcedente,
} from './policies';
import { type Bot, botOf, type Policy } from './types';

/**
 * Bot econômico: a cada sessão ergue (ou melhora) a Paliçada se os vigias dizem que há risco de
 * incursão, dá o passo que cada Objetivo do Senhor ativo pede (é assim que a Torre de Vigia, o
 * primeiro depósito e a Paliçada saem cedo), melhora a Torre de Vigia se o estoque paga o
 * dobro do custo, inicia a melhoria mais barata disponível, amplia o depósito que está cheio ou perto de
 * encher, deixa planejadas as obras que não puderam começar, recruta
 * quando há vaga e comida de sobra, responde às cartas do Conselho que encontra na mesa (paga a
 * opção mais cara que cabe com folga no que sobrou; sem folga, fica com a que não custa nem
 * arrisca), reparte os aldeões pelo que as próximas obras pedem (sem deixar ninguém produzindo
 * para o chão) e, com o inverno à vista, reforça a Serraria até a conta da lenha fechar. A
 * lista é a de quem joga duas vezes por dia, o perfil que o bot imita por padrão.
 *
 * Do Mercado (V3E-T1) ele tem três políticas. **Vende o excedente**: o recurso que está no
 * limite do depósito, ou que o alcança em menos de 8 horas reais, até o volume do dia; do que o
 * feudo guarda para as obras e para o inverno, só o que iria ao chão nessas 8 horas. **Ergue o
 * Mercado** assim que o jogo deixa e o melhora quando o volume do dia acabou; fora disso o
 * Mercado fica fora da corrida das obras, como a Guilda (`obra mais barata` não o ergue: um
 * nível a mais só rende a quem esgota o volume). E **compra lenha** quando o inverno chega e a
 * conta da madeira não fecha. A venda vem depois das obras, do recrutamento, das cartas e da
 * alocação (só sai o que nada disso usou, e a conta do que iria ao chão já é a das taxas com
 * que o feudo fica); a compra, logo antes de `guardar lenha`, que cobre com braços o que ainda
 * faltar. O `preguicoso` não negocia nem ergue o Mercado: é a comparação que diz o que ele muda.
 *
 * Das caravanas (V3E-T2) ele tem uma: **manda caravana** com o excedente quando há um herói
 * ocioso para a escolta (o da carta da estrangeira, que neste bot nunca parte em expedição) e,
 * sem herói, só com a Torre de Vigia no nível 2. Vem logo antes de `vender o excedente`: a
 * caravana paga mais e não gasta o volume do dia. Para isso `erguer o Mercado` passa a levá-lo
 * ao nível das caravanas.
 *
 * Da Guilda ele só tem o que o jogo dá a todos: o herói da carta da estrangeira e a Taverna,
 * que `obra mais barata` ergue como qualquer outro edifício. **Não contrata nem dá festival**:
 * quem faz isso é o `explorador`, e a diferença entre os dois é o que a contratação custa.
 *
 * Da guerra tem a política mínima (V4C-T1.8; ADR 0019, decisão 25): ergue o Quartel, treina
 * Lanceiros e Arqueiros com o que sobra e, desde a V4E-T2.7, **monta com eles uma formação e a
 * deixa como Defesa ativa** (`montarFormacao`, logo depois do treino): toda incursão é batalha.
 *
 * Desde a V4G-T5.3, no outono e durante o Cerco aberto, prepara a infraestrutura militar,
 * treina até onde a oferta e a economia permitem e salva o Plano pelas prévias por onda.
 * A preparação vem antes das demais obras; fora desse período conserva a política mínima.
 *
 * A Paliçada vem antes das outras obras econômicas: é a defesa, e só entra quando a Ameaça que a Torre mostra
 * passou do limiar das incursões (sem Torre o bot não sabe de nada, e não a ergue).
 *
 * Os objetivos vêm logo depois: são o tutorial do jogo, e quem os segue recebe cada ferramenta
 * na ordem em que ela ajuda. A obra de um objetivo que não pode começar fica planejada como
 * automática.
 *
 * A Torre, fora do objetivo dela, vem na frente das outras obras porque só começa com folga: nas visitas em que o
 * estoque não paga o dobro, a fila é da obra mais barata, como sempre. Com uma fila só, a obra
 * que ficou para trás entra na lista das automáticas e começa quando a Torre terminar.
 *
 * As cartas vêm depois das obras e do recrutamento: o que o bot gasta com o Conselho é o que
 * sobra da visita, nunca a comida de um recruta nem o material de uma obra que podia começar.
 */
export function economyPolicies(vows: Policy, relics: Policy): readonly Policy[] {
  return [
    vows,
    prepareSiege,
    erguerPalicada,
    seguirObjetivos,
    erguerQuartel,
    treinarNoInverno,
    erguerTorre,
    cuidarDosPostos,
    relics,
    obraMaisBarata,
    ampliarEstoque,
    planejarAutomaticas,
    recrutar,
    responderCartas,
    responderHistorias,
    fazerPromessa,
    alocarPorDemanda,
    alocarMestre,
    mandarCaravana,
    venderExcedente,
    trainForSiege,
    erguerMercado,
    comprarLenha,
    guardarLenha,
    montarFormacao,
    respondPreparedSiege,
  ];
}

export const economicoPolicies = economyPolicies(votosEconomicos, reliquiasDoFeudo);

export const economico = botOf(economicoPolicies);

/**
 * As políticas de `policies` para quem volta em `awayHours` horas reais: as mesmas, na mesma
 * ordem, com a alocação arrumando o feudo para esse prazo (um jogador sabe quando volta).
 */
export function preparedFor(policies: readonly Policy[], awayHours: number): readonly Policy[] {
  return policies.map((policy) =>
    policy === alocarPorDemanda ? alocarPorDemandaFor(awayHours) : policy,
  );
}

/** O bot econômico de quem volta em `awayHours` horas reais. */
export function economicoFor(awayHours: number): Bot {
  return botOf(preparedFor(economicoPolicies, awayHours));
}
