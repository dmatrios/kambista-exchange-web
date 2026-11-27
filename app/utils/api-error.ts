export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error !== 'object' || error === null) return fallback;

  if ('statusMessage' in error && typeof error.statusMessage === 'string') {
    return error.statusMessage;
  }

  if ('data' in error && typeof error.data === 'object' && error.data !== null) {
    const message = 'message' in error.data ? error.data.message : undefined;
    if (typeof message === 'string') return message;
    if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
      return message.join(' ');
    }
  }

  return fallback;
}
