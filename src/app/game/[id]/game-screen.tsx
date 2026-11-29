'use client';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import type { Player } from '../../../client/server-client';
import { GameError } from '../../../components/game-error';
import { NamePrompt } from '../../../components/name-prompt';
import { gameErrorMessage } from '../../error-messages';
import { useStoredPlayer } from '../../use-stored-player';
import { LiveGame } from './live-game';
import { useGameSeat } from './use-game-seat';

function GameBody({ gameId, player }: { gameId: string; player: Player }) {
  const seat = useGameSeat(gameId, player);

  if (seat.status === 'loading') return null;
  if (seat.status === 'error') {
    return <GameError message={gameErrorMessage(seat.error)} />;
  }
  return <LiveGame gameId={gameId} player={player} initialGame={seat.game} />;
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
