import {
  AnonymousRequestSchema,
  GithubAuthRequestSchema,
  GithubDevicePollRequestSchema,
  LoginRequestSchema,
  type LogoutOthersResponse,
  type RecoveryCodeResponse,
  RecoverRequestSchema,
  RefreshRequestSchema,
  SetLoginRequestSchema,
} from '@lotg/protocol';
import type { FastifyInstance } from 'fastify';

import { fetchGithubId } from '../auth/github';
import { pollGithubDevice, startGithubDevice } from '../auth/githubDevice';
import { LoginAttempts } from '../auth/loginAttempts';
import {
  createAnonymousAccount,
  linkOrSignInWithGithub,
  login,
  recoverAccount,
  revokeOtherSessions,
  revokeSession,
  rotateRecoveryCode,
  rotateRefreshToken,
  setLogin,
} from '../auth/service';
import type { AppContext } from '../context';
import { optionalIdentity, requireIdentity } from '../plugins/auth';
import { perIpLimit } from '../plugins/ratelimit';

/** Folga para uma casa ou uma escola atrás do mesmo endereço; o freio por nome cuida do resto. */
const LOGIN_PER_HOUR_PER_IP = 30;

export function registerAuthRoutes(app: FastifyInstance, ctx: AppContext): void {
  // Respostas com credenciais nunca podem ser guardadas por caches.
  app.addHook('onSend', async (request, reply) => {
    if (request.url.includes('/auth/')) {
      void reply.header('cache-control', 'no-store');
    }
  });

  app.post(
    '/auth/anonymous',
    { config: perIpLimit('anonymous', ctx.config.accountCreatePerHourPerIp, '1 hour') },
    async (request, reply) => {
      const body = AnonymousRequestSchema.parse(request.body);
      return reply.status(201).send(await createAnonymousAccount(ctx, body));
    },
  );

  app.post('/auth/refresh', async (request) => {
    const body = RefreshRequestSchema.parse(request.body);
    return rotateRefreshToken(ctx, body.refreshToken);
  });

  app.post('/auth/logout', async (request, reply) => {
    const identity = await requireIdentity(ctx, request);
    await revokeSession(ctx, identity.sessionId);
    return reply.status(204).send();
  });

  app.post('/auth/logout-others', async (request) => {
    const identity = await requireIdentity(ctx, request);
    const body: LogoutOthersResponse = { ended: await revokeOtherSessions(ctx, identity) };
    return body;
  });

  app.post('/auth/recovery-code', async (request) => {
    const identity = await requireIdentity(ctx, request);
    const body: RecoveryCodeResponse = { code: await rotateRecoveryCode(ctx, identity.accountId) };
    return body;
  });

  app.post(
    '/auth/recover',
    { config: perIpLimit('recover', ctx.config.recoveryAttemptsPerHourPerIp, '1 hour') },
    async (request) => {
      const body = RecoverRequestSchema.parse(request.body);
      return recoverAccount(ctx, body);
    },
  );

  app.put(
    '/auth/login',
    { config: perIpLimit('set-login', LOGIN_PER_HOUR_PER_IP, '1 hour') },
    async (request) => {
      const identity = await requireIdentity(ctx, request);
      return setLogin(ctx, identity.accountId, SetLoginRequestSchema.parse(request.body));
    },
  );

  const attempts = new LoginAttempts();
  app.post(
    '/auth/login',
    { config: perIpLimit('login', LOGIN_PER_HOUR_PER_IP, '1 hour') },
    async (request) => login(ctx, attempts, LoginRequestSchema.parse(request.body)),
  );

  // Device flow do GitHub: o servidor só repassa as chamadas (GDD §14.7).
  app.post(
    '/auth/github/device',
    {
      config: perIpLimit('github-device', ctx.config.githubDeviceStartsPerHourPerIp, '1 hour'),
    },
    async () => startGithubDevice(ctx),
  );

  app.post(
    '/auth/github/device/poll',
    // O GitHub pede 5 s entre consultas: 30 por minuto é folga para uma tentativa por IP.
    { config: perIpLimit('github-device-poll', 30, '1 minute') },
    async (request) => {
      const body = GithubDevicePollRequestSchema.parse(request.body);
      return pollGithubDevice(ctx, body.deviceCode);
    },
  );

  app.post('/auth/github', async (request) => {
    const body = GithubAuthRequestSchema.parse(request.body);
    const identity = await optionalIdentity(ctx, request);
    const githubId = await fetchGithubId(ctx, body.githubAccessToken);
    return linkOrSignInWithGithub(ctx, {
      githubId,
      currentAccountId: identity?.accountId ?? null,
      deviceLabel: body.deviceLabel,
      resolve: body.resolve,
    });
  });
}
