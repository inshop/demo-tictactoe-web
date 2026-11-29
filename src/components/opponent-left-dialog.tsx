import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

interface OpponentLeftDialogProps {
  error: string | null;
  onPlayAgain: () => void;
}

export function OpponentLeftDialog({
  error,
  onPlayAgain,
}: OpponentLeftDialogProps) {
  return (
    <Dialog open>
      <DialogTitle>Your opponent left the game</DialogTitle>
      {error && (
        <DialogContent>
          <Alert severity="error">{error}</Alert>
        </DialogContent>
      )}
      <DialogActions>
        <Button variant="contained" onClick={onPlayAgain}>
          Play again
        </Button>
      </DialogActions>
    </Dialog>
  );
}
