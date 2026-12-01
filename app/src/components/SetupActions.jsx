import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { strings } from '../strings';

/** Back (previous page), Cancel (discard and go Home) and the primary action, in one row. */
export function SetupActions({ primaryLabel, primaryTestid, onPrimary, onCancel }) {
  const navigate = useNavigate();
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3 }}>
      <Button
        variant="text"
        data-testid="back"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
      >
        {strings.back}
      </Button>
      <Button
        variant="outlined"
        data-testid="cancel"
        onClick={() => {
          onCancel?.();
          navigate('/');
        }}
      >
        {strings.cancel}
      </Button>
      <Button variant="contained" size="large" type="submit" data-testid={primaryTestid} onClick={onPrimary}>
        {primaryLabel}
      </Button>
    </Box>
  );
}
