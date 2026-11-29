import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useServerClient } from './server-client-context';

// The lobby's new-game flow: creates a game and opens its page.
export function useNewGame() {
  const router = useRouter();
  const client = useServerClient();
  const [failed, setFailed] = useState(false);

  async function startGame(token: string) {
    const result = await client.createGame(token);
    setFailed(!result.ok);
    if (result.ok) router.push(`/game/${result.value.id}`);
  }

  return { startGame, failed };
}
