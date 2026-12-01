import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { strings } from '../strings';

export default function HowToPlay() {
  return (
    <Box data-testid="how-to-play" sx={{ maxWidth: 760 }}>
      <Typography variant="h2" component="h1" gutterBottom>
        {strings.help.title}
      </Typography>
      {strings.help.sections.map((s) => (
        <Box component="section" key={s.heading} sx={{ mb: 3 }} aria-labelledby={`help-${s.heading}`}>
          <Typography variant="h3" component="h2" id={`help-${s.heading}`} gutterBottom>
            {s.heading}
          </Typography>
          <Box component="ul" sx={{ pl: 3, m: 0 }}>
            {s.body.map((line) => (
              <Typography component="li" key={line} sx={{ mb: 0.75 }}>
                {line}
              </Typography>
            ))}
          </Box>
        </Box>
      ))}
      <Button component={RouterLink} to="/setup/solo" variant="contained" size="large">
        {strings.help.start}
      </Button>
    </Box>
  );
}
