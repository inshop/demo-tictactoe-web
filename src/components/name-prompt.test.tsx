import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NamePrompt } from './name-prompt';

describe('NamePrompt', () => {
  it('keeps Continue disabled for an empty and for a too long name', async () => {
    const user = userEvent.setup();
    render(<NamePrompt onSubmit={() => Promise.resolve()} />);
    const field = screen.getByLabelText('Your name');
    const button = screen.getByRole('button', { name: 'Continue' });

    expect(button).toBeDisabled();

    await user.type(field, '   ');
    expect(button).toBeDisabled();

    await user.clear(field);
    await user.type(field, 'x'.repeat(21));
    expect(button).toBeDisabled();

    await user.clear(field);
    await user.type(field, 'x'.repeat(20));
    expect(button).toBeEnabled();
  });

  it('submits the trimmed name', async () => {
    const user = userEvent.setup();
    const submitted: string[] = [];
    render(
      <NamePrompt
        onSubmit={(name) => {
          submitted.push(name);
          return Promise.resolve();
        }}
      />,
    );

    await user.type(screen.getByLabelText('Your name'), ' Alice ');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(submitted).toEqual(['Alice']);
  });

  it('shows the error text', () => {
    render(
      <NamePrompt onSubmit={() => Promise.resolve()} error="Nope, try again" />,
    );

    expect(screen.getByText('Nope, try again')).toBeInTheDocument();
  });
});
