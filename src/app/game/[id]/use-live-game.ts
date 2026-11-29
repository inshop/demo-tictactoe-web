import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type {
  GameConnection,
  GameOver,
  GameState,
  Player,
} from '../../../client/server-client';
import type { RematchStatus } from '../../../components/result-dialog';
import { useServerClient } from '../../server-client-context';

function resultText(over: GameOver, playerId: string): string {
  if (over.result === 'draw') return 'Draw';
  return over.winnerId === playerId ? 'You won' : 'You lost';
}

function markOf(game: GameState, playerId: string) {
  if (game.x.id === playerId) return 'X';
  return game.o?.id === playerId ? 'O' : null;
}

// Follows the game over the socket. The server decides every state and
// result; this only mirrors them and gates the player's own moves.
export function useLiveGame(
  gameId: string,
  player: Player,
  initialGame: GameState,
) {
  const router = useRouter();
  const client = useServerClient();
  const connection = useRef<GameConnection | null>(null);
  const [game, setGame] = useState(initialGame);
  const [over, setOver] = useState<GameOver | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rematch, setRematch] = useState<RematchStatus>('none');
  const [opponentLeft, setOpponentLeft] = useState(false);

  useEffect(() => {
    const open = client.connectGame(gameId, player.token, {
      onState: (next) => {
        setGame(next);
        setError(null);
      },
      onOver: setOver,
      onError: ({ code, message }) => {
        if (code === 'opponent-left') setOpponentLeft(true);
        else setError(message);
      },
      onRematchOffered: () => {
        setRematch('offered');
      },
      onRematchStarted: (newGameId) => {
        router.push(`/game/${newGameId}`);
      },
      onOpponentLeft: () => {
        setOpponentLeft(true);
      },
    });
    connection.current = open;
    return () => {
      open.close();
      connection.current = null;
    };
  }, [client, gameId, player.token, router]);

  function canMove(cell: number): boolean {
    return (
      game.status === 'active' &&
      game.board[cell] === null &&
      markOf(game, player.id) === game.nextTurn
    );
  }

  return {
    game,
    result: over && resultText(over, player.id),
    error,
    rematch,
    opponentLeft,
    canMove,
    move: (cell: number) => {
      if (canMove(cell)) connection.current?.move(cell);
    },
    requestRematch: () => {
      connection.current?.rematch();
      setRematch('requested');
    },
  };
}
