import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeServerClient } from '../../test/fake-server-client';
import { readStoredPlayer, storePlayer } from '../client/player-storage';
import Home from './page';
import { ServerClientProvider } from './server-client-context';

const router = vi.hoisted(() => ({ pushed: [] as string[] }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: (path: string) => {
      router.pushed.push(path);
    },
  }),
}));

describe('Home', () => {
  beforeEach(() => {
    window.localStorage.clear();
    router.pushed.length = 0;
  });

  it('shows the title Tic-tac-toe', () => {
    render(<Home />);

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Tic-tac-toe',
    });

    expect(heading).toBeInTheDocument();
  });

  it('links to the stats page', () => {
    render(<Home />);

    expect(screen.getByRole('link', { name: 'Stats' })).toHaveAttribute(
      'href',
      '/stats',
    );
  });

  it('asks for a name, creates the player and keeps it', async () => {
    const user = userEvent.setup();
    render(
      <ServerClientProvider client={createFakeServerClient()}>
        <Home />
      </ServerClientProvider>,
    );

    await user.type(await screen.findByLabelText('Your name'), 'Alice');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Playing as Alice')).toBeInTheDocument();
    expect(readStoredPlayer()?.name).toBe('Alice');
    expect(screen.queryByLabelText('Your name')).not.toBeInTheDocument();
  });

  it('skips the name prompt for a stored player', async () => {
    const fake = createFakeServerClient();
    storePlayer(fake.addPlayer('Alice'));
    render(
      <ServerClientProvider client={fake}>
        <Home />
      </ServerClientProvider>,
    );

    expect(await screen.findByText('Playing as Alice')).toBeInTheDocument();
    expect(screen.queryByLabelText('Your name')).not.toBeInTheDocument();
  });

  it('opens the page of the new game', async () => {
    const user = userEvent.setup();
    const fake = createFakeServerClient();
    const alice = fake.addPlayer('Alice');
    storePlayer(alice);
    render(
      <ServerClientProvider client={fake}>
        <Home />
      </ServerClientProvider>,
    );

    await user.click(await screen.findByRole('button', { name: 'New game' }));

    const [created] = fake.games();
    expect(created?.x.id).toBe(alice.id);
    await vi.waitFor(() => {
      expect(router.pushed).toEqual([`/game/${created?.id ?? ''}`]);
    });
  });
});
