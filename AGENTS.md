# AGENTS.md

> Bootstrap for every agent. Read this file first, then select and read the
> relevant `.agents/skills/*/SKILL.md` files before touching any code.
> Skills may be combined. When in doubt, read more skills, not fewer.
>
> This file is the repository bootstrap: it owns workflow, routing and the hard stops that
> apply across domains. Detailed standards live in the canonical documents named below.
> Keep a rule in one canonical place; if a skill or playbook disagrees with that source,
> treat the disagreement as a bug and fix it.

---

## Skill routing table

| Trigger | Skill |
|---|---|
| "find", "locate", "where is", "who calls", "trace", "callers of" | [`navigate-writer-codebase`](.agents/skills/navigate-writer-codebase/SKILL.md) |
| "plan", "design", "what files", "scope", "impact", "before I code" | [`plan-writer-change`](.agents/skills/plan-writer-change/SKILL.md) |
| "implement", "code it", "make the change", "write the code" | [`implement-writer-change`](.agents/skills/implement-writer-change/SKILL.md) |
| "audit", "review", "check", "risks in", "is this safe" | [`audit-writer-change`](.agents/skills/audit-writer-change/SKILL.md) |
| "broken", "stopped working", "regression", "flash", "flicker", "root cause", "bisect", "why did this break" | [`debug-writer-regression`](.agents/skills/debug-writer-regression/SKILL.md) |
| "test", "TDD", "vitest", "playwright", "coverage", "spec" | [`test-writer-changes`](.agents/skills/test-writer-changes/SKILL.md) |
| "component", "UI", "design system", "a11y", "i18n", "copy", "storybook" | [`build-writer-ui`](.agents/skills/build-writer-ui/SKILL.md) |
| "schema", "migration", "dexie", "table", "stores.ts", "LoremDB" | [`change-writer-persistence`](.agents/skills/change-writer-persistence/SKILL.md) |
| "collab", "yjs", "crdt", "multi-tab", "BroadcastChannel", "presence" | [`work-on-editor-collaboration`](.agents/skills/work-on-editor-collaboration/SKILL.md) |
| "writer sync", "writer-sync", "sync", "cross-device", "pairing", "P2P", "sync provider", "provider contract", "dexie cloud", "encryption", "escrow" | [`work-on-writer-sync`](.agents/skills/work-on-writer-sync/SKILL.md) |
| "sync hangs", "sync loop", "won't sync", "pairing failed", "frame rejected", "device limit", "cloud harness", "reproduce sync bug" | [`debug-writer-sync`](.agents/skills/debug-writer-sync/SKILL.md) |
| "handover", "hand off", "handoff", "pause", "resume later", "context running out", "pick up where" | [`handover-writer-work`](.agents/skills/handover-writer-work/SKILL.md) |

---

## Reference documents

| Document | When to read |
|---|---|
| [`docs/architecture.md`](./docs/architecture.md) | Before any change — layers, boundaries, call chains |
| [`docs/technical-specification.md`](./docs/technical-specification.md) | Before any user-facing behaviour change |
| [`docs/design-system.md`](./docs/design-system.md) | Before any UI work |
| [`docs/cloud-sync-beta.md`](./docs/cloud-sync-beta.md) | Before any cloud/encryption work |
| [`docs/agent-playbooks.md`](./docs/agent-playbooks.md) | Step-by-step runbooks (Locate / Plan / Audit / Change / Handover) — seed your todo list from them |
| [`docs/agent-navigation-benchmarks.md`](./docs/agent-navigation-benchmarks.md) | Navigation benchmark cases |
| [`CODING_STANDARDS.md`](./CODING_STANDARDS.md) | Before editing code — canonical coding, security and file-organisation rules |
| [`ACCESSIBILITY.md`](./ACCESSIBILITY.md) | Before user-facing or interaction-affecting work — canonical WCAG target, current gaps, and verification |

---

## Coding standards (read first)

[`CODING_STANDARDS.md`](./CODING_STANDARDS.md) is the single source of truth for code quality,
file organisation, structural design, lint/type safety and the Power-of-Ten limits. Read it
before editing code. Skills may repeat a short workflow guardrail, but they must link back to
this standard rather than redefine it.

- Apply the standard to every new or edited line. Existing backlog is not permission to add a
  new violation.
- Never weaken a rule, coverage floor or type-safety boundary, and never add a suppression to
  make a check pass. Follow the stop-and-ask rule in `CODING_STANDARDS.md` if compliance appears
  impossible.
- Treat the root-cause, proper-typing and comment-discipline rules in `CODING_STANDARDS.md` as
  hard gates. Do not ship a workaround or hack when the root cause cannot be fixed in scope;
  stop and report the blocker.
- Follow the separate compliance-refactor step in the task order below when a touched file must
  first be brought up to standard.
- **Legacy support requires explicit permission.** Do not add new code paths, fallbacks,
  fixtures, or migrations whose purpose is to support legacy formats or behaviour (e.g.
  pre-Lexical plain-text bodies) without asking the user first and getting an explicit yes.
  Existing legacy handling stays as-is until its removal is explicitly agreed — don't extend
  it, and don't silently remove it either.

## Security (read before changing a trust boundary)

[`CODING_STANDARDS.md` § "Security engineering"](./CODING_STANDARDS.md#security-engineering) is the canonical
secure-coding baseline. Review security-sensitive changes against the current
[OWASP Top 10:2025](https://owasp.org/Top10/) and any feature-specific threat model. OWASP is
a baseline taxonomy, not an exhaustive checklist and not a substitute for threat modelling.

Security is not limited to server code. Browser APIs, local persistence, imported/rendered
content, settings that alter security behaviour, cryptography, sync/P2P/provider boundaries,
dependencies and build configuration can all introduce security-relevant behaviour. Apply the
same root-cause, validation and adversarial-test standard at those boundaries.

## Task order (read before starting work)

The canonical sequence for any change, reconciling the rules that each demand to come
"first":

1. **Compliance refactor** (only if needed): if the files you must edit already violate the
   standards, land the `refactor:` commit first, scoped as above.
2. **Failing test first (TDD).** Write or extend the unit/e2e test that describes the
   intended behaviour.
3. **Implement** until green, keeping lint/typecheck clean as you go.
4. **Same PR:** update the spec section, help article(s), a11y tests, and `.stories.tsx`
   the change touches.
5. **Run the local gates:** `npm run lint`, `npm run typecheck`, and the unit tests and
   e2e specs that cover the changed files (`npx vitest run <paths>`,
   `npx playwright test <specs>`). CI runs the full unit suite, the full e2e suite and the
   coverage ratchet on every pull request update and on pushes to `main` and `develop`;
   leave the full sweep to it. A branch with no PR gets no CI run, so open the draft PR
   before relying on it.
6. **Conventional Commit** and push; the PR title must itself be a valid Conventional
   Commit subject. A correction to a commit already in the PR is folded into that commit
   (see "Review fixes" under Commits & branches), not added on top.

**When a stop-and-ask rule fires and no user can answer** (headless or autonomous run):
stop that thread of work, finish what does not depend on the answer, and surface the
question prominently in your report or PR description. Never guess your way past a
stop-and-ask rule.

## Todo tracking (read before starting multi-step work)

Every task with more than one step is tracked against a **live todo list** — the single
source of truth for what is done, what is in progress, and what is still outstanding. This
is not optional bookkeeping: it is how work stays resumable, auditable, and safe to hand
over. Every skill in [`.agents/skills/`](.agents/skills/) restates this discipline for its
own workflow; this section is canonical.

- **Maintain one list per task.** Use your agent's todo/task tool where it has one;
  otherwise keep an explicit checklist in your working notes. Each item is a single,
  verifiable outcome, phrased in the imperative.
- **Runbooks seed the list.** Any ordered procedure is a runbook: a skill's numbered steps
  or checklist, the Task order above, or a playbook workflow in
  [`docs/agent-playbooks.md`](./docs/agent-playbooks.md). Turn the runbook into the todo
  list — one item per step, in order, **before** you start — then extend the list with work
  you discover as you go.
- **Keep exactly one item in progress.** Mark an item in-progress when you begin it and
  completed the moment it is verified done. Never batch the updates at the end, and never
  mark an item done that is not actually done — a failing test, a skipped gate, and an
  unanswered stop-and-ask each keep their item open.
- **The list is the source of truth for remaining work** and the backbone of every
  handover: a handover is the current todo list plus where you stopped (see
  [`handover-writer-work`](.agents/skills/handover-writer-work/SKILL.md)). Reconcile the
  list with reality before you hand over, pause, or report a task complete.

## Language (read before writing copy)

All user-facing copy and documentation use **British English** — e.g. _colour_, _organise_,
_customise_, _behaviour_, _centre_, _licence_ (`-ce` for nouns), _-ise_ not _-ize_. This applies to UI strings
(`src/app/i18n/locales/en/*.json`), Help Center articles (`src/features/help/content/en/*.md`), comments,
and docs.

- **Exceptions:** code identifiers, URL slugs, and CSS/token names stay as written (they are
  identifiers, not prose), as do established product/proper names already used across the app
  (e.g. **Help Center**). Don't rename a slug just to spell it the British way.
- When adding or editing copy, match the British spellings already in surrounding text.

## Source layout

Keep the five folders in [the architecture guide](docs/architecture.md#source-layout).
Routes and providers belong in `src/app/`. Keep product code in `src/features/`,
platform services in `src/core/`, Lexical in `src/editor/` and Writer-specific helpers
in `src/shared/`. Import another feature through its root or a
[named public entry point](scripts/featureImports.mjs). Shared production code
must stay independent of features. Reusable design system components belong in
[Writer UI](https://github.com/DopaMindLabs/writer-ui). Writer tracks its `develop` branch in
`package.json`. The root `npm ci` installs the revision recorded in `package-lock.json`.

## Sync engine boundary (read before touching sync)

The reusable engine lives in **`packages/writer-sync/`** and is consumed only through its
public subpaths — `writer-sync/core`, `writer-sync/crypto`, `writer-sync/operations`,
`writer-sync/pairing` and `writer-sync/providers/webrtc` (the `exports` map in
`packages/writer-sync/package.json` is the source of truth). Bounded QR carriage lives in
the separate **`packages/writer-qr/`** package, consumed through `writer-qr/encode` and
`writer-qr/scan`. Writer-specific wiring — table policy, materialisation, configuration,
boot and React context — lives in **`src/core/sync/`**. The app supplies
`src/app/providers/WriterSyncProvider.tsx`. Keep one reusable engine in the package.

- The package must never import from the app: no `@/` alias, no path into `src/`, no React,
  Dexie, Yjs or Lexical, no `node:` builtin, and no wildcard re-export. These are enforced by
  `packages/writer-sync/test/packageBoundary.test.ts` — a failure there is a boundary breach,
  not a test to relax.
- Anything new that is genuinely provider-, transport- and framework-neutral belongs in the
  package, behind an explicit barrel export. Anything that knows a Writer table, a Dexie
  handle or a React hook belongs in the integration layer.
- `packages/writer-sync/test/consumer.test.ts` is a second consumer standing in for a future
  host application. If a change forces it to reach past the public subpaths, the port is
  wrong — fix the port, not the fixture.

## Database schema versions (read before touching `STORES`)

`LoremDB` (`src/core/database/LoremDB.ts`) declares **one** Dexie version. New tables and index
changes go straight into `STORES` (`src/core/database/stores.ts`) under that single `version(1)` —
do **not** add a `version(2)`, an `upgrade()` callback, or any other migration path. The
same applies to the other device-local databases (`lipsum-cloud-keystore`,
`lipsum-device-vault`). This is enforced: `src/core/database/db.test.ts` and `src/core/database/buildDb.test.ts`
assert `verno === 1`.

Writer has no users. There is no installed data to preserve and no backward compatibility
to keep — if a local database goes stale, wipe and reseed it (`?reseed=1`) rather than
writing a migration.

Every table in `STORES` must also be classified in
`src/core/sync/metadata/writerTablePolicy.ts` — an unclassified table fails
`writerTablePolicy.test.ts`. That classification, not a version number, is what guards a
new table.

## Design system (read before building UI)

[`docs/design-system.md`](./docs/design-system.md) covers Writer screens and compositions.
[Writer UI](https://github.com/DopaMindLabs/writer-ui/blob/develop/docs/design-system.md) defines the shared tokens and primitives. When adding or changing any component or feature, verify it aligns:

- **Verify alignment.** Use the design tokens (the token-backed Tailwind classes
  `ink`/`paper`/`rule`/`accent`/`hl-*`/`warning`/`danger`/`success`/`info` from
  `@dopamindlabs/writer-ui/tailwind.css`, backed by `@dopamindlabs/writer-ui/tokens.css`) and follow the principles: hairline grammar,
  grayscale palette with status as the only colour exception, three type families (Geist /
  Source Serif 4 / Geist Mono), square corners, borderless icons. **Never hard-code a hex or
  px colour** — there is a token for it.
- **Survey the whole catalogue before choosing a primitive.** When planning *any* UI
  addition or change — even a single line of copy — read the full component inventory first
  (`docs/design-system.md` component tables and [Writer UI components](https://github.com/DopaMindLabs/writer-ui/tree/develop/src), mirrored in Storybook)
  and pick the primitive whose **documented use** matches the intent: a persistent notice is
  `InlineBanner`, inline status is `StatusGlyph`, row state is `StatusBadge`, meta/blurb voice
  is the `caption` typography, and so on. Never choose by copying whatever the neighbouring
  code happens to use.
- **Compose, don't reinvent.** Build from the existing primitives in `@dopamindlabs/writer-ui`
  (Button, TextField, Select, Checkbox, RadioRow, FormRow, Fieldset, Chip/ChipGroup, dialog,
  popover, tooltip, tabs, …). Import from public subpaths such as `@dopamindlabs/writer-ui/Button`
  and `@dopamindlabs/writer-ui/dialog`. Style variants with `cva` (`@dopamindlabs/writer-ui/variants`) and `cn`
  (`@dopamindlabs/writer-ui/cn`). Use named actions from `@dopamindlabs/writer-ui/icon` and drag-and-drop from `@dopamindlabs/writer-ui/dnd`.
  Pass translated labels, state and app callbacks to Writer UI. Keep shared icon choices, focus styles
  and control behaviour in the library.
  Don't duplicate a primitive or reach for a raw `lucide-react` import.
- **Raise gaps, don't work around them.** If no suitable primitive or token exists, **do not**
  hard-code a one-off. Give feedback that the design system must be extended — add the
  primitive in the Writer UI repository, update the pinned dependency and document its
  use in `docs/design-system.md`.
- **HOCs must be composed from and consistent with the DS** — its primitives and tokens, not
  bespoke markup or colours.
- **Scope.** Reading-and-publishing surfaces are out of scope for this repo and are omitted
  from `docs/design-system.md`; build the **writer** surface only.
- Add a `.test.tsx` and a `.stories.tsx` mirroring the file under test (see
  [CODING_STANDARDS.md](./CODING_STANDARDS.md)).

## Accessibility (read before user-facing or interaction-affecting work)

[`ACCESSIBILITY.md`](./ACCESSIBILITY.md) is the single source of truth for conformance targets,
known gaps and verification. [`docs/design-system.md` §11](./docs/design-system.md) owns the
tokens, primitives and preference implementation. Read `ACCESSIBILITY.md` whenever behaviour
changes what a person can perceive, operate, understand or recover from; read the design system
as well when the change affects UI.

Use the conformance targets in `ACCESSIBILITY.md`. For contrast, the default `light` and `dark`
themes have a **WCAG 2.2 AA minimum**; `hc-light` and `hc-dark` target **AAA enhanced
contrast**. Do not turn the high-contrast target into a 7:1 requirement for every theme or
claim a conformance level beyond the evidence recorded in `ACCESSIBILITY.md`.

- Accessibility is a baseline, not an opt-in theme. Default themes must meet their AA contrast
  minimum; high-contrast themes provide the enhanced contrast presentation.
- Accessibility is functional as well as visual. Settings, shortcuts, focus/state transitions,
  status and error announcements, timing, gestures, preference persistence and recovery flows
  are in scope even when no component markup changes.
- Use accessible names, semantics, keyboard operation, visible focus and reduced-motion
  behaviour from the shared primitives. Keep shortcuts cross-platform in both logic and labels.
- For text, apply SC 1.4.3 to `light`/`dark` (at least 4.5:1 normal, 3:1 large) and SC 1.4.6 to
  `hc-light`/`hc-dark` (at least 7:1 normal, 4.5:1 large), subject to each criterion's
  exceptions. Apply the relevant criterion to non-text UI rather than treating 7:1 as a
  universal graphics ratio.
- Ship accessibility assertions with user-facing behaviour and manually review the applicable
  criteria. Automated axe/Storybook checks are supporting evidence, not conformance proof.
- Do not introduce a new accessibility gap. If a changed surface cannot meet its applicable
  target, stop and ask rather than redefining the target or hiding the gap.

## E2E test coverage (ratcheted)

E2E coverage is gated by a ratchet (`scripts/coverage-ratchet.mjs`, run via
`npm run test:e2e:coverage`) that compares the live run against the **global** floors in
`coverage-baseline.json` and only ever raises them toward the cap. The ratchet enforces the
whole-suite aggregate; **local** (per-feature) coverage is your responsibility to verify and
is checked in review.

- **Target ≥ 95% coverage across the board — both global and local.** Every new or changed
  user-facing feature must reach **≥ 95%** e2e coverage of its own code paths (local) and must
  not pull any global metric below 95%. Add Playwright specs under `e2e/` alongside the
  feature; don't rely on unit tests to cover flows a user can click through.
- **85% local is a hard floor — never below it.** If 95% is *genuinely* unreachable for a
  feature (e.g. browser APIs that can't be driven headlessly, error paths that need
  unsimulatable failures), **stop and report back to the user before proceeding, and ask for
  next steps** — do not silently settle for less or carry on. State which files fall short, the
  exact percentages, and *why* 95% could not be met, then wait for the user's direction. Even
  with a justified exception, local coverage for the feature **must not drop below 85%** — if it
  would, the work is not done; add tests or refactor for testability instead of lowering the
  bar.
- **Coverage may only increase.** Never lower a value in `coverage-baseline.json` or relax the
  ratchet to make CI pass — fix the tests instead. When a run raises the floors, commit the
  updated `coverage-baseline.json`.
- `npm run test:e2e:coverage` gates CI on every pull request update and on pushes to `main`
  and `develop`. Run it locally only to commit floors that a coverage improvement raises.
- `src/editor/**` and `src/features/onboarding/**` are excluded from e2e coverage (covered by unit tests); the
  95% target / 85% floor applies to the rest of the app.

### Running e2e (agents: headless; related specs locally, full suite in CI)

- **Always run Playwright headless** (its default — never `--headed` or `--ui` in an agent
  or CI environment). Before pushing, run the specs that exercise the changed code yourself
  rather than waiting for CI to find failures; CI runs the full suite and the ratchet.
- **Write specs that pass cross-platform — agents run on macOS, CI runs on Linux.** Never
  assume the local OS. The trap is keyboard modifiers: `Meta` is Cmd on macOS (so `Meta+a`
  selects all locally) but the Super/Windows key on Linux/Windows, where the same chord is a
  no-op — leaving only a caret. Use Playwright's platform-aware `ControlOrMeta+A` (or select
  text explicitly) for select-all, copy, paste, and similar shortcuts. This bites twice: a
  positive assertion (toolbar *appears* on selection) flakes/times out on CI, while a negative
  one (toolbar *absent*) passes vacuously without ever exercising the behaviour. Prefer asserting
  both the present and absent states with the same helper so a broken selection can't green a
  test. The same goes for any OS-specific path, line-ending, or timing assumption.
- If the browser is missing, install it with `npx playwright install chromium`. In sandboxed
  environments where `cdn.playwright.dev` is blocked, the identical Chrome for Testing build
  is on `storage.googleapis.com` (allowed): check the expected version, paths, and layout
  with `npx playwright install chromium --dry-run`, then download
  `https://storage.googleapis.com/chrome-for-testing-public/<version>/linux64/chrome-linux64.zip`
  and `…/chrome-headless-shell-linux64.zip`, unzip each into its install location under
  `$PLAYWRIGHT_BROWSERS_PATH` (zip roots match the expected layout), and `touch` the
  `INSTALLATION_COMPLETE` and `DEPENDENCIES_VALIDATED` markers in both directories.

## Testing philosophy (read before changing tests)

Unit tests (Vitest) and e2e tests (Playwright) exist to **prevent regressions** — to
protect existing, working behaviour from unintended change. Treat them as a safety net,
not a checkbox.

- **Take a TDD/BDD approach.** Before implementing a change, write or extend a test that
  describes the intended behaviour, then make it pass. New behaviour ships with a test that
  would fail without it.
- **A green run is not the objective.** Stability and the absence of unintended changes
  are. Passing tests are a means of confirming that, not the goal itself.
- **Tests must never be skipped — this rule is not to be violated.** When a test fails, find
  the root cause and fix the regression. Do not skip (`.skip`, `it.skip`/`describe.skip`,
  `xit`/`xdescribe`, `test.skip`, `.fixme`), focus (`.only`), comment out, delete, mark
  expected-to-fail, weaken assertions on, or rewrite a test just to get a green run — and do
  not add lint/type suppressions to a test for the same purpose. A failing test is signalling
  that behaviour changed; diagnose why.
- The **only** exception is when the user has explicitly agreed that the feature under
  test is being removed or is redundant. In that case, remove the test as part of that
  agreed change. Anything short of that — including a "temporary" skip — requires asking the
  user first.
- Before committing, run `npm run lint`, `npm run typecheck` and the unit tests and e2e
  specs that cover the changed files. CI runs the full suites.

### Test-suite guardrails

- **No hardcoded waits.** Never `page.waitForTimeout(...)` or a hand-rolled
  `setTimeout` wait in a spec — use Playwright's auto-waiting assertions
  (`await expect(locator).toBeVisible()`, …) so the test waits for the condition, not
  a guess at the clock.
- **No `{ force: true }`** on clicks or fills. A forced interaction papers over a broken
  locator or an unusable component — fix the locator or the component instead.
- **Stable locators only.** Prefer `getByRole` / `getByText` / `getByTestId`;
  `data-testid` is the primary selector for elements without a meaningful accessible
  role. Never select on CSS classes or DOM structure that a refactor may change.
- **No `any` in tests.** Use Vitest's typed mocks or typed shape objects — tests follow
  the same type discipline as production code.
- **No `console.warn` / `console.error` output** from new tests — resolve the root cause
  rather than tolerating noisy output.
- **Test the public API only.** Assert observable behaviour; no direct calls to private
  methods or internal state.

## Commits & branches

**Commit messages, branch names, and PR titles must all strictly follow
[Conventional Commits](https://www.conventionalcommits.org/)** — no exceptions. Commits are
linted by commitlint (the `commit-msg` hook); run `npm run commit` for a guided Commitizen
prompt. The **PR title** must itself be a valid Conventional Commit subject
(`<type>(<scope>): <description>`, e.g. `feat(citations): import BibTeX`) — the squash-merge
commit is derived from it, so a non-conforming title breaks the convention on the default
branch. Branch names must be prefixed with a Conventional Commit type. This is enforced at
every stage by `scripts/validate-branch-name.mjs`: the `pre-commit` hook blocks the first
commit on a misnamed branch (fail fast), the `pre-push` hook blocks the push, the **Branch
name** CI check gates the PR, and the `post-checkout` hook prints a non-blocking warning
the moment a misnamed branch is checked out (`--warn` mode):

- **Never bypass Git hooks.** Do not use `--no-verify` with `git commit`, `git push`, or any
  other Git command. Pre-commit, commit-message, and pre-push hooks must run and pass; fix
  failures instead of bypassing them.
- Form: `<type>/<kebab-description>` — e.g. `feat/user-login`, `fix/date-parse`,
  `chore/bump-deps`. Underscores are allowed for suffixes (`feat/user-login_v2`).
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`,
  `revert`.
- Exempt: `main`, `develop`, and automation / release branches (`dependabot/*`,
  `release-please*`, `release/*`, `rc/*`, `pre-release/*`).
- **No AI assistant names.** Branch names must never contain `claude` or `codex`
  (enforced by `validate-branch-name.mjs`), and commit messages must not reference
  an assistant — no `Co-Authored-By` bot trailers, product names, or session links
  (enforced by `scripts/check-commit-attribution.mjs` on the `commit-msg` hook).
  The **author identity** on the commit itself is checked by the same script:
  `claude` / `codex` / `anthropic` / `openai` in the name or email are rejected,
  so a valid message under a vendor-noreply mailbox no longer slips through.
  The sole allowed occurrence in a message is the literal `.claude` config
  folder path, so a commit editing `.claude/settings.json` can still name the file.
- **Review fixes.** When a review, CI or your own check finds a problem in a commit already
  in the PR, fold the correction into that commit: `git commit --fixup=<sha>`, then squash
  it in before pushing with `GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash <base>`
  (`--autosquash` only acts under `-i`; the editor setting accepts the generated todo list
  so it runs without a prompt). Keep one commit per logical change; never a chain of
  "address review" commits. When the fold changes what the commit does, use
  `git commit --fixup=amend:<sha>` instead: autosquash then replaces the commit's message
  with the fixup's. That message keeps `amend! <original subject>` as its first line, then
  a blank line and the new Conventional Commit message; without an interactive editor,
  write it to a file and commit with `GIT_EDITOR="cp <file>"`. The squash is a force push
  of the PR's own branch only, with `--force-with-lease`; never of `main`, `develop` or a
  release branch.
- **Restack children.** A squash rewrites the commits any stacked PR is built on. Before
  pushing it, list the open PRs whose base is this branch. After pushing, rebase each one
  onto the rewritten branch (`git rebase --onto <branch> <old-tip> <child>`) and
  force-push it with `--force-with-lease`, so it shows only its own commits and diff. A
  child branch you did not create is its author's to rebase: tell them instead.

### Protected branches (read before any git write)

**`main` is protected. Never write to it.** Do not commit, amend, rebase, force-push, or
otherwise rewrite `main` — including its history or any commit reachable from it. `main` holds
production releases and is changed only through the project's release process, never by an agent.

- **`main` means `main`.** If a request says "main" but the context points at the integration
  branch, do not assume — `develop` is the integration branch where day-to-day work lands.
- **Always confirm before any branch-level git write**, regardless of which branch is named, and
  **especially** before anything touching `main` or rewriting shared history (`develop`, release
  branches). State the exact branch, the exact operation, and the blast radius, and wait for
  explicit approval. When in doubt, ask — a wrong guess about the target branch is hard to undo.

### Issue and PR templates (hard rules)

- Use `.github/PULL_REQUEST_TEMPLATE.md` and the issue forms in `.github/ISSUE_TEMPLATE/`
  exactly as provided: do not add, remove, or reorder sections; do not delete or alter
  hidden HTML comments or the maintainer-only blocks. **Automated checks and flows validate
  submissions against the actual templates exactly** — a non-conforming issue or PR will be
  rejected.
- Write acceptance criteria in Gherkin language (Given / When / Then), one scenario per
  bullet.
- **The PR checklist item "I as a human confirm all changes were reviewed prior to opening
  this PR" is a human-only attestation. Agents must NEVER tick it** — it exists precisely to
  record an explicit human intervention. Leave it unticked; only the human author checks it.
- **Agent reviewers must verify PR conformance before approving, commenting, or ticking.**
  Re-read the current `.github/PULL_REQUEST_TEMPLATE.md` on the branch (the source of truth,
  not memory), confirm the PR **title** is a valid Conventional Commit subject, and confirm
  the PR **body** matches the template exactly — every section present and in order, none
  added, removed, or reordered, hidden comments intact. If the title or body deviates, **flag
  the specific deviation as a PR comment** and leave the agent-reviewer box unticked.
- **Review comments follow `audit-writer-change`'s comment contract.** State one concrete
  problem, why it matters, the proposed root-cause technical fix (pseudocode where useful),
  and observable acceptance criteria/checklist. Map to OWASP or WCAG when genuinely applicable.
- **The PR checklist item "Agent reviewer: I re-read `.github/PULL_REQUEST_TEMPLATE.md` and
  confirm this PR's title and description conform to it exactly" is the one attestation agents
  DO tick** — but only after actually performing that verification, and only when nothing was
  flagged. It is the reviewer counterpart to the human-only item and must never be conflated
  with it.
- Always open PRs as **Draft**; a maintainer marks them ready for review.

### PR body content

Each section carries one kind of fact. Write only what a reviewer cannot get from the
diff, the checks panel or another section; a PR body is read long after it was written.

- **Summary and Changes:** behaviour and the reason for it, not how the work was done.
- **Commits:** the current `git log <base>..HEAD --oneline`, where `<base>` is the PR's
  actual base branch. The template's comment names `develop`, the usual base; a stacked
  PR uses its parent's branch instead. Update the list with every push.
- **Testing Steps:** actions a reviewer takes. No results or counts.
- **Checklist:** the only place that attests gates, TDD and repository rules. Tick the
  gates item once CI's full run passes on the PR's head; the targeted local runs above do
  not attest it on their own.
- **Additional Comments:** optional. Reviewer context found nowhere else: stack order, a
  decision the reviewer must make, a mismatch with a linked issue. Otherwise leave it empty.

Never write these in a PR body:

- gate results, test or file counts, or coverage figures;
- CI or job status, or any claim true only when written ("the e2e job is still running");
- self-attestation or negative claims ("no floors were lowered", "no new library is
  needed", "reproduced before the fix"); the checklist, diff and CI are the evidence;
- how the work was done: amends, folded commits, commit counts, agent process;
- the state of other issues or PRs; comment on them instead;
- known limitations or follow-ups; open an issue, and the cross-reference links it. A
  limitation that is an unfixed security weakness is the exception: never describe it in a
  PR, a public issue or a commit message. Report it privately: a draft GitHub security
  advisory on this repository, or directly to a maintainer when you cannot create one.
  Say only that a private report exists.

### Review threads

- Reply only after CI passes on the commit that fixes the finding: push, wait for green,
  then reply and resolve. Never reply to or resolve a thread while that CI is pending or red.
- A finding about the PR title or body alone has no fixing commit. Correct the title or
  body, re-read it against `.github/PULL_REQUEST_TEMPLATE.md`, then reply and resolve.
- One reply per thread: the fixing commit, the root cause and the test that proves it.
- A finding you will not fix gets one reply giving the reason, and stays unresolved.
- Before working from a PR's comments, list the open PRs whose base is that PR's branch: a
  stacked PR may already hold the fix.

## Specification (read before changing behaviour)

[`docs/technical-specification.md`](./docs/technical-specification.md) is the source-of-truth
feature spec, derived from the test suite. Any change that adds, removes, or alters
user-facing behaviour must update the relevant spec section **in the same PR** — the same way
it ships with a test and a help update.

- **Keep it in sync with the tests.** The spec describes flows the e2e/unit suites assert;
  when you change what the tests assert, change the matching spec section so the two never
  disagree. Treat a spec that no longer matches the tests as a bug, not stale prose.
- **Keep the metadata current.** Update the version, feature list, and described flows so they
  reflect reality (e.g. the spec's version string should track `package.json`, not lag it).
- **Scope.** Update the sections your change touches; don't rewrite unrelated areas. If a
  change has no user-facing behaviour, no spec update is needed — say so in the PR.

## Help content (read before adding or changing features)

The in-app **Help Center** (`/help`) is end-user documentation that lives beside the
code. User-facing behaviour changes ship with a help update, the same way they ship with
a test. When planning a feature, identify which help article(s) it adds or changes; when
implementing, update them in the same PR.

- **Author/edit** prose in `src/features/help/content/en/<slug>.md` (plain markdown; the first
  `#` line is the article title). Add translations later as
  `src/features/help/content/<locale>/<slug>.md`; missing locales fall back to English.
- **Register** metadata in `src/features/help/registry.ts`: `category`, `keywords`,
  `featureArea`, and an optional `tourId`.
- **Enforcement:** `src/features/help/registry.test.ts` fails if any `featureArea` or guided
  tour lacks an article, or a registered slug has no English body. Treat a red coverage
  test as a missing doc, not a test to weaken.
- **Reviewers** should check that feature PRs include the corresponding help change.
- **Structure and writing rules** live in `build-writer-ui`; use its Help article structure
  for English authoring and `audit-writer-change` for review. Keep this bootstrap focused on
  the shipping requirement rather than duplicating the prose rules here.

## Key commands

```bash
npm run dev              # Vite dev server
npm run typecheck        # tsc --noEmit
npm run lint             # ESLint
npm run lint:fix         # ESLint with auto-fix
npx eslint <file> --max-warnings=0  # targeted lint check
npm run test:run         # Vitest (once)
npm run test:e2e         # Playwright e2e
npm run test:e2e:coverage  # e2e + ratchet check
npm run commit           # Commitizen prompt
```
