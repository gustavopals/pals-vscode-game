import { chronicleLinkSuffix, isExpeditionId } from '@lotg/protocol';

/** O que o Markdown da Crônica precisa de uma linha de `game_events`. */
export type ChronicleRow = {
  kind: string;
  payload: { text: string; data: Record<string, string | number> };
};

// Só o dono recebe o instantâneo do nome da época. A frase persistida continua pública e neutra.
export function ownerText(payload: ChronicleRow['payload'], markdown = false): string {
  const { outpostName } = payload.data;
  if (typeof outpostName !== 'string') return payload.text;
  const name = markdown
    ? outpostName.replace(/[\r\n\u2028\u2029]/gu, ' ').replace(/[\\`*_{}[\]()#+.!|<>~&]/gu, '\\$&')
    : outpostName;
  return `${payload.text} (${name})`;
}

/**
 * Como a nota de uma continuação chama a escolha que a trouxe: a resposta do jogador, ou a
 * opção que o conselho aplicou sozinho quando o prazo acabou. Um desfecho de outro tipo não
 * ganha nota.
 */
const ECHO_LABELS: Record<string, string> = {
  cardAnswered: 'Sua escolha voltou',
  cardExpired: 'A decisão do conselho voltou',
};

/**
 * A Crônica em Markdown: o título, um cabeçalho por ano de jogo (delimitado pelos eventos
 * `yearStarted` que o motor emitiu) e uma linha por evento, com a frase que veio nele.
 *
 * **"Sua escolha voltou"** (roadmap da v0.2, V2D-T4.3): a carta que é continuação de outra
 * (`cardDrawn` com `previousInstanceId`) leva, logo abaixo, um item recuado que cita a linha do
 * desfecho da carta anterior, palavra por palavra. A ligação fica em texto: vale para quem lê o
 * arquivo baixado, e é por essa citação que o app acha a linha e leva o leitor até ela. Nada
 * aqui é regra de jogo: só se juntam duas linhas que os eventos já ligavam pela ocorrência.
 *
 * **A ligação com o relatório de uma expedição** (revisão da Fase D, A2): com `links`, a linha
 * de um evento de expedição leva no fim a marca de `chronicleLinkSuffix`, com o identificador
 * dela. Duas linhas de frase igual (duas Patrulhas do mesmo herói no mesmo dia) ficam com
 * marcas diferentes, e o app deixa de procurar o relatório pela frase.
 */
export function chronicleMarkdown(
  settlementName: string,
  rows: readonly ChronicleRow[],
  options: { links?: boolean } = {},
): string {
  const lines = [`# Crônica de ${settlementName}`, '', '## Ano 1', ''];
  if (rows.length === 0) {
    lines.push('*Ainda não há nada a contar.*');
  }
  /** O desfecho de cada ocorrência de carta já contado: a resposta, ou a decisão do conselho. */
  const outcomes = new Map<string, ChronicleRow>();
  for (const row of rows) {
    const { data } = row.payload;
    const text = ownerText(row.payload, true);
    if (row.kind === 'yearStarted') {
      lines.push('', `## Ano ${data.year}`, '');
    }
    // A marca que liga a linha ao relatório da expedição: só a pedido (`?links=1`), invisível
    // no documento, e só o identificador que o evento já levava.
    const link =
      options.links === true && isExpeditionId(data.expeditionId)
        ? chronicleLinkSuffix(data.expeditionId)
        : '';
    lines.push(`- ${text}${link}`);
    if (row.kind === 'cardDrawn' && typeof data.previousInstanceId === 'string') {
      const previous = outcomes.get(data.previousInstanceId);
      const label = previous === undefined ? undefined : ECHO_LABELS[previous.kind];
      if (previous !== undefined && label !== undefined) {
        lines.push(`  - ${label}: “${ownerText(previous.payload, true)}”`);
      }
    }
    if (row.kind in ECHO_LABELS && typeof data.instanceId === 'string') {
      outcomes.set(data.instanceId, row);
    }
  }
  return `${lines.join('\n')}\n`;
}
