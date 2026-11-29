import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { createFakeServerClient } from '../../../../test/fake-server-client';
import { readStoredPlayer, storePlayer } from '../../../client/player-storage';
import { ServerClientProvider } from '../../server-client-context';
import { GameScreen } from './game-screen';

function renderGame(
  fake: ReturnType<typeof createFakeServerClient>,
  gameId: string,
) {
  render(
    <ServerClientProvider client={fake}>
      <GameScreen gameId={gameId} />
    </ServerClientProvider>,
  );
}

describe('GameScreen', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the creator the link to send and keeps the game waiting', async () => {
    const user = userEvent.setup();
    const fake = createFakeServerClient();
    const alice = fake.addPlayer('Alice');
    storePlayer(alice);
    const game = fake.addGame(alice);
    const link = `${window.location.origin}/game/${game.id}`;

    renderGame(fake, game.id);

    expect(await screen.findByText(link)).toBeInTheDocument();
    expect(screen.getByText('Playing as Alice')).toBeInTheDocument();
    expect(
      screen.getByText('Waiting for a friend to join'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(await navigator.clipboard.readText()).toBe(link);
    expect(fake.game(game.id)?.o).toBeNull();
  });

  it('asks a visitor for a name, then joins and shows both names', async () => {
    const user = userEvent.setup();
    const fake = createFakeServerClient();
    const game = fake.addGame(fake.addPlayer('Alice'));

    renderGame(fake, game.id);
    await user.type(await screen.findByLabelText('Your name'), 'Bob');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(fake.game(game.id)?.o?.name).toBe('Bob');
    expect(readStoredPlayer()?.name).toBe('Bob');
  });

  it('shows both names to a player who already holds the second seat', async () => {
    const fake = createFakeServerClient();
    const bob = fake.addPlayer('Bob');
    storePlayer(bob);
    const game = fake.addGame(fake.addPlayer('Alice'), bob);

    renderGame(fake, game.id);

    expect(await screen.findByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('says Game not found for an unknown game', async () => {
    const fake = createFakeServerClient();
    storePlayer(fake.addPlayer('Alice'));

    renderGame(fake, 'missing');

    expect(await screen.findByText('Game not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('says This game is not available for a full game', async () => {
    const fake = createFakeServerClient();
    storePlayer(fake.addPlayer('Carol'));
    const game = fake.addGame(fake.addPlayer('Alice'), fake.addPlayer('Bob'));

    renderGame(fake, game.id);

    expect(
      await screen.findByText('This game is not available'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(fake.game(game.id)?.o?.name).toBe('Bob');
  });
});
