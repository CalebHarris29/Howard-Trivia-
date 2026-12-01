import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Paper from '@mui/material/Paper';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { SetupActions } from '../components/SetupActions';
import { useGame } from '../game/GameContext';
import { CATEGORIES, DIFFICULTY_MODES, MAX_ROWS } from '../logic/board';
import { DEFAULT_CUSTOM, previewText, updateSettings } from '../logic/customGame';
import { validateCustomSettings, validateName } from '../logic/validation';
import { strings } from '../strings';

export default function CreateYourOwn() {
  const { start } = useGame();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(DEFAULT_CUSTOM);
  const [player, setPlayer] = useState('');
  const [errors, setErrors] = useState({});
  const [confirming, setConfirming] = useState(false);

  const change = (patch) => {
    setSettings((s) => updateSettings(s, patch));
    setErrors({});
  };

  function review(e) {
    e.preventDefault();
    const v = validateCustomSettings(settings);
    const n = validateName(player);
    const next = { ...v.errors };
    if (!n.ok) next.player = n.message;
    setErrors(next);
    if (Object.keys(next).length === 0) setConfirming(true);
  }

  function confirmStart() {
    const name = validateName(player).value;
    const clean = { ...settings, name: settings.name.trim() };
    start([name], clean, '/create');
    navigate('/play');
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <Box component="form" noValidate onSubmit={review} sx={{ maxWidth: 720 }} data-testid="create-setup">
      <Typography variant="h2" component="h1" gutterBottom>
        {strings.custom.title}
      </Typography>
      <Typography sx={{ mb: 3 }}>{strings.custom.intro}</Typography>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, display: 'grid', gap: 3 }}>
        <TextField
          label={strings.soloSetup.nameLabel}
          value={player}
          onChange={(e) => {
            setPlayer(e.target.value);
            setErrors({});
          }}
          required
          error={Boolean(errors.player)}
          helperText={errors.player ?? strings.soloSetup.nameHint}
          slotProps={{ htmlInput: { 'data-testid': 'setup-name', maxLength: 40 } }}
        />

        <FormControl component="fieldset" error={Boolean(errors.categories)}>
          <FormLabel component="legend">{strings.custom.categories}</FormLabel>
          <FormGroup row>
            {CATEGORIES.map((c) => (
              <FormControlLabel
                key={c}
                data-testid={`category-${c}`}
                control={<Checkbox checked={settings.categories.includes(c)} onChange={() => change({ toggleCategory: c })} />}
                label={c}
              />
            ))}
          </FormGroup>
          {errors.categories && <FormHelperText>{errors.categories}</FormHelperText>}
        </FormControl>

        <FormControl component="fieldset" error={Boolean(errors.difficulty)}>
          <FormLabel component="legend">{strings.custom.difficulty}</FormLabel>
          <RadioGroup value={settings.difficulty} onChange={(e) => change({ difficulty: e.target.value })} name="difficulty">
            {DIFFICULTY_MODES.map((d) => (
              <FormControlLabel key={d} value={d} data-testid={`difficulty-${d}`} control={<Radio />} label={strings.custom.difficulties[d]} />
            ))}
          </RadioGroup>
        </FormControl>

        <FormControl component="fieldset" error={Boolean(errors.rows)}>
          <FormLabel component="legend">{strings.custom.rows}</FormLabel>
          <RadioGroup row value={String(settings.rows)} onChange={(e) => change({ rows: Number(e.target.value) })} name="rows">
            {Array.from({ length: MAX_ROWS }, (_, i) => i + 1).map((n) => (
              <FormControlLabel key={n} value={String(n)} data-testid={`rows-${n}`} control={<Radio />} label={strings.custom.rowsOption(n)} />
            ))}
          </RadioGroup>
          {errors.rows && <FormHelperText>{errors.rows}</FormHelperText>}
        </FormControl>

        <TextField
          label={strings.custom.gameName}
          value={settings.name}
          onChange={(e) => change({ name: e.target.value })}
          error={Boolean(errors.name)}
          helperText={errors.name ?? strings.custom.gameNameHint}
          slotProps={{ htmlInput: { 'data-testid': 'game-name', maxLength: 60 } }}
        />

        <Typography role="status" aria-live="polite" sx={{ fontWeight: 700, fontSize: '1.1rem' }} data-testid="board-preview">
          {previewText(settings.categories, settings.rows)}
        </Typography>
      </Paper>

      {hasErrors && (
        <Alert severity="error" role="alert" data-testid="error-message" sx={{ mt: 2 }}>
          {strings.custom.fixErrors}
        </Alert>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        {strings.refreshNote}
      </Typography>
      <SetupActions primaryLabel={strings.custom.review} primaryTestid="setup-start" onPrimary={review} />

      <Dialog open={confirming} onClose={() => setConfirming(false)} aria-labelledby="confirm-title" data-testid="confirm-dialog">
        <DialogTitle id="confirm-title">{strings.custom.confirmTitle}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {settings.name.trim() && (
              <>
                <strong>{settings.name.trim()}</strong>
                <br />
              </>
            )}
            {previewText(settings.categories, settings.rows)}
            <br />
            {strings.custom.summary(settings.categories, settings.rows, settings.difficulty)}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)} data-testid="confirm-back">
            {strings.custom.confirmBack}
          </Button>
          <Button variant="contained" onClick={confirmStart} data-testid="confirm-start" autoFocus>
            {strings.custom.confirmStart}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
