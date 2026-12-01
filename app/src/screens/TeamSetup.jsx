import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Paper from '@mui/material/Paper';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { SetupActions } from '../components/SetupActions';
import { useGame } from '../game/GameContext';
import { MAX_TEAMS, MIN_TEAMS } from '../logic/game';
import { validateTeamNames } from '../logic/validation';
import { strings } from '../strings';

export default function TeamSetup() {
  const { start } = useGame();
  const navigate = useNavigate();
  const [count, setCount] = useState(2);
  const [names, setNames] = useState(['', '', '', '']);
  const [result, setResult] = useState(null);

  const errors = result?.errors ?? [];

  function onStart(e) {
    e.preventDefault();
    const r = validateTeamNames(names.slice(0, count));
    if (!r.ok) {
      setResult(r);
      return;
    }
    start(r.value, undefined, '/setup/team');
    navigate('/play');
  }

  return (
    <Box component="form" noValidate onSubmit={onStart} sx={{ maxWidth: 620 }} data-testid="team-setup">
      <Typography variant="h2" component="h1" gutterBottom>
        {strings.teamSetup.title}
      </Typography>
      <Typography sx={{ mb: 2 }}>{strings.teamSetup.intro}</Typography>
      <Alert severity="info" sx={{ mb: 3 }} data-testid="online-note">
        {strings.teamSetup.online}
      </Alert>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gap: 2.5 }}>
        <FormControl component="fieldset">
          <FormLabel component="legend">{strings.teamSetup.count}</FormLabel>
          <RadioGroup
            row
            name="team-count"
            value={String(count)}
            onChange={(e) => {
              setCount(Number(e.target.value));
              setResult(null);
            }}
          >
            {Array.from({ length: MAX_TEAMS - MIN_TEAMS + 1 }, (_, i) => i + MIN_TEAMS).map((n) => (
              <FormControlLabel key={n} value={String(n)} data-testid={`team-count-${n}`} control={<Radio />} label={String(n)} />
            ))}
          </RadioGroup>
        </FormControl>
        {Array.from({ length: count }, (_, i) => (
          <TextField
            key={i}
            label={strings.teamSetup.teamLabel(i + 1)}
            value={names[i]}
            onChange={(e) => {
              setNames((prev) => prev.map((v, j) => (j === i ? e.target.value : v)));
              setResult(null);
            }}
            required
            error={Boolean(errors[i])}
            helperText={errors[i]?.message ?? strings.soloSetup.nameHint}
            slotProps={{ htmlInput: { 'data-testid': `team-name-${i + 1}`, maxLength: 40 } }}
          />
        ))}
      </Paper>

      {result && !result.ok && (
        <Alert severity="error" role="alert" data-testid="error-message" sx={{ mt: 2 }}>
          {result.message}
        </Alert>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {strings.refreshNote}
      </Typography>
      <SetupActions primaryLabel={strings.teamSetup.start} primaryTestid="setup-start" onPrimary={onStart} />
    </Box>
  );
}
