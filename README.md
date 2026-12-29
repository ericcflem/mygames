# My Games

Table-top and pen-and-paper games: mahjong, solitaire, word games, puzzles and more.
It's a React app that builds into plain static files (HTML, CSS, JavaScript), so it
needs no server. Saved stats and progress live in the browser.

Live at https://ericcflem.github.io/mygames/

Project notes, conventions and preferences for anyone (or any AI assistant) working
on it are in [CLAUDE.md](CLAUDE.md).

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
| `src/styles.css` | Stylesheet: Tailwind theme (colours, fonts, sizes) at the top, then hand-written styles for each game |
| `public/` | Card, tile and domino images |
| `scripts/` | Word-list tools used to make the Word Chain data |

Images in `public/` should be referenced with `asset("cards/...")` from `src/lib/asset.ts`,
not `"/cards/..."`, so they still load when the site lives under `/mygames/`.

## Publishing

Every push to `main` is tested, built and published automatically by
`.github/workflows/site.yml`. If a test or the build fails, nothing is published
and the live site stays as it was.
