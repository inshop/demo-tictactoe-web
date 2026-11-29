import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function GameError({ message }: { message: string }) {
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Typography role="alert">{message}</Typography>
      <Button href="/" variant="contained">
        Back to home
      </Button>
    </Stack>
  );
}
