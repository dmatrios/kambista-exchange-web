import type { LoginInput, LoginResponse } from '../../../app/types/auth';
import { requestBackend, SESSION_COOKIE } from '../../utils/backend';

export default defineEventHandler(async (event) => {
  const input = await readBody<LoginInput>(event);
  const response = await requestBackend<LoginResponse>(event, '/auth/login', {
    method: 'POST',
    body: input,
  });
  const config = useRuntimeConfig(event);
  const configuredMaxAge = Number(config.sessionMaxAge);
  const maxAge = Number.isSafeInteger(configuredMaxAge) && configuredMaxAge > 0
    ? configuredMaxAge
    : 900;

  setCookie(event, SESSION_COOKIE, response.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  });

  return { usuario: response.usuario };
});
