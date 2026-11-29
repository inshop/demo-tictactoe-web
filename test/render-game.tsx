import { render, screen, waitFor } from '@testing-library/react';
import { expect } from 'vitest';
import { GameScreen } from '../src/app/game/[id]/game-screen';
import { ServerClientProvider } from '../src/app/server-client-context';
import { storePlayer } from '../src/client/player-storage';
import {
  createFakeServerClient,
  type FakeServerClient,
} from './fake-server-client';

export function renderGame(fake: FakeServerClient, gameId: string) {
  render(
    <ServerClientProvider client={fake}>
      <GameScreen gameId={gameId} />
    </ServerClientProvider>,
  );
}

// The page shows the game before its effect connects the socket, and an event
// pushed before the connection exists is lost. Tests wait for the join first.
export async function waitForJoin(fake: FakeServerClient, gameId: string) {
  await waitFor(() => {
    expect(fake.sent(gameId)).toContainEqual({ event: 'game:join' });
  });
}

// Alice (stored in the browser) plays X against Bob in an active game, and
// the page has shown the board and joined the game on the socket.
export async function renderActiveGame() {
  const fake = createFakeServerClient();
  const alice = fake.addPlayer('Alice');
  storePlayer(alice);
  const game = fake.addGame(alice, fake.addPlayer('Bob'));
  renderGame(fake, game.id);
  await screen.findByRole('button', { name: 'Cell 1' });
  await waitForJoin(fake, game.id);
  return { fake, game, alice };
}
