# Notes for working on My Games

Eric's personal collection of 39 table-top and pen-and-paper games, played mostly by
him (on a Windows PC and an Android phone, often in landscape for the card games).
Live at https://ericcflem.github.io/mygames/. Originally built with Grok, moved here
in December 2026 and cleaned up.

**Keep this file current.** When Eric states a new preference, changes or drops an
existing one, or a decision is made that a future chat would need to know (a new
convention, a saved-data change, how something is tested), update this file in the
same change and mention it in the commit message. Edit the relevant section rather
than appending notes at the end, and remove anything that's no longer true.

## How the project works

- React 19 + TanStack Start, **pre-rendered to plain static files** (`vite build` →
  `dist/client`). No server, no database, no sign-in. All saved data (stats, settings,
  games in progress) lives in the browser's localStorage.
- Single page: `src/routes/index.tsx` shows the hub (`src/components/shell/GameHub.tsx`)
  or one game's `*App` component, based on `records.activeGame`. Moving between games
  never reloads the page.
- Tailwind v4. `src/styles.css` is real Tailwind source: `@import "tailwindcss"`, a
  `@theme static` block of design tokens (felt/ivory colours, fonts, sizes, spacing,
  motion), a small `@layer base`, then thousands of lines of hand-written per-game CSS.
  (The Grok export had a pre-compiled stylesheet; it was rebuilt, see git history.)
- Node 22. `npm install`, `npm run dev` (http://localhost:8080/mygames/), `npm test`
  (all `src/game/*.test.ts`, via tsx), `npm run typecheck`, `npm run build`.

## Publishing

`.github/workflows/site.yml`: every push to `main` runs `npm ci`, `npm test`,
`npm run build`, and publishes `dist/client` to GitHub Pages. A failing test or build
publishes nothing. Pushing to main = going live within ~2 minutes, so test before pushing.

## Base path: /mygames/

The site lives under `/mygames/` (set in `vite.config.ts`, overridable with
`BASE_PATH=/` for a future Windows app build). Reference files in `public/` with
`asset("cards/...")` from `src/lib/asset.ts`, never a hard-coded `"/cards/..."`.

## Where each game lives

Each game has rules/generation in `src/game/<name>.ts`, state in `src/game/<name>-store.ts`
(zustand), tests in `src/game/<name>.test.ts`, and screens in `src/components/<folder>/`
(`*App.tsx`, `*Board.tsx`, `*Hud.tsx` top bar + toolbar, `*Menu.tsx` menu, How to play,
statistics, pause, game over). Shared pieces: `src/components/shell/` (hub, "All games"
link, full-screen button), `src/components/game/Overlays.tsx` (ThemePicker = the
"Table look" palette), `src/components/solitaire/PlayingCard.tsx`.

Folder names that don't match the title:

| Title | Component folder | Logic files (`src/game/`) |
|---|---|---|
| Mahjong (pairs, Shisen-Sho; id `mahjong`) | `game/` (ShisenApp) | `board`, `tiles`, `path`, `store` |
| Mahjong (solitaire; id `shanghai`) | `shanghai/` | `shanghai*` |
| Klondike | `solitaire/` | `klondike*` |
| Tripeaks + Reverse Tripeaks (ids `tripeaks`, `revpeaks`) | `tripeaks/` (one app, `layout` classic/reverse) | `tripeaks*` |
| Letterly | `word/` | `word*`, `wordle-data` |
| Four Colors | `colors/` | `fourcolors*` |
| Ten Phases | `phases/` | `phases*` |
| Sum-It | `crosssums/` | `crosssums*` |
| Sea Battle | `fleet/` | `fleet*` |
| Water Sort | `sort/` | `sort*` |
| 2048 | `drop/` | `drop*` |
| Codely | `code/` | `code*` |
| Minesweeper | `mines/` | `mines*` |
| Shut the Box | `shutbox/` | `shutbox*` |

All others match (e.g. Arrows → `arrows/`, `arrows*.ts`).

## Saved data (careful)

`src/game/persist.ts`: one localStorage key, `shisen-sho-v1`, holding a `Records` object
with a section per game, read through `normalizeRecords` / per-game `parse*` functions.
Eric has real stats saved, so **any change to the saved format must still load old
saves** (parse defensively, default missing fields, never throw). Add a test in
`src/game/persist.test.ts` that loads the old shape. Stats should be separate per game
(e.g. Tripeaks and Reverse Tripeaks each have their own tally and bests).

## Eric's preferences

- **No entrance animations.** Menus and panels appear instantly, with no slide or fade.
  `.rise-in` is kept as a class but is `animation: none`. Gameplay animations (cards
  flying, tile shakes) are fine.
- **No sideways jumps.** Never let content briefly overflow and flash a scrollbar
  (Windows scrollbars take ~15px and shift centred content). Scroll areas that centre
  their content use `justify-content: safe center` / `align-content: safe center` so a
  tall layout starts at the top instead of hiding its first line.
- **Landscape phones matter.** Layouts must fit and stay usable at landscape phone
  sizes; check those whenever touching a game screen. Don't shrink text to make things
  fit; rearrange instead (e.g. Trivia goes two-column in short landscape).
- **Pop-ups stay on top.** Each game's board container has `isolate`, so board
  z-indexes can't rise above the top bar and its pop-ups. Keep that on new boards.
- Full-screen button (shell/FullscreenButton.tsx) shows only where supported. The web
  app manifest (`public/manifest.webmanifest`, display: fullscreen) makes Chrome's
  Install work on Android.
- Plain-language explanations; Eric isn't a developer. Mention any visible side effects
  of a change.

## How changes have been checked

1. `npm run typecheck` and `npm test` (all pass; keep it that way, add tests for game
   logic changes).
2. `npm run build`, then serve `dist/client` copied into a `mygames/` folder (so it's
   served at `/mygames/`, like GitHub Pages) and drive it with Playwright (Chromium).
3. Test at: 863×360 (phone landscape, full screen), 800×300 (phone landscape with
   browser bars), 412×800 (phone portrait), 1000×760 (desktop). For scrollbar issues,
   launch Chromium with `ignoreDefaultArgs: ["--hide-scrollbars"]`; headless hides them.
4. For visual changes, compare before/after screenshots of every game's menu and first
   screen, with `Math.random` seeded via `addInitScript` so both builds deal the same
   boards, and report anything that changed.
5. After pushing, confirm the GitHub Actions run succeeded (public API:
   `https://api.github.com/repos/ericcflem/mygames/actions/runs?per_page=1`).

Note: the built `index.html` contains non-ASCII text, so use `grep -a` when searching it.

## Ideas not done yet

- A Windows desktop app (Tauri or Electron wrapping `dist/client`, built with
  `BASE_PATH=/`, installer built by GitHub Actions). Eric wants this eventually.
- Fonts load from Google Fonts, so an offline app would fall back to system fonts
  unless they're bundled.
