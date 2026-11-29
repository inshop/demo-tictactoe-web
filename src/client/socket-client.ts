import { io } from 'socket.io-client';
import type {
  GameListener,
  GameOver,
  GameSocket,
  GameSocketError,
  GameState,
} from './server-client';

interface SocketLike {
  on(event: string, handler: (payload: unknown) => void): unknown;
  emit(event: string, payload?: unknown): unknown;
  disconnect(): unknown;
}

type Connect = (
  url: string,
  options: { auth: { token: string } },
) => SocketLike;

interface SocketClientOptions {
  url: string;
  connect?: Connect;
}

export function createSocketClient({
  url,
  connect = io,
}: SocketClientOptions): GameSocket {
  return {
    connectGame(gameId, token, listener: GameListener) {
      const socket = connect(url, { auth: { token } });
      socket.on('connect', () => {
        socket.emit('game:join', { gameId });
      });
      socket.on('game:state', (game) => {
        listener.onState(game as GameState);
      });
      socket.on('game:over', (over) => {
        listener.onOver(over as GameOver);
      });
      socket.on('game:error', (error) => {
        listener.onError(error as GameSocketError);
      });
      socket.on('game:rematch-offered', () => {
        listener.onRematchOffered();
      });
      socket.on('game:rematch-started', (started) => {
        listener.onRematchStarted((started as { gameId: string }).gameId);
      });
      socket.on('game:opponent-left', () => {
        listener.onOpponentLeft();
      });
      return {
        move: (cell) => {
          socket.emit('game:move', { gameId, cell });
        },
        rematch: () => {
          socket.emit('game:rematch', { gameId });
        },
        close: () => {
          socket.disconnect();
        },
      };
    },
  };
}
