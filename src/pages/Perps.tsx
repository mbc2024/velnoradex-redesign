import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Search, Wallet } from 'lucide-react';
import { PERPS, POSITIONS, series, type PerpClass } from '../data/mock';
import { AreaChart, Coin, Empty, Segmented, Sparkline } from '../components/ui';
import { useApp } from '../state/app';
import { cx, pct, price, usd, usdCompact } from '../lib/format';

const CLASSES: ('All' | PerpClass)[] = ['All', 'Crypto', 'Stocks', 'Commodities', 'Indices', 'Pre-IPO'];
type SortKey = 'volume' | 'movers' | 'oi' | 'name';

export default function Perps() {
  const nav = useNavigate();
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

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Trade</h1>
          <p>Go long or short on crypto, stocks, indices and commodities with up to 50x leverage.</p>
        </div>
        <dl className="head-stats">
          <div><dt>24h volume</dt><dd className="num">{usdCompact(totals.vol)}</dd></div>
          <div><dt>Open interest</dt><dd className="num">{usdCompact(totals.oi)}</dd></div>
          <div><dt>Markets</dt><dd className="num">{PERPS.length}</dd></div>
        </dl>
      </div>

      <div className="toolbar">
        <div className="chips" role="toolbar" aria-label="Asset class">
          {CLASSES.map((c) => <button key={c} className="chip" aria-pressed={c === cls} onClick={() => setCls(c)}>{c}</button>)}
        </div>
        <div className="toolbar__right">
          <div className="input-group toolbar__search"><Search aria-hidden="true" /><input className="input" type="search" placeholder="Search markets" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search perps" /></div>
          <select className="select toolbar__sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort">
            <option value="volume">Volume</option><option value="movers">Top movers</option><option value="oi">Open interest</option><option value="name">Name</option>
          </select>
        </div>
      </div>

      <div className="card perps-table" style={{ marginTop: 20 }}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Market</th><th className="r">Price</th><th className="r">24h</th><th className="hide-md">Last 24h</th><th className="r hide-md">24h volume</th><th className="r hide-lg">Open interest</th><th className="r hide-lg">Funding / 1h</th><th className="r">Max</th></tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.symbol} className="clickable" onClick={() => nav(`/perps/${p.symbol}`)}>
                  <td>
                    <Link to={`/perps/${p.symbol}`} className="row" style={{ gap: 12 }} onClick={(e) => e.stopPropagation()}>
                      <Coin label={p.symbol} color={p.color} />
                      <span><strong>{p.symbol}-USD</strong><span className="faint" style={{ display: 'block', fontSize: 13 }}>{p.name} · {p.cls}</span></span>
                    </Link>
                  </td>
                  <td className="r num"><strong>{price(p.price)}</strong></td>
                  <td className={cx('r num', p.change >= 0 ? 'up' : 'down')}>{pct(p.change)}</td>
                  <td className="hide-md"><Sparkline data={sparks[p.symbol]} /></td>
                  <td className="r num hide-md">{usdCompact(p.volume)}</td>
                  <td className="r num hide-lg">{usdCompact(p.oi)}</td>
                  <td className={cx('r num hide-lg', p.funding >= 0 ? 'up' : 'down')}>{pct(p.funding, 4)}</td>
                  <td className="r"><span className="badge">{p.lev}x</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!list.length && <Empty icon={<Search />} title="No markets match">Try another asset class or search term.</Empty>}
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
