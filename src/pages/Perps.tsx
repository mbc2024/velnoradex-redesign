import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, Search, Wallet } from 'lucide-react';
import { PERPS, POSITIONS, series, type PerpClass } from '../data/mock';
import { AreaChart, Coin, Empty, Segmented, Sparkline } from '../components/ui';
import { useApp } from '../state/app';
import { cx, pct, price, usd, usdCompact } from '../lib/format';

const CLASSES: ('All' | PerpClass)[] = ['All', 'Crypto', 'Stocks', 'Commodities', 'Indices', 'Pre-IPO'];
type SortKey = 'volume' | 'movers' | 'oi' | 'name';

export default function Perps() {
  const [cls, setCls] = useState<'All' | PerpClass>('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortKey>('volume');
  const sparks = useMemo(() => Object.fromEntries(PERPS.map((p, i) => [p.symbol, series(i + 11, 30, p.price, 0.012, p.change / 3000)])), []);
  const list = useMemo(() => {
    const r = PERPS.filter((p) => (cls === 'All' || p.cls === cls) && (p.symbol + p.name).toLowerCase().includes(q.toLowerCase()));
    const by: Record<SortKey, (a: typeof r[0], b: typeof r[0]) => number> = {
      volume: (a, b) => b.volume - a.volume, movers: (a, b) => Math.abs(b.change) - Math.abs(a.change), oi: (a, b) => b.oi - a.oi, name: (a, b) => a.symbol.localeCompare(b.symbol),
    };
    return [...r].sort(by[sort]);
  }, [cls, q, sort]);
  const totals = { vol: PERPS.reduce((s, p) => s + p.volume, 0), oi: PERPS.reduce((s, p) => s + p.oi, 0) };

  const counts = Object.fromEntries(CLASSES.map((c) => [c, c === 'All' ? PERPS.length : PERPS.filter((p) => p.cls === c).length]));
  const SORTS: [SortKey, string][] = [['volume', 'Volume'], ['movers', 'Top movers'], ['oi', 'Open interest'], ['name', 'Name']];

  return (
    <>
      <section className="px-hero" aria-labelledby="px-h">
        <div className="px-hero__copy">
          <h1 id="px-h">Perps</h1>
          <p>Trade crypto, stocks, indices and commodities with up to 50x leverage.</p>
        </div>
        <dl className="px-hero__stats">
          <div><dt>24h volume</dt><dd className="num">{usdCompact(totals.vol)}</dd></div>
          <div><dt>Open interest</dt><dd className="num">{usdCompact(totals.oi)}</dd></div>
          <div><dt>Markets</dt><dd className="num">{PERPS.length}</dd></div>
        </dl>
      </section>

      <div className="px-layout">
        <aside className="px-filters" aria-label="Filter markets">
          <div className="input-group"><Search aria-hidden="true" /><input className="input" type="search" placeholder="Search markets" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search perps" /></div>
          <div>
            <p className="px-filters__label">Asset class</p>
            <div className="px-filters__list" role="toolbar" aria-label="Asset class">
              {CLASSES.map((c) => (
                <button key={c} className="px-filter" aria-pressed={c === cls} onClick={() => setCls(c)}><span>{c}</span><span className="num faint">{counts[c]}</span></button>
              ))}
            </div>
          </div>
          <div>
            <p className="px-filters__label">Sort</p>
            <div className="px-filters__list" role="radiogroup" aria-label="Sort">
              {SORTS.map(([k, l]) => (
                <button key={k} role="radio" aria-checked={sort === k} className="px-filter px-filter--radio" onClick={() => setSort(k)}><span className="px-radio" aria-hidden="true" />{l}</button>
              ))}
            </div>
          </div>
        </aside>

        <div className="px-main">
          <p className="faint" style={{ fontSize: 13.5, marginBottom: 12 }} aria-live="polite">{list.length} market{list.length === 1 ? '' : 's'}</p>
          {list.length ? (
            <ul className="px-grid">
              {list.map((p) => (
                <li key={p.symbol}>
                  <Link to={`/perps/${p.symbol}`} className={cx('px-card', p.change >= 0 ? 'is-up' : 'is-down')}>
                    <span className="px-card__head">
                      <Coin label={p.symbol} color={p.color} />
                      <span className="grow" style={{ minWidth: 0 }}><strong>{p.symbol}-USD</strong><span className="faint truncate" style={{ display: 'block', fontSize: 12.5 }}>{p.name} · {p.cls}</span></span>
                      <span className="badge">{p.lev}x</span>
                    </span>
                    <span className="px-card__price">
                      <strong className="num">{price(p.price)}</strong>
                      <span className="px-card__chg num">{pct(p.change)}</span>
                    </span>
                    <Sparkline data={sparks[p.symbol]} up={p.change >= 0} width={260} height={40} />
                    <dl className="px-card__stats">
                      <div><dt>24h volume</dt><dd className="num">{usdCompact(p.volume)}</dd></div>
                      <div><dt>Open interest</dt><dd className="num">{usdCompact(p.oi)}</dd></div>
                      <div><dt>Funding / 1h</dt><dd className={cx('num', p.funding >= 0 ? 'up' : 'down')}>{pct(p.funding, 4)}</dd></div>
                    </dl>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <div className="card"><Empty icon={<Search />} title="No markets match">Try another asset class or search term.</Empty></div>}
        </div>
      </div>
    </>
  );
}

const RANGES = { '1H': 60, '1D': 96, '1W': 84, '1M': 90 } as const;

export function PerpDetail() {
  const { symbol } = useParams();
  const p = PERPS.find((x) => x.symbol === symbol);
  const { connected, openConnect, notify } = useApp();
  const [range, setRange] = useState<keyof typeof RANGES>('1D');
  const [side, setSide] = useState<'Long' | 'Short'>('Long');
  const [type, setType] = useState<'Market' | 'Limit'>('Market');
  const [size, setSize] = useState('100');
  const [lev, setLev] = useState(5);
  const data = useMemo(() => p ? series(p.symbol.length * 7 + Object.keys(RANGES).indexOf(range), RANGES[range], p.price / (1 + p.change / 100), 0.006, p.change / 100 / RANGES[range]) : [], [p, range]);

  if (!p) return <div className="card"><Empty icon={<Search />} title="Market not found" action={<Link className="btn btn--secondary" to="/perps">Back to all markets</Link>} /></div>;

  const margin = Number(size) || 0;
  const notional = margin * lev;
  const liq = side === 'Long' ? p.price * (1 - 0.9 / lev) : p.price * (1 + 0.9 / lev);
  const pos = POSITIONS.perps.find((x) => x.symbol === p.symbol);

  return (
    <>
      <Link to="/perps" className="link-more" style={{ marginBottom: 14 }}><ArrowLeft />All markets</Link>
      <div className="perp-head">
        <div className="row" style={{ gap: 14 }}>
          <Coin label={p.symbol} color={p.color} size="lg" />
          <div>
            <h1 style={{ fontSize: 26 }}>{p.symbol}-USD</h1>
            <span className="faint">{p.name} · {p.cls} · up to {p.lev}x</span>
          </div>
        </div>
        <dl className="head-stats">
          <div><dt>Mark price</dt><dd className="num">{price(p.price)}</dd></div>
          <div><dt>24h change</dt><dd className={cx('num', p.change >= 0 ? 'up' : 'down')}>{pct(p.change)}</dd></div>
          <div><dt>24h volume</dt><dd className="num">{usdCompact(p.volume)}</dd></div>
          <div><dt>Open interest</dt><dd className="num">{usdCompact(p.oi)}</dd></div>
          <div><dt>Funding / 1h</dt><dd className="num">{pct(p.funding, 4)}</dd></div>
        </dl>
      </div>

      <div className="trade-grid">
        <section className="card" aria-label="Price chart">
          <div className="card__head"><h2 className="card__title">Price</h2><Segmented label="Range" value={range} onChange={setRange} options={Object.keys(RANGES) as (keyof typeof RANGES)[]} /></div>
          <div className="card__body"><AreaChart data={data} format={(v) => price(v)} color={p.change >= 0 ? 'var(--up)' : 'var(--down)'} height={320} /></div>
        </section>

        <form className="card card--pad ticket" onSubmit={(e) => { e.preventDefault(); notify(`${side} ${p.symbol} ${lev}x opened (demo)`); }}>
          <Segmented label="Direction" block value={side} onChange={setSide} options={[{ value: 'Long', label: 'Long' }, { value: 'Short', label: 'Short' }]} />
          <Segmented label="Order type" value={type} onChange={setType} options={['Market', 'Limit'] as const} />
          {type === 'Limit' && <label className="field"><span className="label">Limit price</span><input className="input num" defaultValue={price(p.price)} /></label>}
          <label className="field">
            <span className="label">Margin</span>
            <span className="amount"><span className="unit">$</span><input inputMode="decimal" value={size} onChange={(e) => setSize(e.target.value.replace(/[^\d.]/g, ''))} aria-label="Margin in dollars" /></span>
          </label>
          <label className="field">
            <span className="row between"><span className="label">Leverage</span><strong className="num">{lev}x</strong></span>
            <input type="range" min={1} max={p.lev} value={lev} onChange={(e) => setLev(+e.target.value)} />
          </label>
          <dl className="stack" style={{ gap: 8 }}>
            <div className="kv"><dt>Position size</dt><dd className="num">{usd(notional)}</dd></div>
            <div className="kv"><dt>Est. liquidation price</dt><dd className="num down">{price(liq)}</dd></div>
            <div className="kv"><dt>Fee</dt><dd>Shown before you confirm</dd></div>
          </dl>
          {connected
            ? <button className={cx('btn btn--lg btn--block', side === 'Long' ? 'btn--up' : 'btn--down')} disabled={!margin}>{side} {p.symbol}</button>
            : <button type="button" className="btn btn--primary btn--lg btn--block" onClick={openConnect}><Wallet />Connect wallet to trade</button>}
          <p className="hint">Leverage multiplies gains and losses. If the price reaches your liquidation price, you lose the margin.</p>
        </form>
      </div>

      <section className="card" style={{ marginTop: 20 }} aria-labelledby="pos-h">
        <div className="card__head"><h2 id="pos-h" className="card__title">Your {p.symbol} position</h2></div>
        <div className="card__body">
          {connected && pos ? (
            <dl className="pos-strip">
              <div><dt>Side</dt><dd className={pos.side === 'Long' ? 'up' : 'down'}>{pos.side} {pos.lev}x</dd></div>
              <div><dt>Size</dt><dd className="num">{pos.size} {p.symbol}</dd></div>
              <div><dt>Entry</dt><dd className="num">{price(pos.entry)}</dd></div>
              <div><dt>Mark</dt><dd className="num">{price(pos.mark)}</dd></div>
              <div><dt>Unrealised P&amp;L</dt><dd className="num up">{usd((pos.mark - pos.entry) * pos.size * (pos.side === 'Long' ? 1 : -1))}</dd></div>
              <div><dt>Liquidation</dt><dd className="num">{price(pos.liq)}</dd></div>
            </dl>
          ) : <p className="muted">{connected ? `You have no open ${p.symbol} position.` : 'Connect your wallet to see your positions.'}</p>}
        </div>
      </section>
    </>
  );
}
