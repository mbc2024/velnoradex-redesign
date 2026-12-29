import { useState } from 'react';
import { Link } from 'react-router';
import { CalendarClock, Droplets, Gift, LineChart, Lock, Wallet } from 'lucide-react';
import { COINS, DEMO, PLANS, TEAM_REWARDS, VLX, WITHDRAW_STEPS } from '../data/mock';
import { Coin, Segmented, useNow } from '../components/ui';
import { useApp } from '../state/app';
import { cx, usd, usdCompact } from '../lib/format';

const SECTIONS = ['Stake plans', 'Team rewards', 'Withdrawals'] as const;

export default function Token() {
  const { connected, openConnect, notify } = useApp();
  const now = useNow(1000);
  const left = Math.max(0, new Date(VLX.saleEnds).getTime() - now);
  const cd = [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60];
  const [mode, setMode] = useState<'Buy' | 'Sell'>('Buy');
  const [amount, setAmount] = useState('100');
  const [pay, setPay] = useState('Balance');
  const [stake, setStake] = useState(true);
  const [plan, setPlan] = useState('90');
  const [section, setSection] = useState<(typeof SECTIONS)[number]>('Stake plans');
  const amt = Number(amount) || 0;
  const balance = DEMO.pockets.deposit;
  const tooMuch = connected && pay === 'Balance' && amt > balance;
  const p = PLANS.find((x) => x.id === plan)!;

  return (
    <>
      <div className="page-head">
        <div className="row" style={{ gap: 14 }}>
          <Coin label="VLX" color="linear-gradient(135deg,#c8f05a,#9b8cff)" size="lg" />
          <div><h1>VLX</h1><p style={{ marginTop: 2 }}>Buy, stake and earn. Every reward is paid in VLX.</p></div>
        </div>
        <Link to="/account/team" className="btn btn--secondary"><Gift />Invite friends</Link>
      </div>

      <section className="sale card" aria-labelledby="sale-h">
        <div>
          <span className="badge badge--brand"><CalendarClock />Launch sale</span>
          <h2 id="sale-h" style={{ fontSize: 22, marginTop: 10 }}>{usd(VLX.price, 4)} per VLX until 2 Jan 2027</h2>
          <p className="muted" style={{ fontSize: 14.5, marginTop: 6 }}>Buy at a fixed price for the first 10 days. Selling opens with the liquidity pool on 2 Jan 2027, 11:00 UTC; after that the price follows the pool.</p>
        </div>
        <div className="countdown" role="timer" aria-label="Time until selling opens">
          {['days', 'hrs', 'min', 'sec'].map((l, i) => <div key={l}><strong className="num">{String(cd[i]).padStart(2, '0')}</strong><span>{l}</span></div>)}
        </div>
      </section>

      <div className="token-grid">
        <div className="stack" style={{ gap: 20, minWidth: 0 }}>
          <div className="grid-3 stat-cards">
            <div className="card card--pad"><span className="stat__label">VLX price</span><div className="stat__value num">{usd(VLX.price, 4)}</div><span className="stat__sub faint">Fixed during launch</span></div>
            <div className="card card--pad"><span className="stat__label">Liquidity</span><div className="stat__value num">{usdCompact(VLX.liquidity)}</div><span className="stat__sub faint">Pool opens 2 Jan</span></div>
            <div className="card card--pad"><span className="stat__label">LP reserve</span><div className="stat__value num">{usdCompact(VLX.lpReserve).replace('$', '')} VLX</div><span className="stat__sub faint">Held for the pool</span></div>
          </div>
          <section className="card" aria-label="Price chart">
            <div className="card__head"><h2 className="card__title">Price history</h2></div>
            <div className="card__body">
              <div className="chart-empty">
                <LineChart aria-hidden="true" />
                <strong>Price history starts when trading opens</strong>
                <span className="muted">Until 2 Jan 2027, 11:00 UTC every buy is at the fixed launch price of {usd(VLX.price, 4)}.</span>
              </div>
            </div>
          </section>

          <section className="card" aria-labelledby="sec-h">
            <h2 id="sec-h" className="sr-only">VLX details</h2>
            <div className="tabs" role="tablist" style={{ padding: '0 12px' }}>
              {SECTIONS.map((s) => <button key={s} role="tab" className="tab" aria-selected={s === section} onClick={() => setSection(s)}>{s}</button>)}
            </div>
            <div className="card__body">
              {section === 'Stake plans' && (
                <div className="table-wrap"><table className="table">
                  <thead><tr><th>Plan</th><th>Lock</th><th className="r">Target a day</th></tr></thead>
                  <tbody>{PLANS.map((x) => <tr key={x.id}><td><strong>{x.name}</strong></td><td className="muted">{x.lock}</td><td className="r num"><strong>{x.rate.toFixed(1)}%</strong></td></tr>)}</tbody>
                </table><p className="hint" style={{ padding: '12px 16px 0' }}>Targets, not promises: paid from the rewards reserve.</p></div>
              )}
              {section === 'Team rewards' && <div className="grid-2">{TEAM_REWARDS.map((t) => <div key={t.title} className="mini-card"><strong>{t.title}</strong><p className="muted" style={{ fontSize: 14 }}>{t.body}</p></div>)}</div>}
              {section === 'Withdrawals' && (
                <div className="wd-steps">{WITHDRAW_STEPS.map((w) => <div key={w.days} className={cx('wd-step', w.fee === 0 && 'best')}><span className="faint">{w.label}</span><strong className="num">{w.fee === 0 ? 'None' : `${w.fee}%`}</strong><span className="faint" style={{ fontSize: 12 }}>deducted</span></div>)}</div>
              )}
            </div>
          </section>
        </div>

        <aside className="stack" style={{ gap: 20 }}>
          <form className="card card--pad ticket" onSubmit={(e) => { e.preventDefault(); notify(`Bought ${amt} VLX${stake ? ` and staked for ${p.name}` : ''} (demo)`); }}>
            <Segmented label="Buy or sell" block value={mode} onChange={setMode} options={['Buy', 'Sell'] as const} />
            {mode === 'Sell' ? (
              <div className="notice"><Lock /><span>Selling opens with the liquidity pool on <strong>2 Jan 2027, 11:00 UTC</strong>.</span></div>
            ) : (
              <>
                <label className="field"><span className="label">Pay with</span>
                  <select className="select" value={pay} onChange={(e) => setPay(e.target.value)}>
                    <option value="Balance">My balance{connected ? ` · ${usd(balance)}` : ''}</option>
                    {COINS.map((c) => <option key={c} value={c}>{c} from another chain</option>)}
                  </select>
                </label>
                <label className="field"><span className="label">Amount</span>
                  <span className="amount"><span className="unit">$</span><input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} aria-label="Amount in dollars" /><span className="unit">USD</span></span>
                </label>
                <div className="row wrap" style={{ gap: 6 }}>{[10, 100, 500, 1000].map((v) => <button type="button" key={v} className="chip" onClick={() => setAmount(String(v))}>${v.toLocaleString()}</button>)}</div>
                <div className="kv"><dt className="muted">You get about</dt><dd className="num" style={{ fontSize: 18 }}>{(amt / VLX.price).toLocaleString()} VLX</dd></div>
                <label className="row between" style={{ fontWeight: 600 }}>Stake right away
                  <span className="switch"><input type="checkbox" checked={stake} onChange={(e) => setStake(e.target.checked)} /><span /></span>
                </label>
                {stake && (
                  <select className="select" value={plan} onChange={(e) => setPlan(e.target.value)} aria-label="Stake plan">
                    {PLANS.map((x) => <option key={x.id} value={x.id}>{x.name} · up to {x.rate.toFixed(1)}%/day</option>)}
                  </select>
                )}
                {!connected
                  ? <button type="button" className="btn btn--primary btn--lg btn--block" onClick={openConnect}><Wallet />Connect wallet to buy</button>
                  : <>
                      {tooMuch && <p className="error-text">That’s more than your balance ({usd(balance)}). Lower the amount or get test dollars below.</p>}
                      <button className="btn btn--primary btn--lg btn--block" disabled={!amt || tooMuch}>Buy VLX for {usd(amt, 0)}</button>
                    </>}
              </>
            )}
          </form>

          <section className="card card--pad faucet" aria-labelledby="faucet-h">
            <div className="row" style={{ gap: 12 }}><span className="bento__icon"><Droplets /></span><div><h2 id="faucet-h" className="card__title">Get test dollars</h2><span className="badge badge--warn">tUSD · no value</span></div></div>
            <p className="muted" style={{ fontSize: 14 }}>Try the whole journey with test dollars: buy tVLX, stake it, claim rewards and sell. The platform pays the network fee.</p>
            {connected
              ? <button className="btn btn--secondary btn--block" onClick={() => notify('Added $500 test dollars (demo)')}>Get $500 test dollars</button>
              : <button className="btn btn--secondary btn--block" onClick={openConnect}>Connect wallet to get test dollars</button>}
          </section>
        </aside>
      </div>
    </>
  );
}
