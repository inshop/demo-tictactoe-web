import { useEffect, useState } from 'react';
import type { LatestGame, PlayerStats } from '../../client/server-client';
import { useServerClient } from '../server-client-context';

type Stats =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; players: PlayerStats[]; games: LatestGame[] };

// Loads the player stats and the latest games once. Either call failing is an error.
export function useStats(): Stats {
  const client = useServerClient();
  const [stats, setStats] = useState<Stats>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    void Promise.all([client.getPlayerStats(), client.getLatestGames()]).then(
      ([players, games]) => {
        if (!active) return;
        setStats(
          players.ok && games.ok
            ? { status: 'loaded', players: players.value, games: games.value }
            : { status: 'error' },
        );
      },
    );
    return () => {
      active = false;
    };
  }, [client]);

  return stats;
}
