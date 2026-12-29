import { useMemo, useState } from 'react';
import { CalendarX, Clock, Info, Trophy, Users } from 'lucide-react';
import { MATCHES, type Match } from '../data/mock';
import { Dialog, Empty, Segmented, useNow } from '../components/ui';
import { useApp } from '../state/app';
import { dateTime, timeLeft } from '../lib/format';

const TABS = ['Upcoming', 'Live', 'Completed', 'My contests'] as const;
const HUES = [262, 200, 160, 20, 330, 45, 290, 120];
const crest = (name: string) => `hsl(${HUES[name.length % HUES.length]} 60% 52%)`;
const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase();

export default function Play() {
  const [sport, setSport] = useState<'Cricket' | 'Football'>('Cricket');
  const [tab, setTab] = useState<(typeof TABS)[number]>('Upcoming');
  const [picked, setPicked] = useState<Match | null>(null);
  const now = useNow(30_000);
  const liveCount = MATCHES.filter((m) => m.live && m.sport === sport).length;

  const groups = useMemo(() => {
    const list = tab === 'Upcoming' || tab === 'Live' ? MATCHES.filter((m) => m.sport === sport && !!m.live === (tab === 'Live')) : [];
    const by = new Map<string, Match[]>();
    list.forEach((m) => by.set(m.league, [...(by.get(m.league) ?? []), m]));
    return [...by.entries()];
  }, [sport, tab]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Play</h1>
          <p>Pick a team from real line-ups. Points update live during the match.</p>
        </div>
        <Segmented label="Sport" value={sport} onChange={setSport} options={['Cricket', 'Football'] as const} />
      </div>

      <div className="tabs" role="tablist" aria-label="Contests">
        {TABS.map((t) => <button key={t} role="tab" className="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}{t === 'Live' && liveCount > 0 ? ` (${liveCount})` : ''}</button>)}
      </div>

      <div style={{ marginTop: 24 }} className="stack">
        {groups.length === 0 && (
          <div className="card"><Empty icon={tab === 'My contests' ? <Trophy /> : <CalendarX />} title={tab === 'My contests' ? 'No contests yet' : `No ${tab.toLowerCase()} ${sport.toLowerCase()} matches`}>
            {tab === 'My contests' ? 'Teams you create and contests you join will show up here.' : 'Check the Upcoming tab for matches you can join now.'}
          </Empty></div>
        )}
        {groups.map(([league, ms]) => (
          <section key={league} aria-labelledby={`lg-${league}`}>
            <div className="row between" style={{ marginBottom: 12 }}>
              <h2 id={`lg-${league}`} style={{ fontSize: 18 }}>{league}</h2>
              <span className="faint" style={{ fontSize: 13.5 }}>{ms.length} match{ms.length > 1 ? 'es' : ''}</span>
            </div>
            <div className="match-grid">
              {ms.map((m) => {
                const soon = new Date(m.start).getTime() - now < 3 * 3600e3;
                return (
                  <article key={m.id} className="card match">
                    <div className="row between">
                      <span className="badge">{m.format}</span>
                      {m.live ? <span className="badge badge--live"><span className="live-dot" aria-hidden="true" />Live</span> : <span className={`badge ${soon ? 'badge--warn' : ''}`}><Clock />{timeLeft(m.start, now)}</span>}
                    </div>
                    <div className="match__teams">
                      <div className="match__team"><span className="crest" style={{ background: crest(m.home) }}>{initials(m.home)}</span><span>{m.home}</span></div>
                      <span className="match__vs">vs</span>
                      <div className="match__team"><span className="crest" style={{ background: crest(m.away) }}>{initials(m.away)}</span><span>{m.away}</span></div>
                    </div>
                    <div className="match__meta">
                      <span>{dateTime(m.start)}</span>
                      {m.lineups ? <span className="up row" style={{ gap: 5 }}><span className="dot" />Lineups out</span> : <span className="faint">Lineups ~30 min before</span>}
                    </div>
                    <div className="match__foot">
                      <span><span className="faint" style={{ fontSize: 13 }}>Win up to</span> <strong className="num">${m.prize.toFixed(2)}</strong></span>
                      {m.live ? <button className="btn btn--secondary btn--sm" onClick={() => setPicked(m)}>Live points</button> : <button className="btn btn--primary btn--sm" onClick={() => setPicked(m)}>Create team</button>}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <TeamDialog match={picked} onClose={() => setPicked(null)} />
    </>
  );
}

function TeamDialog({ match, onClose }: { match: Match | null; onClose: () => void }) {
  const { connected, openConnect, notify } = useApp();
  const rules: [string, string][] = [
    ['Pick 11 players', 'Within 100 credits, at most 7 from one team.'],
    ['Choose a captain and vice-captain', 'Captain scores 2× points; vice-captain 1.5×.'],
    ['Join a contest before the start', 'Teams lock when the match begins.'],
    ['Score from real play', 'Players earn points for what they do on the field.'],
  ];
  return (
    <Dialog open={!!match} onClose={onClose} title={match ? `${match.home} v ${match.away}` : ''} desc={match && `${match.league} · starts ${dateTime(match.start)}`}>
      {match && (
        <div className="stack">
          <ol className="rules">
            {rules.map(([t, d], i) => <li key={t}><span className="num">{i + 1}</span><div><strong>{t}</strong><p className="muted" style={{ fontSize: 14 }}>{d}</p></div></li>)}
          </ol>
          <div className="notice notice--brand"><Users /><span>$1 contest · 12 spots left · win up to ${match.prize.toFixed(2)}</span></div>
          {connected
            ? <button className="btn btn--primary btn--lg btn--block" onClick={() => { onClose(); notify('Team builder opened (demo)'); }}>Pick your XI</button>
            : <button className="btn btn--primary btn--lg btn--block" onClick={openConnect}>Connect wallet to play</button>}
          <p className="hint row" style={{ gap: 6 }}><Info size={14} />Bonus credit can pay for part of an entry.</p>
        </div>
      )}
    </Dialog>
  );
}
