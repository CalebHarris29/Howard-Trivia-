import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import { OPTIONS } from '../logic/game';
import { strings } from '../strings';
import { FactsPanel } from './FactsPanel';

function feedbackText(outcome, question, teams, answeringName, mode) {
  const answerText = outcome.correctAnswer ? question.options[outcome.correctAnswer] : '';
  if (outcome.correct) {
    return mode === 'solo'
      ? strings.question.correct(outcome.pointsAwarded)
      : strings.question.correctTeam(answeringName, outcome.pointsAwarded);
  }
  if (!outcome.tileClosed) return strings.question.incorrectTeam(answeringName);
  if (mode === 'team') return strings.question.nobody(outcome.correctAnswer, answerText);
  return strings.question.incorrect(outcome.correctAnswer, answerText);
}

/**
 * Question, options, Submit, feedback, steal banner and facts. The correct answer is shown only after the tile closes.
 * `onAnswer(choice)` returns the outcome from the rules.
 */
export function QuestionDialog({ open, tile, question, mode, teams, answering, onAnswer, onContinue, onExit }) {
  const [choice, setChoice] = useState('');
  const [feedback, setFeedback] = useState(null); // { text, correct, closed }
  const [steal, setSteal] = useState(null);
  const [error, setError] = useState(null);

  const closed = feedback?.closed ?? false;

  function submit() {
    if (!choice) return;
    const answeringName = teams[answering]?.name;
    let outcome;
    try {
      outcome = onAnswer(choice);
    } catch {
      setError(strings.question.submitError);
      return;
    }
    setError(null);
    setFeedback({
      text: feedbackText(outcome, question, teams, answeringName, mode),
      correct: outcome.correct,
      closed: outcome.tileClosed,
    });
    setSteal(outcome.steal ? strings.question.steal(teams[outcome.nextTeam].name, tile.points) : null);
    setChoice('');
  }

  function handleContinue() {
    setFeedback(null);
    setSteal(null);
    setChoice('');
    onContinue();
  }

  if (!tile || !question) return null;
  const titleId = `question-title-${tile.row}-${tile.col}`;

  return (
    <Dialog
      open={open}
      aria-labelledby={titleId}
      fullWidth
      maxWidth="sm"
      disableEscapeKeyDown={!closed}
      onClose={closed ? handleContinue : undefined}
      data-testid="question-dialog"
    >
      <DialogTitle id={titleId}>{strings.question.title(tile.category, tile.points)}</DialogTitle>
      <DialogContent>
        {mode === 'team' && !closed && (
          <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }} data-testid="answering-team">
            {strings.question.answering(teams[answering].name)}
          </Typography>
        )}
        <Typography sx={{ fontSize: '1.15rem', mb: 2 }} data-testid="question-text" id={`${titleId}-q`}>
          {question.text}
        </Typography>
        <FormControl component="fieldset" disabled={closed} fullWidth>
          <FormLabel component="legend" sx={{ mb: 1 }}>
            {strings.question.choose}
          </FormLabel>
          <RadioGroup value={choice} onChange={(e) => setChoice(e.target.value)} name={`answer-${tile.row}-${tile.col}`}>
            {OPTIONS.map((letter) => (
              <FormControlLabel
                key={letter}
                value={letter}
                data-testid={`option-${letter}`}
                control={<Radio />}
                label={`${letter}. ${question.options[letter]}`}
                sx={{
                  m: 0,
                  mb: 1,
                  px: 1,
                  py: 0.5,
                  border: 1,
                  borderRadius: 2,
                  borderColor: choice === letter ? 'primary.main' : 'divider',
                }}
              />
            ))}
          </RadioGroup>
        </FormControl>

        <Box aria-live="polite" role="status">
          {feedback && (
            <Alert
              severity={feedback.correct ? 'success' : closed ? 'info' : 'warning'}
              data-testid="feedback"
              sx={{ mt: 2 }}
            >
              {feedback.text}
            </Alert>
          )}
          {steal && (
            <Alert severity="info" icon={false} data-testid="steal-banner" sx={{ mt: 1, fontWeight: 700 }}>
              {steal}
            </Alert>
          )}
        </Box>
        {error && (
          <Alert severity="error" role="alert" data-testid="error-message" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
        {closed && <FactsPanel topic={question.factTopic} />}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Button color="secondary" variant="text" onClick={onExit} data-testid="exit-game" sx={{ mr: 'auto' }}>
          {strings.play.exit}
        </Button>
        {closed ? (
          <Button variant="contained" onClick={handleContinue} data-testid="continue" autoFocus>
            {strings.question.continue}
          </Button>
        ) : (
          <Button variant="contained" onClick={submit} disabled={!choice} data-testid="submit-answer">
            {strings.question.submit}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
