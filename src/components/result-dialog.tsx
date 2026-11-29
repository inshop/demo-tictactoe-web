import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';

export type RematchStatus = 'none' | 'requested' | 'offered';

const rematchTexts: Record<RematchStatus, string | null> = {
  none: null,
  requested: 'Waiting for your opponent',
  offered: 'Your opponent wants a rematch',
};

interface ResultDialogProps {
  result: string;
  rematch: RematchStatus;
  onPlayAgain: () => void;
}

export function ResultDialog({
  result,
  rematch,
  onPlayAgain,
}: ResultDialogProps) {
  const rematchText = rematchTexts[rematch];
  return (
    <Dialog open>
      <DialogTitle>{result}</DialogTitle>
      {rematchText && (
        <DialogContent>
          <Typography>{rematchText}</Typography>
        </DialogContent>
      )}
      <DialogActions>
        <Button
          variant="contained"
          disabled={rematch === 'requested'}
          onClick={onPlayAgain}
        >
          Play again
        </Button>
      </DialogActions>
    </Dialog>
  );
}
