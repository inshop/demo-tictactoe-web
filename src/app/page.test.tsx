import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Home from './page';

describe('Home', () => {
  it('shows the title Tic-tac-toe', () => {
    render(<Home />);

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Tic-tac-toe',
    });

    expect(heading).toBeInTheDocument();
  });
});
