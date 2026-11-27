import { requestBackend } from '../../utils/backend';

export default defineEventHandler((event) => {
  const search = getQuery(event).search;
  const query = typeof search === 'string' ? search : '';
  return requestBackend(event, '/admin/users?search=' + encodeURIComponent(query), {
    authenticated: true,
  });
});
