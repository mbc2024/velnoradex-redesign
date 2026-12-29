import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeftRight, ArrowUpRight, CalendarClock, Droplets, Gift, Info, Layers, Lock, Sparkles, Users, Wallet } from 'lucide-react';
import { COINS, DEMO, PLANS, TEAM_REWARDS, VLX, WITHDRAW_STEPS } from '../data/mock';
import { Coin, Empty, Segmented, useNow } from '../components/ui';
import { useApp } from '../state/app';
import { cx, usd, usdCompact } from '../lib/format';

const TABS = ['Buy & sell', 'Stake', 'Team', 'Rewards', 'Withdraw'] as const;
type Tab = (typeof TABS)[number];
const TAB_ICON: Record<Tab, typeof Wallet> = { 'Buy & sell': ArrowLeftRight, Stake: Layers, Team: Users, Rewards: Sparkles, Withdraw: ArrowUpRight };

export default function Token() {
  const { connected, openConnect } = useApp();
  const [tab, setTab] = useState<Tab>('Buy & sell');

  return (
    <>
      <section className="tk-hero" aria-labelledby="tk-h">
        <div className="tk-hero__top">
          <div className="row" style={{ gap: 14 }}>
            <Coin label="VLX" color="linear-gradient(135deg,#c8f05a,#9b8cff)" size="lg" />
            <div><h1 id="tk-h">VLX</h1><p>Buy, stake and earn. Every reward is paid in VLX.</p></div>
          </div>
          <Link to="/account/team" className="btn btn--primary"><Gift />Invite friends</Link>
        </div>
        <dl className="tk-hero__stats">
          <div><dt>VLX price</dt><dd><span className="num">{usd(VLX.price, 4)}</span><span className="up num tk-hero__chg">▲ 0.0% today</span></dd></div>
          <div><dt>Liquidity</dt><dd className="num">{usdCompact(VLX.liquidity)}</dd></div>
          <div><dt>LP reserve</dt><dd className="num">{usdCompact(VLX.lpReserve).replace('$', '')} VLX</dd></div>
        </dl>
        <Sale />
      </section>

      <div className="tk-layout">
        <nav className="tk-tabs" role="tablist" aria-label="VLX" aria-orientation="vertical">
          {TABS.map((t) => {
            const Icon = TAB_ICON[t];
            return <button key={t} role="tab" className="tk-tab" aria-selected={t === tab} onClick={() => setTab(t)}><Icon aria-hidden="true" />{t}</button>;
          })}
        </nav>
        <div role="tabpanel" aria-label={tab} className="stack" style={{ gap: 20, minWidth: 0 }}>
          {!connected && (
            <p className="signin-note"><Info aria-hidden="true" /><span><button className="link" onClick={openConnect}>Sign in</button> to see your VLX balance, stakes and income.</span></p>
          )}
          {tab === 'Buy & sell' && <BuySell />}
          {tab === 'Stake' && <StakeTab />}
          {tab === 'Team' && <TeamTab />}
          {tab === 'Rewards' && <RewardsTab />}
          {tab === 'Withdraw' && <WithdrawTab />}
        </div>
      </div>
    </>
  );
}

function Faucet() {
  const { connected, openConnect, notify } = useApp();
  return (
    <section className="card card--pad faucet" aria-labelledby="faucet-h">
      <span className="bento__icon"><Droplets /></span>
      <div className="grow">
        <div className="row wrap" style={{ gap: 10 }}><h2 id="faucet-h" className="card__title">Get test dollars</h2><span className="badge badge--warn">tUSD · no value</span></div>
        <p className="muted" style={{ fontSize: 14.5, marginTop: 4 }}>Take $1,000.00 test dollars every 24 hours and try the whole journey: buy tVLX, stake it, claim rewards and sell. The platform pays the network fee.</p>
      </div>
      {connected
        ? <button className="btn btn--primary btn--lg" onClick={() => notify('Added $1,000.00 test dollars (demo)')}><Droplets />Get $1,000.00</button>
        : <button className="btn btn--primary btn--lg" onClick={openConnect}><Droplets />Sign in to get $1,000.00</button>}
    </section>
  );
}

function Sale() {
  const now = useNow(1000);
  const left = Math.max(0, new Date(VLX.saleEnds).getTime() - now);
  const cd = [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60];
  return (
    <section className="tk-sale" aria-labelledby="sale-h">
      <div>
        <span className="badge badge--brand"><CalendarClock />Launch sale</span>
        <h2 id="sale-h" style={{ fontSize: 18, marginTop: 8 }}>Launch sale: {usd(VLX.price, 4)} per VLX</h2>
        <p className="muted" style={{ fontSize: 14.5, marginTop: 6 }}>Buy at a fixed price for the first 10 days. Selling opens with the liquidity pool on 2 Jan 2027, 11:00 UTC; after that the price follows the pool.</p>
      </div>
      <div className="countdown" role="timer" aria-label="Time until selling opens">
        {['days', 'hrs', 'min', 'sec'].map((l, i) => <div key={l}><strong className="num">{String(cd[i]).padStart(2, '0')}</strong><span>{l}</span></div>)}
      </div>
    </section>
  );
}

const RANGES = { '1D': 1, '3D': 3, '1W': 7, All: 7 } as const;
type Range = keyof typeof RANGES;

function PriceCard() {
  const { connected } = useApp();
  const [range, setRange] = useState<Range>('All');
  const [kind, setKind] = useState<'Line' | 'Candles'>('Line');
  const days = RANGES[range];
  const end = new Date('2026-12-29T12:00:00Z');
  const start = new Date(end.getTime() - (days - (range === '1D' ? 0 : 1)) * 864e5 - (range === '1D' ? 864e5 : 0));
  const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const W = 720, H = 240, pad = { l: 8, r: 64, t: 16, b: 28 };
  const ticks = [1.04, 1.01, 0.9875, 0.9625];
  const y = (v: number) => pad.t + ((1.05 - v) / (1.05 - 0.955)) * (H - pad.t - pad.b);
  const N = 28;
  const xs = useMemo(() => Array.from({ length: N }, (_, i) => pad.l + (i / (N - 1)) * (W - pad.l - pad.r)), [pad.l, pad.r]);
  const labels = Array.from({ length: 4 }, (_, i) => new Date(start.getTime() + (i / 3) * (end.getTime() - start.getTime())));
  const held = connected ? (DEMO.pockets.vlx).toFixed(1) : '0.0';

  return (
    <section className="card card--pad price-card" aria-labelledby="price-h">
      <h2 id="price-h" className="card__title">VLX price</h2>
      <div className="row between wrap" style={{ gap: 10, margin: '18px 0 6px' }}>
        <span className="faint num" style={{ fontSize: 13.5 }}>{fmt(start)} – {fmt(end)}</span>
        <div className="row" style={{ gap: 8 }}>
          <Segmented label="Range" value={range} onChange={setRange} options={Object.keys(RANGES) as Range[]} />
          <Segmented label="Chart type" value={kind} onChange={setKind} options={['Line', 'Candles'] as const} />
        </div>
      </div>
      <svg className="price-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`VLX held at ${usd(VLX.price, 2)} from ${fmt(start)} to ${fmt(end)}`}>
        <defs><linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--up)" stopOpacity="0.28" /><stop offset="1" stopColor="var(--up)" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((t) => (
          <g key={t}><line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="price-chart__grid" /><text x={W - pad.r + 8} y={y(t) + 4} className="price-chart__tick">${t}</text></g>
        ))}
        {kind === 'Line' ? (
          <>
            <path d={`M${xs[0]},${y(1)} H${xs[N - 1]} V${H - pad.b} H${xs[0]} Z`} fill="url(#pc-fill)" />
            <path d={`M${xs[0]},${y(1)} H${xs[N - 1]}`} className="price-chart__line" />
          </>
        ) : (
          xs.map((x, i) => <g key={i}><line x1={x} x2={x} y1={y(1.003)} y2={y(0.997)} className="price-chart__wick" /><rect x={x - 4} y={y(1) - 1.5} width={8} height={3} rx={1} className="price-chart__candle" /></g>)
        )}
        <g><rect x={W - pad.r + 2} y={y(1) - 10} width={52} height={20} rx={5} className="price-chart__tag" /><text x={W - pad.r + 28} y={y(1) + 4} textAnchor="middle" className="price-chart__tag-text">$1.00</text></g>
        {labels.map((d, i) => <text key={i} x={pad.l + (i / 3) * (W - pad.l - pad.r)} y={H - 6} textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} className="price-chart__tick">{fmt(d)}</text>)}
      </svg>
      <p className="hint" style={{ marginTop: 6 }}>Launch sale: fixed price until 2 Jan 2027, 11:00 UTC · you hold {held} VLX</p>
    </section>
  );
}

function Ticket() {
  const { connected, openConnect, notify } = useApp();
  const [mode, setMode] = useState<'Buy VLX' | 'Sell VLX'>('Buy VLX');
  const [amount, setAmount] = useState('100');
  const [pay, setPay] = useState('Balance');
  const [plan, setPlan] = useState('90');
  const amt = Number(amount) || 0;
  const balance = connected ? DEMO.pockets.deposit : 0;
  const tooMuch = connected && pay === 'Balance' && amt > balance;
  const p = PLANS.find((x) => x.id === plan)!;
  const get = amt / VLX.price;

  return (
    <form className="card card--pad ticket" onSubmit={(e) => { e.preventDefault(); notify(`Bought ${get.toLocaleString()} VLX and staked for ${p.name} (demo)`); }}>
      <Segmented label="Buy or sell" block value={mode} onChange={setMode} options={['Buy VLX', 'Sell VLX'] as const} />
      {mode === 'Sell VLX' ? (
        <div className="notice"><Lock /><span>Selling opens with the liquidity pool on <strong>2 Jan 2027, 11:00 UTC</strong>. After that a 5% sale tax applies.</span></div>
      ) : (
        <>
          <label className="field"><span className="label">Pay with</span>
            <select className="select" value={pay} onChange={(e) => setPay(e.target.value)}>
              <option value="Balance">My balance · {usd(balance)}</option>
              {COINS.map((c) => <option key={c} value={c}>{c} from another chain</option>)}
            </select>
          </label>
          <label className="field"><span className="label">Amount in dollars</span>
            <span className="amount"><span className="unit">$</span><input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} aria-label="Amount in dollars" /><span className="unit">USD</span></span>
          </label>
          <div className="preset-row">{[10, 100, 500, 1000].map((v) => <button type="button" key={v} className="chip" aria-pressed={amt === v} onClick={() => setAmount(String(v))}>${v.toLocaleString()}</button>)}</div>
          <div className="get-box">
            <span className="label">You get about</span>
            <strong className="num">{get.toLocaleString()} VLX</strong>
            <span className="faint num" style={{ fontSize: 13 }}>At least {Math.floor(get * 0.99).toLocaleString()} VLX (1% slippage)</span>
          </div>
          <div className="plan-pick">
            <label className="field"><span className="sr-only">Stake plan</span>
              <select className="select" value={plan} onChange={(e) => setPlan(e.target.value)} aria-label="Stake plan">
                {PLANS.map((x) => <option key={x.id} value={x.id}>{x.name} · up to {x.rate.toFixed(1)}%/day</option>)}
              </select>
            </label>
            <p className="hint">Every purchase is staked on the plan you pick, so it starts earning right away.</p>
          </div>
          {!connected && <p className="error-text">Sign in to buy.</p>}
          {tooMuch && <p className="error-text">That’s more than your balance ({usd(balance)}). Lower the amount or get test dollars above.</p>}
          {connected
            ? <button className="btn btn--primary btn--lg btn--block" disabled={!amt || tooMuch}>Buy & stake for {usd(amt, 0)}</button>
            : <button type="button" className="btn btn--primary btn--lg btn--block" onClick={openConnect}><Wallet />Buy & stake for {usd(amt, 0)}</button>}
        </>
      )}
    </form>
  );
}

function BuySell() {
  return (
    <>
      <div className="tk-trade">
        <Ticket />
        <PriceCard />
      </div>
      <Faucet />
    </>
  );
}

function SignedOut({ what }: { what: string }) {
  const { openConnect } = useApp();
  return <div className="card"><Empty icon={<Wallet />} title={`Sign in to see your ${what}`} action={<button className="btn btn--primary" onClick={openConnect}><Wallet />Connect wallet</button>}>Your wallet is your account. Signing in is free: you only sign a message.</Empty></div>;
}

function StakeTab() {
  const { connected } = useApp();
  return (
    <>
      <section className="card" aria-labelledby="plans-h">
        <div className="card__head"><h2 id="plans-h" className="card__title">Staking plans</h2><span className="faint" style={{ fontSize: 13 }}>Targets, not promises: paid from the rewards reserve</span></div>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Plan</th><th>Lock</th><th className="r">Target a day</th></tr></thead>
          <tbody>{PLANS.map((x) => <tr key={x.id}><td><strong>{x.name}</strong></td><td className="muted">{x.lock}</td><td className="r num"><strong className="brand-text">{x.rate.toFixed(1)}%</strong></td></tr>)}</tbody>
        </table></div>
      </section>
      {connected ? (
        <section className="card" aria-labelledby="stakes-h">
          <div className="card__head"><h2 id="stakes-h" className="card__title">Your stakes</h2></div>
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Plan</th><th className="r">Staked</th><th className="r">Target a day</th><th className="r">Unlocks</th></tr></thead>
            <tbody><tr><td><strong>90 days</strong></td><td className="r num">{DEMO.pockets.vlxStaked} VLX</td><td className="r num">0.7%</td><td className="r num">27 Mar 2027</td></tr></tbody>
          </table></div>
        </section>
      ) : <SignedOut what="stakes" />}
    </>
  );
}

function TeamTab() {
  const { connected } = useApp();
  return (
    <>
      <div className="grid-4">
        {TEAM_REWARDS.map((t, i) => (
          <article key={t.title} className="card card--pad">
            <span className="bento__icon" style={{ marginBottom: 14 }}>{[<Users key="u" />, <Sparkles key="s" />, <Gift key="g" />, <Lock key="l" />][i]}</span>
            <h3 style={{ fontSize: 17, marginBottom: 6 }}>{t.title}</h3>
            <p className="muted" style={{ fontSize: 14 }}>{t.body}</p>
          </article>
        ))}
      </div>
      {connected
        ? <div className="card card--pad row between wrap" style={{ gap: 12 }}><span><strong>{DEMO.team.total}</strong> people in your team · <strong>{usd(DEMO.team.business)}</strong> team business</span><Link className="btn btn--secondary" to="/account/team">Open your team</Link></div>
        : <SignedOut what="team" />}
    </>
  );
}

function RewardsTab() {
  const { connected, notify } = useApp();
  if (!connected) return <SignedOut what="rewards" />;
  const p = DEMO.pockets;
  return (
    <div className="grid-3 stat-cards">
      <div className="card card--pad"><span className="stat__label">Rewards to claim</span><div className="stat__value num up">{p.vlxRewards} VLX</div><button className="btn btn--primary btn--block" style={{ marginTop: 14 }} onClick={() => notify(`Claimed ${p.vlxRewards} VLX (demo)`)}>Claim</button></div>
      <div className="card card--pad"><span className="stat__label">Staking today</span><div className="stat__value num">2.10 VLX</div><span className="stat__sub faint">0.7% of 300 VLX</span></div>
      <div className="card card--pad"><span className="stat__label">Team today</span><div className="stat__value num">1.92 VLX</div><span className="stat__sub faint">Direct and level rewards</span></div>
    </div>
  );
}

function WithdrawTab() {
  const { connected, notify } = useApp();
  const [i, setI] = useState(4);
  const s = WITHDRAW_STEPS[i];
  return (
    <section className="card card--pad stack" style={{ gap: 16 }} aria-labelledby="wd-h">
      <div><h2 id="wd-h" className="card__title">Withdraw on your terms</h2><p className="muted" style={{ fontSize: 14.5, marginTop: 4 }}>The longer you wait, the less is deducted. Payouts arrive in equal parts every day. The smallest request is $10.</p></div>
      <div className="wd-steps" role="radiogroup" aria-label="Payout speed">
        {WITHDRAW_STEPS.map((w, k) => (
          <button key={w.days} role="radio" aria-checked={k === i} className={cx('wd-step', w.fee === 0 && 'best', k === i && 'on')} onClick={() => setI(k)}>
            <span className="faint">{w.label}</span><strong className="num">{w.fee === 0 ? 'None' : `${w.fee}%`}</strong>
          </button>
        ))}
      </div>
      <p className="hint">Deducted from the amount you withdraw.</p>
      {connected
        ? <button className="btn btn--primary btn--lg" onClick={() => notify(`Withdrawal requested · ${s.label} (demo)`)}>Withdraw rewards · {s.label}</button>
        : <SignedOut what="withdrawals" />}
    </section>
  );
}
