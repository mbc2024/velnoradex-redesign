import { StrictMode, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import '@fontsource-variable/geist';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';
import './styles/pages.css';
import { AppProvider } from './state/app';
import { AppLayout, SiteLayout } from './components/Layouts';
const Landing = lazy(() => import('./pages/Landing'));

// Route-level code splitting: each page loads only when visited.
const Overview = lazy(() => import('./pages/Overview'));
const Predict = lazy(() => import('./pages/Predict'));
const Perps = lazy(() => import('./pages/Perps'));
const PerpDetail = lazy(() => import('./pages/Perps').then((m) => ({ default: m.PerpDetail })));
const Play = lazy(() => import('./pages/Play'));
const Token = lazy(() => import('./pages/Token'));
const acc = <K extends 'AccountLayout' | 'Profile' | 'Funds' | 'Team' | 'Positions' | 'Activity' | 'Login'>(k: K) =>
  lazy(() => import('./pages/Account').then((m) => ({ default: m[k] })));
const AccountLayout = acc('AccountLayout'), Profile = acc('Profile'), Funds = acc('Funds'), Team = acc('Team'), Positions = acc('Positions'), Activity = acc('Activity'), Login = acc('Login');
const info = <K extends 'HowItWorks' | 'Status' | 'NotFound'>(k: K) => lazy(() => import('./pages/Info').then((m) => ({ default: m[k] })));
const HowItWorks = info('HowItWorks'), Status = info('Status'), NotFound = info('NotFound');
const Legal = lazy(() => import('./pages/Info').then((m) => ({ default: m.Legal })));

const page = (el: ReactNode, title?: string) => <Titled title={title}>{el}</Titled>;
function Titled({ title, children }: { title?: string; children: ReactNode }) {
  useEffect(() => {
    if (title) document.title = title === 'VelnoraDex' ? 'VelnoraDex: predict, trade, play and earn in VLX' : `${title} · VelnoraDex`;
  }, [title]);
  return <Suspense fallback={<div className="page-loading" aria-busy="true" />}>{children}</Suspense>;
}

const router = createBrowserRouter([
  { element: <SiteLayout />, children: [{ path: '/', element: page(<Landing />, 'VelnoraDex') }] },
  {
    element: <AppLayout />,
    children: [
      { path: '/home', element: page(<Overview />, 'Overview') },
      { path: '/markets', element: page(<Predict />, 'Predict') },
      { path: '/perps', element: page(<Perps />, 'Trade') },
      { path: '/perps/:symbol', element: page(<PerpDetail />, 'Trade') },
      { path: '/fantasy', element: page(<Play />, 'Play') },
      { path: '/token', element: page(<Token />, 'VLX') },
      { path: '/login', element: page(<Login />, 'Connect your wallet') },
      {
        path: '/account', element: page(<AccountLayout />),
        children: [
          { index: true, element: page(<Profile />, 'Profile') },
          { path: 'wallet', element: page(<Funds />, 'Funds') },
          { path: 'team', element: page(<Team />, 'Team') },
          { path: 'positions', element: page(<Positions />, 'Open positions') },
          { path: 'history', element: page(<Activity />, 'Activity') },
        ],
      },
      { path: '/how-it-works', element: page(<HowItWorks />, 'How it works') },
      { path: '/status', element: page(<Status />, 'Status') },
      { path: '/terms', element: page(<Legal doc="terms" />, 'Terms of Service') },
      { path: '/privacy', element: page(<Legal doc="privacy" />, 'Privacy Policy') },
      { path: '*', element: page(<NotFound />, 'Page not found') },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  </StrictMode>,
);

// Warm the cache: once the first page is idle, fetch the other pages so
// moving between them is instant instead of waiting on the network.
const warm = () => ['Landing', 'Overview', 'Predict', 'Perps', 'Play', 'Token', 'Account', 'Info'].forEach((p) => {
  void import(`./pages/${p}.tsx`);
});
if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 3000 });
else setTimeout(warm, 2000);
