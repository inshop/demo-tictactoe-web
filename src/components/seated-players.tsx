import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function SeatedPlayers({ names }: { names: [string, string] }) {
  return (
    <Stack spacing={1}>
      {names.map((name, seat) => (
        <Typography key={seat}>{name}</Typography>
      ))}
    </Stack>
  );
}
