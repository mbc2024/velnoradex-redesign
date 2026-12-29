import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Copy, Gem, Users, Wallet } from 'lucide-react';
import { DEMO, MARKETS, PERPS, VLX } from '../data/mock';
import { useApp } from '../state/app';
import { Coin } from '../components/ui';
import { MarketDialog } from '../components/Markets';
import type { Market } from '../data/mock';
import { pct, price, usd, usdCompact } from '../lib/format';

const TRENDING = ['nba-okc-hou', 'fr-election', 'fed-jan', 'dem-2028'].map((id) => MARKETS.find((m) => m.id === id)!);

export default function Overview() {
  const { connected, openConnect, notify } = useApp();
  const [open, setOpen] = useState<Market | null>(null);
  const p = DEMO.pockets;
  const total = p.deposit + p.predictions + p.perps + p.vlx * VLX.price;

  return (
    <>
      <h1 className="sr-only">Overview</h1>
      <div className="overview">
        {/* Balance */}
        <section className={`card card--pad balance${connected ? "" : " balance--welcome"}`} aria-labelledby="bal-h">
          {connected ? (
            <>
              <div className="row between wrap">
                <div>
                  <p className="faint" style={{ fontSize: 14 }}>Welcome back, {DEMO.name}</p>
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
            <div className="welcome-hero">
              <p className="welcome-hero__eyebrow">Welcome to VelnoraDex</p>
              <h2 id="bal-h">Connect your wallet to start.</h2>
              <button className="btn btn--lg welcome-hero__btn" onClick={openConnect}><Wallet />Get started</button>
              <span className="welcome-hero__mark" aria-hidden="true">V</span>
            </div>
          )}
        </section>

        {/* VLX */}
        <section className="card vlx-card" aria-labelledby="vlx-h">
          <div className="card__head"><h2 id="vlx-h" className="card__title">VLX</h2><span className="faint" style={{ fontSize: 13 }}>{connected ? 'Your VLX' : 'Sign in to see your VLX'}</span></div>
          <div className="card__body stack" style={{ gap: 14 }}>
            <div className="row" style={{ gap: 12 }}>
              <Coin label="VLX" color="linear-gradient(135deg,#c8f05a,#9b8cff)" size="lg" />
              <div><div className="stat__value num" style={{ fontSize: 24 }}>{usd(VLX.price, 4)}</div><span className="up num" style={{ fontSize: 13 }}>+0.0% today</span></div>
            </div>
            <dl className="stack" style={{ gap: 8 }}>
              <div className="kv"><dt>In your wallet</dt><dd className="num">{connected ? `${(p.vlx - p.vlxStaked).toFixed(2)} VLX` : '—'}</dd></div>
              <div className="kv"><dt>Staked</dt><dd className="num">{connected ? `${p.vlxStaked} VLX` : '—'}</dd></div>
              <div className="kv"><dt>Rewards to claim</dt><dd className="num up">{connected ? `${p.vlxRewards} VLX` : '—'}</dd></div>
            </dl>
            {connected
              ? <button className="btn btn--secondary btn--block" onClick={() => notify('Claimed 6.12 VLX (demo)')}>Claim rewards</button>
              : null}
            <p className="hint">Every reward is paid in VLX.</p>
            <Link className="btn btn--secondary btn--block" to="/token">Open VLX</Link>
          </div>
        </section>

        {/* Perps */}
        <section className="card ov-col" aria-labelledby="perps-h">
          <div className="card__head"><h2 id="perps-h" className="card__title">Top perps</h2><Link className="link-more" to="/perps">See all<ChevronRight /></Link></div>
          <ul className="list">
            {PERPS.slice(0, 5).map((x) => (
              <li key={x.symbol}>
                <Link to={`/perps/${x.symbol}`} className="list__row">
                  <Coin label={x.symbol} color={x.color} />
                  <span className="grow"><strong>{x.symbol}-USD</strong><span className="faint num" style={{ display: 'block', fontSize: 13 }}>{usdCompact(x.volume)} 24h vol</span></span>
                                    <span className="num" style={{ textAlign: 'right' }}><strong>{price(x.price)}</strong><span className={`${x.change >= 0 ? 'up' : 'down'}`} style={{ display: 'block', fontSize: 13 }}>{pct(x.change)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Predictions */}
        <section className="card ov-col" aria-labelledby="pred-h">
          <div className="card__head"><h2 id="pred-h" className="card__title">Trending predictions</h2><Link className="link-more" to="/markets">See all<ChevronRight /></Link></div>
          <ul className="list">
            {TRENDING.map((m) => {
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

        {/* Team */}
        <section className="card ov-col team-card" aria-labelledby="team-h">
          <div className="card__head"><h2 id="team-h" className="card__title">Your team</h2><Link className="link-more" to="/account/team">See all<ChevronRight /></Link></div>
          <div className="card__body stack" style={{ gap: 14 }}>
            <span className="bento__icon"><Users /></span>
            {connected ? (
              <>
                <dl className="stack" style={{ gap: 8 }}>
                  <div className="kv"><dt>Direct invites</dt><dd className="num">{DEMO.team.direct}</dd></div>
                  <div className="kv"><dt>Whole team</dt><dd className="num">{DEMO.team.total}</dd></div>
                  <div className="kv"><dt>Team business</dt><dd className="num">{usd(DEMO.team.business)}</dd></div>
                </dl>
                <p className="muted" style={{ fontSize: 14 }}>Friends who join with your link and start playing earn you both a $5 bonus.</p>
                <div className="copy-field">
                  <span className="truncate num">velnoradex.io/r/{DEMO.invite}</span>
                  <button className="btn btn--secondary btn--sm" onClick={() => { navigator.clipboard?.writeText(`https://velnoradex.io/r/${DEMO.invite}`); notify('Invite link copied'); }}><Copy />Copy</button>
                </div>
              </>
            ) : (
              <p className="muted" style={{ fontSize: 14.5 }}>Connect your wallet to get your invite link. Friends who join with it and start playing earn you both a $5 bonus.</p>
            )}
          </div>
        </section>
      </div>
      <MarketDialog market={open} onClose={() => setOpen(null)} />
    </>
  );
}
