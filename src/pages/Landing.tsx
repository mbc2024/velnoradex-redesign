import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, CandlestickChart, Coins, Gem, Layers, Plus, Sparkles, Target, Trophy, Users } from 'lucide-react';
import { CHAINS, COINS, MARKETS, PERPS, PLANS, TEAM_REWARDS, VLX, WITHDRAW_STEPS, series } from '../data/mock';
import { Sparkline } from '../components/ui';
import { cx } from '../lib/format';

const FAQ = [
  ['Do I need an invite?', 'Yes. Open the link a member shared with you, or enter their code when you join.'],
  ['Which coins can I pay with?', 'USDT, USDC and other major coins on BNB Chain, Ethereum, Base, Arbitrum, Solana and Polygon. They arrive as dollars through a bridge, with a small fee.'],
  ['How are rewards paid?', 'Always in VLX, never in USDT or USDC. Claim them, restake them, or withdraw them.'],
  ['Are the daily rates guaranteed?', 'No. They are targets paid from the rewards reserve. The app shows what the reserve is paying each day.'],
  ['Can I sell my VLX?', 'Any time, on the VLX/pUSD pool. A 5% sale tax applies, and you can receive the money as any coin on any chain.'],
];

export default function Landing() {
  return (
    <>
      <Hero />
      <Products />
      <Steps />
      <Plans />
      <TeamAndWithdraw />
      <Start />
      <section className="section section--alt" id="faq" aria-labelledby="faq-h">
        <div className="section__in narrow faq-center">
          <h2 id="faq-h" className="section__title">Questions</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}<Plus aria-hidden="true" /></summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="section__in">
          <div className="cta cta--center">
            <div>
              <h2>Got an invite?</h2>
              <p>Connect your wallet and buy your first VLX from $1.</p>
            </div>
            <div className="row wrap">
              <Link to="/token" className="btn btn--primary btn--lg">See VLX<ArrowRight /></Link>
            </div>
          </div>
          <p className="faint" style={{ fontSize: 13, marginTop: 16 }}>Crypto prices go up and down, and you can lose money. Rewards depend on the rewards reserve and are not guaranteed. Not available in restricted countries.</p>
        </div>
      </section>
    </>
  );
}

function Hero() {
  const [amount, setAmount] = useState('100');
  const [coin, setCoin] = useState('USDT');
  const [chain, setChain] = useState('BNB Chain');
  const [plan, setPlan] = useState('90');
  const p = PLANS.find((x) => x.id === plan)!;
  const vlx = (Number(amount) || 0) / VLX.samplePrice;
  return (
    <section className="hero">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__in">
        <div className="hero__copy">
                    <h1>One wallet for predictions, trading, <span className="gradient-text">fantasy and VLX.</span></h1>
          <p className="hero__lead">Bring any coin from any chain. Stake VLX, grow a team and earn every reward in VLX.</p>
          <div className="row wrap" style={{ gap: 12 }}>
            <Link to="/home" className="btn btn--primary btn--lg">Look around<ArrowRight /></Link>
            <a href="#how" className="btn btn--secondary btn--lg">How VLX works</a>
          </div>
          <dl className="hero__facts">
            <div><dt>smallest buy</dt><dd>$1</dd></div>
            <div><dt>on any chain</dt><dd>Any coin</dd></div>
            <div><dt>rewards in VLX</dt><dd>Daily</dd></div>
          </dl>
        </div>

        <form className="card swap" onSubmit={(e) => e.preventDefault()} aria-label="VLX estimate">
          <div className="swap__box">
            <label className="label" htmlFor="pay">You pay</label>
            <div className="row">
              <input id="pay" className="swap__amount num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
              <select className="select swap__sel" value={coin} onChange={(e) => setCoin(e.target.value)} aria-label="Coin">{COINS.map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <label className="row faint" style={{ fontSize: 13, gap: 6 }}>from
              <select className="link-select" value={chain} onChange={(e) => setChain(e.target.value)} aria-label="Chain">{CHAINS.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
          </div>
          <div className="swap__arrow" aria-hidden="true"><ArrowRight /></div>
          <div className="swap__box">
            <span className="label">You get about</span>
            <div className="swap__amount num" aria-live="polite">{Math.floor(vlx).toLocaleString()} <span className="gradient-text">VLX</span></div>
            <span className="faint" style={{ fontSize: 13 }}>staked for {p.name === 'Flexible' ? 'flexible' : p.name}, rewards paid daily in VLX</span>
          </div>
          <fieldset className="swap__plans">
            <legend className="label">Stake for</legend>
            <div className="chips">
              {PLANS.map((x) => <button type="button" key={x.id} className="chip" aria-pressed={x.id === plan} onClick={() => setPlan(x.id)}>{x.name}</button>)}
            </div>
          </fieldset>
          <div className="swap__est">
            <span>Target reward</span>
            <strong className="num">≈ {(vlx * p.rate / 100).toFixed(2)} VLX / day</strong>
          </div>
          <p className="hint">Example at a sample price of ${VLX.samplePrice}. Daily rates are targets, not promises.</p>
        </form>
      </div>
    </section>
  );
}

function Products() {
  const btc = useMemo(() => series(3, 40, 44000, 0.012, 0.002), []);
  const m = MARKETS[1];
  return (
    <section className="section" aria-labelledby="prod-h">
      <div className="section__in">
        <h2 id="prod-h" className="section__title">Four things, one balance</h2>
        <p className="section__lead">Add money once and use it everywhere. Winnings and rewards land back in the same place.</p>
        <div className="bento">
          <Link to="/markets" className="card card--link bento__item bento__item--wide">
            <div className="bento__head"><span className="bento__icon"><Target /></span><div><h3>Predict</h3><p>Buy Yes or No on sport, crypto and world events. Prices move with the crowd.</p></div></div>
            <div className="bento__demo">
              <p className="clamp-2" style={{ fontWeight: 520 }}>{m.question}</p>
              {m.outcomes.slice(0, 3).map((o) => (
                <div key={o.label} className="stack" style={{ gap: 4 }}>
                  <div className="row between" style={{ fontSize: 14 }}><span>{o.label}</span><strong className="num">{o.chance}%</strong></div>
                  <div className="bar"><span style={{ width: `${o.chance}%` }} /></div>
                </div>
              ))}
            </div>
          </Link>
          <Link to="/perps" className="card card--link bento__item">
            <div className="bento__head"><span className="bento__icon"><CandlestickChart /></span><div><h3>Trade</h3><p>Go long or short on BTC, ETH and more, from the same balance.</p></div></div>
            <div className="bento__demo">
              <div className="row between"><strong>BTC-USD</strong><span className="badge badge--up num">+{PERPS[0].change}%</span></div>
              <Sparkline data={btc} width={280} height={70} />
            </div>
          </Link>
          <Link to="/fantasy" className="card card--link bento__item">
            <div className="bento__head"><span className="bento__icon"><Trophy /></span><div><h3>Play</h3><p>Build fantasy teams for live cricket and football and climb the table.</p></div></div>
            <div className="bento__demo pitch" aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <span key={i} className={cx('pitch__p', i === 3 && 'c', i === 6 && 'vc')} />)}</div>
          </Link>
          <Link to="/token" className="card card--link bento__item bento__item--wide">
            <div className="bento__head"><span className="bento__icon"><Gem /></span><div><h3>VLX</h3><p>Buy from $1, stake it and earn your rewards in VLX.</p></div></div>
            <div className="bento__demo row wrap" style={{ gap: 10 }}>
              {PLANS.map((p) => <span key={p.id} className="plan-pill"><strong>{p.name}</strong><span className="num">{p.rate.toFixed(1)}%/day</span></span>)}
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Steps() {
  const steps = [
    ['Buy', 'Pay from $1 with any coin on any chain. You get VLX at the market price, with no markup.', Coins],
    ['Stake', 'Pick a plan, from flexible to 360 days. Longer locks earn a bigger share.', Layers],
    ['Earn', 'Staking and team rewards are worked out every day and paid in VLX.', Sparkles],
    ['Withdraw', 'Take rewards out daily. Wait 40 days and nothing is deducted.', ArrowRight],
  ] as const;
  return (
    <section className="section section--alt" id="how" aria-labelledby="how-h">
      <div className="section__in">
        <h2 id="how-h" className="section__title">How VLX works</h2>
        <ol className="steps">
          {steps.map(([t, d, Icon], i) => (
            <li key={t} className="step">
              <span className="step__n num">{i + 1}</span>
              <Icon className="step__icon" aria-hidden="true" />
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Plans() {
  return (
    <section className="section" aria-labelledby="plans-h">
      <div className="section__in">
        <div className="center-head">
          <h2 id="plans-h" className="section__title">Stake on the plan that fits you</h2>
          <p className="section__lead">Daily rates are targets, not promises. They are paid from the rewards reserve, and the app always shows what the reserve is paying today.</p>
        </div>
        <ol className="pillars" aria-label="Plans: lock and target a day">
          {PLANS.map((x) => (
            <li key={x.id} className="pillar">
              <span className="pillar__rate num">{x.rate.toFixed(1)}%<small>target a day</small></span>
              <span className="pillar__bar" style={{ height: `${40 + x.rate * 110}px` }} aria-hidden="true" />
              <strong>{x.name}</strong>
              <span className="faint">{x.lock}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TeamAndWithdraw() {
  const icons = [<Users key="u" />, <Sparkles key="s" />, <Gem key="g" />, <Layers key="l" />];
  return (
    <>
      <section className="section section--alt" aria-labelledby="team-h">
        <div className="section__in">
          <h2 id="team-h" className="section__title">Grow a team, share the rewards</h2>
          <ol className="team-grid">
            {TEAM_REWARDS.map((t, i) => (
              <li key={t.title} className="team-tile">
                <span className="bento__icon">{icons[i]}</span>
                <h3>{t.title}</h3>
                <p className="muted">{t.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section" aria-labelledby="wd-h">
        <div className="section__in split">
          <div>
            <h2 id="wd-h" className="section__title">Withdraw on your terms</h2>
            <p className="section__lead">Choose how fast you want your rewards. The longer you wait, the less is deducted. Payouts arrive a little every day.</p>
            <p className="hint" style={{ marginTop: 14 }}>Deducted from the amount you withdraw.</p>
          </div>
          <ol className="stairs" aria-label="Deduction by waiting time">
            {WITHDRAW_STEPS.map((w, i) => (
              <li key={w.days} className={cx('stair', w.fee === 0 && 'best')} style={{ height: `${70 + i * 34}px` }}>
                <strong className="num">{w.fee === 0 ? 'None' : `${w.fee}%`}</strong>
                <span>{w.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function Start() {
  const steps = [
    ['Get an invite', 'VelnoraDex is invite-only. Open your friend’s link, or enter their code when you join.'],
    ['Connect your wallet', 'Your wallet is your account. Joining is free: you only sign a message.'],
    ['Buy VLX with any coin', 'USDT, USDC and more from BNB Chain, Ethereum, Base, Solana or Polygon.'],
  ];
  return (
    <section className="section" aria-labelledby="start-h">
      <div className="section__in">
        <h2 id="start-h" className="section__title">Start in three steps</h2>
        <ol className="grid-3" style={{ marginTop: 32, listStyle: 'none' }}>
          {steps.map(([t, d], i) => (
            <li key={t} className="card card--pad start">
              <span className="start__n num">{i + 1}</span>
              <h3>{t}</h3>
              <p className="muted">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
