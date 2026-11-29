import { describe, expect, it } from 'vitest';
import { createHttpClient } from './http-client';
import type { GameState } from './server-client';

const game: GameState = {
  id: 'g1',
  x: { id: 'p1', name: 'Alice' },
  o: null,
  board: Array<null>(9).fill(null),
  nextTurn: 'X',
  status: 'waiting',
  result: null,
  winner: null,
};

function setup(status: number, body?: unknown) {
  const requests: { url: string; init: RequestInit | undefined }[] = [];
  const fetchFn: typeof fetch = (input, init) => {
    requests.push({
      url: input instanceof Request ? input.url : String(input),
      init,
    });
    const payload = body === undefined ? null : JSON.stringify(body);
    return Promise.resolve(new Response(payload, { status }));
  };
  const client = createHttpClient({
    baseUrl: 'http://server.test/',
    fetch: fetchFn,
  });
  const only = () => {
    const [request] = requests;
    if (request === undefined) throw new Error('no request was sent');
    return {
      url: request.url,
      method: request.init?.method,
      body: request.init?.body,
      headers: new Headers(request.init?.headers),
    };
  };
  return { client, only };
}

describe('createHttpClient', () => {
  it('creates a player with a JSON body and no token', async () => {
    const player = { id: 'p1', name: 'Alice', token: 't1' };
    const { client, only } = setup(201, player);

    const result = await client.createPlayer('Alice');

    expect(result).toEqual({ ok: true, value: player });
    const request = only();
    expect(request.url).toBe('http://server.test/players');
    expect(request.method).toBe('POST');
    expect(request.body).toBe(JSON.stringify({ name: 'Alice' }));
    expect(request.headers.get('Content-Type')).toBe('application/json');
    expect(request.headers.has('Authorization')).toBe(false);
  });

  it('creates a game with the Bearer token', async () => {
    const { client, only } = setup(201, game);

    const result = await client.createGame('t1');

    expect(result).toEqual({ ok: true, value: game });
    const request = only();
    expect(request.url).toBe('http://server.test/games');
    expect(request.method).toBe('POST');
    expect(request.headers.get('Authorization')).toBe('Bearer t1');
  });

  it('joins a game with the Bearer token', async () => {
    const { client, only } = setup(200, game);

    const result = await client.joinGame('g1', 't2');

    expect(result).toEqual({ ok: true, value: game });
    const request = only();
    expect(request.url).toBe('http://server.test/games/g1/join');
    expect(request.method).toBe('POST');
    expect(request.headers.get('Authorization')).toBe('Bearer t2');
  });

  it('reads a game with the Bearer token', async () => {
    const { client, only } = setup(200, game);

    const result = await client.getGame('g1', 't2');

    expect(result).toEqual({ ok: true, value: game });
    const request = only();
    expect(request.url).toBe('http://server.test/games/g1');
    expect(request.method).toBe('GET');
    expect(request.headers.get('Authorization')).toBe('Bearer t2');
  });

  it('reads the player stats with no token', async () => {
    const rows = [
      { id: 'p1', name: 'Alice', played: 3, wins: 2, losses: 1, draws: 0 },
    ];
    const { client, only } = setup(200, rows);

    const result = await client.getPlayerStats();

    expect(result).toEqual({ ok: true, value: rows });
    const request = only();
    expect(request.url).toBe('http://server.test/stats/players');
    expect(request.method).toBe('GET');
    expect(request.headers.has('Authorization')).toBe(false);
  });

  it('reads the latest games with no token', async () => {
    const rows = [
      {
        id: 'g1',
        xName: 'Alice',
        oName: 'Bob',
        status: 'finished',
        result: 'win',
        winnerName: 'Alice',
        finishedAt: '2026-05-01T10:00:00.000Z',
      },
    ];
    const { client, only } = setup(200, rows);

    const result = await client.getLatestGames();

    expect(result).toEqual({ ok: true, value: rows });
    const request = only();
    expect(request.url).toBe('http://server.test/stats/games');
    expect(request.method).toBe('GET');
    expect(request.headers.has('Authorization')).toBe(false);
  });

  it('maps a 500 on the stats calls to unreachable', async () => {
    const { client } = setup(500, { message: 'no' });

    expect(await client.getPlayerStats()).toEqual({
      ok: false,
      error: 'unreachable',
    });
    expect(await client.getLatestGames()).toEqual({
      ok: false,
      error: 'unreachable',
    });
  });

  it.each([
    [404, 'not-found'],
    [409, 'conflict'],
    [400, 'rejected'],
    [401, 'rejected'],
    [500, 'unreachable'],
  ])('maps status %i to %s', async (status, error) => {
    const { client } = setup(status, { message: 'no' });

    const result = await client.joinGame('g1', 't1');

    expect(result).toEqual({ ok: false, error });
  });

  it('maps a failed fetch to unreachable', async () => {
    const client = createHttpClient({
      baseUrl: 'http://server.test',
      fetch: () => Promise.reject(new TypeError('network down')),
    });

    const result = await client.getGame('g1', 't1');

    expect(result).toEqual({ ok: false, error: 'unreachable' });
  });
});
