'use client';

import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Player } from '../../../client/server-client';
import { GameError } from '../../../components/game-error';
import { InviteLink } from '../../../components/invite-link';
import { NamePrompt } from '../../../components/name-prompt';
import { PlayingAs } from '../../../components/playing-as';
import { SeatedPlayers } from '../../../components/seated-players';
import { gameErrorMessage } from '../../error-messages';
import { useStoredPlayer } from '../../use-stored-player';
import { useGameSeat } from './use-game-seat';

function GameBody({ gameId, player }: { gameId: string; player: Player }) {
  const seat = useGameSeat(gameId, player);

  if (seat.status === 'loading') return null;
  if (seat.status === 'error') {
    return <GameError message={gameErrorMessage(seat.error)} />;
  }
  const { x, o } = seat.game;
  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <PlayingAs name={player.name} />
      {o === null ? (
        <InviteLink
          link={new URL(`/game/${gameId}`, window.location.origin).href}
        />
      ) : (
        <SeatedPlayers names={[x.name, o.name]} />
      )}
    </Stack>
  );
}

export function GameScreen({ gameId }: { gameId: string }) {
  const { player, register, registerError } = useStoredPlayer();

  return (
    <Container>
      <Typography variant="h1" component="h1">
        Tic-tac-toe
      </Typography>
      {player === null && (
        <NamePrompt onSubmit={register} error={registerError} />
      )}
      {player && <GameBody gameId={gameId} player={player} />}
    </Container>
  );
}
