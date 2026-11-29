import { useEffect, useRef, useState } from 'react';
import type {
  GameState,
  Player,
  ServerClient,
  ServerError,
  ServerResult,
} from '../../../client/server-client';
import { useServerClient } from '../../server-client-context';

type GameSeat =
  | { status: 'loading' }
  | { status: 'ready'; game: GameState }
  | { status: 'error'; error: ServerError };

// A player who already holds a seat only reads the game: joining a game that
// is no longer waiting answers 409.
async function seatPlayer(
  client: ServerClient,
  gameId: string,
  player: Player,
): Promise<ServerResult<GameState>> {
  const current = await client.getGame(gameId, player.token);
  const seated =
    current.ok &&
    (current.value.x.id === player.id || current.value.o?.id === player.id);
  if (!current.ok || seated) return current;
  return client.joinGame(gameId, player.token);
}

// Loads the game and seats the player in it.
export function useGameSeat(gameId: string, player: Player): GameSeat {
  const client = useServerClient();
  const [seat, setSeat] = useState<GameSeat>({ status: 'loading' });
  // One request chain per mount, even when React runs the effect twice.
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    void seatPlayer(client, gameId, player).then((result) => {
      setSeat(
        result.ok
          ? { status: 'ready', game: result.value }
          : { status: 'error', error: result.error },
      );
    });
  }, [client, gameId, player]);

  return seat;
}
