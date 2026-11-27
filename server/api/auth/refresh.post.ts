import { renewSession } from '../../utils/backend';

export default defineEventHandler(async (event) => {
  const session = await renewSession(event);
  return { usuario: session.usuario };
});
