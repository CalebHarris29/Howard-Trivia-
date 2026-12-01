import { strings } from './strings';

export function App() {
  return (
    <main data-testid="home">
      <h1>{strings.appName}</h1>
      <p>{strings.tagline}</p>
    </main>
  );
}
