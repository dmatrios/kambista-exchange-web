import { requestBackend } from '../../utils/backend';

export default defineEventHandler((event) =>
  requestBackend(event, '/exchange-rates/latest', { authenticated: true }),
);
