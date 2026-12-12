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

## Verify the build

1. On a fresh macOS user account, disconnect the network before the first
   launch. Launch the built app from Finder with the development server stopped.
2. Confirm that Home and the welcome tour load. Dismiss the tour and use
   Option-Tab to reach the skip link, or Tab if full keyboard navigation is
   enabled. Start a space, type a distinctive sentence and wait for autosave.
3. Quit with Command-Q. Reopen offline and choose **Continue writing**.
   Confirm that the sentence is intact and that editing still works.
4. Check **Settings**. Export and import controls should be present. Device
   sync, Cloud sync and the browser update prompt should be absent.
5. Check the browser separately with `npm run build` and `npm run preview`.
   Confirm that the new Mac draft is private to the application.

Record the macOS and WebKit versions, processor and results. An automated UI
test can check the compiled assets. Only a Mac run verifies the installed app,
its WebKit data store and the macOS window lifecycle.

## Automated checks

```sh
npx playwright install webkit chromium
npm run desktop:test
cargo test --locked --manifest-path desktop/Cargo.toml
npm run desktop:build:ui
cargo test --locked --manifest-path desktop/Cargo.toml --features tauri/custom-protocol
```

The UI tests serve the compiled files over loopback. The draft test blocks
requests to other origins. The Rust tests check allowed navigation during
development and in the packaged app.

## Application boundaries

- The macOS app owns its UI entry, window, navigation policy and bundle. It
  accepts no remote pages, opens no extra windows and grants no native commands
  to frontend code. External links cannot open other sites in this prototype.
- The stable bundle identifier is `com.dopamindlabs.lipsumwriter`. Keep it and
  the packaged origin `tauri://localhost` stable across upgrades to preserve
  access to the existing WebKit data store.
- The desktop entry selects an empty provider list. Local storage, key loading
  and change tracking remain shared with the web app. To add sync later, supply
  providers here and test the corresponding permissions and controls.
- Only the browser entry registers a service worker. The desktop build ignores
  the web deployment's environment variables and uses hash routes.
