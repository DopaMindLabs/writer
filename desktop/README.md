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

## Pair an iPhone with the Mac app

The standard build includes **Device sync**. Opening Home or Settings leaves
your library private. Start a pairing to connect directly over the local
network without an account, relay or cloud sync. Pairing can sync your whole
library, so keep an independent backup.

Open Writer in iPhone Safari over HTTPS while online. Use the same Safari
profile throughout. Let the app finish loading, then put the devices on the
same private Wi-Fi. Open **Settings → Device sync → Pair another device** on
both. Show the Mac code and use **Scan the code on your other device** on the
iPhone. Select **Use the camera** to scan it. Reveal the reply on the phone
and read it on the Mac. If you use Universal Clipboard, select **Copy reply**
on the phone, then paste it into the Mac scanner and choose **Use this code**.
Only use a clipboard you trust with local connection details. On the phone,
select **Continue to the six digits**. Compare and confirm on both devices
before the countdown ends. If it expires, start again on both screens.
Keep both screens awake until you can read the expected writing on each.

If the phone cannot prepare its own code, it can still read the Mac code.
Keep the phone in the scanner and choose **Use the camera**. When neither
camera is used, some WebKit networks fail to connect even after the digits
match. Use **Try again** on both devices. If only the Mac camera is available,
show the first code on the iPhone, scan it in Writer on the Mac and paste
the reply on the phone.

After quitting Writer, reloading Safari or losing the connection, choose
**Reconnect** beside the trusted device on each screen and exchange fresh
codes. Changes made while disconnected catch up once the link is restored.
If both devices edited the same draft, look for the other edit under
**History → full version history → pre-sync**.

### Build without device sync

```sh
WRITER_MAC_DEVICE_SYNC=0 npm run desktop:build
```

This omits pairing and both macOS usage descriptions. Leave the variable
unset or set it to `1` for the standard build. Any other explicit value
disables pairing. Switching builds preserves writing, keys and trusted
devices in the same packaged WebKit library. To revoke trust, remove the
device in **Settings → Device sync** before switching.

## Optional diagnostics for pairing on Apple devices

Use these steps to investigate a problem specific to iPhone Safari or
the packaged Mac app. Use disposable libraries. Record the OS, Safari
and app versions, the stage, elapsed time and failure category for each run.
Keep codes, network addresses, identifiers and draft text out of reports.

1. Complete five consecutive exchanges, alternating which device shows its
   code first. Include first launch, relaunch, a 30-second pause between
   confirmations, camera scanning and the photo or text fallback. Include an
   iPhone scan with **Copy reply** and a paste on the Mac. Confirm
   local network access when prompted. Check portrait and landscape, keyboard
   focus, VoiceOver and the ability to cancel at every step.
2. With the browser app cached, turn off internet access but leave Wi-Fi
   connected. Verify an existing draft, live edits in both directions, a
   deletion and an image. Confirm each persists after quitting and reopening.
3. Lock and unlock the phone, sleep and wake the Mac, and reload Safari.
   After a disconnect, edit both libraries, choose **Reconnect** on both
   devices and verify the missing changes arrive once, with one active row.
4. Deny camera access and try photo or text. Deny local network access or use
   an isolated guest network. Check for an actionable failure within 30 seconds
   of confirmation if no channel opens. Restore permissions and retry.
5. Cancel, let a code expire with the phone locked, select the wrong device
   and try independent keys. On wake, check the expired code disappears,
   VoiceOver announces expiry once and **Try again** starts a fresh attempt.
   Verify no new trusted device or writing crosses on failure. Remove
   a device and confirm that it stops receiving changes.

The automated tests use loopback and browser engines. They simulate
permission prompts, local network failures and suspension. They cannot
establish how a specific Wi-Fi network or packaged WebKit origin behaves.

## Optional diagnostics for the Mac app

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
5. Check **Settings**. Export and import controls should be present in both
   builds. The standard build includes **Device sync**. Cloud sync and the
   browser update prompt should be absent in both.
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
WRITER_MAC_DEVICE_SYNC=0 npm run desktop:test
WRITER_MAC_DEVICE_SYNC=0 npx playwright test --config desktop/archive.config.ts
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

By default the same servers also run the local pairing tests. The desktop
page uses the bundle’s content security policy. Each side takes a turn
scanning the first code through a simulated camera and copying its reply
to a test clipboard. The other device accepts the paste after a camera
denial. The tests check that writing stays private until confirmation and
that edits reach the open document in both directions. A simulated wake
after expiry checks that the scanner stops and a fresh attempt can start.

A separate test exchanges encrypted drafts, reloads and reconnects.
Chromium takes the text-only path. In CI, the isolated Chromium test browser
uses direct host candidates so the two contexts on a runner can connect even
when multicast DNS is unavailable. The app and WebKit keep their normal
address handling. WebKit opens and stops a simulated camera
on the reading device before using the text fallback. Some WebKit hosts cannot
resolve local WebRTC names when both devices use text only.

On pull requests that touch these builds, the **Desktop macOS** workflow
builds an unsigned Apple Silicon app, checks its executable, identifier,
version fields and usage descriptions, and runs the Rust, UI, archive and
pairing tests. It also checks the offline-only build and its permission
manifest. It has read access to the repository and does not distribute the app.

## Application boundaries

- The macOS app owns its UI entry, window, navigation policy and bundle. It
  accepts no remote pages and opens no extra web windows. Only the main
  window can call `save_export`. The app takes bytes and a suggested ZIP or
  BibTeX name from the UI. The system Save panel supplies the destination.
  The UI has no general filesystem permission.
- The stable bundle identifier is `com.dopamindlabs.lipsumwriter`. Keep it and
  the packaged origin `tauri://localhost` stable across upgrades to preserve
  access to the existing WebKit data store.
- The default entry supplies only the local WebRTC provider. The offline-only
  build has an empty provider list. Both share storage, key loading and change
  tracking with the web app. The network policy and native commands stay the same.
- Only the browser entry registers a service worker. The desktop build ignores
  the web deployment's environment variables and uses hash routes.
