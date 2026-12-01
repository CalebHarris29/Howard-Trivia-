import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { strings } from '../strings';

export default function NotFound() {
  return (
    <Box data-testid="not-found" sx={{ maxWidth: 640 }}>
      <Typography variant="h2" component="h1" gutterBottom>
        {strings.notFound.title}
      </Typography>
      <Typography sx={{ mb: 3 }}>{strings.notFound.body}</Typography>
      <Button component={RouterLink} to="/" variant="contained" data-testid="return-home">
        {strings.returnHome}
      </Button>
    </Box>
  );
}
