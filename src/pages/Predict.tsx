import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { CalendarDays, CalendarRange, ChevronDown, Clock, LayoutGrid, Rocket, SearchX, Timer } from 'lucide-react';
import { FRAMES, MARKETS, type Category, type Frame, type Market } from '../data/mock';
import { CAT_ICON, MarketCard, MarketDialog } from '../components/Markets';
import { Empty } from '../components/ui';
import { cx } from '../lib/format';

type Cat = 'All' | Category;
/** Same order as the original: Crypto first, then All, then the rest; extra topics sit under More. */
const MAIN: Cat[] = ['Crypto', 'All', 'Sports', 'Esports', 'Politics', 'Economy', 'Climate'];
const MORE: Cat[] = ['AI'];
const CAT_LABEL: Partial<Record<Cat, string>> = { AI: 'AI & tech' };
const SORTS = { trending: 'Trending', live: 'Live', new: 'New', ending: 'Ending Soon' } as const;
type Sort = keyof typeof SORTS;
const FRAME_ICON: Record<Frame, typeof Clock> = {
  '5 Min': Timer, '15 Min': Clock, '1 Hour': Clock, Daily: CalendarDays, Weekly: CalendarRange, Monthly: CalendarRange, Yearly: CalendarDays, 'Pre-Market': Rocket,
};
const PAGE = 9;

export default function Predict() {
  const [params, setParams] = useSearchParams();
  const cat = (params.get('c') as Cat | null) ?? 'Crypto';
  const sort = (params.get('sort') as Sort | null) ?? 'trending';
  const frame = params.get('t') as Frame | null;
  const topic = params.get('topic');
  const [shown, setShown] = useState(PAGE);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const [initial, setInitial] = useState<{ outcome: number; side: 'Yes' | 'No' } | undefined>();
  const openId = params.get('m');
  const open = MARKETS.find((m) => m.id === openId) ?? null;

  useEffect(() => setShown(PAGE), [cat, sort, frame, topic]);
  useEffect(() => {
    if (!moreOpen) return;
    const fn = (e: MouseEvent) => { if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false); };
    document.addEventListener('click', fn);
    return () => document.removeEventListener('click', fn);
  }, [moreOpen]);

  const inCat = useMemo(() => MARKETS.filter((m) => cat === 'All' || m.category === cat), [cat]);
  const topics = useMemo(() => [...new Set(inCat.map((m) => m.tag))], [inCat]);
  const liveCount = MARKETS.filter((m) => m.live).length;

  const list = useMemo(() => {
    let r = inCat.filter((m) => (!topic || m.tag === topic) && (!frame || m.frame === frame));
    if (sort === 'live') r = r.filter((m) => m.live);
    if (sort === 'new') r = r.filter((m) => m.isNew).concat(r.filter((m) => !m.isNew));
    if (sort === 'ending') r = [...r].sort((a, b) => +new Date(a.closes) - +new Date(b.closes));
    if (sort === 'trending') r = [...r].sort((a, b) => b.volume - a.volume);
    return r;
  }, [inCat, topic, frame, sort]);

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) { if (v === null) next.delete(k); else next.set(k, v); }
    setParams(next, { replace: !('m' in patch) });
  };
  const pickCat = (c: Cat) => set({ c: c === 'Crypto' ? null : c, topic: null, t: null });
  const openMarket = (m: Market, outcome?: number, side?: 'Yes' | 'No') => {
    setInitial(outcome !== undefined ? { outcome, side: side ?? 'Yes' } : undefined);
    set({ m: m.id });
  };
  const label = (c: Cat) => CAT_LABEL[c] ?? c;
  const title = cat === 'All' ? 'All markets' : label(cat);
  const subTitle = topic ?? (frame ? `${frame} ${cat === 'All' ? 'markets' : label(cat)}` : `All ${cat === 'All' ? 'markets' : label(cat)}`);
  const showFrames = cat === 'Crypto';

  return (
    <>
      <h1 className="sr-only">Predict</h1>
      {/* Category tiles */}
      <nav className="pc-cats" aria-label="Category">
        {MAIN.map((c) => {
          const Icon = c === 'All' ? LayoutGrid : CAT_ICON[c];
          const n = c === 'All' ? MARKETS.length : MARKETS.filter((m) => m.category === c).length;
          return (
            <button key={c} className="pc-cat" aria-pressed={c === cat} onClick={() => pickCat(c)}>
              <span className="pc-cat__icon"><Icon aria-hidden="true" /></span>
              <span className="pc-cat__label">{label(c)}</span>
              <span className="pc-cat__n num">{n}</span>
            </button>
          );
        })}
        <div className="pm-more" ref={moreRef}>
          <button className={cx('pc-cat', MORE.includes(cat) && 'on')} aria-pressed={MORE.includes(cat)} aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>
            <span className="pc-cat__icon"><ChevronDown aria-hidden="true" /></span>
            <span className="pc-cat__label">{MORE.includes(cat) ? label(cat) : 'More'}</span>
          </button>
          {moreOpen && (
            <div className="menu" role="menu">
              {MORE.map((c) => <button key={c} role="menuitem" onClick={() => { pickCat(c); setMoreOpen(false); }}>{label(c)}</button>)}
            </div>
          )}
        </div>
      </nav>

      {/* One filter panel: heading + topics on top, sort and timeframe below */}
      <section className="pc-panel" aria-label="Filters">
        <div className="pc-panel__top">
          <h2 className="pc-title">{title}</h2>
          <div className="pc-topics" role="toolbar" aria-label="Topic">
            <button className="pc-topic" aria-pressed={!topic} onClick={() => set({ topic: null })}>All</button>
            {topics.map((t) => <button key={t} className="pc-topic" aria-pressed={topic === t} onClick={() => set({ topic: t })}>{t}</button>)}
          </div>
        </div>
        <div className="pc-panel__bottom">
          {showFrames && (
            <div className="pc-frames" role="toolbar" aria-label="Timeframe">
              <button className="pc-frame" aria-pressed={!frame} onClick={() => set({ t: null })}><LayoutGrid aria-hidden="true" />All</button>
              {FRAMES.map((f) => {
                const Icon = FRAME_ICON[f];
                return <button key={f} className="pc-frame" aria-pressed={frame === f} onClick={() => set({ t: f })}><Icon aria-hidden="true" />{f}</button>;
              })}
            </div>
          )}
          <div className="seg pc-sort" role="group" aria-label="Sort markets">
            {(Object.keys(SORTS) as Sort[]).map((s) => (
              <button key={s} aria-pressed={s === sort} onClick={() => set({ sort: s === 'trending' ? null : s })}>
                {s === 'live' && <span className="live-dot" aria-hidden="true" />}{SORTS[s]}{s === 'live' && <span className="pm-count num">{liveCount}</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      <h3 className="pm-sub" aria-live="polite">{subTitle} <span className="faint num">{list.length}</span></h3>
      {list.length ? (
        <>
          <div className="market-grid">{list.slice(0, shown).map((m) => <MarketCard key={m.id} m={m} onOpen={openMarket} />)}</div>
          {shown < list.length && (
            <div className="pm-more-row"><button className="btn btn--secondary btn--lg" onClick={() => setShown((n) => n + PAGE)}>Show more markets</button></div>
          )}
        </>
      ) : (
        <div className="card"><Empty icon={<SearchX />} title="No markets here yet" action={<button className="btn btn--secondary" onClick={() => set({ topic: null, t: null, sort: null })}>Clear filters</button>}>Try another timeframe or topic.</Empty></div>
      )}

      <MarketDialog market={open} initial={initial} onClose={() => set({ m: null })} />
    </>
  );
}
