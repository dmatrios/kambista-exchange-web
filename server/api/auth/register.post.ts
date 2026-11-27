import type { RegisterInput, RegisterResponse } from '../../../app/types/auth';
import { requestBackend } from '../../utils/backend';

export default defineEventHandler(async (event) => {
  const input = await readBody<RegisterInput>(event);
  return requestBackend<RegisterResponse>(event, '/auth/register', {
    method: 'POST',
    body: input,
  });
});
