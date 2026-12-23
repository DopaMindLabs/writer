# LIpsum Writer for macOS

This experimental Tauri 2 application starts from `desktop/ui/index.html`. It
bundles the editor, fonts and other assets for offline use. The browser build
has its own entry point, storage and update process.

Use a disposable draft for testing. Native backup and recovery, upgrades and
distribution still need validation on macOS.

## Build on a Mac

Use macOS 13.3 or later with Xcode Command Line Tools, stable Rust, Node.js
22.12 or later and npm. Run these commands from the repository root.

```sh
npm ci
npm run desktop:dev
```

When installing from a source ZIP, Husky may report that it cannot find
`.git`. Git hooks apply only in a checkout. The build still works.

The development window connects to the local Vite server on port 1420.
Quit it before building or testing. Development and packaged builds have
different origins and therefore separate libraries.

```sh
npm run desktop:build
```

The local app is in `desktop/target/release/bundle/macos/LIpsum Writer.app`.
It embeds `desktop/dist`. This command assumes no signing credentials and
makes no distribution or notarisation arrangements.

The Mac bundle uses the numeric part of the package version for both version
fields in `Info.plist`. For example, About shows `0.6.0-alpha` while Finder
shows `0.6.0`. Prereleases of the same version share a build number in this
local prototype. Distribution will need a separate, increasing build number.

## Verify the build

1. On a fresh macOS user account, disconnect the network before the first
   launch. Launch the built app from Finder with the development server stopped.
2. Confirm that Home and the welcome tour load. Dismiss the tour and use
   Option-Tab to reach the skip link, or Tab if full keyboard navigation is
   enabled. Start a space, type a distinctive sentence and wait for autosave.
3. Type another sentence and immediately press Command-W. Click Writer in
   the Dock. Check that the same window and document return, with the last
   edit intact. Repeat with the red close button. Confirm that reopening
   leaves keyboard focus in Writer and creates no second window.
4. Quit with Command-Q after autosave. Reopen offline and choose **Continue
   writing**. Confirm that both sentences are intact. Repeat with VoiceOver
   and check that the document and its controls remain accessible.
5. Check **Settings**. Export and import controls should be present. Device
   sync, Cloud sync and the browser update prompt should be absent.
6. Check the browser separately with `npm run build` and `npm run preview`.
   Confirm that the new Mac draft is private to the application.
7. In **Space Settings → Backups**, choose **Snapshot now**. Cancel the
   Save dialogue. Check that the draft and the new History row remain and
   that no ZIP was written. Use the row's **Download** button to save a ZIP.
8. Import that ZIP in the browser via **Settings → Export / import**. Check
   the document, a revision and an image. Export a copy back to the app and
   check that the original space is unchanged.
9. Export a reference containing accented characters from **Citations**.
   Check the saved BibTeX file. If a save fails, use the keyboard to dismiss
   the alert and try another folder.

Record the macOS and WebKit versions, processor and results. An automated UI
test can check the compiled assets. Only a Mac run verifies the installed app,
its WebKit data store and the macOS window lifecycle.

## Automated checks

```sh
npx playwright install webkit chromium
npm run desktop:test
npx playwright test --config desktop/archive.config.ts
cargo test --locked --manifest-path desktop/Cargo.toml
npm run desktop:build:ui
cargo test --locked --manifest-path desktop/Cargo.toml --features tauri/custom-protocol
```

The UI tests serve the compiled files over loopback. The draft test blocks
requests to other origins. Export tests simulate the Save response in a
fresh persistent profile. The Rust tests cover navigation, suggested names
and file replacement. Use the Mac checks above to exercise the system panel.

The archive suite builds both applications and serves them on separate local
ports, 49152 and 49153. It checks recovery after a truncated ZIP, then takes
a space from Chromium through the desktop UI and back. The two desktop runs
use fresh persistent WebKit and Chromium profiles. The tests compare the
original and imported documents, a saved revision and the image bytes.

On pull requests that touch these builds, the **Desktop macOS** workflow
builds an unsigned Apple Silicon app, checks its executable, identifier and
version fields, and runs the Rust, UI and archive tests. It has read access
to the repository and does not upload or distribute the app. A Mac user
still needs to complete the offline launch and VoiceOver checks above.

## Application boundaries

- The macOS app owns its UI entry, window, navigation policy and bundle. It
  accepts no remote pages and opens no extra web windows. Only the main
  window can call `save_export`. The app takes bytes and a suggested ZIP, PDF or
  BibTeX name from the UI. The system Save panel supplies the destination.
  The UI has no general filesystem permission.
- The stable bundle identifier is `com.dopamindlabs.lipsumwriter`. Keep it and
  the packaged origin `tauri://localhost` stable across upgrades to preserve
  access to the existing WebKit data store.
- Device and cloud features use Writer's normal provider configuration.
  **Settings → Zotero** connects a personal library separately. The desktop
  bridge accepts scoped requests to Zotero 10 on loopback. The system browser
  may open the Zotero authorisation page. Configure an HTTPS broker for web
  sign-in using the instructions in Writer PDF's `docs/zotero-setup.md`.
- Only the browser entry registers a service worker. The desktop build uses
  hash routes. The permitted Vite settings cover the cloud endpoint and flag
  and the public Zotero broker URL. Never supply server secrets to Vite.
