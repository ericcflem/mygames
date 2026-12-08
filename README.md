# My Games

Table-top and pen-and-paper games: mahjong, solitaire, word games, puzzles and more.
It's a React app that builds into plain static files (HTML, CSS, JavaScript), so it
needs no server. Saved stats and progress live in the browser.

Planned home: https://ericcflem.github.io/mygames/ (not published yet)

## Working on it locally

Needs [Node.js](https://nodejs.org) 22 or newer.

```
npm install        # once
npm run dev        # live preview at http://localhost:8080/mygames/
npm test           # run the game tests
npm run build      # build the site into dist/client
```

## Where things are

| Path | What's there |
|---|---|
| `src/game/` | Game rules, board generators and state, one set of files per game (`arrows.ts`, `arrows-store.ts`, `arrows.test.ts`, ...) |
| `src/components/<game>/` | Screens for each game (board, menu, top bar) |
| `src/components/shell/` | The game hub and navigation |
| `src/routes/index.tsx` | Picks which game to show |
| `src/styles.css` | Stylesheet |
| `public/` | Card, tile and domino images |
| `scripts/` | Word-list tools used to make the Word Chain data |

Images in `public/` should be referenced with `asset("cards/...")` from `src/lib/asset.ts`,
not `"/cards/..."`, so they still load when the site lives under `/mygames/`.

## Publishing

`.github/workflows/site.yml` builds and tests every push. To publish, enable
Settings → Pages → Source: **GitHub Actions** once, then run the
**Build and publish** workflow from the Actions tab.

## Known quirk

`src/styles.css` came out of the original Grok project already compiled, so Tailwind
classes that aren't used anywhere yet won't get styles. Fine for now; worth fixing
before larger visual changes.
