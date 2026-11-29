import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LatestGamesList } from './latest-games-list';

interface LatestGame {
  id: string;
  xName: string;
  oName: string | null;
  status: 'finished' | 'abandoned';
  result: 'win' | 'draw' | null;
  winnerName: string | null;
  finishedAt: string;
}

const win: LatestGame = {
  id: 'g1',
  xName: 'Alice',
  oName: 'Bob',
  status: 'finished',
  result: 'win',
  winnerName: 'Bob',
  finishedAt: '2026-05-01T10:30:00.000Z',
};

describe('LatestGamesList', () => {
  it('shows both names, the winner and the finished time', () => {
    render(<LatestGamesList games={[win]} />);

    expect(screen.getByText('Alice vs Bob')).toBeInTheDocument();
    expect(screen.getByText('Winner: Bob')).toBeInTheDocument();
    expect(
      screen.getByText(new Date(win.finishedAt).toLocaleString('en')),
    ).toBeInTheDocument();
  });

  it('labels a draw', () => {
    render(
      <LatestGamesList
        games={[{ ...win, result: 'draw', winnerName: null }]}
      />,
    );

    expect(screen.getByText('Draw')).toBeInTheDocument();
    expect(screen.queryByText(/Winner/)).not.toBeInTheDocument();
  });

  it('labels an abandoned game that never got a second player', () => {
    render(
      <LatestGamesList
        games={[
          {
            ...win,
            oName: null,
            status: 'abandoned',
            result: null,
            winnerName: null,
          },
        ]}
      />,
    );

    expect(screen.getByText('Alice vs —')).toBeInTheDocument();
    expect(screen.getByText('Abandoned')).toBeInTheDocument();
    expect(screen.queryByText(/Winner/)).not.toBeInTheDocument();
  });
});
