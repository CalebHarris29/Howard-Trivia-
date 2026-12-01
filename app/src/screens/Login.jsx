import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { strings } from '../strings';

export default function Login() {
  return (
    <Box data-testid="login" sx={{ maxWidth: 640 }}>
      <Typography variant="h2" component="h1" gutterBottom>
        {strings.login.title}
      </Typography>
      <Alert severity="info" sx={{ mb: 2 }}>
        {strings.login.comingSoon}
      </Alert>
      <Typography>{strings.login.body}</Typography>
    </Box>
  );
}
