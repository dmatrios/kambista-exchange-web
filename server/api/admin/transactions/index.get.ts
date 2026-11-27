import { requestBackend } from '../../../utils/backend';

export default defineEventHandler((event) => {
  const userId = getQuery(event).userId;
  const query =
    typeof userId === 'string' && userId ? '?userId=' + encodeURIComponent(userId) : '';
  return requestBackend(event, '/admin/transactions' + query, { authenticated: true });
});
