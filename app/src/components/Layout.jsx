import { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { HOWARD_RED } from '../theme';
import { strings } from '../strings';

export const NAV_ITEMS = [
  { to: '/setup/solo', label: strings.nav.solo, testid: 'nav-solo' },
  { to: '/setup/team', label: strings.nav.team, testid: 'nav-team' },
  { to: '/create', label: strings.nav.create, testid: 'nav-create' },
  { to: '/how-to-play', label: strings.nav.help, testid: 'nav-help' },
  { to: '/login', label: strings.nav.login, testid: 'nav-login' },
];

// Breadcrumb trail for each route (Home is always first).
const TRAILS = {
  '/': [],
  '/setup/solo': [strings.crumbs.soloSetup],
  '/setup/team': [strings.crumbs.teamSetup],
  '/create': [strings.crumbs.create],
  '/play': [strings.crumbs.play],
  '/results': [strings.crumbs.results],
  '/how-to-play': [strings.crumbs.help],
  '/login': [strings.crumbs.login],
};

function Crumbs() {
  const { pathname } = useLocation();
  const trail = TRAILS[pathname] ?? [strings.crumbs.notFound];
  return (
    <Breadcrumbs aria-label="Breadcrumb" data-testid="breadcrumb" sx={{ mb: 3 }}>
      {trail.length === 0 ? (
        <Typography color="text.primary" aria-current="page">
          {strings.crumbs.home}
        </Typography>
      ) : (
        <Link component={RouterLink} to="/" underline="hover" color="primary">
          {strings.crumbs.home}
        </Link>
      )}
      {trail.map((label, i) => (
        <Typography key={label} color="text.primary" aria-current={i === trail.length - 1 ? 'page' : undefined}>
          {label}
        </Typography>
      ))}
    </Breadcrumbs>
  );
}

function NavLinks({ vertical = false, onNavigate }) {
  const { pathname } = useLocation();
  if (vertical) {
    return (
      <List aria-label={strings.nav.label}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.to}
            component={RouterLink}
            to={item.to}
            data-testid={item.testid}
            selected={pathname === item.to}
            aria-current={pathname === item.to ? 'page' : undefined}
            onClick={onNavigate}
            sx={{ minHeight: 48 }}
          >
            {item.label}
          </ListItemButton>
        ))}
      </List>
    );
  }
  return (
    <Box component="ul" sx={{ display: 'flex', gap: 0.5, listStyle: 'none', m: 0, p: 0 }}>
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        return (
          <li key={item.to}>
            <Button
              component={RouterLink}
              to={item.to}
              color="inherit"
              data-testid={item.testid}
              aria-current={active ? 'page' : undefined}
              sx={{
                minHeight: 44,
                borderBottom: '3px solid',
                borderColor: active ? HOWARD_RED : 'transparent',
                borderRadius: 0,
                '&:hover': { borderColor: 'rgba(255,255,255,0.6)' },
              }}
            >
              {item.label}
            </Button>
          </li>
        );
      })}
    </Box>
  );
}

export function Layout() {
  const compact = useMediaQuery((t) => t.breakpoints.down('md'));
  const [open, setOpen] = useState(false);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Link
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        sx={{
          position: 'absolute',
          left: -9999,
          '&:focus': { left: 8, top: 8, zIndex: 2000, bgcolor: 'background.paper', p: 1, borderRadius: 1 },
        }}
      >
        {strings.skipToContent}
      </Link>
      <AppBar position="static" color="primary" elevation={0} sx={{ borderBottom: `4px solid ${HOWARD_RED}` }}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{ color: 'inherit', textDecoration: 'none', fontWeight: 800, flexGrow: 1 }}
          >
            {strings.appName}
          </Typography>
          {compact ? (
            <>
              <IconButton
                color="inherit"
                aria-label={strings.nav.openMenu}
                data-testid="mobile-menu"
                onClick={() => setOpen(true)}
                edge="end"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </IconButton>
              <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
                <Box component="nav" aria-label={strings.nav.label} sx={{ width: 260 }}>
                  <NavLinks vertical onNavigate={() => setOpen(false)} />
                </Box>
              </Drawer>
            </>
          ) : (
            <Box component="nav" aria-label={strings.nav.label}>
              <NavLinks />
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Container component="main" id="main" tabIndex={-1} maxWidth="lg" sx={{ flex: 1, py: 4, outline: 'none' }}>
        <Crumbs />
        <Outlet />
      </Container>
      <Box component="footer" sx={{ bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider', py: 3 }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" data-testid="privacy-note">
            {strings.footer.privacy}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {strings.footer.facts}
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
