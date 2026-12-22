/**
 * Freio de tentativas por nome de entrada, somado ao limite por IP: sem ele, muitas máquinas juntas
 * testariam senhas contra a mesma conta. Só fecha a **entrada** por alguns minutos; quem já está
 * jogando não é afetado. Fica em memória: reiniciar o servidor zera a conta.
 */
export const MAX_FAILURES = 10;
export const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const MAX_NAMES = 10_000;

export class LoginAttempts {
  private readonly failures = new Map<string, { count: number; until: number }>();

  /** Conta a tentativa **antes** de conferir a senha: uma rajada simultânea não passa do limite. */
  begin(name: string, now: number): boolean {
    const entry = this.failures.get(name);
    if (entry === undefined || entry.until <= now) {
      this.failures.delete(name);
      if (this.failures.size >= MAX_NAMES) {
        this.failures.delete(this.failures.keys().next().value!);
      }
      this.failures.set(name, { count: 1, until: now + FAILURE_WINDOW_MS });
      return true;
    }
    entry.count += 1;
    return entry.count <= MAX_FAILURES;
  }

  /** A senha nem chegou a ser conferida: a tentativa não conta. */
  withdraw(name: string): void {
    const entry = this.failures.get(name);
    if (entry !== undefined) {
      entry.count -= 1;
    }
  }

  succeeded(name: string): void {
    this.failures.delete(name);
  }
}
