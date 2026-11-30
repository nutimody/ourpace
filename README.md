# Crew Week

A mobile-first prototype for a social weekly-workout tracker. Friends set a weekly goal, sync workouts from their wearables, and see how the crew is doing. Built for the Palantir design challenge with plain HTML, CSS and ES modules. There is no build step and no dependencies.

## Run it

ES modules don't load from `file://`, so serve the folder over http:

```sh
python3 serve.py
```

`serve.py` is `python3 -m http.server` with caching turned off, so a normal reload always shows your latest CSS and JS. Plain `python3 -m http.server` also works, but the browser may keep showing old files until you hard-refresh (Cmd+Shift+R).

Then open:

- App: http://localhost:8000/
- Design system (live tokens and components): http://localhost:8000/docs/design-system.html

## Folder map

```
index.html            App shell. Loads the styles and src/app.js.
serve.py              Local dev server with caching off.
check_grid.py         Checks every spacing and size is on the 8-point grid.
assets/
  icons/              Tab bar icons (SVG, drawn as CSS masks).
docs/
  design-system.html  Live tokens and component library.
styles/
  tokens.css          Colour, type, spacing and other design tokens.
  base.css            Reset and element defaults.
  components.css      Reusable components.
  pages.css           Page-specific layout.
src/
  app.js              Entry point.
  router.js           Hash router (#home, #crew, #devices, #me, #settings, #log, #friend-<id>, #welcome).
  state.js            App state.
  actions.js          Event handling.
  components.js       Shared UI builders.
  ui.js, utils.js, icons.js
  photo.js            Squares and shrinks a picked photo in the browser (no upload, no metadata).
  data.js             Demo data (no DOM). Swap for a real API later.
  pages/              One module per page: home, crew, devices, profile, onboarding,
                      settings (opened from the gear on your profile),
                      log (log a workout by hand, from "+ Log" on your profile).
archive/
  index.v0-single-file.html   The original single-file version, kept for reference.
personal-notes/       Private work log. Git-ignored, never committed.
CLAUDE.md             Instructions for Claude Code in this repo.
```

## Notes

- The demo is frozen on Sunday, Nov 29, 2026 (see `src/data.js`).
- Styling goes through the tokens in `styles/tokens.css`. Change a token there rather than hardcoding values.
- Spacing and sizes follow an 8-point grid (8, 16, 24, 32). Check with `python3 check_grid.py`.

## Personal notes

`personal-notes/` is a private, git-ignored folder (see `.gitignore`). It holds the running log of work on this project: what changed, why, decisions made, and what's still to do. It never leaves your machine, so it won't appear in the repo or on GitHub.

To keep the log:

- Add dated entries (`## YYYY-MM-DD`) to `personal-notes/README.md`, newest at the bottom.
- Write short bullets: what changed, why, and any open to-dos.
- Update the log at the end of each work session, or after a meaningful change.
- Keep anything private (job-search details, rough thoughts) here, not in tracked files.

## Git workflow

Commit and push at reasonable stages, such as after a finished feature, refactor or fix, with small, descriptive commits. Commits and pushes are made as the repo owner (the configured git user). See `CLAUDE.md` for the rules Claude follows.
