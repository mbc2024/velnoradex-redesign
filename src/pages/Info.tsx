import { Link, useLocation } from 'react-router';
import { useEffect, useMemo } from 'react';
import { AlertTriangle, ArrowRight, CircleCheck, CircleX, Compass, HelpCircle, Plus, Receipt, Target, Trophy, Wallet } from 'lucide-react';
import { SERVICES, type ServiceState } from '../data/mock';
import { LEGAL } from '../data/legal';
import { useNow } from '../components/ui';
import { cx } from '../lib/format';

const FLOWS = [
  { id: 'predictions', icon: Target, title: 'Prediction markets', cta: ['Browse markets', '/markets'], steps: [
    'Pick a question: a match, an election, where Bitcoin ends the hour.',
    'Buy Yes or No. The price is the crowd’s chance: 62¢ means 62%.',
    'If you’re right, each share pays $1; if not, it pays nothing.',
    'Sell any time before the market closes to lock in a gain or cut a loss.'] },
  { id: 'fantasy', icon: Trophy, title: 'Fantasy contests', cta: ['Pick your XI', '/fantasy'], steps: [
    'Choose a match and pick 11 players within 100 credits, at most 7 from one team.',
    'Name a captain (2× points) and a vice-captain (1.5× points).',
    'Join a contest before the start; teams lock when the match begins.',
    'Players score from what they do on the field; the best teams share the prizes.'] },
  { id: 'wallets', icon: Wallet, title: 'Your wallets', cta: ['Open your wallet', '/account/wallet'], steps: [
    'Deposit: money you add and everything you win. Withdraw it to your own wallet when you like.',
    'Bonus: promotional credit, usable on part of a contest entry.',
    'Predictions and Perps pockets: money moved in from Deposit to trade; take it out any time.',
    'VLX: the VelnoraDex token, bought from Deposit and staked on the VLX page.',
    'Every entry and payout is recorded on-chain, so it can be checked.'] },
] as const;

const QA = [
  ['Where do market prices come from?', 'From the crowd. A Yes share costs what other people are willing to pay for it, so a price of 62¢ means the crowd sees a 62% chance.'],
  ['Who decides the result?', 'Each market settles on the official result named in its rules. Crypto rounds settle on the official price, even if live prices on screen are delayed.'],
  ['How are fantasy points counted?', 'Players score from what they do on the field. Your captain’s points count double and your vice-captain’s count 1.5×.'],
  ['Can I change my fantasy team?', 'Yes, until the match starts. Teams lock when the match begins.'],
  ['How do I withdraw?', 'Open Funds and choose Withdraw. Your wallet confirms every withdrawal; requests are checked by our team, then sent.'],
];

export function HowItWorks() {
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView(); }, [hash]);
  return (
    <div className="hw">
      <aside className="hw-toc" aria-label="On this page">
        <p className="px-filters__label">On this page</p>
        {FLOWS.map((f) => <a key={f.id} href={`#${f.id}`}><f.icon aria-hidden="true" />{f.title}</a>)}
        <a href="#fees"><Receipt aria-hidden="true" />Fees</a>
        <a href="#faq"><HelpCircle aria-hidden="true" />Questions</a>
      </aside>
      <div className="hw-main">
        <header className="hw-head">
          <h1>How VelnoraDex works</h1>
          <p>Trade on real-world outcomes, or build a fantasy team for today’s matches. Here’s what happens at each step.</p>
        </header>
        {FLOWS.map((f, k) => (
          <section key={f.id} id={f.id} className="hw-flow" aria-labelledby={`${f.id}-h`}>
            <div className="hw-flow__side">
              <span className="hw-flow__n num">0{k + 1}</span>
              <span className="bento__icon"><f.icon /></span>
              <h2 id={`${f.id}-h`}>{f.title}</h2>
              <Link className="btn btn--primary btn--sm" to={f.cta[1]}>{f.cta[0]}<ArrowRight /></Link>
            </div>
            <ol className="hw-steps">{f.steps.map((s, i) => <li key={s}><span className="num">{i + 1}</span><p>{s}</p></li>)}</ol>
          </section>
        ))}
        <section id="fees" className="hw-fees" aria-labelledby="fees-h">
          <h2 id="fees-h">Fees</h2>
          <dl>
            <div><dt>Buying in a market</dt><dd>A platform fee, shown on the ticket before you confirm.</dd></div>
            <div><dt>Fantasy contests</dt><dd>Part of each entry fee; the prize pool is shown on every contest.</dd></div>
          </dl>
        </section>
        <section id="faq" aria-labelledby="faq-h">
          <h2 id="faq-h" className="hw-h2">Questions</h2>
          <div className="faq">{QA.map(([q, a]) => <details key={q}><summary>{q}<Plus aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
        </section>
        <div className="notice notice--warn"><AlertTriangle /><span>Trading and contests involve risk: you can lose the full amount you put in. Only play with money you can afford to lose, and check that these products are legal where you live.</span></div>
      </div>
    </div>
  );
}

const STATE: Record<ServiceState, { label: string; cls: string; Icon: typeof CircleCheck }> = {
  ok: { label: 'Working', cls: 'up', Icon: CircleCheck },
  slow: { label: 'Slower than usual', cls: 'warn', Icon: AlertTriangle },
  down: { label: 'Paused', cls: 'down', Icon: CircleX },
};

export function Status() {
  const now = useNow(30_000);
  const worst = SERVICES.some((s) => s.state === 'down') ? 'down' : SERVICES.some((s) => s.state === 'slow') ? 'slow' : 'ok';
  const bars = useMemo(() => SERVICES.map((s, i) => Array.from({ length: 60 }, (_, k) => (s.state === 'slow' && k > 56) || ((k * 7 + i * 13) % 53 === 0) ? 'slow' : 'ok')), []);
  const headline = { ok: 'Everything is working', slow: 'Some things are slower than usual', down: 'Something is paused' }[worst];
  const Big = STATE[worst].Icon;
  return (
    <>
      <section className={cx('st-hero', worst)} aria-labelledby="st-h">
        <div className="st-hero__copy">
          <h1 id="st-h">VelnoraDex status</h1>
          <p>Whether each part of VelnoraDex is working right now. If something is slower or paused, your money stays safe and it comes back by itself.</p>
        </div>
        <div className="st-hero__now" role="status">
          <Big aria-hidden="true" />
          <strong>{headline}</strong>
          <span>Checked at {new Date(now).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · updates every 30 seconds</span>
        </div>
      </section>
      <ul className="st-grid">
        {SERVICES.map((s, i) => {
          const st = STATE[s.state];
          return (
            <li key={s.name} className={cx('st-tile', s.state)}>
              <div className="row between" style={{ gap: 10 }}>
                <h2 className="status-list__name">{s.name}</h2>
                <span className={cx('status-tag', st.cls)}><st.Icon aria-hidden="true" />{st.label}</span>
              </div>
              <p className="muted" style={{ fontSize: 14 }}>{s.note}</p>
              <div className="uptime" aria-label="Last 60 days">{bars[i].map((b, k) => <span key={k} className={b} />)}</div>
              <div className="row between faint" style={{ fontSize: 12 }}><span>60 days ago</span><span>Today</span></div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Legal({ doc }: { doc: 'terms' | 'privacy' }) {
  const d = LEGAL[doc];
  const title = doc === 'terms' ? 'Terms of Service' : 'Privacy Policy';
  const other = doc === 'terms' ? ['/privacy', 'Privacy Policy'] : ['/terms', 'Terms of Service'];
  return (
    <div className="legal">
      <aside className="legal__toc" aria-label="Contents">
        <p className="eyebrow">Contents</p>
        <ol>{d.sections.map((s, i) => <li key={s.title}><a href={`#s${i + 1}`}>{i + 1}. {s.title}</a></li>)}</ol>
      </aside>
      <article className="legal__body">
        <p className="eyebrow">Legal</p>
        <h1>{title}</h1>
        <p className="faint" style={{ margin: '8px 0 24px' }}>{d.updated} · <Link className="link-more" to={other[0]}>{other[1]}</Link></p>
        {d.intro.map((p) => <p key={p} className="legal__p">{p}</p>)}
        {d.sections.map((s, i) => (
          <section key={s.title} id={`s${i + 1}`}>
            <h2>{i + 1}. {s.title}</h2>
            <ul>{s.items.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        ))}
      </article>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="login">
      <div className="card card--pad login__card">
        <span className="bento__icon" style={{ width: 56, height: 56 }}><Compass /></span>
        <h1 style={{ fontSize: 28 }}>Page not found</h1>
        <p className="muted">That link doesn’t go anywhere. Try the overview, or search with <kbd>/</kbd>.</p>
        <Link className="btn btn--primary btn--lg btn--block" to="/home">Go to Overview</Link>
      </div>
    </div>
  );
}
