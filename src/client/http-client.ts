import type {
  GameSocket,
  ServerClient,
  ServerError,
  ServerResult,
} from './server-client';

interface HttpClientOptions {
  baseUrl: string;
  fetch?: typeof fetch;
}

const UNREACHABLE: ServerResult<never> = { ok: false, error: 'unreachable' };

function toError(status: number): ServerError {
  if (status === 404) return 'not-found';
  if (status === 409) return 'conflict';
  return status >= 400 && status < 500 ? 'rejected' : 'unreachable';
}

function bearer(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export function createHttpClient({
  baseUrl,
  fetch: fetchFn = globalThis.fetch.bind(globalThis),
}: HttpClientOptions): Omit<ServerClient, keyof GameSocket> {
  const root = baseUrl.replace(/\/+$/, '');

  async function call<T>(
    path: string,
    init: RequestInit,
  ): Promise<ServerResult<T>> {
    try {
      const response = await fetchFn(`${root}${path}`, init);
      if (!response.ok) return { ok: false, error: toError(response.status) };
      const value: unknown = await response.json();
      return { ok: true, value: value as T };
    } catch {
      return UNREACHABLE;
    }
  }

  const gamePath = (gameId: string) => `/games/${encodeURIComponent(gameId)}`;

  return {
    createPlayer: (name) =>
      call('/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      }),
    createGame: (token) =>
      call('/games', { method: 'POST', headers: bearer(token) }),
    joinGame: (gameId, token) =>
      call(`${gamePath(gameId)}/join`, {
        method: 'POST',
        headers: bearer(token),
      }),
    getGame: (gameId, token) =>
      call(gamePath(gameId), { method: 'GET', headers: bearer(token) }),
    getPlayerStats: () => call('/stats/players', { method: 'GET' }),
    getLatestGames: () => call('/stats/games', { method: 'GET' }),
  };
}
