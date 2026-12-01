import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { SetupActions } from '../components/SetupActions';
import { useGame } from '../game/GameContext';
import { validateName } from '../logic/validation';
import { strings } from '../strings';

export default function SoloSetup() {
  const { start } = useGame();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [error, setError] = useState(null);

  function onStart(e) {
    e.preventDefault();
    const r = validateName(name);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    start([r.value], undefined, '/setup/solo');
    navigate('/play');
  }

  return (
    <Box component="form" noValidate onSubmit={onStart} sx={{ maxWidth: 560 }} data-testid="solo-setup">
      <Typography variant="h2" component="h1" gutterBottom>
        {strings.soloSetup.title}
      </Typography>
      <Typography sx={{ mb: 3 }}>{strings.soloSetup.intro}</Typography>
      <TextField
        label={strings.soloSetup.nameLabel}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (error) setError(null);
        }}
        required
        fullWidth
        autoComplete="nickname"
        error={Boolean(error)}
        helperText={strings.soloSetup.nameHint}
        slotProps={{ htmlInput: { 'data-testid': 'setup-name', maxLength: 40, 'aria-describedby': error ? 'setup-name-error' : undefined } }}
      />
      {error && (
        <Alert severity="error" id="setup-name-error" data-testid="error-message" role="alert" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {strings.refreshNote}
      </Typography>
      <SetupActions primaryLabel={strings.soloSetup.start} primaryTestid="setup-start" onPrimary={onStart} />
    </Box>
  );
}
