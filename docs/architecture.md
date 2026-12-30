# Architecture

> Covers the collaborative-editing and encrypted-cloud architecture used as this work's basis.
> Update it whenever structural decisions change.

---

## 1. Application boot and route structure

### Source layout

Both entry points import [App](../src/app/App.tsx). The `@/` alias resolves from
`src/` in the web app, desktop UI, tests and Storybook.

| Folder | Responsibility |
| --- | --- |
| [app](../src/app/) | Startup, routes, screens, layout, navigation, providers, fonts, styling, localisation and shortcuts |
| [features](../src/features/) | Product UI, hooks, data and operations grouped by feature |
| [core](../src/core/) | Database, collaboration, sync, cloud, state, profile, storage, PWA, configuration and logging |
| [editor](../src/editor/) | Lexical facade, plugins, commands, nodes, serialisation, theme and word counting |
| [shared](../src/shared/) | Writer-specific components, hooks, utilities, constants, declarations and test helpers |

The [layout test](../src/shared/testing/sourceLayout.test.ts) allows these five folders and
two files at the source root, `main.tsx` and `vite-env.d.ts`. The design system has its
own [Writer UI repository](https://github.com/DopaMindLabs/writer-ui).
Run `npm ci` at the repository root to install Writer and its local packages together.

### Feature entry points

Import another feature through `@/features/<name>` or a named public entry point.
The [import rule](../scripts/featureImports.mjs) checks imports, re-exports and lazy
imports. A feature can use its own internal modules. Production helpers in `shared/`
stay independent of features. Test fixtures can use public feature exports.

| Area | Where changes belong |
| --- | --- |
| Media and notebooks | `media-library` owns selection and browsing. `pdf-reader` owns viewing, marks and the annotation contract tests. `notebook` owns page controls and the local [storage adapter](../src/features/notebook/adapters/index.ts). |
| Brain Space and templates | `brain-space` owns the canvas, drawer, connections and note types. `templates` owns the picker. Both the picker and the database seed use the [template registry](../src/features/templates/data/index.ts). |
| Library structure | `spaces` owns space operations. `documents/queries` exposes live document and section queries. `documents/services` exposes the [document write path](../src/features/documents/repositories/docRepository.ts). `sections/services` handles section changes. |
| Inspector and history | `document-inspector` owns the panel and controls. `revisions` owns version history. `backups/archive` provides archive operations to folder sync without loading backup screens. |
| Editing and reading | The [Write](../src/app/screens/space/WriteScreen.tsx), [Read](../src/app/screens/space/ReadScreen.tsx) and [Split](../src/app/screens/space/SplitScreen.tsx) routes use the same [writing surface](../src/features/writing/components/WriteSurface.tsx). `reading` owns the read-only inspector. `split-view` supplies the lazy media pane. Focus redirects to Write with `?focus=1`. |

The [citations feature](../src/features/citations/index.ts) exports `CitationsPane` and
`CitationsSidePanel`. Screens import them through `@/features/citations`. The app owns the
[route](../src/app/screens/space/CitationsScreen.tsx) and navigation. The feature owns the full
and compact views, the drawer, queries, persistence and BibTeX conversion.

The hooks subscribe to encrypted live queries and coordinate user interactions.
[`citationQueries.ts`](../src/features/citations/repositories/citationQueries.ts) reads the
space's rows before matching encrypted fields or sorting an export.
[`citationRepository.ts`](../src/features/citations/repositories/citationRepository.ts)
owns writes, duplicate checks and replication metadata. [BibTeX conversion](../src/features/citations/utils/bibtex.ts)
works on citation fields without accessing the database or the current user.

The [device pairing feature](../src/features/device-pairing/index.ts) exports only
`PairDeviceDialog`. The Device sync tab opens it for both initial pairing and reconnection.
The [scanner service](../src/features/device-pairing/services/createAppQrScanner.ts) supplies the
bundled WASM reader to `writer-qr/scan` so scanning works offline. Writer Sync owns
the session. The dialog uses `writer-sync/pairing` and the existing Writer integration
for signalling and connection hand-off.

The [help feature](../src/features/help/index.ts) serves the [Help screen](../src/app/screens/global/HelpScreen.tsx)
and the global Quick Help palette. The [loader](../src/features/help/content.ts) reads
`./content/<locale>/<slug>.md` and falls back to English for missing translations.
The app owns the routes, language preference and keyboard shortcuts.

The [onboarding feature](../src/features/onboarding/index.ts) supplies guided tours to screens
and Quick Settings. Tour IDs connect the steps to help articles and saved progress in
`lipsum-tours`. The app owns the triggers and the translated tour text.

The [global](../src/features/settings/global.ts) and [space](../src/features/settings/space.ts)
settings entry points export the controls each screen needs. The screens in `app/`
own the URLs and tab selection. [Shared settings controls](../src/features/settings/index.ts)
are available to navigation and the inspector. The [sync helpers](../src/features/settings/sync.ts)
have no UI imports, so folder sync can handle cancellation without importing the tab
that calls it. The Device sync tab owns the trusted device list and opens the pairing dialog.

Keep PDF processing behind the media routes. The sidebar imports note and notebook
queries separately from the canvas and page viewer. Brain Space can read a media
item through `@/features/media-library/items` without loading PDF.js. The library
and reader load their own entry points on demand.

### Application entries and boot sequence

The web entry (`src/main.tsx`) supplies service worker registration and uses
the default Writer Sync configuration. The [macOS application](../desktop/README.md)
builds from `desktop/ui/main.tsx` with an empty provider list. It owns its
Tauri window, embedded assets and permissions. Shared modules import neither
application entry.

1. `App` creates one coordinator from the selected configuration.
2. `useAppBoot` runs the optional web registration, requests storage
   persistence and starts `startWriterSync`.
3. Both applications restore device keys and the logical clock. Durable
   providers start their sessions. The default durable provider enables frame
   ingestion. Peer updates start only when the configured peer provider offers
   realtime transport. Journal compaction runs in the background.
4. Development and test builds apply their boot parameters. Once ready, the
   app mounts its theme, accessibility preferences, `WriterSyncProvider`,
   folder sync scheduler and router. A boot failure shows `BootErrorScreen`.
5. The provider publishes the same coordinator to the UI and only creates a
   peer catch-up session for a configured peer transport. Unmounting stops the
   sessions owned by the application.

### PWA shell and update policy

The web app ships as an installable PWA (`vite-plugin-pwa`, Workbox `generateSW`).
The service worker precaches the entire build — the data layer is already
local-first in IndexedDB, so a cached shell is all offline needs — with no
runtime caching rules: Dexie Cloud fetch/websocket traffic always passes
through to the network. Updates use `registerType: 'prompt'`: a waiting worker
is **never** activated silently, because same-origin tabs collaborating over
`BroadcastChannel` would end up on mixed chunk versions mid-session and lazy
chunks of the old build would vanish from the precache. Instead
`onNeedRefresh` raises the `pwaUpdateState` signal (`src/core/pwa/pwaUpdateState.ts`,
same observable shape as `keyMismatchState`), `<PwaUpdateBanner>` in
`RootLayout` offers a reload, and only that action activates the worker — per
tab; other tabs keep the old build until they too reload, which the stable CRDT
update format (`formatVersion: 1`) tolerates. Relative `start_url`/`scope` let
one config serve both deploy bases (`/writer/` on GitHub Pages, `/` on Vercel).

### Routes (`src/app/routes/routes.ts`)

| Path | Screen | Component |
|---|---|---|
| `/` | Home | `HomeScreen` |
| `/about` | About | `AboutScreen` |
| `/settings` | Settings | `SettingsScreen` |
| `/new` | Templates | `TemplatesScreen` |
| `/s/:spaceId` | Space write | `WriteScreen` |
| `/s/:spaceId/settings` | Space settings | `SpaceSettingsScreen` |
| `/s/:spaceId/d/:docId` | Document write | `WriteScreen` |
| `/s/:spaceId/d/:docId/focus` | Focus mode | `FocusScreen` |
| `/s/:spaceId/d/:docId/read` | Read mode | `ReadScreen` |
| `/s/:spaceId/d/:docId/split` | Split view | `SplitScreen` |
| `/s/:spaceId/brain-space` | Brain Space | `BrainSpaceScreen` |
| `/s/:spaceId/library` | Media library | `MediaLibraryScreen` |
| `/s/:spaceId/library/:mediaId` | Media viewer | `MediaViewerScreen` |
| `/s/:spaceId/citations` | Citations | `CitationsScreen` |
| `/s/:spaceId/notebooks/:notebookId` | Notebook | `WriterNotebookScreen` |
| `/help` | Help | `HelpScreen` |
| `/help/:slug` | Help article | `HelpScreen` |

Router is hash-based by default; set `VITE_ROUTER=browser` for path-based (used in
production preview deployments).

---

## 2. Module layers and dependency direction

The app composes routes and providers. A feature owns its UI and the operations
behind it. Core services can consume narrow feature entry points where they need
domain behaviour. Database seeding uses the template registry and document services.
Reconciliation uses document and revision services. Schema references to document
status are type-only.

The [app provider](../src/app/providers/WriterSyncProvider.tsx) shares the coordinator
created at startup. [Coordination](../src/core/sync/coordination/), [reconciliation](../src/core/sync/reconciliation/),
[metadata](../src/core/sync/metadata/), [materialisation](../src/core/sync/materialisation/)
and [adapters](../src/core/sync/adapters/) are Writer's responsibilities.
The engine stays in [writer-sync](../packages/writer-sync/).

**Invariants**

- `src/core/collaboration/types.ts` imports **nothing** from `yjs` — it is the engine-agnostic seam.
- `writer-sync/core` is the provider-neutral sync seam — it imports nothing
  from `src/core/cloud/**`, `dexie-cloud-addon`, or `yjs`.
- Components and hooks reach sync behaviour through the `SyncProvider` capability adapter
  (`useSyncCapability`). The facade hides the
  `db.cloud` subsystem's complexity but not its identity — it exposes Dexie-Cloud-shaped
  types — so UI written against it is UI coupled to one backend.
- The database builder configures the addon once. `src/core/cloud/cloudClient.ts` owns
  access to the running `db.cloud` API for the Dexie Cloud adapter.
- `src/features/documents/repositories/docRepository.ts` is the single write path for the `docs` table.
- [`@dopamindlabs/writer-ui`](https://github.com/DopaMindLabs/writer-ui) owns shared React components,
  icons, launcher artwork, themes and styling helpers. It includes the split layout, inspector rail,
  formatting toolbar, sidebar fields, menus, reader controls and settings fields. Import each through
  its public subpath. npm installs and builds the pinned Git revision. Writer loads
  `@dopamindlabs/writer-ui/tailwind.css` to compile the shared classes with its own.
  Writer supplies translated labels, destinations, editor commands, theme selection, fonts, the
  QR encoder and the offline scanner. Its stores own the active section and saved divider position.
  The library has no imports from the app.
- `packages/writer-notebook` is the reusable Notebook domain/browser package. It does not import
  Writer, React, Dexie, Lexical, Yjs or `writer-sync`; `src/features/notebook/adapters/` is the
  host composition boundary that adds space scope, Dexie transactions and replication metadata.
- Notebook vector assets cross the rendering boundary only as the validated safe-vector data
  model. Application code constructs its own SVG elements; stored/uploaded SVG markup is never a
  renderable persistence format.
- PenEcho integration is an image interchange boundary, not a package dependency: validated
  safe-vector data may be serialised to application-generated `image/svg+xml` for the DopaMind
  PenEcho fork's normal image import path. A direct programmatic bridge belongs in that fork.
- `src/editor/Editor.tsx` is the public boundary for the editor subsystem;
  `WriteSurface.tsx` is its **sole production importer and direct caller**.
- The above are enforced architectural boundaries. Many screens and components import
  `db` and schema types from `src/core/database/` directly for reads — this is accepted practice.
  The enforced write boundary is `src/features/documents/repositories/docRepository.ts`; the enforced sync boundary
  for UI is the `SyncProvider` capability layer, and `src/core/cloud/cloudClient.ts` is the
  enforced boundary onto `db.cloud`. Migrating the remaining direct facade importers
  (device registry, sign-in/out) is tracked work — do not add new ones.
- `src/core/sync/reconciliation/` holds **local** CRDT ↔ row-body reconciliation, including the
  mount gate every editor open passes through. It is deliberately *not* a `SyncProvider`
  capability: it must run with zero providers configured (a page closed inside the autosave
  debounce diverges on a purely local device too). The cloud sweep in
  `src/core/cloud/reconcile.ts` builds on it, never the reverse.

---

## 3. Same-browser collaborative editing (Yjs / BroadcastChannel)

The editor is [Lexical](https://lexical.dev/) with `@lexical/yjs`'s `CollaborationPlugin`.
Every document has a per-tab `YjsProvider` that:

1. Loads the full CRDT update log from `docUpdates` (via `collabStore.loadAll`).
2. Opens a `BroadcastChannelTransport` keyed on `docId` — all tabs in the same browser
   origin share it, giving instant cross-tab presence and update propagation.
3. Sends the y-protocols sync handshake to any peer that is already listening.
4. On each local edit (Yjs `update` event), persists the delta to `docUpdates` and relays it
   to the transport — unless the origin is `sharesStore` (another same-browser tab), in which
   case it relays but skips the redundant persist.
5. Emits the serialised Lexical state as `docs.body` on a ~600 ms debounce (the **dual-write**
   that keeps the read model in step).

`PresenceState` (cursor label, hue, `authorId`, `tabId`) rides the y-protocols awareness
channel over the same transport.

The `ProviderFactory` is built once by `useCollab` (returns `undefined` until the profile
row exists) and passed to `<Editor>` / `<EditorFacade>`. A stable factory is critical —
a fresh instance would remount the entire `CollaborationPlugin`.

### Collaboration call chain

```
useCollab()
  ├── useProfile()              — reads profile row from DB
  └── makeProviderFactory(collabStore, profile, tabId)
        └── (id, yjsDocMap) =>
              createYjsProvider({
                docId: id,
                ydoc,
                store: collabStore,
                transports: [createBroadcastChannelTransport(id)],
                local: toPresence(profile, tabId),
              })
```

---

## 4. Data stores and the CRDT / read-model distinction

### Critical distinction: `docUpdates` vs `docs.body`

| | `docUpdates` | `docs.body` |
|---|---|---|
| **Nature** | Append-only CRDT update log (`DocUpdate[]`, tagged `engine: 'yjs'`, `formatVersion: 1`) | Serialised Lexical JSON string — the **read model** |
| **Written by** | `YjsProvider` (`collabStore.append`) on every edit delta | Editor autosave debounce (`updateDocBody`) |
| **Authoritative for** | Live editing state; what the mounted editor renders | Display outside the editor (read mode, search, revisions, reconciliation snapshots) |
| **Syncs via cloud** | **No** — `docUpdates` is an `UNSYNCED` table; CRDT history is per-device | **Yes** — `docs` syncs field-encrypted |
| **Lost on sign-out** | Yes — the cloud addon clears all tables on logout | Restored on next pull |

The editor always renders from the Y.Doc rebuilt from `docUpdates`. `docs.body` is never
read back into a mounted editor during normal operation — the reconciler handles the cross-device
case (§5).

### Whole-document last-writer-wins (LWW) cross-device reconciliation

Because `docUpdates` does not sync, a body pulled from another device via Dexie Cloud sits
in `docs.body` while the local Y.Doc reflects a different (possibly older) CRDT lineage.
After each transition out of the `pulling` sync phase, `startCloudReconciler` runs
`reconcilePulledDocs`:

1. **Snapshot** the local CRDT (`serializeDocSnapshot`) — the inverse of the seed.
2. **Compare** to `docs.body`. Equal → locally-authored, skip.
3. **Empty log** → CRDT was wiped (e.g. sign-out cleared `docUpdates`). Reseed from body
   without creating a spurious revision.
4. **Autosave lag** → flush the mounted editor (`EditorHandle.flush()`). If the flush wrote
   pending edits, the divergence was lag, not a remote pull — leave the editor untouched.
5. **Genuine divergence** → write a `'pre-sync'` revision of the local (losing) side, then
   call `EditorHandle.restoreBody` (mounted) or reseed (unmounted).

Lossless CRDT-level merge across devices is a recorded open decision for a future stage.

---

## 5. Dexie schema and the encryption invariants

### `LoremDB` tables (`src/core/database/LoremDB.ts`, `src/core/database/stores.ts`)

| Table | Key | Role | Syncs? | Encrypted? |
|---|---|---|---|---|
| `spaces` | `id` | Writing project | Yes | Yes |
| `sections` | `id` | Hierarchical doc groups | Yes | Yes |
| `docs` | `id` | Document row + `body` read model | Yes | Yes |
| `docUpdates` | `++id` | CRDT update log | **No** | No |
| `notes` | `id` | Brain Space cards | Yes | Yes |
| `noteAttachments` | `id` | Note image blobs | Yes | Yes |
| `writerNotebooks` | `id` | Space-scoped notebook metadata | Yes | Yes |
| `writerNotebookPages` | `id` | Ordered notebook pages | Yes | Yes |
| `writerNotebookAssets` | `id` | Prepared source, thumbnail and safe-vector blobs | Yes | Yes |
| `annotations` | `id` | Inline annotations | Yes | Yes |
| `citations` | `id` | BibTeX references | Yes | Yes |
| `connections` | `id` | Note–note edges | Yes | Yes |
| `revisions` | `id` | Version history | Yes | Yes |
| `palettes` | `id` | Highlight colours | Yes | Yes |
| `backups` | `id` | Space archive blobs | **No** | No |
| `settings` | `key` | Global user prefs | **No** | No |
| `meta` | `key` | Internal markers (CRDT seed keys, …) | **No** | No |
| `syncs` | `id` | Folder-sync history | **No** | No |
| `syncConfigs` | `spaceId` | Folder-sync intervals | **No** | No |
| `docInspectorConfigs` | `spaceId` | Inspector toggle state | **No** | No |
| `cloudCrypto` | `id` | Passphrase-wrapped escrow (cloud only) | **Yes** | (is the envelope) |
| `syncScopeRebindings` | `requestId` | Durable receipts for completed scope moves | **No** | No |
| `syncPendingHistory` | `operationId` | Unverified history a standing deletion settles, kept while it stands | **No** | No |

**Schema invariant:** `STORES` in `src/core/database/stores.ts` is the single source of truth for
index definitions. `tableRules.ts` derives which fields stay plaintext from it — a field
is plaintext iff it is the primary key, an indexed field, a cloud-reserved field
(`realmId`, `owner`), provider-neutral routing metadata (`accessScopeId`, `mutationId`,
`logicalUpdatedAt` — a provider must route, deduplicate and order without a content
key), or the `$lipsumCipher` envelope itself. Attribution (`createdBy`, `updatedBy`)
is sealed content. `LoremDB` declares a **single** Dexie version and new tables are added
to `STORES` under it — see [AGENTS.md § "Database schema versions"](../AGENTS.md).

**Encryption invariant:** The `createEncryptionMiddleware` middleware sits above the Dexie
Cloud addon (`level: 10`). Writes are sealed **before** they reach the sync push queue;
reads are opened after. `KeyProvider.current() === null` means no key — the middleware
passes rows through unchanged (keyless pass-through). A `KeylessSignInBlockedError` blocks
sign-in until existing plaintext rows are sealed first (§5.2 of `cloud-sync-beta.md`).

**Table policy:** `src/core/sync/metadata/writerTablePolicy.ts` is the single authoritative
classification of every table — replication (`synced-content` / `provider-control` /
`local-only`), encryption (`row-envelope` / `already-wrapped` / `plaintext-control` /
`none`), scope kind (`space` / `document` / `account` / `local`) and whether mutations
enter the operation journal. The previously independent lists all derive from it:
`SYNCED_TABLES` (row-envelope tables, in `tableRules.ts`), `UNSYNCED` (local-only tables,
in `buildDb.ts`) and the realm fan-out sets (`spaceRealm.ts`). `cloudCrypto` is classified
`already-wrapped` — it is the passphrase-wrapped escrow envelope and must not be
re-encrypted by the row middleware; it syncs via the Dexie Cloud addon's own mechanism.
Adding a table without classifying it fails `writerTablePolicy.test.ts`.

**Sticky schema:** Once a device builds the cloud-enabled DB, `buildDb` keeps using it even
if the flag is switched off (guarded by `wasCloudProvisioned()`). The Dexie Cloud addon
raises the *native* IndexedDB version — the app's own *declared* version stays at 1 — so
downgrading the schema would drop stores.

---

## 6. Encrypted Dexie Cloud beta

Both gates must be on for the **initial** cloud build:
1. **Build gate** — `VITE_DEXIE_CLOUD_URL` set to a valid `https://` URL.
2. **Device gate** — `?cloud-sync=on` URL param (persisted to `localStorage`).

`buildDb` logic: `cloud = hasCloudEnv() && (readCloudFlag() || wasCloudProvisioned())`.

**Sticky schema:** once a device has provisioned the cloud DB (marked via
`wasCloudProvisioned()`), `buildDb` continues building the cloud-enabled `LoremDB` as
long as the env var is still present — even if the device gate flag is turned off. Opting
out hides the cloud UI but does not change the schema or drop local data. If the env var
is removed, the plain local DB is used (the provisioned marker is ignored without the env).

Before any device is provisioned, with either gate off, zero cloud code paths execute.

Key model (abbreviated — full detail in `docs/cloud-sync-beta.md`):

```
32-byte root secret (CSPRNG)
  ├── HKDF → AES-256-GCM content key (non-extractable CryptoKey)
  ├── HKDF → 16-byte fingerprint (key identity tag, public)
  └── PBKDF2 (passphrase, ≥ 800 000 iter) → KEK → AES-256-GCM wrap → escrow
```

The escrow is held on-device until sign-in confirms the account has no escrow, then
published as the single `cloudCrypto['v1']` row via an **add-only** path (never
overwrites a differing fingerprint).

### Writer Sync foundation (provider-neutral engine)

The sync layer is provider-, transport- and pairing-method-agnostic. Its layers, from
neutral core to Writer wiring:

```
packages/writer-sync/src/core/        provider contracts, coordinator, selection policy, ids,
                                     logical clock, entity metadata, transport seam
packages/writer-sync/src/crypto/      ScopeKeyResolver, DeviceKeyVault contract, payload crypto
packages/writer-sync/src/operations/  operation header/frame, strict codec, convergence, ports
src/core/sync/materialisation/        Writer factory/materialiser/journal + ingestion
src/core/sync/                       Writer table policy, configuration, boot and context
src/app/providers/                   React provider for the shared coordinator
src/core/cloud/                      the Dexie Cloud adapter (realms, members, escrow, facade)
```

- **Zero/one/many providers.** The coordinator honours only configuration
  (`writerSyncConfiguration.ts` names Writer's providers and default); registration
  order carries no authority, and one `AccessScopeId` may bind to zero, one or several
  provider-specific scopes (`SyncProviderBinding`, `resolveBindings`).
- **One logical operation, encrypted once.** A mutation becomes an
  `EncryptedSyncFrame`: a plaintext routing header (operation id, scope, entity, kind,
  device id, hybrid logical time, key id/epoch, payload hash) around an AES-GCM
  payload whose AAD binds the header. Every provider transports the identical
  immutable bytes; `syncOperations` is the append-only journal.
- **Idempotent materialisation.** A receiver records the operation id in `syncInbox`
  in the same transaction as materialising it, so a frame arriving through two
  providers applies once; conflicts converge by hybrid logical time then device id;
  deletes tombstone (`syncTombstones`) and stale puts cannot resurrect.
- **One outbound chokepoint.** Framing is a DBCore middleware
  (`createOperationJournalMiddleware.ts`, level 20 — above row encryption at level 10), so
  every synced-content write emits its frame in the same transaction as the domain
  mutation and no call site can forget to. Framing completes *before* the mutation is
  delegated downward: Dexie's transaction lives in its own promise zone and its
  `waitFor` keep-alive only spins for the outermost wait, so crypto after a nested
  seal would both lose the zone and outlive the keep-alive. Materialisation, keyless
  writes (backfilled by the unlock re-seal), addon-internal transactions and
  `Table.clear()` are deliberately not journalled.
- **Scope binds through the adapter, not the row.** A provider realm is bound to the
  scope's frames plus a `syncProviderBindings` record. Access-scope rebinding
  (`rescopeFrames.ts`) moves current saved rows and retained deletions. A current row
  is withdrawn from the source by a signed delete and put in the destination by a
  later signed operation with matching payload metadata, so a device that reads only
  the source drops it; a retained deletion gets one fresh delete in the destination.
  No tombstone holds the withdrawal, so compaction keeps it, once admitted, until
  every peer holds it, and a rebuild of the source scope serves it to a peer back
  after the window.
  A row stored in the source scope that the encryption middleware cannot open blocks
  the move, even when a key resolves for it. A move prepares one entity at a time and
  refuses, before reading any content, to carry more than `MAX_ATTACHMENT_BYTES` of
  attachments in total. Compacted journal history never supplies content. Original frames stay
  immutable, and attachment chunks are resealed for the destination; the chunk store
  holds only an attachment's latest ciphertext, so the retained source put settles as
  superseded without it. Retained
  history passes signature, table-policy and clock checks, or matches an inbox entry
  from when it was accepted and still verifies against its author's recorded key,
  even if that author was revoked since; unresolved newer or tied
  operations block the move. Local `syncScopeRebindings` receipts keyed by explicit
  request ids prevent retries from replaying a completed move, even after compaction
  or a subsequent move back. The transaction rechecks saved state, journal/inbox,
  trust and receipt, then commits rows, tombstones, frames, chunks, inbox entries and
  receipt atomically. A concurrent change aborts the prepared batch. The helper has
  no production caller yet.
- **Domain vs adapter metadata.** Domain rows carry only provider-neutral metadata
  (`accessScopeId`, `createdBy`, `updatedBy`, `mutationId`, `logicalUpdatedAt`);
  `realmId`/`owner` exist only on the adapter's persisted row type
  (`src/core/cloud/dexieRow.ts`) and inside `src/core/cloud/`.
- **Package boundary.** The engine lives in `packages/writer-sync` and is consumed
  only through its three public subpaths — `writer-sync/core`, `writer-sync/crypto`,
  `writer-sync/operations`. It never imports from Writer: no `@/` alias, no React,
  Dexie, Yjs or Lexical, no `node:` builtin, and no wildcard re-exports. Those rules
  are tests (`packages/writer-sync/test/packageBoundary.test.ts`), and a fixture
  consumer (`test/consumer.test.ts`) proves the ports suffice without the app.
  Everything Writer-specific — table policy, materialisation, configuration, boot and
  React context — stays in `src/core/sync/`.

---

## 7. Local/folder sync distinction

Folder sync (`src/core/sync/folder-sync/`, [SyncScheduler](../src/core/sync/scheduling/SyncScheduler.tsx)) is an entirely separate mechanism from
Dexie Cloud sync:

| | Folder sync | Cloud (Dexie Cloud) |
|---|---|---|
| Transport | File System Access API (local disk) | HTTPS/WebSocket to Dexie Cloud |
| Scope | Per-space versioned ZIP archives to a chosen folder | Full content replication across devices |
| Output | `latest.zip` (always overwritten) + timestamped archive; each ZIP includes Markdown projection + per-record JSON (`records/`) + manifest | — |
| Trigger | Scheduled interval per space + manual | Continuous once signed in |
| Encryption | No | Yes (field-level AES-256-GCM) |
| Tables | Space content only (no cloud-only tables) | Syncs all `SYNCED_TABLES` |

---

## 8. Save and load flows

### Save (write path)

Two independent writes on each edit — **immediate CRDT write** and **debounced
read-model write**:

```
User edits in LexicalEditor
  → Yjs update event (immediate)
    → YjsProvider.persistAndRelayUpdate()
        → collabStore.append(docId, delta)           [docUpdates row — CRDT log]
        → BroadcastChannelTransport.send(delta)      [other tabs]

  → Lexical registerUpdateListener in AutosavePlugin (debounced ~600 ms)
    → AutosavePlugin.flushPendingSave()
      → EditorPlugins (hosts AutosavePlugin; receives onChange from WriteSurface)
        → WriteSurface.handleChange(serialized)
          → updateDocBody(docId, serialized)         [docs.body — read model]
              → db.docs.update(docId, { body, wordCount, updatedAt })
```

The CRDT append starts immediately; the read-model body write arrives
independently ~600 ms later (or on unmount/flush).

### Load (read path)

```
Route mounts WriteScreen / ReadScreen / SplitScreen
  (FocusScreen redirects to Write with ?focus=1)
  → useCollab() → CollabConfig (providerFactory, username, cursorColor)
  → useDocCrdtReady(docId, editorKey) waits for the document's reconciliation queue
      → repeat when the mode changes or another tab signals a restore
      → read the body, local baseline and update log in one read-only transaction
      → compare the snapshot outside the transaction and reconcile any differences
  → <EditorFacade> mounts with providerFactory and the reconciled body as its save baseline
      → CollaborationPlugin calls providerFactory(docId, yjsDocMap)
        → createYjsProvider(...)
          → collabStore.loadAll(docId)              [reads all docUpdates]
          → Y.applyUpdate(ydoc, mergedUpdates)      [rebuilds Y.Doc]
          → transport.send(syncRequest)             [handshake with other tabs]
          → setTimeout(markSynced, 300)             [solo fallback]
```

---

## 9. Canonical public boundaries

| Symbol / File | Role | Consumers |
|---|---|---|
| `writer-sync/core` (`packages/writer-sync/src/core/providers.types.ts`) | The capability vocabulary: `SyncProvider` with optional `frameSync` / `realtime` / `discovery` / `accessControl` / `keyDelivery`, plus `SyncProviderBinding`. Backend-neutral; imports nothing from the cloud subsystem | `createSyncCoordinator`, provider adapters |
| `src/core/sync/coordination/syncCoordinatorContext.ts` | How UI reaches sync: `useSyncCapability(name)` resolves one capability from the coordinator, or reports its absence | Cloud settings components, boot |
| `src/core/sync/coordination/createWriterSyncCoordinator.ts` | Composition root — the only module that knows both the coordinator and the concrete providers | `App.tsx` |
| `src/core/cloud/createDexieCloudProvider.ts` | Dexie Cloud as a `SyncProvider`; maps the addon's seven sync phases and its escrow union onto the neutral vocabulary | The composition root |
| `src/core/cloud/cloudClient.ts` | Runtime access to `db.cloud`; an implementation detail of the adapter, **not** a UI import | `createDexieCloudProvider.ts`, cloud subsystem internals |
| `src/core/sync/reconciliation/index.ts` | Local CRDT ↔ row-body reconciliation: `reconcileDocForMount` (the mount gate, runs with or without any provider) and the shared `applyPulledBody` primitive | `useDocCrdtReady`, `src/core/cloud/reconcile.ts` |
| `src/features/documents/repositories/docRepository.ts` | Single write path for `docs` table (`createDoc`, `updateDocBody`, `renameDoc`, `seedDocCrdt`, …) | Hooks, import/restore flows |
| `src/core/collaboration/types.ts` | Engine-agnostic interfaces (`SyncTransport`, `CollabStore`, `PresenceState`) — imports nothing from `yjs` | `YjsProvider`, `DexieCollabStore`, `BroadcastChannelTransport` |
| `src/editor/Editor.tsx` | Public boundary for the editor: accepts `EditorProps` (`docId`, `providerFactory`, `mode`, `onChange`, …) and renders `<LexicalEditor>` | `WriteSurface.tsx` is the **sole direct importer**; `Write`, `Read`, `Split` screens use it via `WriteSurface`; `FocusScreen` redirects to the Write route with `?focus=1` |

---

## 10. Testing map

| Layer | Test type | Files |
|---|---|---|
| CRDT / collab | Unit (Vitest) | `src/core/collaboration/**/*.test.ts` |
| DB / schema | Unit | `src/core/database/**/*.test.ts` |
| Cloud crypto | Unit — P1–P6 middleware spike | `src/core/cloud/crypto/createEncryptionMiddleware.test.ts` |
| Local reconcile | Unit | `src/core/sync/reconciliation/*.test.ts` |
| Cloud reconcile | Unit | `src/core/cloud/reconcile.test.ts`, `escrowReconcile.test.ts` |
| Editor | Unit | `src/editor/**/*.test.{ts,tsx}` |
| Hooks | Unit | `src/{features,core}/**/hooks/*.test.{ts,tsx}`, `src/shared/hooks/*.test.{ts,tsx}` |
| Stores | Unit | `src/core/state/**/*.test.ts` |
| UI primitives | Unit, snapshot and consumer | [Writer UI tests](https://github.com/DopaMindLabs/writer-ui/tree/develop/src) and `src/shared/testing/writerUi.test.ts` |
| Theme / a11y | Unit + snapshot | `src/app/theme/**/*.test.ts`, `src/app/providers/*.test.tsx` |
| E2E — collab | Playwright | `e2e/multi-tab-sync.spec.ts`, `e2e/cloud-crdt-recovery.spec.ts`, `e2e/cloud-sync.spec.ts` |
| E2E — editor | Playwright | `e2e/editor.spec.ts`, `e2e/persistence.spec.ts` |
| E2E — a11y | Playwright | `e2e/a11y-axe.spec.ts`, `e2e/accessibility-*.spec.ts` |

---

## 11. Authoritative documentation

| Document | Content |
|---|---|
| `docs/architecture.md` (this file) | Structural overview — boot, layers, data flows |
| `docs/cloud-sync-beta.md` | Full key model, encryption middleware, escrow reconciliation, LWW reconciliation, CSP |
| `docs/technical-specification.md` | Feature spec derived from the test suite |
| `docs/design-system.md` | UI tokens, component catalogue, accessibility layer |
| `AGENTS.md` | Universal bootstrap and skill router for agents |
| `CODING_STANDARDS.md` | NASA/JPL Power-of-Ten rules for this codebase |
