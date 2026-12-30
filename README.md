# LIpsum Writer

[![Tests](https://github.com/DopaMindLabs/Writer/actions/workflows/e2e.yml/badge.svg?branch=main)](https://github.com/DopaMindLabs/Writer/actions/workflows/e2e.yml)
[![Latest release](https://img.shields.io/github/v/release/DopaMindLabs/Writer)](https://github.com/DopaMindLabs/Writer/releases/latest)
[![Dependabot](https://img.shields.io/badge/Dependabot-enabled-025E8C?logo=dependabot)](https://github.com/DopaMindLabs/Writer/network/updates)

> A clutter-free space for long-form writing — fiction, research, essays, journals.

A local-first, browser-based writing app built with React, Vite, and TypeScript. Data is stored in your browser's IndexedDB via Dexie; the editor is built on Lexical.

## Status

> ⚠️ **Alpha** — data is saved in IndexedDB in your local browser. Device pairing syncs it directly between your devices, and encrypted cloud sync is in beta. Clearing your browser data loses anything not synced elsewhere.

## Requirements

- Node.js 22.13 or later in the 22.x series, or Node.js 24+ (used in CI)
- npm and Git for installing the dependencies in `package-lock.json`
- A modern browser with IndexedDB support
- For e2e tests: Playwright browsers, installed via `npx playwright install`

## Run locally

Run these commands from the repository root with Node 24 and npm.

```bash
npm ci
npm run dev
```

Writer starts at http://localhost:5173. Writer tracks the
[`develop` branch of Writer UI](https://github.com/DopaMindLabs/writer-ui/tree/develop).
The root `npm ci` installs and builds the commit recorded in `package-lock.json`.
Keep npm lifecycle scripts enabled.
Import components through public paths such as
`import { Button } from '@dopamindlabs/writer-ui/Button'`.

Keep Tailwind imports and directives in `src/app/styles/index.css`. Vite compiles SCSS
such as `src/app/styles/tour.scss` for the web app, desktop and Storybook. Use Writer UI
variables such as `var(--paper)` in SCSS so theme changes take effect at runtime.

Run `npm run storybook` here for Writer screens. The Screens group shows each whole
screen with the sample space used in the designs. To work on shared controls,
follow the [Writer UI development guide](https://github.com/DopaMindLabs/writer-ui#develop-the-library).
To pick up new changes from `develop`, run
`npm update @dopamindlabs/writer-ui --package-lock-only` followed by `npm ci`,
then commit the updated lockfile.
Vercel also runs `npm ci` so cached files from an older revision cannot shadow new components or icons.

## Source layout

The [architecture guide](docs/architecture.md#source-layout) maps the five folders
under `src/`. Start with `app/` for routes and providers, `features/` for product
work, `core/` for storage and sync, `editor/` for Lexical and `shared/` for
Writer-specific helpers. Each feature exposes its public imports through its
root or a [named entry point](scripts/featureImports.mjs).

## macOS prototype

The [desktop application](desktop/README.md) shares the editor and stores its
own local library. Use `npm run desktop:dev` on a Mac to try it or
`npm run desktop:build` to create the app bundle. The web build runs independently
with Node.js and npm.

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — type-check and build for production
- `npm run preview` — preview the production build locally
- `npm run typecheck` — TypeScript check only
- `npm run lint` — ESLint and the feature import checks
- `npm run lint:fix` — ESLint with autofix
- `npm run test` — run unit tests (Vitest, watch mode, `TZ=UTC`)
- `npm run test:run` — run unit tests once (CI mode)
- `npm run test:ui` — Vitest UI
- `npm run test:coverage` — unit test coverage
- `npm run test:e2e` — run Playwright e2e tests
- `npm run test:e2e:ui` — Playwright UI mode

## Coding standards

This project follows a strict set of coding rules adapted from NASA/JPL's "Power of Ten",
enforced by ESLint (`npm run lint`) and a pre-commit hook. See
[CODING_STANDARDS.md](./CODING_STANDARDS.md). The standard applies going forward: new and
edited code must lint clean (warnings included), while a historical backlog is tracked as
warnings.

## Commit identity

Copy your GitHub noreply address from [Settings → Emails](https://github.com/settings/emails).
Set it for this checkout with `git config --local user.email "YOUR_NOREPLY_ADDRESS"`.
GitHub supports `ID+USERNAME@users.noreply.github.com` and, for older accounts,
`USERNAME@users.noreply.github.com`. Use the address GitHub lists for your account.

**Validate GitHub commit identities** checks the author, committer and every
`Co-authored-by` trailer on pull requests and pushes to `develop`. Each identity
must link to the matching GitHub account. Dependabot and GitHub Actions are the
approved bots. GitHub's web interface may act as committer. The check validates
attribution and email privacy. It does not verify commit signatures.

## License

LIpsum Writer is source-available under the [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/).
Free for personal, research, and non-profit use. For commercial licensing, contact the author.
