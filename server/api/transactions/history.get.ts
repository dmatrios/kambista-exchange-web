import { getQuery } from 'h3';
import { requestBackend } from '../../utils/backend';

export default defineEventHandler((event) => {
  const query = new URLSearchParams();
  for (const key of ['startDate', 'endDate', 'userId', 'page', 'limit']) {
    const value = getQuery(event)[key];
    if (typeof value === 'string') query.set(key, value);
  }
  return requestBackend(event, `/transactions/history?${query.toString()}`, {
    authenticated: true,
  });
});
