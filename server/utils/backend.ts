import type { H3Event } from 'h3';

export const SESSION_COOKIE = 'kambista_access';

interface BackendRequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  authenticated?: boolean;
}

export async function requestBackend<T>(
  event: H3Event,
  path: string,
  options: BackendRequestOptions = {},
): Promise<T> {
  const config = useRuntimeConfig(event);
  const token = getCookie(event, SESSION_COOKIE);
  if (options.authenticated && !token) {
    throw createError({ statusCode: 401, statusMessage: 'Inicia sesión para continuar.' });
  }

  const headers = new Headers();
  if (options.body !== undefined) headers.set('content-type', 'application/json');
  if (options.authenticated && token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  const backendBase = String(config.backendApiBase).replace(/\/+$/, '');
  let response: Response;
  try {
    response = await fetch(`${backendBase}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: 'La API no está disponible. Inténtalo de nuevo.',
    });
  }
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && options.authenticated) {
      deleteCookie(event, SESSION_COOKIE, { path: '/' });
    }
    const message = backendMessage(payload) ?? 'No se pudo completar la solicitud.';
    throw createError({
      statusCode: response.status,
      statusMessage: message,
      data: payload,
    });
  }

  return payload as T;
}

function backendMessage(payload: unknown): string | undefined {
  if (typeof payload !== 'object' || payload === null || !('message' in payload)) {
    return undefined;
  }
  const message = payload.message;
  if (typeof message === 'string') return message;
  if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
    return message.join(' ');
  }
  return undefined;
}
