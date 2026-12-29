import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CandlestickChart, Copy, Gem, Target, Trophy, Users, Wallet } from 'lucide-react';
import { DEMO, MARKETS, PERPS, VLX, series } from '../data/mock';
import { useApp } from '../state/app';
import { Coin, Sparkline } from '../components/ui';
import { MarketDialog } from '../components/Markets';
import type { Market } from '../data/mock';
import { cx, pct, price, usd, usdCompact } from '../lib/format';

const TRENDING = ['nba-okc-hou', 'fr-election', 'fed-jan', 'dem-2028'].map((id) => MARKETS.find((m) => m.id === id)!);
const TOP_PERPS = PERPS.slice(0, 5);

/** Section title that sits above its content (not inside a card). */
function Head({ id, title, to }: { id: string; title: string; to: string }) {
  return (
    <div className="dash-head">
      <h2 id={id}>{title}</h2>
      <Link to={to} className="dash-head__all">See all<ArrowRight aria-hidden="true" /></Link>
    </div>
  );
}

export default function Overview() {
  const { connected, openConnect, notify } = useApp();
  const [open, setOpen] = useState<Market | null>(null);
  const spark = useMemo(() => TOP_PERPS.map((x, i) => series(i + 7, 32, x.price, 0.012, x.change / 2500)), []);
  const p = DEMO.pockets;
  const total = p.deposit + p.predictions + p.perps + p.vlx * VLX.price;

  return (
    <>
      <h1 className="sr-only">Overview</h1>
      <div className="dash">
        <div className="dash__main">
          {/* Welcome / balance */}
          <section className="dash-hero" aria-labelledby="hero-h">
            {connected ? (
              <div className="dash-hero__bal">
                <div className="row between wrap" style={{ gap: 16 }}>
                  <div>
                    <p className="dash-hero__eyebrow">Welcome back, {DEMO.name}</p>
                    <h2 id="hero-h" className="sr-only">Total balance</h2>
                    <div className="balance__total num">{usd(total)}</div>
                  </div>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <Link className="btn btn--primary" to="/account/wallet"><ArrowDownLeft />Deposit</Link>
                    <Link className="btn btn--secondary" to="/account/wallet"><ArrowUpRight />Withdraw</Link>
                  </div>
                </div>
                <div className="pockets">
                  {[['Deposit', usd(p.deposit)], ['Predictions', usd(p.predictions)], ['Perps', usd(p.perps)], ['VLX', `${p.vlx.toFixed(2)} VLX`]].map(([k, v]) => (
                    <div key={k} className="pocket"><span className="stat__label">{k}</span><strong className="num">{v}</strong></div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="dash-hero__copy">
                  <p className="dash-hero__eyebrow">Welcome to VelnoraDex</p>
                  <h2 id="hero-h">Connect your wallet to start.</h2>
                  <button className="btn btn--primary btn--lg" onClick={openConnect}><Wallet />Get started</button>
                </div>
                <div className="dash-hero__art" aria-hidden="true">
                  <span className="orb orb--a"><Target /></span>
                  <span className="orb orb--b"><CandlestickChart /></span>
                  <span className="orb orb--c"><Trophy /></span>
                  <span className="orb orb--d"><Gem /></span>
                  <span className="orb__core">V</span>
                </div>
              </>
            )}
          </section>

          {/* Top perps: price tiles */}
          <section aria-labelledby="perps-h">
            <Head id="perps-h" title="Top perps" to="/perps" />
            <ul className="perp-tiles">
              {TOP_PERPS.map((x, i) => (
                <li key={x.symbol}>
                  <Link to={`/perps/${x.symbol}`} className={cx('perp-tile', x.change >= 0 ? 'is-up' : 'is-down')}>
                    <span className="row" style={{ gap: 10 }}><Coin label={x.symbol} color={x.color} /><span className="perp-tile__sym">{x.symbol}-USD</span></span>
                    <strong className="perp-tile__price num">${price(x.price)}</strong>
                    <span className="row between"><span className="perp-tile__chg num">{pct(x.change)}</span><span className="faint num" style={{ fontSize: 12.5 }}>{usdCompact(x.volume)} 24h vol</span></span>
                    <Sparkline data={spark[i]} up={x.change >= 0} width={200} height={44} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Trending predictions: 2×2 cards */}
          <section aria-labelledby="pred-h">
            <Head id="pred-h" title="Trending predictions" to="/markets" />
            <ul className="pred-tiles">
              {TRENDING.map((m) => {
                const top = [...m.outcomes].sort((a, b) => b.chance - a.chance)[0];
                return (
                  <li key={m.id}>
                    <button className="pred-tile" onClick={() => setOpen(m)}>
                      <span className="pred-tile__meta num">{usdCompact(m.volume)} 24h vol</span>
                      <strong className="pred-tile__q clamp-2">{m.question}</strong>
                      <span className="pred-tile__row">
                        <span className="pred-tile__pct num">{top.chance}%</span>
                        <span className="faint truncate" style={{ fontSize: 13.5 }}>{m.outcomes.length > 1 ? top.label : 'Yes'}</span>
                      </span>
                      <span className="pred-tile__bar" aria-hidden="true"><span style={{ width: `${top.chance}%` }} /></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="dash__rail">
          {/* VLX wallet panel */}
          <section className="rail-card vlx-panel" aria-labelledby="vlx-h">
            <div className="vlx-panel__top">
              <Coin label="VLX" color="linear-gradient(135deg,#c8f05a,#9b8cff)" size="lg" />
              <div className="grow">
                <h2 id="vlx-h">VLX</h2>
                <span className="vlx-panel__sub">{connected ? 'Your VLX' : 'Sign in to see your VLX'}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="vlx-panel__price num">{usd(VLX.price, 4)}</div>
                <span className="up num" style={{ fontSize: 13 }}>+0.0% today</span>
              </div>
            </div>
            <dl className="vlx-panel__rows">
              <div><dt>In your wallet</dt><dd className="num">{connected ? `${(p.vlx - p.vlxStaked).toFixed(2)} VLX` : '—'}</dd></div>
              <div><dt>Staked</dt><dd className="num">{connected ? `${p.vlxStaked} VLX` : '—'}</dd></div>
              <div><dt>Rewards to claim</dt><dd className="num up">{connected ? `${p.vlxRewards} VLX` : '—'}</dd></div>
            </dl>
            <p className="hint">Every reward is paid in VLX.</p>
            {connected && <button className="btn btn--secondary btn--block" onClick={() => notify('Claimed 6.12 VLX (demo)')}>Claim rewards</button>}
            <Link className="btn btn--primary btn--block" to="/token">Open VLX</Link>
          </section>

          {/* Team */}
          <section className="rail-card team-panel" aria-labelledby="team-h">
            <div className="row between">
              <div className="row" style={{ gap: 12 }}><span className="bento__icon"><Users /></span><h2 id="team-h">Your team</h2></div>
              <Link to="/account/team" className="dash-head__all">See all<ArrowRight aria-hidden="true" /></Link>
            </div>
            {connected ? (
              <>
                <dl className="vlx-panel__rows">
                  <div><dt>Direct invites</dt><dd className="num">{DEMO.team.direct}</dd></div>
                  <div><dt>Whole team</dt><dd className="num">{DEMO.team.total}</dd></div>
                  <div><dt>Team business</dt><dd className="num">{usd(DEMO.team.business)}</dd></div>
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
          </section>
        </aside>
      </div>
      <MarketDialog market={open} onClose={() => setOpen(null)} />
    </>
  );
}
