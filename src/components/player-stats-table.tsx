import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

interface PlayerRow {
  id: string;
  name: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
}

export function PlayerStatsTable({ players }: { players: PlayerRow[] }) {
  return (
    <Table aria-label="Player stats">
      <TableHead>
        <TableRow>
          <TableCell>Player</TableCell>
          <TableCell align="right">Played</TableCell>
          <TableCell align="right">Wins</TableCell>
          <TableCell align="right">Losses</TableCell>
          <TableCell align="right">Draws</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {players.map((player) => (
          <TableRow key={player.id}>
            <TableCell>{player.name}</TableCell>
            <TableCell align="right">{player.played}</TableCell>
            <TableCell align="right">{player.wins}</TableCell>
            <TableCell align="right">{player.losses}</TableCell>
            <TableCell align="right">{player.draws}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
