import { describe, expect, it } from 'vitest';
import type { GameListener, GameState } from './server-client';
import { createSocketClient } from './socket-client';

const game: GameState = {
  id: 'game-1',
  x: { id: 'p1', name: 'Alice' },
  o: { id: 'p2', name: 'Bob' },
  board: Array<null>(9).fill(null),
  nextTurn: 'X',
  status: 'active',
  result: null,
  winner: null,
};

function fakeSocketServer() {
  const handlers = new Map<string, (payload?: unknown) => void>();
  const emitted: { event: string; payload?: unknown }[] = [];
  const connections: { url: string; token: string }[] = [];
  let disconnected = false;
  const connect = (url: string, options: { auth: { token: string } }) => {
    connections.push({ url, token: options.auth.token });
    return {
      on: (event: string, handler: (payload?: unknown) => void) => {
        handlers.set(event, handler);
      },
      emit: (event: string, payload?: unknown) => {
        emitted.push({ event, payload });
      },
      disconnect: () => {
        disconnected = true;
      },
    };
  };
  return {
    connect,
    emitted,
    connections,
    isDisconnected: () => disconnected,
    receive: (event: string, payload?: unknown) => {
      handlers.get(event)?.(payload);
    },
  };
}

function recordingListener(received: unknown[]): GameListener {
  return {
    onState: (state) => received.push(['state', state]),
    onOver: (over) => received.push(['over', over]),
    onError: (error) => received.push(['error', error]),
    onRematchOffered: () => received.push(['rematch-offered']),
    onRematchStarted: (id) => received.push(['rematch-started', id]),
    onOpponentLeft: () => received.push(['opponent-left']),
  };
}

describe('createSocketClient', () => {
  it('connects to the address with the token and joins the game on each connect', () => {
    const server = fakeSocketServer();
    const client = createSocketClient({
      url: 'http://server',
      connect: server.connect,
    });

    expect(server.connections).toEqual([]);
    client.connectGame('game-1', 'secret', recordingListener([]));
    server.receive('connect');
    server.receive('connect');

    expect(server.connections).toEqual([
      { url: 'http://server', token: 'secret' },
    ]);
    expect(server.emitted).toEqual([
      { event: 'game:join', payload: { gameId: 'game-1' } },
      { event: 'game:join', payload: { gameId: 'game-1' } },
    ]);
  });

  it('passes each server event to the listener', () => {
    const server = fakeSocketServer();
    const received: unknown[] = [];
    createSocketClient({
      url: 'http://server',
      connect: server.connect,
    }).connectGame('game-1', 'secret', recordingListener(received));

    server.receive('game:state', game);
    server.receive('game:over', { result: 'win', winnerId: 'p1' });
    server.receive('game:error', { code: 'not-your-turn', message: 'No' });
    server.receive('game:rematch-offered');
    server.receive('game:rematch-started', { gameId: 'game-2' });
    server.receive('game:opponent-left');

    expect(received).toEqual([
      ['state', game],
      ['over', { result: 'win', winnerId: 'p1' }],
      ['error', { code: 'not-your-turn', message: 'No' }],
      ['rematch-offered'],
      ['rematch-started', 'game-2'],
      ['opponent-left'],
    ]);
  });

  it('sends moves and rematch requests, and disconnects on close', () => {
    const server = fakeSocketServer();
    const connection = createSocketClient({
      url: 'http://server',
      connect: server.connect,
    }).connectGame('game-1', 'secret', recordingListener([]));

    connection.move(4);
    connection.rematch();
    connection.close();

    expect(server.emitted).toEqual([
      { event: 'game:move', payload: { gameId: 'game-1', cell: 4 } },
      { event: 'game:rematch', payload: { gameId: 'game-1' } },
    ]);
    expect(server.isDisconnected()).toBe(true);
  });
});
