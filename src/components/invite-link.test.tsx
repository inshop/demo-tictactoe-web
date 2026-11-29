import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { InviteLink } from './invite-link';

describe('InviteLink', () => {
  it('shows the link, copies it and says it waits for a friend', async () => {
    const user = userEvent.setup();
    const link = 'http://localhost:3000/game/g1';
    render(<InviteLink link={link} />);

    expect(screen.getByText(link)).toBeInTheDocument();
    expect(
      screen.getByText('Waiting for a friend to join'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(await navigator.clipboard.readText()).toBe(link);
  });
});
