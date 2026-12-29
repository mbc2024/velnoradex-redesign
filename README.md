# VelnoraDex redesign

A redesigned interface for VelnoraDex: predictions, perps, fantasy contests and VLX staking from one balance.

Live preview: https://velnoradex-redesign.vercel.app

> All figures are sample data and "Connect wallet" is simulated. Nothing here talks to a real wallet or chain.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build
```

## Stack

Vite, React 19, TypeScript, React Router, lucide-react icons, Geist font. Plain CSS with design tokens (`src/styles/tokens.css`) using the original VelnoraDex palette, in light and dark themes.

## Layout

- `src/pages/`: Landing, Overview, Predict, Trade (perps), Play, VLX, Account, info pages
- `src/components/`: app shell (collapsible sidebar, top bar, mobile tab bar), overlays (connect dialog, ⌘K palette, toasts), shared UI
- `src/data/`: mock markets, perps, matches and legal text
- `src/state/app.tsx`: theme, demo wallet and toasts

## Deploy

Deployed to Vercel; `vercel.json` rewrites every route to `index.html` for client-side routing.
