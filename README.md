# OurPace

A mobile-first prototype for a social weekly-workout tracker. Friends set a weekly goal, sync workouts from their wearables, and see how the crew is doing. Built for the Palantir design challenge with plain HTML, CSS and ES modules. There is no build step and the app has no runtime dependencies.

## Run it

ES modules don't load from `file://`, so serve the folder over http:

```sh
python3 -m http.server
```

Then open:

- App: http://localhost:8000/
- Design system (live tokens and components): http://localhost:8000/docs/design-system.html

## Checks

The checks need Node 18+ and Google Chrome (the audit drives your installed Chrome). Run `npm install` once to get the two dev tools.

```sh
npm run lint    # token lint: fails on hardcoded colours, fonts, off-grid spacing
npm test        # contrast ratio of every approved colour pair
npm run audit   # every screen in Chrome: axe, palette, type, button size, 60-30-10, keyboard
npm run check   # all three
```

`npm run audit -- --shots <dir>` also saves a screenshot of every screen, viewport and text size.

## Design system

WCAG 2.2 AA, 60-30-10 colour, strict 8-pt grid. `styles/tokens.css` is the single source of truth:

- **Colour:** nine colours only. 60% neutral (`--surface-base`, `--surface-muted`), 30% blue (`--blue-soft`, `--blue`), 10% accent (`--accent-pink`, `--highlight-yellow`, `--highlight-cream`). Text and icons are `--text-primary`; `--text-secondary` is for captions on `--surface-base` only.
- **Type:** Manrope for headings, DM Sans for everything else, bundled in `assets/fonts` (SIL OFL). Scale 32/40, 24/32, 18/24, 16/24, set in rem so it follows the user's text size.
- **Space:** 8, 16, 24, 32 only. Radius 8, 16 or pill.
- **Buttons:** 32px tall (min-height, so labels wrap at large text), with an invisible 48px hit area. Neighbouring buttons sit at least 16px apart.
- **Meaning is never colour alone:** every status has an icon and a text label.

The live reference is `docs/design-system.html`.

## Folder map

```
index.html            App shell. Loads the styles and src/app.js.
assets/fonts/         Manrope and DM Sans (woff2) and their OFL licences.
docs/
  design-system.html  Live tokens and component library.
styles/
  tokens.css          The only place colours, fonts, sizes and spacing are defined.
  fonts.css           @font-face rules for the bundled fonts.
  base.css            Reset, focus ring, typography and layout utilities.
  components.css      Reusable components.
  pages.css           Page-specific layout.
src/
  app.js              Entry point.
  router.js           Hash router (#home, #crew, #devices, #me, #friend-<id>, #welcome).
  state.js            App state.
  actions.js          Event handling.
  components.js       Shared UI builders.
  ui.js               Toast, screen-reader announcements, bottom sheet.
  utils.js, icons.js
  data.js             Demo data (no DOM). Swap for a real API later.
  pages/              One module per page: home, crew, devices, profile, onboarding.
scripts/
  check-tokens.mjs    Token lint (npm run lint).
  audit.mjs           Browser audit (npm run audit).
tests/
  contrast.test.mjs   Contrast ratios (npm test).
package.json          Scripts and dev tools (playwright-core, axe-core). Nothing ships to the app.
archive/
  index.v0-single-file.html   The original single-file version, kept for reference.
personal-notes/       Private work log. Git-ignored, never committed.
CLAUDE.md             Instructions for Claude Code in this repo.
```

## Notes

- The demo is frozen on Sunday, Nov 29, 2026 (see `src/data.js`).
- Styling goes through the tokens in `styles/tokens.css`. Change a token there rather than hardcoding values; `npm run lint` enforces it.
- The archived version uses the old palette and fonts on purpose and is skipped by the checks.

## Personal notes

`personal-notes/` is a private, git-ignored folder (see `.gitignore`). It holds the running log of work on this project: what changed, why, decisions made, and what's still to do. It never leaves your machine, so it won't appear in the repo or on GitHub.

To keep the log:

- Add dated entries (`## YYYY-MM-DD`) to `personal-notes/README.md`, newest at the bottom.
- Write short bullets: what changed, why, and any open to-dos.
- Update the log at the end of each work session, or after a meaningful change.
- Keep anything private (job-search details, rough thoughts) here, not in tracked files.

## Git workflow

Commit and push at reasonable stages, such as after a finished feature, refactor or fix, with small, descriptive commits. Commits and pushes are made as the repo owner (the configured git user). See `CLAUDE.md` for the rules Claude follows.
