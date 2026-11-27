import { requestBackend } from '../../utils/backend';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return requestBackend(event, '/transactions', {
    method: 'POST',
    body,
    authenticated: true,
  });
});
