import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { strings } from '../strings';

export function ExitDialog({ open, onConfirm, onCancel }) {
  return (
    <Dialog open={open} onClose={onCancel} aria-labelledby="exit-title" aria-describedby="exit-body" data-testid="exit-dialog">
      <DialogTitle id="exit-title">{strings.play.exitTitle}</DialogTitle>
      <DialogContent>
        <DialogContentText id="exit-body">{strings.play.exitBody}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} data-testid="exit-cancel" autoFocus>
          {strings.play.exitCancel}
        </Button>
        <Button onClick={onConfirm} color="secondary" variant="contained" data-testid="exit-confirm">
          {strings.play.exitConfirm}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
