import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { ArrowRight, ArrowUp, CandlestickChart, Info, FlaskConical, Gem, History, Layers, Users, LayoutGrid, LogOut, Menu, Moon, Search, Sun, Target, Trophy, User, Wallet, X } from 'lucide-react';
import { useApp } from '../state/app';
import { Logo, useNow } from './ui';
import { MATCHES } from '../data/mock';
import { CommandPalette, ConnectDialog, Toasts } from './Overlays';
import { shortAddr, timeLeft } from '../lib/format';

const PRODUCT = [
  { to: '/home', label: 'Overview', icon: LayoutGrid },
  { to: '/markets', label: 'Predict', icon: Target },
  { to: '/perps', label: 'Trade', icon: CandlestickChart },
  { to: '/fantasy', label: 'Play', icon: Trophy },
  { to: '/token', label: 'VLX', icon: Gem },
];

function ThemeButton() {
  const { theme, toggleTheme } = useApp();
  return (
    <button className="btn btn--ghost btn--icon" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  );
}

function WalletButton() {
  const { connected, address, openConnect, disconnect } = useApp();
  const [open, setOpen] = useState(false);
  if (!connected) return <button className="btn btn--primary" onClick={openConnect}><Wallet /><span>Connect</span></button>;
  return (
    <div style={{ position: 'relative' }}>
      <button className="wallet-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="num">{shortAddr(address!)}</span><span className="avatar" aria-hidden="true" />
      </button>
      {open && (
        <div className="menu" role="menu" onMouseLeave={() => setOpen(false)}>
          <Link role="menuitem" to="/account" onClick={() => setOpen(false)}><User size={17} />Profile</Link>
          <Link role="menuitem" to="/account/wallet" onClick={() => setOpen(false)}><Wallet size={17} />Funds</Link>
          <Link role="menuitem" to="/account/team" onClick={() => setOpen(false)}><Users size={17} />Team</Link>
          <Link role="menuitem" to="/account/positions" onClick={() => setOpen(false)}><Layers size={17} />Open positions</Link>
          <Link role="menuitem" to="/account/history" onClick={() => setOpen(false)}><History size={17} />Activity</Link>
          <button role="menuitem" onClick={() => { setOpen(false); disconnect(); }}><LogOut size={17} />Disconnect</button>
        </div>
      )}
    </div>
  );
}

function TestBanner() {
  return (
    <p className="test-banner" role="note">
      <FlaskConical aria-hidden="true" />
      <span><strong>Test mode.</strong> VLX here is tVLX and dollars are tUSD, test tokens on Polygon with <strong>no value</strong>. Nothing you buy or earn here can be withdrawn as real money.</span>
    </p>
  );
}

const abbr = (t: string) => { const w = t.split(' '); return (w.length > 1 ? w.map((x) => x[0]).join('') : t.slice(0, 3)).toUpperCase().slice(0, 3); };

/** Contest promo strip under the header, like the original's "Join with Bonus" card. */
function ContestPromo() {
  const [hidden, setHidden] = useState(() => sessionStorage.getItem('vx-promo') === '0');
  const now = useNow(30_000);
  const m = MATCHES.filter((x) => !x.live && new Date(x.start).getTime() > now).sort((a, b) => +new Date(a.start) - +new Date(b.start))[0];
  if (hidden || !m) return null;
  return (
    <div className="promo-strip">
      <Link to="/fantasy" className="promo-strip__card">
        <Trophy aria-hidden="true" />
        <span className="promo-strip__text"><span><strong>{abbr(m.home)} v {abbr(m.away)}</strong> · {timeLeft(m.start, now)}</span><small><span className="brand-text">Bonus</span> · Win $1 cash · 93 spots left</small></span>
        <span className="promo-strip__cta">Join with Bonus <ArrowRight aria-hidden="true" /></span>
        <span className="promo-strip__free" aria-hidden="true">FREE</span>
      </Link>
      <button className="promo-strip__x" aria-label="Hide contest offer" onClick={() => { sessionStorage.setItem('vx-promo', '0'); setHidden(true); }}><X /></button>
    </div>
  );
}

export function AppLayout() {
  const { setPaletteOpen } = useApp();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 4);
    fn(); window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={`appbar${scrolled ? ' scrolled' : ''}`}>
        <div className="appbar__in">
          <Link to="/" aria-label="VelnoraDex home"><Logo /></Link>
          <nav className="appnav" aria-label="Product">
            {PRODUCT.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className="appnav__link">
                <Icon aria-hidden="true" /><span>{label}</span>
                {to === '/markets' && <span className="live-dot" aria-label="Live markets" />}
              </NavLink>
            ))}
          </nav>
          <div className="appbar__actions">
            <button className="search-trigger" onClick={() => setPaletteOpen(true)} aria-label="Search markets, perps and pages">
              <Search /><span>Search</span><kbd>/</kbd>
            </button>
            <ThemeButton />
            <WalletButton />
          </div>
        </div>
      </header>
      <ContestPromo />
      <TestBanner />
      <main id="main" className="content" tabIndex={-1}><Outlet /></main>
      <Footer />
      <nav className="tabbar" aria-label="Product">
        {PRODUCT.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to}><Icon aria-hidden="true" />{label}</NavLink>
        ))}
      </nav>
      <Overlays />
    </div>
  );
}

function Overlays() {
  return (<><ConnectDialog /><CommandPalette /><Toasts /><ScrollRestoration /></>);
}

export function SiteLayout() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    fn(); window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  const { setPaletteOpen } = useApp();
  const links = PRODUCT.map((p) => [p.to, p.label] as const);
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
        <div className="site-header__in">
          <Link to="/" aria-label="VelnoraDex home"><Logo /></Link>
          <nav className="site-nav" aria-label="Main">{links.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
          <div className="site-header__actions">
            <button className="search-trigger hide-sm" onClick={() => setPaletteOpen(true)} aria-label="Search markets, perps and pages"><Search /><span>Search markets</span><kbd>/</kbd></button>
            <ThemeButton />
            <span className="hide-sm"><WalletButton /></span>
            <button className="btn btn--ghost btn--icon menu-btn" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>{menu ? <X /> : <Menu />}</button>
          </div>
        </div>
        <nav className="mobile-menu" data-open={menu} aria-label="Mobile" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setMenu(false); }}>
          {links.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}
          <Link className="btn btn--primary" to="/home" style={{ marginTop: 8 }}>Open the app</Link>
        </nav>
      </header>
      <TestBanner />
      <main id="main" tabIndex={-1} style={{ flex: 1 }}><Outlet /></main>
      <SiteFooter />
      <Overlays />
    </div>
  );
}

export function Footer({ app }: { app?: boolean }) {
  return (
    <footer className={`footer${app ? ' app-footer' : ''}`}>
      <div className="footer__in">
        {!app && (
          <div className="footer__grid">
            <div className="stack" style={{ gap: 12 }}>
              <Logo />
              <p className="muted" style={{ maxWidth: 34 + 'ch' }}>Predict, trade and play. Every reward is paid in VLX.</p>
            </div>
            <div><h4>Product</h4><ul>{PRODUCT.map((p) => <li key={p.to}><Link to={p.to}>{p.label}</Link></li>)}</ul></div>
            <div><h4>Your account</h4><ul><li><Link to="/account">Profile</Link></li><li><Link to="/account/wallet">Funds</Link></li><li><Link to="/account/team">Team</Link></li><li><Link to="/account/positions">Open positions</Link></li><li><Link to="/account/history">Activity</Link></li></ul></div>
            <div><h4>Help</h4><ul><li><Link to="/how-it-works">How it works</Link></li><li><Link to="/how-it-works#faq">FAQ</Link></li><li><Link to="/status">Status</Link></li></ul></div>
          </div>
        )}
        <div className="footer__base">
          <span>© 2026 VelnoraDex. All rights reserved.</span>
          <span className="row" style={{ gap: 18 }}><Link to="/terms">Terms of Service</Link><Link to="/privacy">Privacy Policy</Link></span>
        </div>
        <p className="footer__risk footer__risk--end">Trading, predicting and staking on VelnoraDex involve risk and may not suit everyone. You can lose the full amount you put in. Rewards come from a shared pool and are not guaranteed. Only use money you can afford to lose, and check that these products are legal where you live.</p>
      </div>
    </footer>
  );
}

const RISK = 'Trading, predicting and staking on VelnoraDex involve risk and may not suit everyone. You can lose the full amount you put in. Rewards come from a shared pool and are not guaranteed. Only use money you can afford to lose, and check that these products are legal where you live.';

/** Marketing-site footer: brand + status, link columns, start card, risk callout, wordmark. */
function SiteFooter() {
  const cols: [string, [string, string][]][] = [
    ['Product', PRODUCT.map((p) => [p.to, p.label])],
    ['Your account', [['/account', 'Profile'], ['/account/wallet', 'Funds'], ['/account/team', 'Team'], ['/account/positions', 'Open positions'], ['/account/history', 'Activity']]],
    ['Help', [['/how-it-works', 'How it works'], ['/how-it-works#faq', 'FAQ'], ['/status', 'Status'], ['/terms', 'Terms of Service'], ['/privacy', 'Privacy Policy']]],
  ];
  return (
    <footer className="sfoot">
      <div className="sfoot__in">
        <div className="sfoot__top">
          <div className="sfoot__brand">
            <Logo />
            <p>Predict, trade and play. Every reward is paid in VLX.</p>
            <Link to="/status" className="sfoot__status"><span className="dot" aria-hidden="true" />All systems normal</Link>
          </div>
          <nav className="sfoot__cols" aria-label="Footer">
            {cols.map(([h, links]) => (
              <div key={h}>
                <h4>{h}</h4>
                <ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
          <div className="sfoot__start">
            <strong>Start with $1</strong>
            <p>Connect a wallet, enter an invite code and buy your first VLX.</p>
            <Link className="btn btn--primary btn--block" to="/home">Open the app <ArrowRight /></Link>
          </div>
        </div>
        <p className="sfoot__risk"><Info aria-hidden="true" /><span>{RISK}</span></p>
        <div className="sfoot__mark" aria-hidden="true">VelnoraDex</div>
        <div className="sfoot__base">
          <span>© 2026 VelnoraDex. All rights reserved.</span>
          <button className="sfoot__top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top <ArrowUp /></button>
        </div>
      </div>
    </footer>
  );
}
