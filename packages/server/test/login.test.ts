import type { Account, ApiError, AuthResponse, TokenPair } from '@lotg/protocol';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { FAILURE_WINDOW_MS, MAX_FAILURES } from '../src/auth/loginAttempts';
import { MAX_RUNNING, MAX_WAITING, verifyPassword } from '../src/auth/password';
import {
  call,
  createTestApp,
  fakeClock,
  newPlayer,
  type Reply,
  signUp,
  type TestApp,
} from './helpers/app';
import { resetTestDb } from './helpers/db';

// Contrato: ADR 0024. Nome e senha são opcionais e servem para voltar de qualquer aparelho.

const PASSWORD = 'pão de queijo 7';
let nextIp = 1;
/** Cada caso usa um endereço próprio: o limite por IP tem o seu teste. */
const freshIp = () => `198.51.100.${nextIp++}`;

const setLogin = (server: TestApp, token: string, loginName: string, password = PASSWORD) =>
  call<Account>(server, 'PUT', '/auth/login', {
    token,
    body: { loginName, password },
    ip: freshIp(),
  });
const login = (server: TestApp, loginName: string, password = PASSWORD, ip = freshIp()) =>
  call<AuthResponse>(server, 'POST', '/auth/login', {
    body: { loginName, password, deviceLabel: 'celular' },
    ip,
  });
const refused = (reply: Reply, status: number, code: string) => {
  expect(reply.status).toBe(status);
  expect((reply.body as ApiError).code).toBe(code);
  return (reply.body as ApiError).message;
};

describe('nome e senha', () => {
  const clock = fakeClock();
  let server: TestApp;

  beforeAll(async () => {
    await resetTestDb();
    server = await createTestApp({ clock });
  });
  afterAll(async () => {
    await server.close();
  });

  it('guarda o feudo e o abre em outro aparelho, sem derrubar o primeiro', async () => {
    const player = await newPlayer(server);
    const saved = await setLogin(server, player.token, '  José.Pals ');
    expect(saved.status).toBe(200);
    expect(saved.body.loginName).toBe('jose.pals');

    for (const typed of ['jose.pals', 'JOSÉ.PALS', ' José.Pals ']) {
      const other = await login(server, typed);
      expect(other.status).toBe(200);
      expect(other.headers['cache-control']).toBe('no-store');
      expect(other.body.account).toMatchObject({ id: player.accountId, loginName: 'jose.pals' });
      const games = await call<{ games: { id: string }[] }>(server, 'GET', '/games', {
        token: other.body.accessToken,
      });
      expect(JSON.stringify(games.body)).toContain(player.game.id);
    }
    expect((await call(server, 'GET', '/me', { token: player.token })).status).toBe(200);
  });

  it('a senha não aparece no banco nem nas respostas, e contas com a mesma senha têm hashes diferentes', async () => {
    const [one, two] = [await signUp(server), await signUp(server)];
    const replies = [
      await setLogin(server, one.accessToken, 'primeira'),
      await setLogin(server, two.accessToken, 'segunda'),
    ];
    expect(JSON.stringify(replies.map((reply) => reply.body))).not.toMatch(/scrypt|queijo/);
    const { rows } = await server.pool.query<{ password_hash: string }>(
      "select password_hash from accounts where login_name in ('primeira', 'segunda')",
    );
    expect(rows).toHaveLength(2);
    expect(rows[0]!.password_hash).toMatch(/^scrypt\$32768\$8\$1\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    expect(rows[0]!.password_hash).not.toBe(rows[1]!.password_hash);
  });

  it('nome desconhecido, senha errada e conta excluída têm a mesma resposta', async () => {
    const auth = await signUp(server);
    await setLogin(server, auth.accessToken, 'mensagem');
    const wrong = refused(await login(server, 'mensagem', 'outra senha'), 401, 'UNAUTHORIZED');
    expect(refused(await login(server, 'ninguem'), 401, 'UNAUTHORIZED')).toBe(wrong);
    expect(refused(await login(server, 'não existe @'), 401, 'UNAUTHORIZED')).toBe(wrong);

    await call(server, 'DELETE', '/me', { token: auth.accessToken });
    expect(refused(await login(server, 'mensagem'), 401, 'UNAUTHORIZED')).toBe(wrong);
    // O nome de quem saiu volta a ficar livre, e a credencial some na hora.
    const heir = await signUp(server);
    expect((await setLogin(server, heir.accessToken, 'mensagem')).status).toBe(200);
  });

  it('um nome é de uma conta só, sem perder o que a outra já tinha', async () => {
    const [owner, rival] = [await signUp(server), await signUp(server)];
    await setLogin(server, owner.accessToken, 'castelo');
    await setLogin(server, rival.accessToken, 'moinho');
    refused(
      await setLogin(server, rival.accessToken, 'Castelo', 'senha do rival'),
      409,
      'CONFLICT',
    );
    expect((await login(server, 'castelo')).body.account.id).toBe(owner.account.id);
    expect((await login(server, 'moinho')).body.account.id).toBe(rival.account.id);
  });

  it('trocar nome e senha aposenta os antigos e mantém as sessões', async () => {
    const auth = await signUp(server);
    await setLogin(server, auth.accessToken, 'antes');
    const phone = await login(server, 'antes');
    await setLogin(server, auth.accessToken, 'depois', 'senha nova 123');
    refused(await login(server, 'antes'), 401, 'UNAUTHORIZED');
    refused(await login(server, 'depois'), 401, 'UNAUTHORIZED');
    expect((await login(server, 'depois', 'senha nova 123')).status).toBe(200);
    const renewed = await call<TokenPair>(server, 'POST', '/auth/refresh', {
      body: { refreshToken: phone.body.refreshToken },
    });
    expect(renewed.status).toBe(200);
  });

  describe('sair dos outros aparelhos', () => {
    const others = (token?: string) =>
      call<{ ended: number }>(server, 'POST', '/auth/logout-others', {
        ...(token === undefined ? {} : { token }),
      });
    const me = (token: string) => call(server, 'GET', '/me', { token });
    const renew = (refreshToken: string) =>
      call<TokenPair>(server, 'POST', '/auth/refresh', { body: { refreshToken } });

    it('encerra as outras, mantém esta e a conta, e repetir não muda nada', async () => {
      const player = await newPlayer(server);
      await setLogin(server, player.token, 'aparelhos');
      const here = (await login(server, 'aparelhos')).body;
      const phone = (await login(server, 'aparelhos')).body;
      const stranger = await signUp(server);

      const first = await others(here.accessToken);
      expect(first.status).toBe(200);
      expect(first.headers['cache-control']).toBe('no-store');
      expect(first.body).toEqual({ ended: 2 });
      for (const token of [player.token, phone.accessToken]) {
        refused(await me(token), 401, 'SESSION_REVOKED');
      }
      refused(await renew(phone.refreshToken), 401, 'SESSION_REVOKED');

      expect((await others(here.accessToken)).body).toEqual({ ended: 0 });
      expect((await me(here.accessToken)).status).toBe(200);
      expect((await me(stranger.accessToken)).status).toBe(200);
      const games = await call(server, 'GET', '/games', { token: here.accessToken });
      expect(JSON.stringify(games.body)).toContain(player.game.id);
      expect((await renew(here.refreshToken)).status).toBe(200);
      // A senha continua valendo: quem é da casa volta.
      expect((await login(server, 'aparelhos')).status).toBe(200);
    });

    it('exige sessão, e quem já saiu não derruba ninguém', async () => {
      refused(await others(), 401, 'UNAUTHORIZED');
      const { accessToken } = await signUp(server);
      await setLogin(server, accessToken, 'jasaiu');
      const phone = (await login(server, 'jasaiu')).body;
      await call(server, 'POST', '/auth/logout', { token: phone.accessToken });
      refused(await others(phone.accessToken), 401, 'SESSION_REVOKED');
      expect((await me(accessToken)).status).toBe(200);
    });

    it('dois aparelhos pedindo juntos: um fica, e nunca caem os dois', async () => {
      const { accessToken } = await signUp(server);
      await setLogin(server, accessToken, 'juntos');
      for (let round = 0; round < 5; round += 1) {
        const pair = [
          (await login(server, 'juntos')).body.accessToken,
          (await login(server, 'juntos')).body.accessToken,
        ];
        const replies = await Promise.all(pair.map(others));
        expect(replies.map((reply) => reply.status).sort()).toEqual([200, 401]);
        const alive = await Promise.all(pair.map(me));
        expect(alive.map((reply) => reply.status)).toEqual(replies.map((reply) => reply.status));
      }
    });

    it('uma sessão vencida não conta como aparelho', async () => {
      const own = fakeClock();
      const app = await createTestApp({ clock: own });
      try {
        const old = await signUp(app);
        await setLogin(app, old.accessToken, 'vencida');
        own.advance(366 * 24 * 60 * 60 * 1000);
        const now = (await login(app, 'vencida')).body;
        const reply = await call(app, 'POST', '/auth/logout-others', { token: now.accessToken });
        expect(reply.body).toEqual({ ended: 0 });
      } finally {
        await app.close();
      }
    });
  });

  it('recusa nome e senha fora da regra, senha igual ao nome e quem não tem sessão', async () => {
    const { accessToken } = await signUp(server);
    for (const [name, password] of [
      ['ab', PASSWORD],
      ['x'.repeat(25), PASSWORD],
      ['com espaço', PASSWORD],
      ['eu@exemplo.com', PASSWORD],
      ['valido', 'curta12'],
      ['valido', 'x'.repeat(129)],
      ['mesmonome', 'MesmoNome'],
    ] as const) {
      refused(await setLogin(server, accessToken, name, password), 400, 'VALIDATION');
    }
    refused(
      await call(server, 'PUT', '/auth/login', {
        body: { loginName: 'valido', password: PASSWORD },
      }),
      401,
      'UNAUTHORIZED',
    );
  });

  it('muitas tentativas fecham a entrada por aquele nome, até em rajada, e não quem já joga', async () => {
    const auth = await signUp(server);
    await setLogin(server, auth.accessToken, 'alvo');
    const burst = await Promise.all(
      Array.from({ length: MAX_FAILURES + 4 }, () => login(server, 'alvo', 'chute qualquer')),
    );
    expect(burst.filter((reply) => reply.status === 401)).toHaveLength(MAX_FAILURES);
    expect(burst.filter((reply) => reply.status === 429)).toHaveLength(4);
    refused(await login(server, 'alvo'), 429, 'RATE_LIMITED');
    expect((await call(server, 'GET', '/me', { token: auth.accessToken })).status).toBe(200);

    clock.advance(FAILURE_WINDOW_MS);
    expect((await login(server, 'alvo')).status).toBe(200);
  });

  it('um nome impossível recebe a mesma recusa, e não um erro do servidor', async () => {
    for (const name of ['nome\u0000', 'com espaço', 'eu@exemplo.com', '']) {
      refused(await login(server, name), 401, 'UNAUTHORIZED');
    }
  });

  it('confere poucas senhas por vez: o excesso é recusado na hora, sem contar como erro', async () => {
    const auth = await signUp(server);
    await setLogin(server, auth.accessToken, 'multidao');
    const room = MAX_RUNNING + MAX_WAITING;
    const rush = await Promise.allSettled(
      Array.from({ length: room + 5 }, () => verifyPassword('chute qualquer', null)),
    );
    expect(rush.filter((one) => one.status === 'fulfilled')).toHaveLength(room);
    expect(rush.filter((one) => one.status === 'rejected')).toHaveLength(5);

    // Com a fila cheia, a entrada certa é recusada muitas vezes e o nome não fica bloqueado.
    const full = Array.from({ length: room }, () => verifyPassword('chute qualquer', null));
    const turned = await Promise.all(
      Array.from({ length: MAX_FAILURES + 2 }, () => login(server, 'multidao')),
    );
    await Promise.all(full);
    expect(turned.some((reply) => reply.status === 429)).toBe(true);
    expect((await login(server, 'multidao')).status).toBe(200);
  });

  it('limita as tentativas por endereço, qualquer que seja o nome', async () => {
    const ip = freshIp();
    const statuses: number[] = [];
    for (let index = 0; index < 31; index += 1) {
      statuses.push((await login(server, `nome-${index}`, PASSWORD, ip)).status);
    }
    expect(statuses.slice(0, 30).every((status) => status === 401)).toBe(true);
    expect(statuses[30]).toBe(429);
  });
});
