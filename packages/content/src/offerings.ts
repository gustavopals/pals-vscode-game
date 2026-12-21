export const BLESSING_IDS = ['seed', 'road', 'vigil'] as const;

export const offerings = {
  costPerLevel: { food: 25, gold: 10 },
  seed: {
    label: 'Bênção da Semente',
    effect: 'A Fazenda produz 5% mais comida.',
    production: { num: 21, den: 20 },
  },
  road: {
    label: 'Bênção da Estrada',
    effect: 'Os heróis pedem metade do soldo.',
    wage: { num: 1, den: 2 },
  },
  vigil: {
    label: 'Bênção da Vigília',
    effect: 'A tropa ataca com 5% mais força, só nas batalhas do Cerco.',
    siegeAttack: { num: 21, den: 20 },
  },
  description:
    'Uma oferenda por ano, sem repetir a bênção do ano anterior. Vale do próximo amanhecer até a virada do ano. Não oferecer não custa nada.',
  reminder: 'O Santuário aceita uma oferenda neste ano.',
  pending: '{nome} começa no próximo amanhecer e termina na virada do ano.',
  active: '{nome} está em vigor até a virada do ano.',
  errors: {
    SANCTUARY_HIDDEN: 'Aviste o Santuário para fazer uma oferenda.',
    ALTAR_CLOSED: 'O altar aceitará oferendas no próximo ano.',
    OFFERING_YEAR: 'O ano mudou. Confira as bênçãos deste ano.',
    ALREADY_OFFERED: 'O altar já recebeu a oferenda deste ano.',
    OFFERING_LATE: 'Não resta um dia de bênção antes da virada do ano.',
    BLESSING_REPEATED: 'Escolha uma bênção diferente da do ano passado.',
    VIGIL_ENDED: 'O Cerco deste ano já terminou.',
    INVALID_BLESSING: 'Escolha uma das bênçãos do Santuário.',
  },
} as const;

export const postNames = {
  max: 24,
  hint: 'Use de 1 a 24 letras, números, espaços, hífens ou apóstrofos. O nome é grátis e só você o vê.',
  missing: 'Esse posto avançado não existe.',
  suggestions: [
    ['Vigia do Corvo', 'Marco do Norte', 'Pedra Clara'],
    ['Guarda do Vale', 'Ponte Velha', 'Alto do Lobo'],
    ['Sete Pinhos', 'Passo do Sol', 'Torre da Lua'],
  ],
} as const;
