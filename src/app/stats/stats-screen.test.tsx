import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeServerClient } from '../../../test/fake-server-client';
import type { LatestGame } from '../../client/server-client';
import { ServerClientProvider } from '../server-client-context';
import { StatsScreen } from './stats-screen';

const finished: LatestGame = {
  id: 'g1',
  xName: 'Alice',
  oName: 'Bob',
  status: 'finished',
  result: 'win',
  winnerName: 'Alice',
  finishedAt: '2026-05-01T10:30:00.000Z',
};
const abandoned: LatestGame = {
  ...finished,
  id: 'g2',
  xName: 'Carol',
  oName: null,
  status: 'abandoned',
  result: null,
  winnerName: null,
};

function renderStats(client = createFakeServerClient()) {
  render(
    <ServerClientProvider client={client}>
      <StatsScreen />
    </ServerClientProvider>,
  );
  return client;
}

describe('StatsScreen', () => {
  it('shows a loading state first', async () => {
    const client = createFakeServerClient();
    client.setStats([], [finished]);
    renderStats(client);

    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    await screen.findByText('Alice vs Bob');
    expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument();
  });

  it('shows the players and the latest games, abandoned ones labelled', async () => {
    const client = createFakeServerClient();
    client.setStats(
      [{ id: 'p1', name: 'Alice', played: 2, wins: 1, losses: 0, draws: 1 }],
      [finished, abandoned],
    );
    renderStats(client);

    expect(
      await screen.findByRole('cell', { name: 'Alice' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Alice vs Bob')).toBeInTheDocument();
    expect(screen.getByText('Carol vs —')).toBeInTheDocument();
    expect(screen.getByText('Abandoned')).toBeInTheDocument();
  });

  it('shows an empty state when there are no games', async () => {
    renderStats();

    expect(await screen.findByText('No games yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows an error when the stats cannot be loaded', async () => {
    const client = createFakeServerClient();
    client.failStats('unreachable');
    renderStats(client);

    expect(
      await screen.findByText('Something went wrong. Try again.'),
    ).toBeInTheDocument();
  });

  it('links back home', async () => {
    renderStats();
    await screen.findByText('No games yet');

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '/',
    );
  });
});
