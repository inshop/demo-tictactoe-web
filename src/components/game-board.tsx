import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

type Mark = 'X' | 'O';

interface GameBoardProps {
  xName: string;
  oName: string;
  board: (Mark | null)[];
  // The mark whose turn it is, or null when no one can move.
  turn: Mark | null;
  playable: (cell: number) => boolean;
  onMove: (cell: number) => void;
}

function PlayerMark({ name, mark }: { name: string; mark: Mark }) {
  return (
    <Stack direction="row" spacing={1}>
      <Typography>{name}</Typography>
      <Typography>{mark}</Typography>
    </Stack>
  );
}

export function GameBoard({
  xName,
  oName,
  board,
  turn,
  playable,
  onMove,
}: GameBoardProps) {
  return (
    <Stack spacing={2}>
      <PlayerMark name={xName} mark="X" />
      <PlayerMark name={oName} mark="O" />
      {turn && (
        <Typography>{`${turn === 'X' ? xName : oName}'s turn`}</Typography>
      )}
      <Grid container spacing={1} sx={{ width: 240 }}>
        {board.map((mark, cell) => (
          <Grid key={cell} size={4}>
            <Button
              variant="outlined"
              fullWidth
              aria-label={`Cell ${String(cell + 1)}`}
              disabled={!playable(cell)}
              onClick={() => {
                onMove(cell);
              }}
              sx={{ height: 72, fontSize: '2rem' }}
            >
              {mark}
            </Button>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
