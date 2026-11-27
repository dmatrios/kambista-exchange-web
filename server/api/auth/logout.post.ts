import { clearAuthCookies, REFRESH_COOKIE, requestBackend } from '../../utils/backend';

export default defineEventHandler(async (event) => {
  const token = getCookie(event, REFRESH_COOKIE);
  try {
    if (token)
      await requestBackend(event, '/auth/logout', {
        method: 'POST',
        body: { refresh_token: token },
      });
  } catch (error) {
    if (!isError(error) || error.statusCode !== 401) throw error;
  } finally {
    clearAuthCookies(event);
  }
  return { ok: true };
});
