import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayerStatsTable } from './player-stats-table';

describe('PlayerStatsTable', () => {
  it('shows the numbers of each player in its row', () => {
    render(
      <PlayerStatsTable
        players={[
          { id: 'p1', name: 'Alice', played: 5, wins: 3, losses: 1, draws: 1 },
          { id: 'p2', name: 'Bob', played: 4, wins: 1, losses: 3, draws: 0 },
        ]}
      />,
    );

    const headers = screen
      .getAllByRole('columnheader')
      .map((header) => header.textContent);
    expect(headers).toEqual(['Player', 'Played', 'Wins', 'Losses', 'Draws']);
    const alice = within(screen.getByRole('row', { name: /Alice/ }));
    expect(alice.getAllByRole('cell').map((cell) => cell.textContent)).toEqual([
      'Alice',
      '5',
      '3',
      '1',
      '1',
    ]);
    const bob = within(screen.getByRole('row', { name: /Bob/ }));
    expect(bob.getAllByRole('cell').map((cell) => cell.textContent)).toEqual([
      'Bob',
      '4',
      '1',
      '3',
      '0',
    ]);
  });
});
