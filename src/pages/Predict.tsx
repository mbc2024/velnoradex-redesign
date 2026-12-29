import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { LayoutGrid, Search, SearchX } from 'lucide-react';
import { MARKETS, type Category, type Market } from '../data/mock';
import { CAT_ICON, MarketCard, MarketDialog } from '../components/Markets';
import { Empty } from '../components/ui';

const CATS: ('All' | Category)[] = ['All', 'Crypto', 'Sports', 'Esports', 'Politics', 'Economy', 'Climate', 'AI'];
const SORTS = { trending: 'Trending', volume: 'Highest volume', ending: 'Ending soon', new: 'Newest' } as const;

export default function Predict() {
  const [params, setParams] = useSearchParams();
  const cat = (params.get('c') as Category | null) ?? 'All';
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<keyof typeof SORTS>('trending');
  const [liveOnly, setLiveOnly] = useState(false);
  const [initial, setInitial] = useState<{ outcome: number; side: 'Yes' | 'No' } | undefined>();
  const openId = params.get('m');
  const open = MARKETS.find((m) => m.id === openId) ?? null;

  const list = useMemo(() => {
    let r = MARKETS.filter((m) => (cat === 'All' || m.category === cat) && (!liveOnly || m.live) && m.question.toLowerCase().includes(q.toLowerCase()));
    if (sort === 'volume') r = [...r].sort((a, b) => b.volume - a.volume);
    if (sort === 'ending') r = [...r].sort((a, b) => +new Date(a.closes) - +new Date(b.closes));
    if (sort === 'new') r = [...r].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    return r;
  }, [cat, q, sort, liveOnly]);

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    if (v === null) next.delete(k); else next.set(k, v);
    setParams(next, { replace: k === 'c' });
  };
  const openMarket = (m: Market, outcome?: number, side?: 'Yes' | 'No') => {
    setInitial(outcome !== undefined ? { outcome, side: side ?? 'Yes' } : undefined);
    setParam('m', m.id);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Predict</h1>
          <p>Buy Yes or No on sport, crypto and world events. The price is the crowd’s chance: 62¢ means 62%.</p>
        </div>
      </div>

      <div className="toolbar">
        <div className="chips" role="toolbar" aria-label="Category">
          {CATS.map((c) => {
            const Icon = c === 'All' ? LayoutGrid : CAT_ICON[c];
            return <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setParam('c', c === 'All' ? null : c)}><Icon aria-hidden="true" />{c}</button>;
          })}
        </div>
        <div className="toolbar__right">
          <div className="input-group toolbar__search">
            <Search aria-hidden="true" />
            <input className="input" type="search" placeholder="Search markets" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search markets" />
          </div>
          <label className="row toggle-label">
            <span className="switch"><input type="checkbox" checked={liveOnly} onChange={(e) => setLiveOnly(e.target.checked)} /><span /></span>Live only
          </label>
          <select className="select toolbar__sort" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} aria-label="Sort">
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      <p className="faint" style={{ fontSize: 13.5, margin: '18px 0 14px' }} aria-live="polite">{list.length} market{list.length === 1 ? '' : 's'}{cat !== 'All' ? ` in ${cat}` : ''}</p>

      {list.length ? (
        <div className="market-grid">{list.map((m) => <MarketCard key={m.id} m={m} onOpen={openMarket} />)}</div>
      ) : (
        <div className="card"><Empty icon={<SearchX />} title="No markets match" action={<button className="btn btn--secondary" onClick={() => { setQ(''); setLiveOnly(false); setParam('c', null); }}>Clear filters</button>}>Try another category, or clear the search.</Empty></div>
      )}

      <MarketDialog market={open} initial={initial} onClose={() => setParam('m', null)} />
    </>
  );
}
