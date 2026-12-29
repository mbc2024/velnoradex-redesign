import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Copy, Gem, Gift, Plus, Target, Trophy, Wallet } from 'lucide-react';
import { DEMO, MARKETS, MATCHES, PERPS, VLX, series } from '../data/mock';
import { useApp } from '../state/app';
import { Coin, Sparkline, useNow } from '../components/ui';
import { MarketDialog } from '../components/Markets';
import type { Market } from '../data/mock';
import { pct, price, timeLeft, usd, usdCompact } from '../lib/format';

export default function Overview() {
  const { connected, openConnect, notify } = useApp();
  const nav = useNavigate();
  const now = useNow(30_000);
  const [open, setOpen] = useState<Market | null>(null);
  const spark = useMemo(() => PERPS.slice(0, 5).map((p, i) => series(i + 7, 30, p.price, 0.015, p.change / 3000)), []);
  const p = DEMO.pockets;
  const total = p.deposit + p.predictions + p.perps + p.vlx * VLX.price;
  const match = MATCHES[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{connected ? `Welcome back, ${DEMO.name}` : 'Welcome to VelnoraDex'}</h1>
          <p>{connected ? 'Here’s your balance and what’s moving today.' : 'Look around freely. Connect your wallet when you want to predict, trade or play.'}</p>
        </div>
      </div>

      <div className="overview">
        {/* Balance */}
        <section className="card card--pad balance" aria-labelledby="bal-h">
          {connected ? (
            <>
              <div className="row between wrap">
                <div>
                  <h2 id="bal-h" className="stat__label">Total balance</h2>
                  <div className="balance__total num">{usd(total)}</div>
                </div>
                <div className="row wrap" style={{ gap: 8 }}>
                  <Link className="btn btn--primary" to="/account/wallet"><ArrowDownLeft />Deposit</Link>
                  <Link className="btn btn--secondary" to="/account/wallet"><ArrowUpRight />Withdraw</Link>
                  <Link className="btn btn--secondary" to="/token"><Gem />Buy VLX</Link>
                </div>
              </div>
              <div className="pockets">
                {[['Deposit', p.deposit, 'Withdrawable'], ['Predictions', p.predictions, 'For markets'], ['Perps', p.perps, 'Margin'], ['VLX', p.vlx, `${p.vlxStaked} staked`]].map(([k, v, s]) => (
                  <div key={k as string} className="pocket">
                    <span className="stat__label">{k}</span>
                    <strong className="num">{k === 'VLX' ? `${(v as number).toFixed(2)} VLX` : usd(v as number)}</strong>
                    <span className="faint" style={{ fontSize: 12.5 }}>{s}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="welcome">
              <div>
                <h2 id="bal-h" style={{ fontSize: 24 }}>One balance for everything</h2>
                <p className="muted" style={{ marginTop: 8 }}>Add money once and use it on predictions, perps, fantasy and VLX. Winnings and rewards land back in the same place.</p>
                <div className="row wrap" style={{ gap: 10, marginTop: 18 }}>
                  <button className="btn btn--primary btn--lg" onClick={openConnect}><Wallet />Connect wallet</button>
                  <Link className="btn btn--secondary btn--lg" to="/how-it-works">How it works</Link>
                </div>
              </div>
              <ul className="welcome__list">
                <li><Target />Predict on sport, crypto and world events</li>
                <li><Trophy />Join fantasy contests from $1</li>
                <li><Gem />Stake VLX and earn daily</li>
              </ul>
            </div>
          )}
        </section>

        {/* VLX */}
        <section className="card vlx-card" aria-labelledby="vlx-h">
          <div className="card__head"><h2 id="vlx-h" className="card__title">VLX</h2><Link className="link-more" to="/token">Open<ChevronRight /></Link></div>
          <div className="card__body stack" style={{ gap: 14 }}>
            <div className="row" style={{ gap: 12 }}>
              <Coin label="VLX" color="linear-gradient(135deg,#c8f05a,#9b8cff)" size="lg" />
              <div><div className="stat__value num" style={{ fontSize: 24 }}>{usd(VLX.price, 4)}</div><span className="faint num" style={{ fontSize: 13 }}>Launch price · fixed until 2 Jan</span></div>
            </div>
            <dl className="stack" style={{ gap: 8 }}>
              <div className="kv"><dt>In your wallet</dt><dd className="num">{connected ? `${(p.vlx - p.vlxStaked).toFixed(2)} VLX` : '—'}</dd></div>
              <div className="kv"><dt>Staked</dt><dd className="num">{connected ? `${p.vlxStaked} VLX` : '—'}</dd></div>
              <div className="kv"><dt>Rewards to claim</dt><dd className="num up">{connected ? `${p.vlxRewards} VLX` : '—'}</dd></div>
            </dl>
            {connected
              ? <button className="btn btn--secondary btn--block" onClick={() => notify('Claimed 6.12 VLX (demo)')}>Claim rewards</button>
              : <p className="hint">Connect your wallet to see your VLX.</p>}
          </div>
        </section>

        {/* Perps */}
        <section className="card" aria-labelledby="perps-h">
          <div className="card__head"><h2 id="perps-h" className="card__title">Top perps</h2><Link className="link-more" to="/perps">See all<ChevronRight /></Link></div>
          <ul className="list">
            {PERPS.slice(0, 5).map((x, i) => (
              <li key={x.symbol}>
                <Link to={`/perps/${x.symbol}`} className="list__row">
                  <Coin label={x.symbol} color={x.color} />
                  <span className="grow"><strong>{x.symbol}-USD</strong><span className="faint num" style={{ display: 'block', fontSize: 13 }}>{usdCompact(x.volume)} 24h vol</span></span>
                  <span className="hide-xs"><Sparkline data={spark[i]} width={72} height={28} /></span>
                  <span className="num" style={{ textAlign: 'right' }}><strong>{price(x.price)}</strong><span className={`${x.change >= 0 ? 'up' : 'down'}`} style={{ display: 'block', fontSize: 13 }}>{pct(x.change)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Predictions */}
        <section className="card" aria-labelledby="pred-h">
          <div className="card__head"><h2 id="pred-h" className="card__title">Trending predictions</h2><Link className="link-more" to="/markets">See all<ChevronRight /></Link></div>
          <ul className="list">
            {MARKETS.slice(0, 5).map((m) => {
              const top = [...m.outcomes].sort((a, b) => b.chance - a.chance)[0];
              return (
                <li key={m.id}>
                  <button className="list__row" onClick={() => setOpen(m)}>
                    <span className="grow" style={{ textAlign: 'left' }}><strong className="clamp-2" style={{ fontSize: 14.5 }}>{m.question}</strong><span className="faint num" style={{ fontSize: 13 }}>{usdCompact(m.volume)} vol · {m.outcomes.length > 1 ? top.label : 'Yes'}</span></span>
                    <span className="badge badge--brand num">{top.chance}%</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Next match */}
        <section className="card card--pad match-promo" aria-labelledby="match-h">
          <span className="badge badge--warn"><Trophy />Starts in {timeLeft(match.start, now)}</span>
          <h2 id="match-h" style={{ fontSize: 20, marginTop: 12 }}>{match.home} v {match.away}</h2>
          <p className="muted" style={{ fontSize: 14 }}>{match.league} · {match.format} · Lineups out</p>
          <p style={{ marginTop: 10 }}>Win up to <strong>${match.prize.toFixed(2)}</strong> · 12 spots left</p>
          <button className="btn btn--primary btn--block" style={{ marginTop: 16 }} onClick={() => nav('/fantasy')}><Plus />Join for $1</button>
        </section>

        {/* Team */}
        <section className="card card--pad team-card" aria-labelledby="team-h">
          <div className="row" style={{ gap: 12 }}>
            <span className="bento__icon"><Gift /></span>
            <div><h2 id="team-h" className="card__title">Invite friends, both get $5</h2><p className="muted" style={{ fontSize: 14 }}>Friends who join with your link and start playing earn you both a $5 bonus.</p></div>
          </div>
          {connected ? (
            <div className="copy-field" style={{ marginTop: 16 }}>
              <span className="truncate num">velnoradex.io/r/{DEMO.invite}</span>
              <button className="btn btn--secondary btn--sm" onClick={() => { navigator.clipboard?.writeText(`https://velnoradex.io/r/${DEMO.invite}`); notify('Invite link copied'); }}><Copy />Copy</button>
            </div>
          ) : (
            <button className="btn btn--secondary btn--block" style={{ marginTop: 16 }} onClick={openConnect}>Connect to get your invite link</button>
          )}
        </section>
      </div>
      <MarketDialog market={open} onClose={() => setOpen(null)} />
    </>
  );
}
