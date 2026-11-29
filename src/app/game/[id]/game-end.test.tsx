import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderActiveGame } from '../../../../test/render-game';

const router = vi.hoisted(() => ({
  pushed: [] as string[],
  push: (path: string) => {
    router.pushed.push(path);
  },
}));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

describe('GameScreen end of game', () => {
  beforeEach(() => {
    window.localStorage.clear();
    router.pushed.length = 0;
  });

  it('tells the winner, the loser and a draw apart', async () => {
    const { fake, game, alice } = await renderActiveGame();

    fake.pushOver(game.id, { result: 'win', winnerId: alice.id });
    expect(await screen.findByText('You won')).toBeInTheDocument();

    fake.pushOver(game.id, { result: 'win', winnerId: 'someone-else' });
    expect(await screen.findByText('You lost')).toBeInTheDocument();

    fake.pushOver(game.id, { result: 'draw', winnerId: null });
    expect(await screen.findByText('Draw')).toBeInTheDocument();
  });

  it('asks for a rematch and waits for the opponent', async () => {
    const user = userEvent.setup();
    const { fake, game } = await renderActiveGame();
    fake.pushOver(game.id, { result: 'draw', winnerId: null });

    await user.click(await screen.findByRole('button', { name: 'Play again' }));

    expect(fake.sent(game.id)).toContainEqual({ event: 'game:rematch' });
    expect(screen.getByText('Waiting for your opponent')).toBeInTheDocument();
  });

  it('shows an offered rematch and accepts it with Play again', async () => {
    const user = userEvent.setup();
    const { fake, game } = await renderActiveGame();
    fake.pushOver(game.id, { result: 'draw', winnerId: null });

    fake.pushRematchOffered(game.id);
    expect(
      await screen.findByText('Your opponent wants a rematch'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Play again' }));

    expect(fake.sent(game.id)).toContainEqual({ event: 'game:rematch' });
  });

  it('opens the new game when the rematch starts', async () => {
    const { fake, game } = await renderActiveGame();
    fake.pushOver(game.id, { result: 'draw', winnerId: null });

    fake.pushRematchStarted(game.id, 'game-new');

    expect(router.pushed).toEqual(['/game/game-new']);
  });

  it('tells the stayer the opponent left during play', async () => {
    const { fake, game } = await renderActiveGame();

    fake.pushOpponentLeft(game.id);

    expect(
      await screen.findByText('Your opponent left the game'),
    ).toBeInTheDocument();
  });

  it('tells the stayer the opponent left after the result', async () => {
    const { fake, game } = await renderActiveGame();
    fake.pushOver(game.id, { result: 'draw', winnerId: null });
    await screen.findByText('Draw');

    fake.pushOpponentLeft(game.id);

    expect(
      await screen.findByText('Your opponent left the game'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Draw')).not.toBeInTheDocument();
  });

  it('shows the same notice for an opponent-left game:error', async () => {
    const { fake, game } = await renderActiveGame();

    fake.pushError(game.id, {
      code: 'opponent-left',
      message: 'The opponent left',
    });

    expect(
      await screen.findByText('Your opponent left the game'),
    ).toBeInTheDocument();
    expect(screen.queryByText('The opponent left')).not.toBeInTheDocument();
  });

  it('starts a new game from the opponent-left Play again', async () => {
    const user = userEvent.setup();
    const { fake, game } = await renderActiveGame();
    fake.pushOpponentLeft(game.id);

    await user.click(await screen.findByRole('button', { name: 'Play again' }));

    await vi.waitFor(() => {
      expect(router.pushed).toHaveLength(1);
    });
    const created = fake.games().find((g) => g.id !== game.id);
    expect(created?.o).toBeNull();
    expect(router.pushed).toEqual([`/game/${created?.id ?? ''}`]);
  });
});
