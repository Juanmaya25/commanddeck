# CommandDeck — real-time business command center with an AI copilot

A live operations dashboard for a simulated specialty-coffee company (**Andina Coffee Co.**). Sales, expenses and restocks stream in continuously; KPIs, charts, inventory and a P&L update in real time — and a built-in **copilot answers natural-language questions straight from the live data**.

[![CI](https://github.com/Juanmaya25/commanddeck/actions/workflows/ci.yml/badge.svg)](https://github.com/Juanmaya25/commanddeck/actions/workflows/ci.yml)
[![Deploy](https://github.com/Juanmaya25/commanddeck/actions/workflows/deploy.yml/badge.svg)](https://github.com/Juanmaya25/commanddeck/actions/workflows/deploy.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](tsconfig.json)
[![Tests](https://img.shields.io/badge/tests-40%20passing-4fe3b0.svg)](#testing)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**🔗 Live demo: [juanmaya25.github.io/commanddeck](https://juanmaya25.github.io/commanddeck)**

![CommandDeck — live overview with KPIs, revenue trend, activity feed and AI copilot](docs/preview.jpg)

> Press **Run** to start the live feed, change the clock speed (1× / 4× / 16×), and ask the copilot things like *“what needs reordering?”* or *“which region sells the most?”*.

---

## Why this project

Most dashboard demos render static JSON. CommandDeck models the harder, more realistic problem: **a stream of business events folded into a read model that the whole UI and an assistant query in real time.** It is built to show how I structure non-trivial frontend state — event sourcing, pure domain logic, typed contracts and tests — not just how I style a card.

## Highlights

- **Event-sourced core.** A simulation engine emits `sale | expense | restock` events. A pure reducer folds each event into the read model — the exact shape a real websocket/Kafka feed would have. Swapping the simulator for a live socket touches one file.
- **AI copilot, grounded in the data.** Ask in plain English; the copilot resolves the question against the *same* live read model the charts use, so answers are real numbers, never hallucinations. It’s a deterministic rules engine today — replacing it with an LLM means editing only `src/copilot/`.
- **Real-time everything.** KPIs flash on change, the activity feed animates in, inventory decrements as orders ship, cash moves as money flows. Adjustable simulation speed.
- **Four workspaces:** Overview, Sales, Inventory (with reorder alerts) and Finance (a P&L derived from unit economics).
- **TypeScript strict**, deterministic seeded data (reproducible demos & tests), responsive down to mobile with a slide-in copilot.

## Architecture

The guiding rule: **domain logic is pure and never imports React; React only renders and dispatches.**

```
src/
├── engine/                  # ── pure domain core (no React) ──
│   ├── simulation.ts        #   event source: fabricates plausible events
│   ├── reducer.ts           #   foldEvent(state, event) → new read model
│   ├── metrics.ts           #   selectors: KPIs, breakdowns, margins, low stock
│   └── stock.ts             #   stock-status semantics
├── copilot/
│   └── copilot.ts           #   natural-language → grounded answer (pure, tested)
├── store/
│   └── useStore.ts          #   Zustand: holds state, runs the sim, folds events
├── data/                    #   catalog + deterministic 90-day seed
├── lib/                     #   seeded RNG + formatting (pure, tested)
├── components/              #   Topbar, Sidebar, KPI, EventFeed, Copilot, charts…
└── views/                   #   Overview · Sales · Inventory · Finance
```

### Data flow

```
simulation.ts ──event──▶ store.applyEvent ──▶ reducer.foldEvent ──▶ read model
                                                                      │
                              ┌───────────────────────────────────────┤
                              ▼                                        ▼
                         metrics.ts ──▶ views & charts          copilot.ts ──▶ chat
```

Because the reducer and selectors are pure, the whole business brain is unit-tested with no DOM and no mocks. A subtle but important detail enforced here: store selectors only ever return **stable references** (raw slices), and derived arrays are memoized in the components — returning a fresh array from a `useSyncExternalStore` selector would loop forever, so that boundary is deliberate.

## Tech stack

React 18 · TypeScript (strict) · Zustand · Recharts · Vite 6 · Vitest + Testing Library · Docker (nginx) · GitHub Actions.

## Testing

40 tests covering the parts that carry the risk — the pure core:

```bash
npm test          # run once
npm run test:watch
```

- **reducer** — sale/expense/restock folding, cash & inventory math, immutability, event caps.
- **metrics** — revenue/MTD, blended gross margin, low-stock detection, revenue ranking, breakdown shares.
- **copilot** — every intent routes correctly and stays grounded; every suggested prompt resolves to a real answer; unknown questions fall back gracefully.
- **rng / format / stock** — determinism, bounds, currency/percent/relative-time formatting.

CI typechecks, tests and builds on every push and PR; deploy re-runs the tests before publishing.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # typecheck + production bundle in dist/
npm run preview
```

### Docker

```bash
docker build -t commanddeck .
docker run -p 8080:80 commanddeck   # http://localhost:8080
```

A two-stage build compiles with Node and serves the static bundle from nginx (gzip, immutable asset caching, SPA fallback).

## Author

**Juan José Maya** — Full-Stack Developer · Colombia
[Portfolio](https://juanmaya25.github.io) · [GitHub](https://github.com/Juanmaya25) · juanjosemaya2510@gmail.com

## License

MIT © Juan José Maya
