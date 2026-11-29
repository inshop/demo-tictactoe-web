import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GameBoard } from './game-board';

const board = [null, 'X', null, 'O', null, null, null, null, null] as const;

function renderBoard(
  props: Partial<React.ComponentProps<typeof GameBoard>> = {},
) {
  const onMove = vi.fn();
  render(
    <GameBoard
      xName="Alice"
      oName="Bob"
      board={[...board]}
      turn="X"
      playable={(cell) => board[cell] === null}
      onMove={onMove}
      {...props}
    />,
  );
  return onMove;
}

describe('GameBoard', () => {
  it('shows both names with their marks, the board and whose turn it is', () => {
    renderBoard();

    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cell 2' })).toHaveTextContent(
      'X',
    );
    expect(screen.getByRole('button', { name: 'Cell 4' })).toHaveTextContent(
      'O',
    );
    expect(screen.getByText("Alice's turn")).toBeInTheDocument();
  });

  it('names no turn when no one can move', () => {
    renderBoard({ turn: null });

    expect(screen.queryByText(/'s turn/)).not.toBeInTheDocument();
  });

  it('reports a click on a playable cell with its index', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onMove = renderBoard();

    await user.click(screen.getByRole('button', { name: 'Cell 9' }));

    expect(onMove).toHaveBeenCalledWith(8);
  });

  it('disables taken and non-playable cells', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onMove = renderBoard({ playable: () => false });

    await user.click(screen.getByRole('button', { name: 'Cell 1' }));

    expect(screen.getByRole('button', { name: 'Cell 1' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cell 2' })).toBeDisabled();
    expect(onMove).not.toHaveBeenCalled();
  });
});
