import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import type { GameState, Player } from '../../../client/server-client';
import { GameBoard } from '../../../components/game-board';
import { InviteLink } from '../../../components/invite-link';
import { OpponentLeftDialog } from '../../../components/opponent-left-dialog';
import { PlayingAs } from '../../../components/playing-as';
import { ResultDialog } from '../../../components/result-dialog';
import { GENERIC_ERROR } from '../../error-messages';
import { useNewGame } from '../../use-new-game';
import { useLiveGame } from './use-live-game';

interface LiveGameProps {
  gameId: string;
  player: Player;
  initialGame: GameState;
}

export function LiveGame({ gameId, player, initialGame }: LiveGameProps) {
  const live = useLiveGame(gameId, player, initialGame);
  const newGame = useNewGame();
  const { game } = live;

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <PlayingAs name={player.name} />
      {game.o === null ? (
        <InviteLink
          link={new URL(`/game/${gameId}`, window.location.origin).href}
        />
      ) : (
        <GameBoard
          xName={game.x.name}
          oName={game.o.name}
          board={game.board}
          turn={game.status === 'active' ? game.nextTurn : null}
          playable={live.canMove}
          onMove={live.move}
        />
      )}
      {live.error && <Alert severity="error">{live.error}</Alert>}
      {live.result && !live.opponentLeft && (
        <ResultDialog
          result={live.result}
          rematch={live.rematch}
          onPlayAgain={live.requestRematch}
        />
      )}
      {live.opponentLeft && (
        <OpponentLeftDialog
          error={newGame.failed ? GENERIC_ERROR : null}
          onPlayAgain={() => {
            void newGame.startGame(player.token);
          }}
        />
      )}
    </Stack>
  );
}
