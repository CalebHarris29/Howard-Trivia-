// Route table, exported separately from the router so tests can wrap it in a MemoryRouter.
import { useRoutes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './screens/Home';
import Login from './screens/Login';
import NotFound from './screens/NotFound';
import Play from './screens/Play';
import Results from './screens/Results';
import SoloSetup from './screens/SoloSetup';
import CreateYourOwn from './screens/CreateYourOwn';
import TeamSetup from './screens/TeamSetup';
import Placeholder from './screens/Placeholder';
import { strings } from './strings';

export const routes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/setup/solo', element: <SoloSetup /> },
      { path: '/setup/team', element: <TeamSetup /> },
      { path: '/create', element: <CreateYourOwn /> },
      { path: '/play', element: <Play /> },
      { path: '/results', element: <Results /> },
      { path: '/how-to-play', element: <Placeholder title={strings.crumbs.help} /> },
      { path: '/login', element: <Login /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export function AppRoutes() {
  return useRoutes(routes);
}
