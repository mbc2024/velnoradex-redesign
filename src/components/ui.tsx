import { useEffect, useId, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { Wallet, X } from 'lucide-react';
import { useApp } from '../state/app';
import { cx } from '../lib/format';

export function Logo({ compact = false }: { compact?: boolean }) {
  const id = useId();
  return (
    <span className="logo" aria-label="VelnoraDex">
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c8f05a" /><stop offset="1" stopColor="#b9e640" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="10" fill={`url(#${id})`} />
        <path d="M8.5 10 L16 23 L23.5 10" fill="none" stroke="#0b0820" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16" cy="9.5" r="2" fill="#0b0820" />
      </svg>
      {!compact && <span>Velnora<b>Dex</b></span>}
    </span>
  );
}

/** Native <dialog> with focus management and Esc-to-close for free. */
export function Dialog({ open, onClose, title, children, wide, desc }: { open: boolean; onClose: () => void; title: ReactNode; desc?: ReactNode; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={cx('dialog', wide && 'dialog--wide')}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      {open && (
        <>
          <div className="dialog__head">
            <div>
              <h2 id={titleId} className="dialog__title">{title}</h2>
              {desc && <p className="muted" style={{ marginTop: 6, fontSize: 14 }}>{desc}</p>}
            </div>
            <button className="btn btn--ghost btn--icon btn--sm" onClick={onClose} aria-label="Close"><X /></button>
          </div>
          <div className="dialog__body">{children}</div>
        </>
      )}
    </dialog>
  );
}

export function Sparkline({ data, up, width = 96, height = 32 }: { data: number[]; up?: boolean; width?: number; height?: number }) {
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / (max - min || 1)) * (height - 4) - 2}`).join(' ');
  const isUp = up ?? data[data.length - 1] >= data[0];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={isUp ? 'var(--up)' : 'var(--down)'} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** Area chart with a pointer crosshair. Values are plotted left (oldest) to right. */
export function AreaChart({ data, height = 280, format, labels, color = 'var(--chart)' }: { data: number[]; height?: number; format: (v: number) => string; labels?: string[]; color?: string }) {
  const W = 800, H = height;
  const gid = useId();
  const [hover, setHover] = useState<number | null>(null);
  const min = Math.min(...data), max = Math.max(...data);
  const pad = (max - min) * 0.12 || 1;
  const y = (v: number) => H - 8 - ((v - (min - pad)) / (max - min + pad * 2)) * (H - 16);
  const x = (i: number) => (i / (data.length - 1)) * W;
  const line = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  const hi = hover ?? data.length - 1;
  return (
    <div className="chart" style={{ height }} onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={`Chart. Latest value ${format(data[data.length - 1])}`}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.28" /><stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="var(--border)" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />)}
        <path d={`${line} L${W} ${H} L0 ${H} Z`} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {hover !== null && <line x1={x(hi)} x2={x(hi)} y1="0" y2={H} stroke="var(--text-3)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />}
      </svg>
      <span style={{ position: 'absolute', left: `${(hi / (data.length - 1)) * 100}%`, top: y(data[hi]) / H * 100 + '%', width: 10, height: 10, borderRadius: '50%', background: color, transform: 'translate(-50%,-50%)', boxShadow: '0 0 0 4px var(--surface)' }} />
      {hover !== null && (
        <div className="chart__tip num" style={{ left: `clamp(60px, ${(hi / (data.length - 1)) * 100}%, calc(100% - 60px))` }}>
          <strong>{format(data[hi])}</strong>{labels && <span className="faint"> · {labels[hi]}</span>}
        </div>
      )}
    </div>
  );
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

export function Coin({ label, color, size }: { label: string; color: string; size?: 'sm' | 'lg' }) {
  return <span className={cx('coin', size && `coin--${size}`)} style={{ background: color }} aria-hidden="true">{label.slice(0, 3)}</span>;
}

export function Segmented<T extends string>({ value, options, onChange, label, block }: { value: T; options: readonly T[] | { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string; block?: boolean }) {
  const opts = (options as (T | { value: T; label: ReactNode })[]).map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  return (
    <div className={cx('seg', block && 'seg--block')} role="group" aria-label={label}>
      {opts.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

export function Empty({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty__icon">{icon}</div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

/** Shown in place of account-only content when no wallet is connected. */
export function ConnectGate({ title = 'Connect your wallet', children }: { title?: string; children?: ReactNode }) {
  const { openConnect } = useApp();
  return (
    <div className="card">
      <Empty icon={<Wallet />} title={title} action={<button className="btn btn--primary" onClick={openConnect}><Wallet />Connect wallet</button>}>
        {children ?? 'Your wallet is your account. Signing in is free: you only sign a message.'}
      </Empty>
    </div>
  );
}

export function ProbRing({ value, size = 52 }: { value: number; size?: number }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${value}% chance`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth="5" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={value >= 50 ? 'var(--up)' : 'var(--violet)'} strokeWidth="5" strokeLinecap="round"
        strokeDasharray={`${(value / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={size * 0.27} fontWeight="700" fill="var(--text)" fontFamily="var(--font-display)">{value}%</text>
    </svg>
  );
}
