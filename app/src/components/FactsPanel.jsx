import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { fetchFact } from '../logic/facts';
import { strings } from '../strings';

/** Extra fact after a question closes (FR7). Never blocks play; falls back after 3 seconds. */
export function FactsPanel({ topic }) {
  const [fact, setFact] = useState(null);

  useEffect(() => {
    let live = true;
    setFact(null);
    fetchFact(topic).then((f) => live && setFact(f));
    return () => {
      live = false;
    };
  }, [topic]);

  return (
    <Box
      data-testid="facts-panel"
      aria-live="polite"
      aria-busy={!fact}
      sx={{ mt: 2, p: 2, borderRadius: 2, bgcolor: 'background.default', border: 1, borderColor: 'divider' }}
    >
      <Typography variant="subtitle2" component="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
        {strings.facts.heading}
      </Typography>
      {!fact ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CircularProgress size={18} aria-hidden="true" />
          <Typography variant="body2">{strings.facts.loading}</Typography>
        </Box>
      ) : (
        <>
          <Typography variant="body2" data-testid="fact-text">
            {fact.text}
          </Typography>
          {fact.url && (
            <Link href={fact.url} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ display: 'inline-block', mt: 1 }}>
              {strings.facts.source}
              <Box component="span" sx={{ position: 'absolute', left: -9999 }}>
                {' '}
                (opens in a new tab)
              </Box>
            </Link>
          )}
        </>
      )}
    </Box>
  );
}
