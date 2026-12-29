import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, CandlestickChart, CircleCheck, FileText, Gem, LayoutGrid, Search, ShieldCheck, Smartphone, Target, Trophy, User, Wallet } from 'lucide-react';
import { useApp } from '../state/app';
import { Dialog } from './ui';
import { MARKETS, PERPS } from '../data/mock';
import { price } from '../lib/format';

const WALLETS = [
  { name: 'MetaMask', note: 'Browser extension', color: '#f6851b' },
  { name: 'Coinbase Wallet', note: 'Extension or app', color: '#0052ff' },
  { name: 'Rabby', note: 'Browser extension', color: '#7084ff' },
  { name: 'WalletConnect', note: 'Scan with a phone wallet', color: '#3b99fc' },
];

export function ConnectDialog() {
  const { connectOpen, closeConnect, connect } = useApp();
  const [invite, setInvite] = useState('');
  return (
    <Dialog open={connectOpen} onClose={closeConnect} title="Connect your wallet" desc="Your wallet is your account. Signing in is free: you only sign a message.">
      <div className="stack" style={{ '--gap': '10px' } as CSSProperties}>
        {WALLETS.map((w) => (
          <button key={w.name} className="wallet-option" onClick={() => connect(w.name)}>
            <span className="coin coin--sm" style={{ background: w.color }} aria-hidden="true">{w.name[0]}</span>
            <span className="grow" style={{ textAlign: 'left' }}>
              <strong>{w.name}</strong>
              <span className="faint" style={{ display: 'block', fontSize: 13 }}>{w.note}</span>
            </span>
            {w.name === 'WalletConnect' ? <Smartphone size={18} className="faint" /> : <ArrowRight size={18} className="faint" />}
          </button>
        ))}
        <div className="field" style={{ marginTop: 8 }}>
          <label className="label" htmlFor="invite">Invite code <span className="faint">(new accounts only)</span></label>
          <input id="invite" className="input" placeholder="e.g. VLX-AARAV7" value={invite} onChange={(e) => setInvite(e.target.value)} />
          <span className="hint">VelnoraDex is invite-only. Opening a friend’s link fills this in for you.</span>
        </div>
        <div className="notice"><ShieldCheck /><span>This is a design demo. Choosing a wallet signs you in with sample data; nothing is sent anywhere.</span></div>
      </div>
    </Dialog>
  );
}

interface Cmd { group: string; label: string; to: string; icon: ReactNode; meta?: string }

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen } = useApp();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement).tagName);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault(); setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPaletteOpen]);

  useEffect(() => { if (paletteOpen) { setQ(''); setSel(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [paletteOpen]);

  const all: Cmd[] = useMemo(() => [
    { group: 'Pages', label: 'Overview', to: '/home', icon: <LayoutGrid /> },
    { group: 'Pages', label: 'Predict', to: '/markets', icon: <Target /> },
    { group: 'Pages', label: 'Trade perps', to: '/perps', icon: <CandlestickChart /> },
    { group: 'Pages', label: 'Play fantasy', to: '/fantasy', icon: <Trophy /> },
    { group: 'Pages', label: 'VLX: buy and stake', to: '/token', icon: <Gem /> },
    { group: 'Pages', label: 'Your account', to: '/account', icon: <User /> },
    { group: 'Pages', label: 'Funds', to: '/account/wallet', icon: <Wallet /> },
    { group: 'Pages', label: 'How it works', to: '/how-it-works', icon: <FileText /> },
    { group: 'Pages', label: 'Status', to: '/status', icon: <CircleCheck /> },
    ...PERPS.map((p) => ({ group: 'Perps', label: `${p.symbol}-USD`, meta: price(p.price), to: `/perps/${p.symbol}`, icon: <CandlestickChart /> })),
    ...MARKETS.map((m) => ({ group: 'Predictions', label: m.question, meta: m.category, to: `/markets?m=${m.id}`, icon: <Target /> })),
  ], []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = s ? all.filter((c) => (c.label + ' ' + (c.meta ?? '')).toLowerCase().includes(s)) : all.filter((c) => c.group === 'Pages');
    return r.slice(0, 14);
  }, [q, all]);

  const go = (c: Cmd) => { setPaletteOpen(false); nav(c.to); };

  let lastGroup = '';
  return (
    <Dialog open={paletteOpen} onClose={() => setPaletteOpen(false)} title={<span className="sr-only">Search</span>}>
      <div className="cmd" style={{ margin: '-18px -22px -22px' }}>
        <div className="cmd__input">
          <Search />
          <input
            ref={inputRef} value={q} placeholder="Search markets, perps and pages" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cmd-list"
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              if (e.key === 'Enter' && results[sel]) go(results[sel]);
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="cmd__list" id="cmd-list" role="listbox">
          {results.length === 0 && <p className="faint" style={{ padding: 20 }}>Nothing matches “{q}”.</p>}
          {results.map((c, i) => {
            const head = c.group !== lastGroup ? <div className="cmd__group" key={'g' + c.group}>{c.group}</div> : null;
            lastGroup = c.group;
            return [head, (
              <button key={c.to + c.label} className="cmd__item" role="option" aria-selected={i === sel} onMouseEnter={() => setSel(i)} onClick={() => go(c)}>
                {c.icon}<span className="truncate">{c.label}</span>{c.meta && <span className="meta num">{c.meta}</span>}
              </button>
            )];
          })}
        </div>
      </div>
    </Dialog>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="toast"><CircleCheck />{t.text}</div>)}
    </div>
  );
}
