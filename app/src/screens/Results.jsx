import { Navigate, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useGame } from '../game/GameContext';
import { results } from '../logic/game';
import { strings } from '../strings';

export default function Results() {
  const game = useGame();
  const navigate = useNavigate();
  if (!game.session) return <Navigate to="/" replace state={{ notice: 'reset' }} />;
  if (!game.session.state.finished) return <Navigate to="/play" replace />;
  const r = results(game.session.state);

  return (
    <Box data-testid="results" sx={{ maxWidth: 680 }}>
      <Typography variant="h2" component="h1" gutterBottom>
        {strings.results.title}
      </Typography>
      <Paper variant="outlined" sx={{ p: 3 }}>
        {r.mode === 'solo' ? (
          <Typography sx={{ fontSize: '1.4rem' }}>
            {strings.results.finalScore}: <strong data-testid="final-score">{r.scores[0].score}</strong>
          </Typography>
        ) : (
          <>
            <Typography sx={{ fontSize: '1.4rem', fontWeight: 700 }} data-testid="winner" role="status">
              {r.tie ? strings.results.tie(r.winners) : strings.results.winner(r.winners[0])}
            </Typography>
            <Box component="ol" sx={{ mt: 1, pl: 3 }} aria-label="Final team scores">
              {[...r.scores]
                .sort((a, b) => b.score - a.score)
                .map((t) => (
                  <li key={t.name}>
                    {t.name}: <strong data-testid={`final-score-${t.name}`}>{t.score}</strong>
                  </li>
                ))}
            </Box>
          </>
        )}
        <Typography sx={{ mt: 1 }} data-testid="completed-count">
          {strings.results.completed(r.completed, r.total)}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          {r.mode === 'solo' ? strings.results.explainSolo : strings.results.explainTeam}
        </Typography>
      </Paper>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3 }}>
        <Button
          variant="contained"
          size="large"
          data-testid="play-again"
          aria-describedby="play-again-hint"
          onClick={() => {
            game.playAgain();
            navigate('/play');
          }}
        >
          {strings.results.playAgain}
        </Button>
        <Button
          variant="outlined"
          size="large"
          data-testid="new-game"
          onClick={() => {
            const origin = game.session.origin;
            game.reset();
            navigate(origin);
          }}
        >
          {strings.results.newGame}
        </Button>
        <Button
          variant="text"
          size="large"
          data-testid="return-home"
          onClick={() => {
            game.reset();
            navigate('/');
          }}
        >
          {strings.returnHome}
        </Button>
      </Box>
      <Typography id="play-again-hint" variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {strings.results.playAgainHint}
      </Typography>
    </Box>
  );
}
