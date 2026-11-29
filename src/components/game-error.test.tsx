import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GameError } from './game-error';

describe('GameError', () => {
  it('shows its message and a way back home', () => {
    render(<GameError message="Game not found" />);

    expect(screen.getByText('Game not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      '/',
    );
  });
});
