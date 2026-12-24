# Architecture

Midterm Study Hub is a client-only React application.

## Data flow

1. `loadState()` reads `midterm-study-hub:v1` from `localStorage`.
2. If the key is missing or invalid, the sample library is seeded.
3. `AppProvider` holds the in-memory state and writes it back after every change.
4. Pages read derived values such as due counts, streaks, and chart series from `src/lib`.

## Scheduling

Reviews call `scheduleReview()` in `src/lib/sm2.ts`. Failed recalls reset repetitions and schedule the card for the next day. Successful recalls grow the interval using the SM-2 ease factor, with small Hard/Easy adjustments so the four rating buttons feel distinct.

## Quizzes

`generateQuiz()` samples cards from a deck and rotates through the enabled question types. Scoring is case-insensitive and trims whitespace.

## Offline

A service worker caches the app shell. Study data never leaves the browser unless the student exports a backup.
