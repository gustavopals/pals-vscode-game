/**
 * O Senhor da Guerra tem nome (v0.6, Fase C). Só história: nada daqui muda a Horda, e nada diz
 * o que vem nas ondas.
 */
export const warlords = {
  names: [
    'Garmak',
    'Ulfrida',
    'Torvek',
    'Sigrun',
    'Brakka',
    'Haldor',
    'Ygra',
    'Morvan',
    'Skarde',
    'Runa',
    'Vorgan',
    'Hedda',
  ],
  epithets: [
    'Queixo de Ferro',
    'das Cinzas',
    'Três Cicatrizes',
    'da Noite Longa',
    'Mão de Gelo',
    'Quebra-Portões',
    'Olho Pálido',
    'do Estandarte Roto',
    'Dente de Lobo',
    'Sem Trono',
    'Passo Pesado',
  ],
  /** O que a visão diz, conforme a história dos dois. */
  status: {
    first: '{rival} conduz a Horda. Vocês ainda não se enfrentaram.',
    fall: '{rival} conduz a Horda. Da última vez, no Ano {ano}, {feudo} caiu.',
    victory: '{rival} conduz a Horda. No Ano {ano} recuou diante de {feudo}, e não esqueceu.',
    glorious: '{rival} conduz a Horda. No Ano {ano} não abriu uma só brecha em {feudo}.',
    slain: '{rival} caiu diante de {feudo} no Ano {ano}. A Horda escolhe quem virá depois.',
    successor:
      '{rival} tomou o estandarte de quem caiu em {feudo}. Vocês ainda não se enfrentaram.',
  },
  /** A fala que chega com a marcação do Cerco. Frases sem número e sem pista das ondas. */
  speech: {
    first: ['"Dizem que há fumaça nas suas chaminés. Vim ver de perto."'],
    successor: ['"Vocês derrubaram quem me ensinou a marchar. Eu aprendi bem."'],
    fall: ['"Reergueram as paredes? Que bom. Eu ainda sei o caminho."'],
    victory: ['"No ano passado eu contei as suas pedras. Neste, vim buscar o que faltou."'],
    glorious: ['"Nenhuma brecha. Passei um ano inteiro pensando nisso."'],
  },
} as const;
