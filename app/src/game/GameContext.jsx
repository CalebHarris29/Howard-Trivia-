// Holds the current game in memory (no storage; a refresh resets it).
// All rule decisions go through src/logic; this file only stores state and calls those functions.
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import defaultBank from '../data/questions.json';
import { buildBoard, defaultSettings } from '../logic/board';
import { currentTeam, endGame, newGame, openTile, submitAnswer } from '../logic/game';

const GameContext = createContext(null);

export function GameProvider({ children, bank = defaultBank, random = Math.random }) {
  const [session, setSession] = useState(null);
  const ref = useRef(null);
  ref.current = session;

  const byId = useMemo(() => new Map(bank.map((q) => [q.id, q])), [bank]);

  const start = useCallback(
    (players, settings = defaultSettings(), origin = '/setup/solo') => {
      const board = buildBoard(settings, bank, random);
      const state = newGame({ board, players });
      setSession({ players, settings, origin, state });
      return state;
    },
    [bank, random],
  );

  const update = (state) => setSession((s) => ({ ...s, state }));

  const api = useMemo(
    () => ({
      session,
      start,
      /** Question text and options for a tile. The UI shows the answer only after the outcome reveals it. */
      questionFor: (tile) => byId.get(tile.questionId),
      open(row, col) {
        const { state } = ref.current;
        update(openTile(state, currentTeam(state), row, col));
      },
      answer(choice) {
        const { state } = ref.current;
        const tile = state.board.tiles[state.active.row - 1][state.active.col - 1];
        const result = submitAnswer(state, state.active.answering, choice, byId.get(tile.questionId));
        update(result.state);
        return result.outcome;
      },
      exit() {
        update(endGame(ref.current.state));
      },
      playAgain() {
        const { players, settings, origin } = ref.current;
        return start(players, settings, origin);
      },
      reset() {
        setSession(null);
      },
    }),
    [session, start, byId],
  );

  return <GameContext.Provider value={api}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>');
  return ctx;
}
