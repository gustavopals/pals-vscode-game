import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

import { ApiError } from '../api-error';

/**
 * Senhas com scrypt do Node (ADR 0024): 32 MB e algumas dezenas de milissegundos por conta. Os
 * parâmetros vão junto do hash para poderem subir sem invalidar as senhas que já existem.
 */
const COST = { N: 2 ** 15, r: 8, p: 1 };
const KEY_BYTES = 32;

type Cost = typeof COST;

/**
 * O scrypt ocupa as mesmas threads que conferem a sessão de quem já joga. Dois por vez deixam
 * metade delas livre; a fila é curta, e quem não cabe é recusado na hora, sem gastar nada.
 */
export const MAX_RUNNING = 2;
export const MAX_WAITING = 20;
let running = 0;
const waiting: Array<() => void> = [];

async function inTurn<T>(work: () => Promise<T>): Promise<T> {
  if (running >= MAX_RUNNING) {
    if (waiting.length >= MAX_WAITING) {
      throw new ApiError('RATE_LIMITED', 'Muita gente entrando agora. Tente de novo em instantes.');
    }
    // Quem termina passa a vez direto ao próximo: `running` não muda na troca.
    await new Promise<void>((resolve) => waiting.push(resolve));
  } else {
    running += 1;
  }
  try {
    return await work();
  } finally {
    const next = waiting.shift();
    if (next === undefined) {
      running -= 1;
    } else {
      next();
    }
  }
}

const derive = (password: string, salt: Buffer, cost: Cost): Promise<Buffer> =>
  inTurn(() => runScrypt(password, salt, cost));

const runScrypt = (password: string, salt: Buffer, cost: Cost): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    // NFKC: a mesma senha acentuada é a mesma em qualquer teclado.
    scrypt(
      password.normalize('NFKC'),
      salt,
      KEY_BYTES,
      { ...cost, maxmem: 256 * cost.N * cost.r },
      (error, key) => (error === null ? resolve(key) : reject(error)),
    );
  });

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  return ['scrypt', COST.N, COST.r, COST.p, salt.toString('hex'), key.toString('hex')].join('$');
}

/** O que se confere quando o nome não existe: a resposta demora o mesmo e não o denuncia. */
const NOBODY = `scrypt$${COST.N}$${COST.r}$${COST.p}$${'00'.repeat(16)}$${'00'.repeat(KEY_BYTES)}`;

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  const [scheme, n, r, p, salt, hash] = (stored ?? NOBODY).split('$');
  if (scheme !== 'scrypt' || salt === undefined || hash === undefined) {
    return false;
  }
  const expected = Buffer.from(hash, 'hex');
  const key = await derive(password, Buffer.from(salt, 'hex'), {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  return stored !== null && expected.length === key.length && timingSafeEqual(expected, key);
}
