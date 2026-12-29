import { useState } from 'react';
import { Bitcoin, Clock, Cpu, Globe, Landmark, Leaf, Swords, Trophy, Wallet } from 'lucide-react';
import type { Category, Market } from '../data/mock';
import { cx, dateTime, usd, usdCompact, timeLeft } from '../lib/format';
import { useApp } from '../state/app';
import { Dialog, Segmented } from './ui';

export const CAT_ICON: Record<Category, typeof Bitcoin> = {
  Crypto: Bitcoin, Sports: Trophy, Esports: Swords, Politics: Landmark, Economy: Globe, Climate: Leaf, AI: Cpu,
};

/** Binary markets (one outcome) show a ring and Yes/No; multi-outcome markets show the top two outcomes. */
export function MarketCard({ m, onOpen }: { m: Market; onOpen: (m: Market, outcome?: number, side?: 'Yes' | 'No') => void }) {
  const Icon = CAT_ICON[m.category];
  const binary = m.outcomes.length === 1;
  const top = [...m.outcomes].sort((a, b) => b.chance - a.chance).slice(0, 3);
  const more = m.outcomes.length - top.length;
  const yes = m.outcomes[0].chance;
  return (
    <article className={`card mk mk--${m.category.toLowerCase()}`}>
      <header className="mk__head">
        <span className="mk__cat"><Icon aria-hidden="true" />{m.tag}</span>
        {m.live ? <span className="mk__live"><span className="dot dot--pulse" />Live</span>
          : m.isNew ? <span className="mk__new">New</span> : null}
        <span className="mk__time" title={'Closes ' + dateTime(m.closes)}><Clock aria-hidden="true" />{timeLeft(m.closes)}</span>
      </header>

      <h3 className="mk__q clamp-2"><button onClick={() => onOpen(m)}>{m.question}</button></h3>

      {binary ? (
        <div className="mk__bin">
          <div className="mk__odds">
            <strong className="num">{yes}%</strong><span>chance of Yes</span>
          </div>
          <div className="mk__split" aria-hidden="true"><span style={{ width: `${yes}%` }} /><span /></div>
          <div className="mk__buy">
            <button className="mk__btn mk__btn--yes" onClick={() => onOpen(m, 0, 'Yes')}>Buy Yes <span className="num">{yes}¢</span></button>
            <button className="mk__btn mk__btn--no" onClick={() => onOpen(m, 0, 'No')}>Buy No <span className="num">{100 - yes}¢</span></button>
          </div>
        </div>
      ) : (
        <ol className="mk__list">
          {top.map((o, i) => {
            const idx = m.outcomes.indexOf(o);
            return (
              <li key={o.label}>
                <button className={`mk__row${i === 0 ? ' lead' : ''}`} onClick={() => onOpen(m, idx, 'Yes')} aria-label={`${o.label}, ${o.chance}% chance. Buy Yes at ${o.chance} cents`}>
                  <span className="mk__fill" style={{ width: `${o.chance}%` }} aria-hidden="true" />
                  <span className="truncate">{o.label}</span>
                  <strong className="num">{o.chance}%</strong>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <footer className="mk__foot">
        <span><span className="num">{usdCompact(m.volume)}</span> traded</span>
        {more > 0 ? <button className="mk__more" onClick={() => onOpen(m)}>+{more} more outcomes</button>
          : <button className="mk__more" onClick={() => onOpen(m)}>Details</button>}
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
