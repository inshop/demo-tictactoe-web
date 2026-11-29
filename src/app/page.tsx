'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { NamePrompt } from '../components/name-prompt';
import { PlayingAs } from '../components/playing-as';
import { GENERIC_ERROR } from './error-messages';
import { useServerClient } from './server-client-context';
import { useStoredPlayer } from './use-stored-player';

export default function Home() {
  const router = useRouter();
  const client = useServerClient();
  const { player, register, registerError } = useStoredPlayer();
  const [newGameFailed, setNewGameFailed] = useState(false);

  async function startGame(token: string) {
    const result = await client.createGame(token);
    setNewGameFailed(!result.ok);
    if (result.ok) router.push(`/game/${result.value.id}`);
  }

  return (
    <Container>
      <Typography variant="h1" component="h1">
        Tic-tac-toe
      </Typography>
      <Link component={NextLink} href="/stats">
        Stats
      </Link>
      {player === null && (
        <NamePrompt onSubmit={register} error={registerError} />
      )}
      {player && (
        <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
          <PlayingAs name={player.name} />
          <Button
            variant="contained"
            onClick={() => {
              void startGame(player.token);
            }}
          >
            New game
          </Button>
          {newGameFailed && <Alert severity="error">{GENERIC_ERROR}</Alert>}
        </Stack>
      )}
    </Container>
  );
}
