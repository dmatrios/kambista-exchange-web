import type { AuthUser } from '../../../app/types/auth';
import { requestBackend, SESSION_COOKIE, REFRESH_COOKIE } from '../../utils/backend';

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store');
  if (!getCookie(event, SESSION_COOKIE) && !getCookie(event, REFRESH_COOKIE))
    return { authenticated: false };
  try {
    const { role } = await requestBackend<{ role: AuthUser['rol'] }>(
      event,
      '/auth/session',
      { authenticated: true },
    );
    return { authenticated: true, role };
  } catch (error) {
    if (isError(error) && error.statusCode === 401) return { authenticated: false };
    throw error;
  }
});
