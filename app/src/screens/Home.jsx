import { Link as RouterLink, useLocation } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { strings } from '../strings';

const ACTIONS = [
  { to: '/setup/solo', label: strings.home.solo, hint: strings.home.soloHint, testid: 'home-solo', variant: 'contained' },
  { to: '/setup/team', label: strings.home.team, hint: strings.home.teamHint, testid: 'home-team', variant: 'contained' },
  { to: '/create', label: strings.home.create, hint: strings.home.createHint, testid: 'home-create', variant: 'outlined' },
  { to: '/how-to-play', label: strings.home.help, hint: strings.home.helpHint, testid: 'home-help', variant: 'outlined' },
];

export default function Home() {
  const { state } = useLocation();
  return (
    <Box data-testid="home">
      {state?.notice === 'reset' && (
        <Alert severity="info" data-testid="reset-notice" sx={{ mb: 3 }}>
          {strings.resetNotice}
        </Alert>
      )}
      <Typography variant="h1" component="h1" gutterBottom>
        {strings.appName}
      </Typography>
      <Typography sx={{ fontSize: '1.15rem', maxWidth: '60ch' }}>{strings.tagline}</Typography>
      <Typography color="text.secondary" sx={{ mt: 1, maxWidth: '60ch' }}>
        {strings.home.intro}
      </Typography>
      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          p: 0,
          mt: 4,
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          maxWidth: 760,
        }}
      >
        {ACTIONS.map((a) => (
          <li key={a.to}>
            <Button
              component={RouterLink}
              to={a.to}
              variant={a.variant}
              size="large"
              fullWidth
              data-testid={a.testid}
              aria-describedby={`${a.testid}-hint`}
              sx={{ minHeight: 64, fontSize: '1.15rem' }}
            >
              {a.label}
            </Button>
            <Typography id={`${a.testid}-hint`} variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              {a.hint}
            </Typography>
          </li>
        ))}
      </Box>
    </Box>
  );
}
