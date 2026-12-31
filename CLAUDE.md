# Lingo

Tauri v2 pop-up translator for Windows and macOS: a hotkey card that translates
the clipboard through the Google Cloud Translation API with the user's own key.
No server: it talks only to Google (translation, with the user's key) and
GitHub (update check). Sibling apps with the same shape: `C:\dev\flashcards`
(the reference for hardening and release), `C:\dev\dash`.

## Commands
- `npm install` — once.
- `npm run tauri:dev` — run the app (Vite on :1430 + Rust debug build). On Windows use `run-dev.cmd` if linking fails with LNK1104.
- `npm test` — Vitest (pure TS logic in `src/lib/__tests__/`).
- `npm run typecheck` — tsc.
- `cargo test --manifest-path src-tauri/Cargo.toml` — Rust unit tests (needs `dist/` to exist; `mkdir dist` if missing).
- `npm run tauri:build` — local installer in `src-tauri/target/release/bundle/`.
- Icon: drawn in `app-icon.svg` (also `src/components/LingoMark.tsx`): `npx tauri icon app-icon.svg`, then delete everything in `src-tauri/icons/` except the five files `tauri.conf.json` lists.

## Layout
- `src-tauri/src/lib.rs` — windows (built from config in `setup` with a navigation guard), tray, hotkey, every command, link allow-list, update check.
- `src-tauri/src/google.rs` — the Cloud Translation v2 client; `billable_characters` is the count the limit uses.
- `src-tauri/src/secret.rs` — the key in the OS credential store (keyring), the 0.1.x migration out of `settings.json`.
- `src-tauri/src/settings.rs` — `settings.json`; `Settings` is what crosses IPC (no key field).
- `src-tauri/src/usage.rs` — monthly tally and the spending limit (`reserve` before sending, `settle` after).
- `src/pop/Pop.tsx` — the hotkey card. `src/full/` — desk window (Workbench, History, Settings, UsageMeter).
- `src/lib/api.ts` — every `invoke`. `src/lib/history.ts` — SQLite history via tauri-plugin-sql.
- `CHANGELOG.md` — bundled with `?raw` (`src/lib/releases.ts`), parsed by `src/lib/changelog.ts` for the desk window's "What's new" card (`src/full/WhatsNew.tsx`), shown once after an update; `lastSeenVersion` in `settings.json` remembers what was seen. Before an update, every release newer than the running one (`missed` from `check_update`: version + GitHub body, newest first, from `releases?per_page=20`, falling back to the latest alone) goes through `missedEntries` and `ReleaseEntries` into Settings → Updates and the sidebar notice; `updates.ts` caches them in localStorage beside the version.

## Conventions
- The key never crosses IPC: no command returns it, `Settings` has no field for it. Only `secret.rs` and `google.rs` touch it.
- Every translation goes through `translate_text`, which reserves the characters against `monthlyLimit` before calling Google. Don't add another path to Google.
- The UI never names a URL for Rust to fetch. Links go through `open_link` (https + `LINK_HOSTS`); add a host there only if a link needs it.
- Both windows carry the same `additionalBrowserArgs` (they share one WebView2 environment, which refuses differing options). They keep wry's defaults and turn off WebView2's occlusion throttling, so a pop-up over the desk window keeps drawing. (That was not what made the pop-up a thin strip: its size was, see the pop-up rule below.) Hidden windows are still throttled.
- Motion: `src/motion.css` and `src/components/motion/` are the same files in Dash and Lingo; change both. `Presence` (things that also animate out), `useGlide` (highlights), `useListMotion` (lists; `data-flip`, a `scene`, the list stays mounted when empty). Input never waits for an animation; reduced motion is kept just above 0 ms so `animationend` still fires.
- Title bar: the native one, in the page's background (`titlebar.rs`, the same file in Dash, Lingo, Flashcards and Prep; Windows 11 only). The page sends the colour (`src/lib/titlebar.ts`), because only it knows its theme, and again whenever Windows switches light/dark.
- Settings look like Prep's: tabs, a search across all of them, words left and control right. `src/components/SettingsKit.tsx`, `src/settings.css`, `src/lib/find.ts` and `src/lib/look.ts` are the same files in Dash and Lingo; the colours are `--set-*` in `index.css`. A new setting is a `Row` in a `Section` with a `tab`; give it `find` words when its name isn't what one would type.
- Theme: Rust sets the window's own theme, and the pages only ask `prefers-color-scheme`. Animations off: `data-motion` on `<html>`, set by `followMotion` in each window.
- Taskbar icon: Windows keeps the picture it stored for a program after an update replaced it, so the first run of a version asks it to read the new one (`taskicon.rs`, the same file in all five apps). `SHChangeNotify` or `WM_SETICON` alone did nothing; `SHUpdateImageW` did.
- The big window is built when it is first shown, on its own thread (building one inside a command deadlocks on Windows); only the hotkey window exists from the start. Nothing that must run in the background may live in it.
- Long lists draw 50 rows at a time (`src/components/motion/useDrawn.ts`, the same file in Dash and Lingo).
- The pop-up: Rust shows it blank (`pop-show`), the page plays `card-in`; closing sends `pop-hide`, the page plays `card-out`, then calls `pop_closed` and only then does Rust hide it (600 ms fallback). Never call `win.hide()` on it directly. `useCardFit` sizes it: measure with `offsetHeight` (never `getBoundingClientRect`, which includes the entrance's transforms) and send sizes one at a time (`latestOnly`).
- Nothing is drawn by the system: `src/controls.css` (the same file in Dash, Lingo, Flashcards, Prep and QuickSpace; colours are `--ctl-*`) styles scrollbars, `<select>` (`base-select`; macOS keeps its own list) and number fields. No `scrollbar-width`/`scrollbar-color` in page CSS (it switches the bars off), no `<datalist>`, no `type="time"`. A button that opens a menu (`aria-haspopup`) gets no press scale: even `scale: 1` starts an animation that makes its letters soft, which looks like a nudge.
- A list under a button gets `fx-drop` (`controls.css`; `Presence motion="drop"`): it unrolls, its words never move. No translate, scale or opacity on it, and nothing beside it may animate a transform meanwhile (the button's arrow turns at once), or its letters go soft. Check with photographed pixels. The release history in Settings is the bundled CHANGELOG.md.
- Look: IBM Plex Sans (Windows' system font has no real 500, so `font-medium` drew as semibold). Flat surfaces, no gradients, inner rings, glass or ALL-CAPS titles.
- Updates: the updater restarts the app with the arguments it was started with, so `--hidden` after a login launch. The first run of a version (`last-run` in the config folder) opens the window anyway.
- Keep the CSP in `tauri.conf.json` strict (`connect-src` is IPC only); Google and GitHub are called from Rust.
- Language codes: Google's spelling. Suffixed codes Google keeps (`zh-CN`, `zh-TW`, `mni-Mtei`) must be in `REGIONAL` in `settings.rs`, or `normalise_lang` rewrites them.
- Identifier `com.lingo.translate` and the default publisher: changing either moves the data folder, the keychain item or the NSIS install key. Don't, without a carry-over like Flashcards' `adopt_old_folders`.
- The repo is public (since 2026-11-17; recreated that day so no pre-rewrite commits remain). The update check reads `api.github.com/repos/michi-121/lingo/releases/latest` without a token, and the in-app updater (`install_update`, main window only) reads `releases/latest/download/latest.json`, so both need the repo public.
- Version lives in three places: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`. The release job refuses a tag that does not match all three.

## Testing note
- Run dev builds under another identifier so they never touch the real settings, history or key:
  `npx tauri dev --config '{"identifier":"com.lingo.translate.dev"}'`. The keychain item is named after the identifier (`secret.rs`), so a dev identifier has its own, empty key and can't spend the real one.
- The real app holds the single-instance lock and the hotkey: a second copy with the same identifier exits at once. Change the dev hotkey in its Settings if both run.
- WebView2 debugging: set `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9335` and read the pages over CDP.
- Never drive the GUI while Michele may be working.

## Releasing
Every release first adds its section to `CHANGELOG.md`: `## [X.Y.Z] — YYYY-MM-DD`, then `### Added / Changed / Fixed / Removed`, one line per change a user would notice (not internal names), checked against `git log --no-merges <last tag>..HEAD`. That section is the GitHub release notes and the in-app "What's new" card; the release job refuses a tag without one, and `npm test` fails when `package.json`'s version has none.
Then bump the three versions, commit, tag `vX.Y.Z`, push the tag. `.github/workflows/release.yml` builds Windows x64 + macOS arm64/x64, signs each build for the updater, uploads installers, `.sha256`, `.sig` and `latest.json` to a draft, and publishes it in the `release` environment (deployment tags `v*`).
Updater key: `C:\Users\miche\.tauri\lingo-updater.key` and `.password` (never in the repo or the vault), stored as repo secrets `TAURI_SIGNING_PRIVATE_KEY` / `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`; the public key is `plugins.updater.pubkey` in `tauri.conf.json`. Without the secrets the build fails. Builds signed with another key are refused by installed apps, so losing it means everyone installs by hand once more.

The download page (404canvas.ch/projects/lingo) shows the newest published release by itself.

## Only Michele can do
- Keep the repo public (the update check and the updater read its releases without a token).
- Keep a backup of the updater key and its password (a password manager), and set the two repo secrets from them.
- Code signing certificates (Apple Developer ID, Windows signing) if wanted.
