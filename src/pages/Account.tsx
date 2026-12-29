import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CandlestickChart, Copy, Gem, Inbox, QrCode, ShieldCheck, Smartphone, Target, Trophy, Wallet } from 'lucide-react';
import { ACTIVITY, CHAINS, COINS, DEMO, LEVELS, POSITIONS, VLX } from '../data/mock';
import { useApp } from '../state/app';
import { Empty, Segmented } from '../components/ui';
import { cx, price, shortAddr, usd } from '../lib/format';

const TABS = [['/account', 'Profile'], ['/account/wallet', 'Funds'], ['/account/team', 'Team'], ['/account/positions', 'Open positions'], ['/account/history', 'Activity']] as const;

export function AccountLayout() {
  const { connected } = useApp();
  const loc = useLocation();
  // Same as the original: account pages need a wallet, so signed-out visitors go to the sign-in page.
  if (!connected) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  return (
    <>
      <div className="page-head"><div><h1>Your account</h1><p>Your profile, money, team and history in one place.</p></div></div>
      <nav className="tabs" aria-label="Account sections" style={{ marginBottom: 24 }}>
        {TABS.map(([to, l]) => <NavLink key={to} to={to} end className="tab">{l}</NavLink>)}
      </nav>
      <Outlet />
    </>
  );
}

function CopyField({ value, label }: { value: string; label: string }) {
  const { notify } = useApp();
  return (
    <div className="copy-field">
      <span className="truncate num">{value}</span>
      <button className="btn btn--secondary btn--sm" onClick={() => { navigator.clipboard?.writeText(value); notify(`${label} copied`); }} aria-label={`Copy ${label}`}><Copy />Copy</button>
    </div>
  );
}

export function Profile() {
  const { notify, disconnect, themePref, setThemePref } = useApp();
  const [name, setName] = useState(DEMO.name);
  return (
    <div className="grid-2 account-grid">
      <section className="card card--pad stack" aria-labelledby="prof-h">
        <div className="row" style={{ gap: 14 }}>
          <span className="avatar-lg" aria-hidden="true" />
          <div className="grow"><h2 id="prof-h" style={{ fontSize: 20 }}>{name}</h2><span className="faint num">{shortAddr(DEMO.address)}</span></div>
          <span className="badge badge--up"><ShieldCheck />Verified wallet</span>
        </div>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); notify('Profile saved'); }}>
          <label className="field"><span className="label">Display name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span className="label">Team name</span><input className="input" defaultValue="Aarav’s Eleven" /></label>
          <div className="field"><span className="label">Wallet address</span><CopyField value={DEMO.address} label="Address" /></div>
          <div className="row" style={{ gap: 10 }}><button className="btn btn--primary">Save changes</button><button type="button" className="btn btn--ghost" onClick={disconnect}>Disconnect</button></div>
        </form>
      </section>
      <section className="card card--pad stack" aria-labelledby="set-h">
        <h2 id="set-h" className="card__title">Preferences</h2>
        <div className="setting"><div><strong>Theme</strong><p className="muted">Match your device, or pick one.</p></div>
          <Segmented label="Theme" value={themePref} onChange={setThemePref} options={[{ value: 'system', label: 'Auto' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        </div>
        {[['Match reminders', 'A nudge 30 minutes before your contests lock.', true], ['Price alerts', 'When a market you hold moves more than 10%.', true], ['Weekly summary', 'Your rewards and results, every Monday.', false]].map(([t, d, on]) => (
          <label key={t as string} className="setting"><div><strong>{t}</strong><p className="muted">{d}</p></div><span className="switch"><input type="checkbox" defaultChecked={on as boolean} /><span /></span></label>
        ))}
      </section>
    </div>
  );
}

export function Funds() {
  const { notify } = useApp();
  const [action, setAction] = useState<'Deposit' | 'Withdraw' | 'Move'>('Deposit');
  const [chain, setChain] = useState(CHAINS[0]);
  const p = DEMO.pockets;
  const pockets = [
    { k: 'Deposit', v: usd(p.deposit), d: 'Money you add and everything you win. Withdraw it to your own wallet any time.' },
    { k: 'Bonus', v: usd(p.bonus), d: 'Promotional credit, usable on part of a contest entry.' },
    { k: 'Predictions', v: usd(p.predictions), d: 'Moved in from Deposit to trade predictions. Take it out any time.' },
    { k: 'Perps', v: usd(p.perps), d: 'Margin for perps trading. Take it out any time.' },
    { k: 'VLX', v: `${p.vlx.toFixed(2)} VLX`, d: `${p.vlxStaked} staked · ≈ ${usd(p.vlx * VLX.price)}` },
  ];
  return (
    <div className="funds-grid">
      <section aria-labelledby="pk-h">
        <h2 id="pk-h" className="sr-only">Balances</h2>
        <div className="pocket-cards">
          {pockets.map((x) => <article key={x.k} className="card card--pad"><span className="stat__label">{x.k}</span><div className="stat__value num">{x.v}</div><p className="faint" style={{ fontSize: 13, marginTop: 6 }}>{x.d}</p></article>)}
        </div>
      </section>
      <section className="card card--pad ticket" aria-labelledby="mv-h">
        <h2 id="mv-h" className="sr-only">Move money</h2>
        <Segmented label="Action" block value={action} onChange={setAction} options={[{ value: 'Deposit', label: <><ArrowDownLeft size={15} />Deposit</> }, { value: 'Withdraw', label: <><ArrowUpRight size={15} />Withdraw</> }, { value: 'Move', label: <><ArrowLeftRight size={15} />Move</> }]} />
        {action === 'Deposit' && (
          <>
            <div className="grid-2" style={{ gap: 10 }}>
              <label className="field"><span className="label">Coin</span><select className="select">{COINS.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="field"><span className="label">Network</span><select className="select" value={chain} onChange={(e) => setChain(e.target.value)}>{CHAINS.map((c) => <option key={c}>{c}</option>)}</select></label>
            </div>
            <div className="qr" aria-hidden="true"><QrCode /></div>
            <div className="field"><span className="label">Your deposit address on {chain}</span><CopyField value={DEMO.address} label="Deposit address" /></div>
            <p className="hint">Deposits arrive within a few minutes. Only send coins on {chain} to this address.</p>
          </>
        )}
        {action === 'Withdraw' && (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); notify('Withdrawal requested (demo)'); }}>
            <label className="field"><span className="label">Amount</span><span className="amount"><span className="unit">$</span><input inputMode="decimal" defaultValue="50" aria-label="Amount" /></span></label>
            <label className="field"><span className="label">To</span><select className="select"><option>Your connected wallet · {shortAddr(DEMO.address)}</option></select></label>
            <p className="hint">Available: {usd(p.deposit)}. Requests are checked by our team, then sent. Your wallet confirms every withdrawal.</p>
            <button className="btn btn--primary btn--lg btn--block">Request withdrawal</button>
          </form>
        )}
        {action === 'Move' && (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); notify('Moved (demo)'); }}>
            <div className="grid-2" style={{ gap: 10 }}>
              <label className="field"><span className="label">From</span><select className="select"><option>Deposit</option><option>Predictions</option><option>Perps</option></select></label>
              <label className="field"><span className="label">To</span><select className="select" defaultValue="Predictions"><option>Deposit</option><option>Predictions</option><option>Perps</option></select></label>
            </div>
            <label className="field"><span className="label">Amount</span><span className="amount"><span className="unit">$</span><input inputMode="decimal" defaultValue="20" aria-label="Amount" /></span></label>
            <button className="btn btn--primary btn--lg btn--block">Move money</button>
          </form>
        )}
      </section>
    </div>
  );
}

export function Team() {
  const t = DEMO.team;
  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="grid-4">
        {[['Direct invites', t.direct], ['Whole team', t.total], ['Team business', usd(t.business, 0)], ['Levels unlocked', `${t.level} of 15`]].map(([k, v]) => (
          <div key={k as string} className="card card--pad"><span className="stat__label">{k}</span><div className="stat__value num">{v}</div></div>
        ))}
      </div>
      <section className="card card--pad stack" aria-labelledby="inv-h">
        <h2 id="inv-h" className="card__title">Your invite link</h2>
        <p className="muted">Friends who join with it and start playing earn you both a $5 bonus. Level rewards start once your own stake is $100 or more.</p>
        <CopyField value={`https://velnoradex.io/r/${DEMO.invite}`} label="Invite link" />
      </section>
      <section className="card" aria-labelledby="lv-h">
        <div className="card__head"><h2 id="lv-h" className="card__title">Team by level</h2></div>
        <div className="card__body table-wrap">
          <table className="table">
            <thead><tr><th>Level</th><th className="r">Members</th><th className="r">Business</th><th>Share of team</th></tr></thead>
            <tbody>{LEVELS.map((l) => (
              <tr key={l.level}><td><strong>Level {l.level}</strong></td><td className="r num">{l.members}</td><td className="r num">{usd(l.business, 0)}</td>
                <td style={{ width: '35%' }}><div className="bar"><span style={{ width: `${(l.business / t.business) * 100}%` }} /></div></td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function Positions() {
  const [kind, setKind] = useState<'Predictions' | 'Perps'>('Predictions');
  return (
    <section className="card" aria-label="Open positions">
      <div className="card__head"><Segmented label="Position type" value={kind} onChange={setKind} options={['Predictions', 'Perps'] as const} /></div>
      <div className="card__body table-wrap">
        {kind === 'Predictions' ? (
          <table className="table">
            <thead><tr><th>Market</th><th>Position</th><th className="r">Shares</th><th className="r">Avg</th><th className="r">Now</th><th className="r">P&amp;L</th></tr></thead>
            <tbody>{POSITIONS.predictions.map((x) => {
              const pl = (x.now - x.avg) * x.shares;
              return <tr key={x.market}><td style={{ whiteSpace: 'normal', minWidth: 220 }}><strong>{x.market}</strong></td><td><span className={cx('badge', x.side === 'Yes' ? 'badge--up' : 'badge--down')}>{x.side}</span> {x.outcome}</td><td className="r num">{x.shares}</td><td className="r num">{Math.round(x.avg * 100)}¢</td><td className="r num">{Math.round(x.now * 100)}¢</td><td className={cx('r num', pl >= 0 ? 'up' : 'down')}>{pl >= 0 ? '+' : '−'}{usd(Math.abs(pl))}</td></tr>;
            })}</tbody>
          </table>
        ) : (
          <table className="table">
            <thead><tr><th>Market</th><th>Side</th><th className="r">Size</th><th className="r">Entry</th><th className="r">Mark</th><th className="r">Liq.</th><th className="r">P&amp;L</th></tr></thead>
            <tbody>{POSITIONS.perps.map((x) => {
              const pl = (x.mark - x.entry) * x.size * (x.side === 'Long' ? 1 : -1);
              return <tr key={x.symbol}><td><Link to={`/perps/${x.symbol}`}><strong>{x.symbol}-USD</strong></Link></td><td><span className={cx('badge', x.side === 'Long' ? 'badge--up' : 'badge--down')}>{x.side} {x.lev}x</span></td><td className="r num">{x.size}</td><td className="r num">{price(x.entry)}</td><td className="r num">{price(x.mark)}</td><td className="r num">{price(x.liq)}</td><td className={cx('r num', pl >= 0 ? 'up' : 'down')}>+{usd(pl)}</td></tr>;
            })}</tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export function Activity() {
  const types = ['All', ...new Set(ACTIVITY.map((a) => a.type))];
  const [type, setType] = useState('All');
  const groups = useMemo(() => {
    const m = new Map<string, typeof ACTIVITY>();
    ACTIVITY.filter((a) => type === 'All' || a.type === type).forEach((a) => {
      const d = new Date(a.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      m.set(d, [...(m.get(d) ?? []), a]);
    });
    return [...m.entries()];
  }, [type]);
  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="chips" role="toolbar" aria-label="Filter activity">{types.map((t) => <button key={t} className="chip" aria-pressed={t === type} onClick={() => setType(t)}>{t}</button>)}</div>
      {groups.length === 0 && <div className="card"><Empty icon={<Inbox />} title="Nothing here yet" /></div>}
      {groups.map(([d, items]) => (
        <section key={d} className="card" aria-label={d}>
          <div className="card__head"><h2 className="stat__label">{d}</h2></div>
          <ul className="list">{items.map((a) => (
            <li key={a.date + a.title} className="list__row" style={{ cursor: 'default' }}>
              <span className="badge">{a.type}</span>
              <span className="grow"><strong style={{ fontSize: 14.5 }}>{a.title}</strong><span className="faint num" style={{ display: 'block', fontSize: 13 }}>{new Date(a.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · recorded on-chain</span></span>
              <strong className={cx('num', a.positive ? 'up' : '')}>{a.amount}</strong>
            </li>
          ))}</ul>
        </section>
      ))}
    </div>
  );
}

export function Login() {
  const { connected, openConnect } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const next = params.get('next');
  useEffect(() => { if (connected && next?.startsWith('/')) nav(next, { replace: true }); }, [connected, next, nav]);
  return (
    <div className="login-split">
      <div className="login-split__art" aria-hidden="true">
        <span className="orb__core" style={{ position: 'static', translate: 'none' }}>V</span>
        <ul>
          <li><Target />Predict</li><li><CandlestickChart />Trade</li><li><Trophy />Play</li><li><Gem />VLX</li>
        </ul>
      </div>
      <div className="login-split__form">
        <span className="bento__icon" style={{ width: 52, height: 52 }}><Wallet /></span>
        <h1>{connected ? 'You’re connected' : 'Connect your wallet'}</h1>
        <p className="muted">Your wallet is your account. Signing in costs nothing: you only sign a message.</p>
        {connected ? <Link className="btn btn--primary btn--lg btn--block" to="/home">Go to Overview</Link> : (
          <>
            <button className="btn btn--primary btn--lg btn--block" onClick={openConnect}><Wallet />Continue with wallet</button>
            <button className="btn btn--secondary btn--lg btn--block" onClick={openConnect}><Smartphone />Use a phone wallet</button>
          </>
        )}
        <p className="hint">New here? You need an invite: open your friend’s link, or enter their code on the next step.</p>
      </div>
    </div>
  );
}
