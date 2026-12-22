import { hashText, utf8Bytes } from './hash';

/**
 * De uma semente e de um assunto, os números de que o motor precisa (pendência S-1 da v0.6).
 *
 * - **Semente comum:** o FNV-1a de 32 bits de sempre. É pública para o dono da partida, então não
 *   há segredo a guardar, e trocar a conta mudaria o futuro de toda partida em andamento.
 * - **Semente de Temporada** (`t2-` e 48 dígitos hexadecimais, `isSecretSeed`): SHA-256. O FNV
 *   reduz a semente a 32 bits antes de separar os assuntos, e o terreno à vista bastaria para
 *   achá-los por tentativa e prever cartas e resultados antes do fecho (D-27). Com o SHA-256 cada
 *   assunto recebe um segredo próprio, e o que se vê de um não diz nada dos outros.
 *
 * A própria semente diz qual conta vale: o estado não muda, e quem joga a semente revelada depois
 * do fecho recebe a mesma terra e a mesma sorte. As Temporadas abertas antes desta regra têm
 * sementes sem o prefixo e terminam como começaram.
 *
 * Limite conhecido: os sorteios de **um** assunto continuam sendo um xoshiro128**, que não é
 * criptográfico. O que se observa de um fluxo, com muito trabalho, pode dizer algo dele mesmo.
 */

const SECRET_SEED = /^t2-[0-9a-f]{48}$/;

export const isSecretSeed = (seed: string): boolean => SECRET_SEED.test(seed);

/** As primeiras 32 casas binárias das raízes cúbicas dos 64 primeiros primos. */
// prettier-ignore
const ROUND = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2] as const;

/** As das raízes quadradas dos oito primeiros. */
// prettier-ignore
const START = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19] as const;

const turn = (value: number, bits: number) => (value >>> bits) | (value << (32 - bits));

/** SHA-256 (FIPS 180-4) dos bytes UTF-8 de um texto, em oito inteiros sem sinal de 32 bits. */
export function sha256Words(text: string): number[] {
  const bytes = utf8Bytes(text);
  const length = bytes.length;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) {
    bytes.push(0);
  }
  // O tamanho em bits ocupa 64; os 32 de cima só seriam usados acima de 512 MB.
  bytes.push(0, 0, 0, 0);
  for (const shift of [24, 16, 8, 0]) {
    bytes.push(((length * 8) >>> shift) & 0xff);
  }

  const hash: number[] = [...START];
  const w: number[] = [];
  for (let block = 0; block < bytes.length; block += 64) {
    for (let i = 0; i < 16; i += 1) {
      const at = block + i * 4;
      w[i] = (bytes[at]! << 24) | (bytes[at + 1]! << 16) | (bytes[at + 2]! << 8) | bytes[at + 3]!;
    }
    for (let i = 16; i < 64; i += 1) {
      const a = w[i - 15]!;
      const b = w[i - 2]!;
      const s0 = turn(a, 7) ^ turn(a, 18) ^ (a >>> 3);
      const s1 = turn(b, 17) ^ turn(b, 19) ^ (b >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = hash as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    for (let i = 0; i < 64; i += 1) {
      const s1 = turn(e, 6) ^ turn(e, 11) ^ turn(e, 25);
      const t1 = (h + s1 + ((e & f) ^ (~e & g)) + ROUND[i]! + w[i]!) | 0;
      const s0 = turn(a, 2) ^ turn(a, 13) ^ turn(a, 22);
      const t2 = (s0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((value, i) => {
      hash[i] = (hash[i]! + value) | 0;
    });
  }
  return hash.map((value) => value >>> 0);
}

/** O número de 32 bits de um assunto: escolhe terreno e variante sem sortear. */
export function seededNumber(seed: string, topic: string): number {
  const text = `${seed}:${topic}`;
  return isSecretSeed(seed) ? sha256Words(text)[0]! : hashText(text);
}
