import { useCallback, useState, useSyncExternalStore } from 'react';
import {
  readStoredPlayer,
  storePlayer,
  subscribeToPlayer,
} from '../client/player-storage';
import type { Player } from '../client/server-client';
import { GENERIC_ERROR } from './error-messages';
import { useServerClient } from './server-client-context';

const readOnServer = () => undefined;

// player is undefined until the browser storage has been read, null when no
// player is stored. register creates the player on the server and stores it.
export function useStoredPlayer(): {
  player: Player | null | undefined;
  register: (name: string) => Promise<void>;
  registerError: string | undefined;
} {
  const client = useServerClient();
  const player = useSyncExternalStore<Player | null | undefined>(
    subscribeToPlayer,
    readStoredPlayer,
    readOnServer,
  );
  const [registerError, setRegisterError] = useState<string>();

  const register = useCallback(
    async (name: string) => {
      const result = await client.createPlayer(name);
      if (result.ok) {
        setRegisterError(undefined);
        storePlayer(result.value);
      } else {
        setRegisterError(GENERIC_ERROR);
      }
    },
    [client],
  );

  return { player, register, registerError };
}
