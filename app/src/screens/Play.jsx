import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { ExitDialog } from '../components/ExitDialog';
import { QuestionDialog } from '../components/QuestionDialog';
import { useGame } from '../game/GameContext';
import { currentTeam } from '../logic/game';
import { HOWARD_BLUE } from '../theme';
import { strings } from '../strings';

function StatusBar({ state }) {
  const turn = currentTeam(state);
  const total = state.board.tiles.flat().length;
  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
      {state.mode === 'solo' ? (
        <>
          <Typography>
            {strings.play.player}: <strong>{state.teams[0].name}</strong>
          </Typography>
          <Typography aria-live="polite">
            {strings.play.score}:{' '}
            <Box component="strong" data-testid="score" sx={{ fontSize: '1.2rem' }}>
              {state.teams[0].score}
            </Box>
          </Typography>
        </>
      ) : (
        <Box component="ul" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, listStyle: 'none', m: 0, p: 0 }} aria-label="Team scores">
          {state.teams.map((t, i) => (
            <li key={t.name}>
              <Chip
                variant={i === turn ? 'filled' : 'outlined'}
                color={i === turn ? 'primary' : 'default'}
                label={
                  <span>
                    {t.name}: <strong data-testid={`team-score-${t.name}`}>{t.score}</strong>
                    {i === state.picker && !state.active ? ` (${strings.play.picking})` : ''}
                  </span>
                }
                sx={{ fontSize: '1rem', height: 36 }}
              />
            </li>
          ))}
        </Box>
      )}
      <Typography color="text.secondary" data-testid="progress">
        {strings.play.progress(state.completed, total)}
      </Typography>
      {state.mode === 'team' && (
        <Typography aria-live="polite" sx={{ fontWeight: 700, width: { xs: '100%', md: 'auto' } }} data-testid="turn">
          {strings.play.turnToPick(state.teams[state.picker].name)}
        </Typography>
      )}
    </Paper>
  );
}

function Board({ board, onPick, disabled }) {
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box
        component="table"
        data-testid="board"
        sx={{ width: '100%', borderCollapse: 'separate', borderSpacing: { xs: 4, sm: 8 }, tableLayout: 'fixed', minWidth: 300 }}
      >
        <caption style={{ position: 'absolute', left: -9999 }}>
          {strings.play.boardCaption(board.categories.length, board.rows)}
        </caption>
        <thead>
          <tr>
            {board.categories.map((c) => (
              <Box
                component="th"
                scope="col"
                key={c}
                sx={{ bgcolor: HOWARD_BLUE, color: '#fff', p: { xs: 0.75, sm: 1.5 }, borderRadius: 1, fontSize: { xs: '0.8rem', sm: '1rem' }, wordBreak: 'break-word' }}
              >
                {c}
              </Box>
            ))}
          </tr>
        </thead>
        <tbody>
          {board.tiles.map((line) => (
            <tr key={line[0].row}>
              {line.map((t) => {
                const done = t.status === 'closed';
                return (
                  <td key={t.col}>
                    <Button
                      fullWidth
                      variant={done ? 'outlined' : 'contained'}
                      disabled={done || disabled}
                      data-testid={`tile-${t.row}-${t.col}`}
                      aria-label={`${strings.play.tileLabel(t.category, t.points)}${done ? `, ${strings.play.tileDone(t.result.correct)}` : ''}`}
                      onClick={() => onPick(t.row, t.col)}
                      sx={{
                        minHeight: { xs: 56, sm: 80 },
                        fontSize: { xs: '1rem', sm: '1.5rem' },
                        fontWeight: 800,
                        flexDirection: 'column',
                        '&.Mui-disabled': done ? { color: 'text.secondary', borderStyle: 'dashed' } : {},
                      }}
                    >
                      {t.points}
                      {done && (
                        <Box component="span" sx={{ fontSize: '0.75rem', fontWeight: 600 }} aria-hidden="true">
                          {strings.play.tileDoneShort(t.result.correct)}
                        </Box>
                      )}
                    </Button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}

export default function Play() {
  const game = useGame();
  const navigate = useNavigate();
  const [dialogTile, setDialogTile] = useState(null);
  const [exitOpen, setExitOpen] = useState(false);
  const { session } = game;

  if (!session) return <Navigate to="/" replace state={{ notice: 'reset' }} />;
  const { state } = session;
  if (state.finished && !dialogTile) return <Navigate to="/results" replace />;

  function pick(row, col) {
    game.open(row, col);
    setDialogTile({ row, col });
  }

  const tile = dialogTile ? state.board.tiles[dialogTile.row - 1][dialogTile.col - 1] : null;

  function confirmExit() {
    setExitOpen(false);
    setDialogTile(null);
    game.exit();
    navigate('/results');
  }

  return (
    <Box data-testid="play">
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
        <Typography variant="h2" component="h1">
          {state.board.name || strings.play.title}
        </Typography>
        {!dialogTile && (
          <Button variant="outlined" color="secondary" onClick={() => setExitOpen(true)} data-testid="exit-game">
            {strings.play.exit}
          </Button>
        )}
      </Box>
      <StatusBar state={state} />
      <Board board={state.board} onPick={pick} disabled={Boolean(state.active)} />
      {tile && (
        <QuestionDialog
          key={`${tile.row}-${tile.col}`}
          open
          tile={tile}
          question={game.questionFor(tile)}
          mode={state.mode}
          teams={state.teams}
          answering={state.active?.answering ?? currentTeam(state)}
          onAnswer={game.answer}
          onContinue={() => setDialogTile(null)}
          onExit={() => setExitOpen(true)}
        />
      )}
      <ExitDialog open={exitOpen} onConfirm={confirmExit} onCancel={() => setExitOpen(false)} />
    </Box>
  );
}
