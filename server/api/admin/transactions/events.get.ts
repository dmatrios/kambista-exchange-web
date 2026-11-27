import { SESSION_COOKIE } from '../../../utils/backend';

export default defineEventHandler(async (event) => {
  const token = getCookie(event, SESSION_COOKIE);
  if (!token)
    throw createError({
      statusCode: 401,
      statusMessage: 'Inicia sesión para continuar.',
    });
  const controller = new AbortController();
  const abort = () => controller.abort();
  event.node.res.once('close', abort);
  const timeout = setTimeout(abort, 10_000);
  try {
    const base = String(useRuntimeConfig(event).backendApiBase).replace(/\/+$/, '');
    const response = await fetch(base + '/admin/transactions/events', {
      headers: { authorization: 'Bearer ' + token, accept: 'text/event-stream' },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok || !response.body) {
      if (response.status === 401) deleteCookie(event, SESSION_COOKIE, { path: '/' });
      throw createError({
        statusCode: response.status || 503,
        statusMessage: 'No se pudo conectar con la actividad.',
      });
    }
    setResponseHeader(event, 'Content-Type', 'text/event-stream');
    setResponseHeader(event, 'Cache-Control', 'no-cache, no-transform');
    setResponseHeader(event, 'X-Accel-Buffering', 'no');
    await sendStream(event, response.body);
  } catch (error) {
    if (isError(error)) throw error;
    if (!event.node.res.destroyed)
      throw createError({
        statusCode: 503,
        statusMessage: 'La conexión de actividad no está disponible.',
      });
  } finally {
    clearTimeout(timeout);
    controller.abort();
    event.node.res.off('close', abort);
  }
});
