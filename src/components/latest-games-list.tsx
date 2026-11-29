import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';

interface GameRow {
  id: string;
  xName: string;
  oName: string | null;
  status: 'finished' | 'abandoned';
  result: 'win' | 'draw' | null;
  winnerName: string | null;
  finishedAt: string;
}

function outcome(game: GameRow): string {
  if (game.status === 'abandoned') return 'Abandoned';
  if (game.result === 'draw') return 'Draw';
  return `Winner: ${game.winnerName ?? ''}`;
}

export function LatestGamesList({ games }: { games: GameRow[] }) {
  return (
    <List aria-label="Latest games">
      {games.map((game) => (
        <ListItem key={game.id} sx={{ display: 'block' }}>
          <Typography>
            {game.xName} vs {game.oName ?? '—'}
          </Typography>
          <Typography color="text.secondary">{outcome(game)}</Typography>
          <Typography color="text.secondary">
            {new Date(game.finishedAt).toLocaleString('en')}
          </Typography>
        </ListItem>
      ))}
    </List>
  );
}
