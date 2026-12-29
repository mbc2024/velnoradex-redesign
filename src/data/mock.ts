// Demo data based on the content of velnoradex.io (test mode). Prices are illustrative.

export function series(seed: number, n = 60, start = 100, vol = 0.02, drift = 0.001): number[] {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const out: number[] = [];
  let v = start;
  for (let i = 0; i < n; i++) {
    v = v * (1 + (rnd() - 0.5) * 2 * vol + drift);
    out.push(v);
  }
  return out;
}

export type Category = 'Crypto' | 'Sports' | 'Esports' | 'Politics' | 'Economy' | 'Climate' | 'AI';
export const FRAMES = ['5 Min', '15 Min', '1 Hour', 'Daily', 'Weekly', 'Monthly', 'Yearly', 'Pre-Market'] as const;
export type Frame = (typeof FRAMES)[number];
export interface Outcome { label: string; chance: number }
export interface Market {
  id: string;
  question: string;
  category: Category;
  tag: string;
  volume: number;
  closes: string; // ISO
  live?: boolean;
  isNew?: boolean;
  /** Crypto timeframe filter */
  frame?: Frame;
  outcomes: Outcome[];
}

export const MARKETS: Market[] = [
  { id: 'btc-2026', frame: 'Yearly', question: 'What price will Bitcoin hit in 2026?', category: 'Crypto', tag: 'Bitcoin', volume: 128_500_000, closes: '2026-12-31T23:59:00Z',
    outcomes: [{ label: 'Below $40,000', chance: 15 }, { label: 'Above $55,000', chance: 12 }, { label: 'Below $35,000', chance: 4 }, { label: 'Above $60,000', chance: 3 }, { label: 'Below $30,000', chance: 1 }, { label: 'Above $70,000', chance: 1 }] },
  { id: 'btc-monthly', frame: 'Monthly', question: 'What price will Bitcoin hit in December?', category: 'Crypto', tag: 'Bitcoin', volume: 12_500_000, closes: '2026-12-31T23:59:00Z',
    outcomes: [{ label: 'Above $50,000', chance: 52 }, { label: 'Below $42,500', chance: 27 }, { label: 'Above $52,500', chance: 25 }, { label: 'Below $40,000', chance: 14 }] },
  { id: 'btc-updown', frame: '1 Hour', question: 'Bitcoin up or down in the next hour?', category: 'Crypto', tag: 'Up or Down', volume: 2_140_000, closes: '2026-12-29T13:00:00Z', live: true,
    outcomes: [{ label: 'Up', chance: 54 }] },
  { id: 'cf-encryption', question: "Cloudflare CEO's encryption warning: what was found?", category: 'AI', tag: 'Security', volume: 1_300_000, closes: '2027-03-31T22:29:00Z',
    outcomes: [{ label: 'Elliptic-curve weakness', chance: 63 }, { label: 'RSA weakness', chance: 18 }, { label: 'Implementation flaw', chance: 15 }, { label: 'Post-quantum weakness', chance: 2 }, { label: 'Quantum computing advance', chance: 2 }] },
  { id: 'cs-navi', question: 'Fire Flux Esports vs NAVI Junior: who wins the European Pro League playoff?', category: 'Esports', tag: 'Counter-Strike', volume: 965_800, closes: '2026-12-29T18:00:00Z', live: true,
    outcomes: [{ label: 'Fire Flux Esports', chance: 41 }, { label: 'NAVI Junior', chance: 59 }] },
  { id: 'btc-weekly', frame: 'Weekly', question: 'What price will Bitcoin hit this week?', category: 'Crypto', tag: 'Bitcoin', volume: 832_000, closes: '2027-01-03T23:59:00Z',
    outcomes: [{ label: 'Above $50,000', chance: 36 }, { label: 'Below $44,000', chance: 30 }, { label: 'Above $52,000', chance: 15 }, { label: 'Below $42,000', chance: 13 }] },
  { id: 'eth-3k', frame: 'Monthly', question: 'Will Ethereum close above $2,000 on 31 January?', category: 'Crypto', tag: 'Ethereum', volume: 640_200, closes: '2027-01-31T23:59:00Z', isNew: true,
    outcomes: [{ label: 'Yes', chance: 22 }] },
  { id: 'ind-sl', question: 'India vs Sri Lanka, 1st T20I: who wins?', category: 'Sports', tag: 'Cricket', volume: 512_900, closes: '2026-12-30T13:30:00Z',
    outcomes: [{ label: 'India', chance: 71 }, { label: 'Sri Lanka', chance: 29 }] },
  { id: 'fed-jan', question: 'Will the Fed cut rates at its January meeting?', category: 'Economy', tag: 'Fed', volume: 2_870_000, closes: '2027-01-27T19:00:00Z',
    outcomes: [{ label: 'Yes', chance: 34 }] },
  { id: 'bbl-ren-hur', question: 'Melbourne Renegades vs Hobart Hurricanes: who wins?', category: 'Sports', tag: 'Big Bash', volume: 211_400, closes: '2026-12-30T08:15:00Z', isNew: true,
    outcomes: [{ label: 'Hobart Hurricanes', chance: 56 }, { label: 'Melbourne Renegades', chance: 44 }] },
  { id: 'temp-2026', question: 'Will 2026 be the hottest year on record?', category: 'Climate', tag: 'Global temperature', volume: 388_000, closes: '2027-01-15T12:00:00Z',
    outcomes: [{ label: 'Yes', chance: 47 }] },
  { id: 'election-uk', question: 'Next UK general election: largest party?', category: 'Politics', tag: 'UK', volume: 1_740_000, closes: '2029-08-01T12:00:00Z',
    outcomes: [{ label: 'Labour', chance: 38 }, { label: 'Reform UK', chance: 35 }, { label: 'Conservative', chance: 21 }] },
  { id: 'nba-okc-hou', question: 'Thunder vs. Rockets: who wins?', category: 'Sports', tag: 'Basketball', volume: 5_500_000, closes: '2026-12-30T02:30:00Z', live: true,
    outcomes: [{ label: 'Thunder', chance: 76 }, { label: 'Rockets', chance: 24 }] },
  { id: 'fr-election', question: 'French Presidential Election Winner', category: 'Politics', tag: 'Elections', volume: 1_900_000, closes: '2027-05-09T18:00:00Z',
    outcomes: [{ label: 'Jordan Bardella', chance: 50 }, { label: 'Édouard Philippe', chance: 21 }, { label: 'Marine Le Pen', chance: 9 }, { label: 'Gabriel Attal', chance: 6 }] },
  { id: 'dem-2028', question: 'Democratic Presidential Nominee 2028', category: 'Politics', tag: 'Elections', volume: 1_000_000, closes: '2028-11-08T04:59:00Z',
    outcomes: [{ label: 'Jon Ossoff', chance: 27 }, { label: 'Gavin Newsom', chance: 12 }, { label: 'Pete Buttigieg', chance: 8 }, { label: 'Kamala Harris', chance: 6 }] },
  { id: 'gop-2028', question: 'Republican Presidential Nominee 2028', category: 'Politics', tag: 'Elections', volume: 757_000, closes: '2028-11-08T04:59:00Z',
    outcomes: [{ label: 'J.D. Vance', chance: 30 }, { label: 'Marco Rubio', chance: 22 }, { label: 'Ron DeSantis', chance: 13 }] },
  { id: 'btc-5m', frame: '5 Min', question: 'Bitcoin up or down in the next 5 minutes?', category: 'Crypto', tag: 'Up or Down', volume: 63_100, closes: '2026-12-29T12:20:00Z', live: true,
    outcomes: [{ label: 'Up', chance: 51 }] },
  { id: 'eth-15m', frame: '15 Min', question: 'Ethereum up or down in the next 15 minutes?', category: 'Crypto', tag: 'Up or Down', volume: 41_800, closes: '2026-12-29T12:30:00Z', live: true,
    outcomes: [{ label: 'Up', chance: 48 }] },
  { id: 'btc-daily', frame: 'Daily', question: 'What price will Bitcoin hit today?', category: 'Crypto', tag: 'Bitcoin', volume: 140_100, closes: '2026-12-29T23:59:00Z',
    outcomes: [{ label: 'Below 8,000', chance: 74 }, { label: 'Below 7,000', chance: 27 }, { label: 'Above 0,000', chance: 18 }, { label: 'Below 6,000', chance: 8 }] },
  { id: 'eth-monthly', frame: 'Monthly', question: 'What price will Ethereum hit in December?', category: 'Crypto', tag: 'Ethereum', volume: 2_900_000, closes: '2026-12-31T23:59:00Z',
    outcomes: [{ label: 'Below $1,500', chance: 53 }, { label: 'Above $1,600', chance: 52 }, { label: 'Below $1,400', chance: 13 }, { label: 'Above $1,700', chance: 10 }] },
  { id: 'sol-monthly', frame: 'Monthly', question: 'What price will Solana hit in December?', category: 'Crypto', tag: 'Solana', volume: 716_100, closes: '2026-12-31T23:59:00Z',
    outcomes: [{ label: 'Below $50', chance: 3 }, { label: 'Above $70', chance: 2 }, { label: 'Above $80', chance: 1 }] },
  { id: 'satoshi-2027', frame: 'Yearly', question: 'Will Satoshi move any Bitcoin by 31 December 2027?', category: 'Crypto', tag: 'Bitcoin', volume: 27_000_000, closes: '2027-12-31T23:59:00Z',
    outcomes: [{ label: 'Yes', chance: 22 }] },
  { id: 'xrp-weekly', frame: 'Weekly', question: 'Will XRP close above $1 this week?', category: 'Crypto', tag: 'XRP', volume: 172_000, closes: '2027-01-03T23:59:00Z', isNew: true,
    outcomes: [{ label: 'Yes', chance: 9 }] },
  { id: 'doge-weekly', frame: 'Weekly', question: 'Will Dogecoin close above $0.05 this week?', category: 'Crypto', tag: 'Dogecoin', volume: 53_200, closes: '2027-01-03T23:59:00Z',
    outcomes: [{ label: 'Yes', chance: 31 }] },
  { id: 'zec-premarket', frame: 'Pre-Market', question: 'Zcash price at the next halving?', category: 'Crypto', tag: 'Zcash', volume: 341_800, closes: '2027-06-30T23:59:00Z', isNew: true,
    outcomes: [{ label: 'Above $1,000', chance: 38 }, { label: 'Above $800', chance: 61 }, { label: 'Below $500', chance: 9 }] },
  { id: 'hull-leeds', question: 'Hull City vs Leeds United: who wins?', category: 'Sports', tag: 'Soccer', volume: 519_600, closes: '2026-12-29T19:30:00Z',
    outcomes: [{ label: 'Leeds United', chance: 54 }, { label: 'Draw', chance: 28 }, { label: 'Hull City', chance: 20 }] },
  { id: 'dota-z10', question: 'Dota 2: Zero Tenacity vs Legends Gaming (BO3)', category: 'Esports', tag: 'Dota 2', volume: 732_600, closes: '2026-12-29T18:00:00Z', live: true,
    outcomes: [{ label: 'Zero Tenacity', chance: 90 }, { label: 'Legends Gaming', chance: 10 }] },
  { id: 'cpi-dec', question: 'US inflation for December above 3%?', category: 'Economy', tag: 'Inflation', volume: 1_100_000, closes: '2027-01-14T13:30:00Z', isNew: true,
    outcomes: [{ label: 'Yes', chance: 41 }] },
];

export type PerpClass = 'Crypto' | 'Stocks' | 'Commodities' | 'Indices' | 'Pre-IPO';
export interface Perp { symbol: string; name: string; cls: PerpClass; price: number; change: number; volume: number; oi: number; funding: number; lev: number; color: string }
export const PERPS: Perp[] = [
  { symbol: 'BTC', name: 'Bitcoin', cls: 'Crypto', price: 47335.1, change: 4.28, volume: 55_900_000, oi: 7_700_000, funding: 0.0064, lev: 50, color: '#f7931a' },
  { symbol: 'ETH', name: 'Ethereum', cls: 'Crypto', price: 1521.89, change: 3.47, volume: 9_200_000, oi: 1_200_000, funding: 0.0013, lev: 50, color: '#627eea' },
  { symbol: 'ZEC', name: 'Zcash', cls: 'Crypto', price: 714.01, change: 16.17, volume: 6_200_000, oi: 465_100, funding: 0.0013, lev: 10, color: '#c9a227' },
  { symbol: 'SOL', name: 'Solana', cls: 'Crypto', price: 59.056, change: 2.95, volume: 4_200_000, oi: 348_000, funding: 0.0013, lev: 20, color: '#9945ff' },
  { symbol: 'US100', name: 'US Tech 100', cls: 'Indices', price: 27516.4, change: -0.05, volume: 2_800_000, oi: 1_200_000, funding: -0.0014, lev: 50, color: '#3b82f6' },
  { symbol: 'ANT', name: 'Anthropic', cls: 'Pre-IPO', price: 140.509, change: -2.93, volume: 2_200_000, oi: 1_000_000, funding: -0.0024, lev: 10, color: '#d97757' },
  { symbol: 'SILVER', name: 'Silver', cls: 'Commodities', price: 41.414, change: 0.74, volume: 2_100_000, oi: 1_700_000, funding: 0.0006, lev: 20, color: '#94a3b8' },
  { symbol: 'PUMP', name: 'Pump', cls: 'Crypto', price: 0.0026, change: 1.05, volume: 1_600_000, oi: 89_500, funding: 0.0013, lev: 10, color: '#22c55e' },
  { symbol: 'USA500', name: 'US 500', cls: 'Indices', price: 7328.9, change: 0.12, volume: 1_200_000, oi: 833_700, funding: 0.0002, lev: 50, color: '#6366f1' },
  { symbol: 'WTIOIL', name: 'WTI Crude Oil', cls: 'Commodities', price: 81.744, change: -1.15, volume: 1_100_000, oi: 353_300, funding: 0.0006, lev: 20, color: '#78716c' },
  { symbol: 'HYPE', name: 'Hyperliquid', cls: 'Crypto', price: 66.689, change: 1.31, volume: 918_800, oi: 192_900, funding: 0.0013, lev: 20, color: '#2dd4bf' },
  { symbol: 'NVDA', name: 'Nvidia', cls: 'Stocks', price: 135.45, change: 0.72, volume: 850_100, oi: 2_300_000, funding: 0.0032, lev: 10, color: '#76b900' },
  { symbol: 'GOLD', name: 'Gold', cls: 'Commodities', price: 3412.6, change: 0.31, volume: 790_000, oi: 1_100_000, funding: 0.0004, lev: 20, color: '#eab308' },
  { symbol: 'TSLA', name: 'Tesla', cls: 'Stocks', price: 412.3, change: -1.84, volume: 640_000, oi: 910_000, funding: 0.0021, lev: 10, color: '#e11d48' },
];

export interface Match { id: string; league: string; home: string; away: string; format: string; start: string; lineups?: boolean; live?: boolean; sport: 'Cricket' | 'Football'; prize: number }
export const MATCHES: Match[] = [
  { id: 'sa-ind-w', league: 'India Women tour of South Africa', home: 'South Africa Women', away: 'India Women', format: 'Women T20I', start: '2026-12-29T11:00:00Z', lineups: true, live: true, sport: 'Cricket', prize: 50 },
  { id: 'can-auc-w', league: "Women's Super Smash", home: 'Canterbury Magicians', away: 'Auckland Hearts', format: 'Women T20', start: '2026-12-29T10:30:00Z', lineups: true, live: true, sport: 'Cricket', prize: 25 },
  { id: 'acm-ser', league: 'D3 T20 Trophy', home: 'Acme', away: 'Seven Rings', format: 'T20', start: '2026-12-29T12:30:00Z', lineups: true, sport: 'Cricket', prize: 10.5 },
  { id: 'wal-for', league: 'D3 T20 Trophy', home: 'Walton', away: 'Fortune', format: 'T20', start: '2026-12-30T05:00:00Z', sport: 'Cricket', prize: 10.5 },
  { id: 'acm-cit', league: 'D3 T20 Trophy', home: 'Acme', away: 'Citizens Bank', format: 'T20', start: '2026-12-30T09:30:00Z', sport: 'Cricket', prize: 25 },
  { id: 'wal-blu', league: 'D3 T20 Trophy', home: 'Walton', away: 'Blue Star', format: 'T20', start: '2026-12-31T09:30:00Z', sport: 'Cricket', prize: 10.5 },
  { id: 'ysg-mat', league: 'Oman D20 League', home: 'Yalla Shabab Giants', away: 'Majees Titans', format: 'T20', start: '2026-12-29T15:00:00Z', sport: 'Cricket', prize: 10.5 },
  { id: 'ren-hur', league: 'Big Bash League', home: 'Melbourne Renegades', away: 'Hobart Hurricanes', format: 'T20', start: '2026-12-30T08:15:00Z', sport: 'Cricket', prize: 50 },
  { id: 'ind-sl', league: 'Sri Lanka tour of India', home: 'India', away: 'Sri Lanka', format: 'T20I', start: '2026-12-30T13:30:00Z', sport: 'Cricket', prize: 100 },
  { id: 'ars-che', league: 'Premier League', home: 'Arsenal', away: 'Chelsea', format: '90 min', start: '2026-12-30T17:30:00Z', sport: 'Football', prize: 25 },
  { id: 'rma-sev', league: 'La Liga', home: 'Real Madrid', away: 'Sevilla', format: '90 min', start: '2027-01-02T20:00:00Z', sport: 'Football', prize: 25 },
];

export const PLANS = [
  { id: 'flex', name: 'Flexible', lock: 'Unstake any time', days: 0, rate: 0.5 },
  { id: '45', name: '45 days', lock: 'Locked 45 days', days: 45, rate: 0.6 },
  { id: '90', name: '90 days', lock: 'Locked 90 days', days: 90, rate: 0.7 },
  { id: '180', name: '180 days', lock: 'Locked 180 days', days: 180, rate: 0.8 },
  { id: '360', name: '360 days', lock: 'Locked 360 days', days: 360, rate: 1.0 },
];

export const WITHDRAW_STEPS = [
  { days: 0, label: 'Instant', fee: 20 },
  { days: 10, label: '10 days', fee: 15 },
  { days: 20, label: '20 days', fee: 10 },
  { days: 30, label: '30 days', fee: 5 },
  { days: 40, label: '40 days', fee: 0 },
];

export const TEAM_REWARDS = [
  { title: 'Direct and level rewards', body: 'From your invites and 15 levels below them, once your own stake is $100 or more.' },
  { title: 'Weekly pool', body: '1% of the week’s withdrawals, shared by the 21 strongest IDs (most VLX staked).' },
  { title: 'Monthly pool', body: '2% of the month’s withdrawals, shared by the top 51 by own stake plus team business.' },
  { title: 'Fair caps', body: 'Earnings stop at 3× your stake, or 7× while you have an active invite.' },
];

export const CHAINS = ['BNB Chain', 'Ethereum', 'Base', 'Solana', 'Polygon'];
export const COINS = ['USDT', 'USDC', 'ETH', 'BNB', 'SOL'];

export const VLX = { price: 1.0, saleEnds: '2027-01-02T11:00:00Z', liquidity: 20_000, lpReserve: 136_490_000, samplePrice: 0.48 };

export type ServiceState = 'ok' | 'slow' | 'down';
export const SERVICES: { name: string; state: ServiceState; note: string }[] = [
  { name: 'Prediction markets', state: 'ok', note: 'Markets, prices and trading are working.' },
  { name: 'Crypto Up / Down rounds', state: 'slow', note: 'Live prices are estimated from major exchanges. Rounds still settle on the official price.' },
  { name: 'Perps', state: 'ok', note: 'Trading is open.' },
  { name: 'Fantasy contests', state: 'ok', note: 'Matches, contests and live points are working.' },
  { name: 'Deposits', state: 'ok', note: 'Deposits arrive within a few minutes.' },
  { name: 'Withdrawals', state: 'ok', note: 'Requests are checked by our team, then sent.' },
];

// Demo account (shown after "connecting" a wallet)
export const DEMO = {
  address: '0x7a3F9c1E52b0D4a8e6C91f2B3d5A70E4c8B1d29F',
  name: 'Aarav',
  invite: 'VLX-AARAV7',
  pockets: { deposit: 248.6, bonus: 5, predictions: 62.4, perps: 120, vlx: 412.75, vlxStaked: 300, vlxRewards: 6.12 },
  team: { direct: 6, total: 23, business: 4820, level: 3 },
};

export const POSITIONS = {
  predictions: [
    { market: 'What price will Bitcoin hit in December?', side: 'Yes', outcome: 'Above $50,000', shares: 40, avg: 0.47, now: 0.52 },
    { market: 'India vs Sri Lanka, 1st T20I: who wins?', side: 'Yes', outcome: 'India', shares: 25, avg: 0.66, now: 0.71 },
    { market: 'Will the Fed cut rates at its January meeting?', side: 'No', outcome: 'No', shares: 30, avg: 0.7, now: 0.66 },
  ],
  perps: [
    { symbol: 'BTC', side: 'Long', size: 0.012, entry: 45210, mark: 47335.1, lev: 5, liq: 36800 },
    { symbol: 'SOL', side: 'Short', size: 4, entry: 61.2, mark: 59.056, lev: 3, liq: 80.1 },
  ],
};

export const ACTIVITY = [
  { date: '2026-12-29T09:12:00Z', type: 'Reward', title: 'Daily staking reward', amount: '+2.10 VLX', positive: true },
  { date: '2026-12-29T07:40:00Z', type: 'Prediction', title: 'Bought Yes · Above $50,000', amount: '−$18.80', positive: false },
  { date: '2026-12-28T18:05:00Z', type: 'Contest', title: 'Joined Acme v Seven Rings · $1 contest', amount: '−$1.00', positive: false },
  { date: '2026-12-28T09:12:00Z', type: 'Reward', title: 'Daily staking reward', amount: '+2.10 VLX', positive: true },
  { date: '2026-12-28T08:00:00Z', type: 'Team', title: 'Level reward from your team', amount: '+1.92 VLX', positive: true },
  { date: '2026-12-27T16:30:00Z', type: 'Deposit', title: 'Deposit from BNB Chain · 100 USDT', amount: '+$100.00', positive: true },
  { date: '2026-12-27T16:41:00Z', type: 'VLX', title: 'Bought 100 VLX and staked for 90 days', amount: '−$100.00', positive: false },
];

export const LEVELS = Array.from({ length: 6 }, (_, i) => ({ level: i + 1, members: [6, 9, 5, 2, 1, 0][i], business: [2100, 1740, 620, 260, 100, 0][i], rate: [10, 5, 3, 2, 1, 1][i] }));
