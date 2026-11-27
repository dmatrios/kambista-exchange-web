import type { H3Event } from 'h3';
import type { LoginResponse } from '../../app/types/auth';

export const SESSION_COOKIE = 'kambista_access';
export const REFRESH_COOKIE = 'kambista_refresh';

export function clearAuthCookies(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE, { path: '/' });
  deleteCookie(event, REFRESH_COOKIE, { path: '/' });
}

export function saveSession(event: H3Event, session: LoginResponse) {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };
  const maxAge = Number(useRuntimeConfig(event).sessionMaxAge);
  setCookie(event, SESSION_COOKIE, session.access_token, {
    ...options,
    maxAge: maxAge > 0 ? maxAge : 900,
  });
  setCookie(event, REFRESH_COOKIE, session.refresh_token, {
    ...options,
    maxAge: Math.max(
      0,
      Math.floor((Date.parse(session.refresh_expires_at) - Date.now()) / 1000),
    ),
  });
  setResponseHeader(event, 'Cache-Control', 'no-store');
}

export async function renewSession(event: H3Event): Promise<LoginResponse> {
  const refresh = getCookie(event, REFRESH_COOKIE);
  if (!refresh)
    throw createError({
      statusCode: 401,
      statusMessage: 'Inicia sesión para continuar.',
    });
  try {
    const session = await requestBackend<LoginResponse>(event, '/auth/refresh', {
      method: 'POST',
      body: { refresh_token: refresh },
    });
    saveSession(event, session);
    return session;
  } catch (error) {
    if (isError(error) && error.statusCode === 401) clearAuthCookies(event);
    throw error;
  }
}

interface BackendRequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  authenticated?: boolean;
}

export async function requestBackend<T>(
  event: H3Event,
  path: string,
  options: BackendRequestOptions = {},
  renewed = false,
  accessToken?: string,
): Promise<T> {
  const config = useRuntimeConfig(event);
  let token = accessToken ?? getCookie(event, SESSION_COOKIE);
  if (options.authenticated && !token) {
    const session = await renewSession(event);
    token = session.access_token;
    renewed = true;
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
      if (!renewed) {
        const session = await renewSession(event);
        return requestBackend<T>(event, path, options, true, session.access_token);
      }
      clearAuthCookies(event);
    }
    const message = backendMessage(payload) ?? 'No se pudo completar la solicitud.';
    throw createError({
      statusCode: response.status,
      statusMessage: message,
      data: payload,
    });
  }

  if (options.authenticated) event.context.accessToken = token;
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
