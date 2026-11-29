import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeServerClient } from '../../../../test/fake-server-client';
import {
  renderActiveGame,
  renderGame,
  waitForJoin,
} from '../../../../test/render-game';
import { storePlayer } from '../../../client/player-storage';
import type { GameState } from '../../../client/server-client';

const router = vi.hoisted(() => ({ push: () => undefined }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

function withMoves(game: GameState, board: GameState['board']): GameState {
  const turn = board.filter((mark) => mark !== null).length % 2;
  return { ...game, board, nextTurn: turn === 0 ? 'X' : 'O' };
}

describe('GameScreen live board', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('joins the game on the socket with the stored token', async () => {
    const { fake, game, alice } = await renderActiveGame();

    expect(fake.sent(game.id)).toEqual([{ event: 'game:join' }]);
    expect(fake.tokens(game.id)).toEqual([alice.token]);
  });

  it('joins the socket game while the creator waits for a friend', async () => {
    const fake = createFakeServerClient();
    const alice = fake.addPlayer('Alice');
    storePlayer(alice);
    const game = fake.addGame(alice);

    renderGame(fake, game.id);
    await screen.findByText('Waiting for a friend to join');
    await waitForJoin(fake, game.id);

    expect(fake.sent(game.id)).toEqual([{ event: 'game:join' }]);
  });

  it('turns a waiting game into the board when the friend joins', async () => {
    const fake = createFakeServerClient();
    const alice = fake.addPlayer('Alice');
    storePlayer(alice);
    const game = fake.addGame(alice);
    renderGame(fake, game.id);
    await screen.findByText('Waiting for a friend to join');
    await waitForJoin(fake, game.id);

    fake.pushState(game.id, {
      ...game,
      o: { id: 'p-bob', name: 'Bob' },
      status: 'active',
    });

    expect(await screen.findByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(
      screen.queryByText('Waiting for a friend to join'),
    ).not.toBeInTheDocument();
  });

  it('follows game:state with the marks and whose turn it is', async () => {
    const { fake, game } = await renderActiveGame();
    expect(screen.getByText("Alice's turn")).toBeInTheDocument();

    fake.pushState(
      game.id,
      withMoves(game, ['X', null, null, null, 'O', null, null, null, null]),
    );

    expect(screen.getByRole('button', { name: 'Cell 1' })).toHaveTextContent(
      'X',
    );
    expect(screen.getByRole('button', { name: 'Cell 5' })).toHaveTextContent(
      'O',
    );
    expect(screen.getByText("Alice's turn")).toBeInTheDocument();
  });

  it('sends a move for an empty cell on your own turn', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { fake, game } = await renderActiveGame();

    await user.click(screen.getByRole('button', { name: 'Cell 5' }));

    expect(fake.sent(game.id)).toContainEqual({ event: 'game:move', cell: 4 });
  });

  it('sends nothing on the opponent turn or for a taken cell', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { fake, game } = await renderActiveGame();

    fake.pushState(
      game.id,
      withMoves(game, ['X', null, null, null, null, null, null, null, null]),
    );
    await user.click(screen.getByRole('button', { name: 'Cell 2' }));
    fake.pushState(
      game.id,
      withMoves(game, ['X', 'O', null, null, null, null, null, null, null]),
    );
    await user.click(screen.getByRole('button', { name: 'Cell 1' }));

    expect(fake.sent(game.id)).toEqual([{ event: 'game:join' }]);
  });

  it('shows the message of a game:error', async () => {
    const { fake, game } = await renderActiveGame();

    fake.pushError(game.id, {
      code: 'not-your-turn',
      message: 'Not your turn',
    });

    expect(await screen.findByText('Not your turn')).toBeInTheDocument();
  });
});
