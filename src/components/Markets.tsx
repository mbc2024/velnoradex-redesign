import { useState } from 'react';
import { Bitcoin, Clock, Cpu, Globe, Landmark, Leaf, Swords, Trophy, Wallet } from 'lucide-react';
import type { Category, Market } from '../data/mock';
import { cx, dateTime, usd, usdCompact } from '../lib/format';
import { useApp } from '../state/app';
import { Dialog, ProbRing, Segmented } from './ui';

export const CAT_ICON: Record<Category, typeof Bitcoin> = {
  Crypto: Bitcoin, Sports: Trophy, Esports: Swords, Politics: Landmark, Economy: Globe, Climate: Leaf, AI: Cpu,
};

/** Binary markets (one outcome) show a ring and Yes/No; multi-outcome markets show the top two outcomes. */
export function MarketCard({ m, onOpen }: { m: Market; onOpen: (m: Market, outcome?: number, side?: 'Yes' | 'No') => void }) {
  const Icon = CAT_ICON[m.category];
  const binary = m.outcomes.length === 1;
  const top = [...m.outcomes].sort((a, b) => b.chance - a.chance).slice(0, 2);
  const more = m.outcomes.length - top.length;
  return (
    <article className="card market">
      <div className="market__top">
        <span className="market__icon" aria-hidden="true"><Icon /></span>
        <div className="grow">
          <div className="market__tags">
            <span>{m.category} · {m.tag}</span>
            {m.live && <span className="badge badge--down"><span className="dot dot--pulse" />Live</span>}
            {m.isNew && <span className="badge badge--brand">New</span>}
          </div>
          <h3 className="market__q clamp-2"><button onClick={() => onOpen(m)}>{m.question}</button></h3>
        </div>
        {binary && <ProbRing value={m.outcomes[0].chance} />}
      </div>

      {binary ? (
        <div className="market__yn">
          <button className="yn yn--yes" onClick={() => onOpen(m, 0, 'Yes')}>Yes <span className="num">{m.outcomes[0].chance}¢</span></button>
          <button className="yn yn--no" onClick={() => onOpen(m, 0, 'No')}>No <span className="num">{100 - m.outcomes[0].chance}¢</span></button>
        </div>
      ) : (
        <ul className="market__outcomes">
          {top.map((o) => {
            const idx = m.outcomes.indexOf(o);
            return (
              <li key={o.label}>
                <div className="market__orow">
                  <span className="truncate">{o.label}</span>
                  <strong className="num">{o.chance}%</strong>
                  <span className="market__mini">
                    <button className="yn yn--yes yn--sm" onClick={() => onOpen(m, idx, 'Yes')} aria-label={`Buy Yes on ${o.label} at ${o.chance} cents`}>Yes</button>
                    <button className="yn yn--no yn--sm" onClick={() => onOpen(m, idx, 'No')} aria-label={`Buy No on ${o.label} at ${100 - o.chance} cents`}>No</button>
                  </span>
                </div>
                <div className="bar" aria-hidden="true"><span style={{ width: `${o.chance}%` }} /></div>
              </li>
            );
          })}
        </ul>
      )}

      <footer className="market__foot">
        <span className="num">{usdCompact(m.volume)} vol</span>
        <span className="row" style={{ gap: 6 }}><Clock size={14} aria-hidden="true" />Closes {dateTime(m.closes)}</span>
        {more > 0 && <button className="link-more" onClick={() => onOpen(m)}>+{more} more</button>}
      </footer>
    </article>
  );
}

export function MarketDialog({ market, initial, onClose }: { market: Market | null; initial?: { outcome: number; side: 'Yes' | 'No' }; onClose: () => void }) {
  return (
    <Dialog open={!!market} onClose={onClose} title={market?.question ?? ''} desc={market && <>Closes {dateTime(market.closes)} · {usdCompact(market.volume)} traded</>} wide>
      {market && <Ticket key={market.id} market={market} initial={initial} />}
    </Dialog>
  );
}

function Ticket({ market, initial }: { market: Market; initial?: { outcome: number; side: 'Yes' | 'No' } }) {
  const { connected, openConnect, notify } = useApp();
  const [oi, setOi] = useState(initial?.outcome ?? 0);
  const [side, setSide] = useState<'Yes' | 'No'>(initial?.side ?? 'Yes');
  const [amount, setAmount] = useState('10');
  const o = market.outcomes[oi];
  const priceC = side === 'Yes' ? o.chance : 100 - o.chance;
  const amt = Number(amount) || 0;
  const shares = priceC ? amt / (priceC / 100) : 0;
  const balance = 62.4;
  const tooMuch = connected && amt > balance;

  return (
    <div className="ticket-grid">
      <div className="stack" style={{ gap: 8 }}>
        <span className="label">Outcomes</span>
        {market.outcomes.map((x, i) => (
          <button key={x.label} className={cx('outcome-row', i === oi && 'selected')} onClick={() => setOi(i)} aria-pressed={i === oi}>
            <span className="grow truncate" style={{ textAlign: 'left' }}>{market.outcomes.length === 1 ? market.question : x.label}</span>
            <span className="bar" style={{ width: 80 }} aria-hidden="true"><span style={{ width: `${x.chance}%` }} /></span>
            <strong className="num" style={{ width: 44, textAlign: 'right' }}>{x.chance}%</strong>
          </button>
        ))}
        <p className="hint" style={{ marginTop: 6 }}>The price is the crowd’s chance: 62¢ means 62%. If you’re right, each share pays $1; if not, it pays nothing. You can sell any time before the market closes.</p>
      </div>

      <form className="ticket" onSubmit={(e) => { e.preventDefault(); notify(`Bought ${shares.toFixed(1)} ${side} shares (demo)`); }}>
        <Segmented label="Side" block value={side} onChange={setSide} options={[{ value: 'Yes', label: `Yes ${o.chance}¢` }, { value: 'No', label: `No ${100 - o.chance}¢` }]} />
        <label className="field">
          <span className="label">Amount</span>
          <span className="amount"><span className="unit">$</span><input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} aria-label="Amount in dollars" /></span>
        </label>
        <div className="row wrap" style={{ gap: 6 }}>{[5, 10, 25, 50].map((v) => <button type="button" key={v} className="chip" onClick={() => setAmount(String(v))}>${v}</button>)}</div>
        <dl className="stack" style={{ gap: 8 }}>
          <div className="kv"><dt>Shares</dt><dd className="num">{shares.toFixed(2)}</dd></div>
          <div className="kv"><dt>Pays if {side}</dt><dd className="num up">{usd(shares)}</dd></div>
          <div className="kv"><dt>Fee</dt><dd className="num">Shown before you confirm</dd></div>
        </dl>
        {!connected ? (
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={openConnect}><Wallet />Connect wallet to buy</button>
        ) : (
          <>
            {tooMuch && <p className="error-text">That’s more than your Predictions balance ({usd(balance)}). Move money in from Funds.</p>}
            <button className={cx('btn btn--lg btn--block', side === 'Yes' ? 'btn--up' : 'btn--down')} disabled={!amt || tooMuch}>Buy {side} for {usd(amt)}</button>
          </>
        )}
      </form>
    </div>
  );
}
