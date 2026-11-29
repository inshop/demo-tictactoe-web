import type { ServerError } from '../client/server-client';

export const GENERIC_ERROR = 'Something went wrong. Try again.';

const gameMessages: Record<ServerError, string> = {
  'not-found': 'Game not found',
  conflict: 'This game is not available',
  rejected: GENERIC_ERROR,
  unreachable: GENERIC_ERROR,
};

export function gameErrorMessage(error: ServerError): string {
  return gameMessages[error];
}
