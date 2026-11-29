import { act } from '@testing-library/react';
import type {
  GameListener,
  GameOver,
  GameSocket,
  GameSocketError,
  GameState,
} from '../src/client/server-client';

export interface SentMessage {
  event: 'game:join' | 'game:move' | 'game:rematch';
  cell?: number;
}

export interface FakeGameSocket extends GameSocket {
  tokens(gameId: string): string[];
  sent(gameId: string): SentMessage[];
  pushState(gameId: string, game: GameState): void;
  pushOver(gameId: string, over: GameOver): void;
  pushError(gameId: string, error: GameSocketError): void;
  pushRematchOffered(gameId: string): void;
  pushRematchStarted(gameId: string, newGameId: string): void;
  pushOpponentLeft(gameId: string): void;
}

interface Connection {
  gameId: string;
  token: string;
  listener: GameListener;
  open: boolean;
}

// An in-memory socket: it records what the page sends and lets a test push
// the events of docs/protocol.md of demo-tictactoe-server to the page.
export function createFakeGameSocket(): FakeGameSocket {
  const connections: Connection[] = [];
  const messages = new Map<string, SentMessage[]>();

  function record(gameId: string, message: SentMessage) {
    messages.set(gameId, [...(messages.get(gameId) ?? []), message]);
  }

  function push(gameId: string, deliver: (listener: GameListener) => void) {
    act(() => {
      for (const connection of connections) {
        if (connection.gameId === gameId && connection.open) {
          deliver(connection.listener);
        }
      }
    });
  }

  return {
    connectGame(gameId, token, listener) {
      const connection = { gameId, token, listener, open: true };
      connections.push(connection);
      record(gameId, { event: 'game:join' });
      return {
        move: (cell) => {
          record(gameId, { event: 'game:move', cell });
        },
        rematch: () => {
          record(gameId, { event: 'game:rematch' });
        },
        close: () => {
          connection.open = false;
        },
      };
    },
    tokens: (gameId) =>
      connections.filter((c) => c.gameId === gameId).map((c) => c.token),
    sent: (gameId) => messages.get(gameId) ?? [],
    pushState: (gameId, game) => {
      push(gameId, (listener) => {
        listener.onState(game);
      });
    },
    pushOver: (gameId, over) => {
      push(gameId, (listener) => {
        listener.onOver(over);
      });
    },
    pushError: (gameId, error) => {
      push(gameId, (listener) => {
        listener.onError(error);
      });
    },
    pushRematchOffered: (gameId) => {
      push(gameId, (listener) => {
        listener.onRematchOffered();
      });
    },
    pushRematchStarted: (gameId, newGameId) => {
      push(gameId, (listener) => {
        listener.onRematchStarted(newGameId);
      });
    },
    pushOpponentLeft: (gameId) => {
      push(gameId, (listener) => {
        listener.onOpponentLeft();
      });
    },
  };
}
