import { requestBackend } from '../../utils/backend';

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id') ?? '';
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'El número de operación no es válido.',
    });
  }
  return requestBackend(event, `/transactions/${id}`, { authenticated: true });
});
