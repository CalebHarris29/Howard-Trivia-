import { Component } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { strings } from '../strings';

/** Catches render errors anywhere below it and offers a way home. */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Logged locally only; nothing is sent anywhere (no tracking).
    console.error('Howard Trivia error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Box sx={{ maxWidth: 640, mx: 'auto', my: 6, px: 2 }}>
        <Alert severity="error" data-testid="error-message">
          <AlertTitle>{strings.errorBoundary.title}</AlertTitle>
          {strings.errorBoundary.body}
        </Alert>
        <Button
          variant="contained"
          sx={{ mt: 2 }}
          data-testid="return-home"
          onClick={() => {
            this.setState({ error: null });
            window.location.hash = '#/';
          }}
        >
          {strings.returnHome}
        </Button>
      </Box>
    );
  }
}
