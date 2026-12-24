# Midterm Study Hub

A polished, offline-first study app for midterm season. Review flashcards with SM-2 spaced repetition, generate mixed quizzes, pin exam dates, run a focus timer, and watch retention climb — all in the browser, with sample decks ready on first load.

## Screenshots

![Dashboard with sample decks and upcoming exams](docs/screenshots/dashboard.png)

![Deck library](docs/screenshots/decks.png)

![Exam planner and focus timer](docs/screenshots/planner.png)

![Progress analytics](docs/screenshots/analytics.png)

## Features

- **Spaced-repetition flashcards** using the SM-2 scheduler, with Again / Hard / Good / Easy ratings and keyboard shortcuts (`Space` to flip, `1`–`4` to rate).
- **Interactive quizzes** generated from any deck: multiple choice, true/false, and fill-in, with scoring and a mistakes review.
- **Exam planner** with a month calendar, countdown list, and a Pomodoro focus timer.
- **Progress analytics** for streaks, retention, weak cards, review volume, and time studied.
- **Courses and notes** with a small Markdown renderer for deck notes.
- **Offline-friendly persistence** in `localStorage`, plus JSON backup and CSV import/export.
- **Light and dark themes**, responsive layout, and a PWA service worker.
- **Sample library** covering biology, calculus, history, data structures, and organic chemistry.

## Architecture

```mermaid
flowchart LR
  UI[React pages] --> Store[App context]
  Store --> SM2[SM-2 scheduler]
  Store --> Quiz[Quiz generator]
  Store --> Analytics[Progress metrics]
  Store --> Local[localStorage]
  UI --> Charts[Recharts]
  Browser[Service worker] --> UI
```

The app is a Vite + React + TypeScript single-page app. Domain logic lives in `src/lib` so the scheduler, quiz scoring, and analytics can be unit-tested without the UI. There is no backend: guest mode is the product, and a JSON backup is the migration path.

## Quick start

```bash
pnpm install
pnpm dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Sample decks load automatically.

### Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Typecheck and build for production |
| `pnpm preview` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run the TypeScript project build |
| `pnpm test` | Run Vitest unit tests |
| `pnpm test:coverage` | Run unit tests with coverage thresholds |
| `pnpm test:e2e` | Run Playwright end-to-end tests |

## Testing

Unit tests cover the SM-2 scheduler, quiz generation and scoring, analytics, streaks, storage, CSV/JSON import, and Markdown rendering. Playwright walks through review, quiz, and planner flows and runs axe on the main pages.

```bash
pnpm test:coverage
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

## Docker

```bash
docker compose up --build
```

The production build is served on [http://127.0.0.1:8080](http://127.0.0.1:8080).

## Project layout

```
src/lib          Domain logic and tests
src/pages        Dashboard, decks, review, quiz, planner, analytics, settings
src/context      App state and theme
e2e              Playwright specs
docs             Architecture and study-method notes
```

## Deployment

`pnpm build` writes a static site to `dist/`. Host that folder on any static file server with SPA fallback to `index.html`. No environment variables or secrets are required.

## License

MIT
