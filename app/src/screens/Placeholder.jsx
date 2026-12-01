import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { strings } from '../strings';

/** Temporary stand-in for screens built in later steps. */
export default function Placeholder({ title }) {
  return (
    <Box>
      <Typography variant="h2" component="h1" gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary">{strings.comingNext}</Typography>
    </Box>
  );
}
