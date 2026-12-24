# Contributing

Thanks for helping improve Midterm Study Hub.

## Setup

```bash
pnpm install
pnpm dev
```

## Before you open a pull request

1. Keep domain rules in `src/lib` and cover them with Vitest.
2. Run `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage`, and `pnpm build`.
3. If you change a user flow, update or add a Playwright spec in `e2e/`.
4. Do not commit secrets. This app does not need API keys.

## Style

- TypeScript strict mode is required.
- Prefer accessible names on buttons, inputs, and navigation.
- Match the existing paper-and-ink visual language rather than introducing a second design system.
