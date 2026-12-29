import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEMO } from '../data/mock';

type ThemePref = 'system' | 'light' | 'dark';
interface Toast { id: number; text: string }

interface AppState {
  theme: 'light' | 'dark';
  themePref: ThemePref;
  setThemePref: (t: ThemePref) => void;
  toggleTheme: () => void;
  connected: boolean;
  address: string | null;
  connectOpen: boolean;
  openConnect: () => void;
  closeConnect: () => void;
  connect: (wallet: string) => void;
  disconnect: () => void;
  paletteOpen: boolean;
  setPaletteOpen: (o: boolean) => void;
  toasts: Toast[];
  notify: (text: string) => void;
}

const Ctx = createContext<AppState | null>(null);

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

export function AppProvider({ children }: { children: ReactNode }) {
  const [themePref, setThemePref] = useState<ThemePref>(() => (localStorage.getItem('vx-theme') as ThemePref) || 'system');
  const [sysDark, setSysDark] = useState(systemDark);
  const [connected, setConnected] = useState(() => localStorage.getItem('vx-wallet') === '1');
  const [connectOpen, setConnectOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const fn = () => setSysDark(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  const theme = themePref === 'system' ? (sysDark ? 'dark' : 'light') : themePref;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('vx-theme', themePref);
  }, [theme, themePref]);

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const value = useMemo<AppState>(() => ({
    theme, themePref, setThemePref,
    toggleTheme: () => setThemePref(theme === 'dark' ? 'light' : 'dark'),
    connected, address: connected ? DEMO.address : null,
    connectOpen, openConnect: () => setConnectOpen(true), closeConnect: () => setConnectOpen(false),
    connect: (wallet) => {
      setConnected(true); localStorage.setItem('vx-wallet', '1'); setConnectOpen(false);
      notify(`Connected with ${wallet} (demo)`);
    },
    disconnect: () => { setConnected(false); localStorage.removeItem('vx-wallet'); notify('Wallet disconnected'); },
    paletteOpen, setPaletteOpen,
    toasts, notify,
  }), [theme, themePref, connected, connectOpen, paletteOpen, toasts, notify]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppProvider');
  return v;
}
