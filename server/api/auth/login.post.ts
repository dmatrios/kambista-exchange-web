import type { LoginInput, LoginResponse } from '../../../app/types/auth';
import { requestBackend, saveSession } from '../../utils/backend';

export default defineEventHandler(async (event) => {
  const input = await readBody<LoginInput>(event);
  const response = await requestBackend<LoginResponse>(event, '/auth/login', {
    method: 'POST',
    body: input,
  });
  saveSession(event, response);

  return { usuario: response.usuario };
});
