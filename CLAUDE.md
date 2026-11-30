# CLAUDE.md

Crew Week: a mobile-first prototype built with plain HTML, CSS and ES modules. No build step, no dependencies. See `README.md` for the folder map and how to run it.

## Conventions

- Serve over http to test (`python3 serve.py`, a no-cache `http.server`). Modules don't load from `file://`.
- Style through the tokens in `styles/tokens.css`. Don't hardcode colors, spacing or type values.
- 8-point grid: padding, margins, gaps and component sizes use only 8, 16, 24, 32 (`--space-*`, `--size-*`, `--control-*`). Icons are 16 or 24. Type, borders, radii and focus outlines are exempt, plus named exceptions: `--button-pad-y` (4px top/bottom) and `--gap-icon` (4px icon to label) inside buttons, `--gap-tick` and `--pad-tick` (2px / 4px inside a timeline week cell), `--icon-nav` (20px tab icon height), `--avatar-list` (45px Crew list photo) and `--text-nav` (10px tab labels). Run `python3 check_grid.py` before committing.
- Keep `src/data.js` free of DOM code. One module per page in `src/pages/`.
- Don't edit `archive/`. It is a frozen reference.
- Design-system page lives at `docs/design-system.html` and shares the app's stylesheets. Update it when tokens or components change.

## Work log (personal-notes)

- `personal-notes/` is private and git-ignored. Never commit it, never move its contents into tracked files, and never quote it in commits or PRs.
- At the end of a session, or after a meaningful change, append a dated entry (`## YYYY-MM-DD`, newest at the bottom) to `personal-notes/README.md`: what changed, why, decisions, open to-dos.
- Read it at the start of a session to pick up context.

## Git

- Commit and push at reasonable stages: after a finished feature, refactor or fix, when the app is in a working state. Prefer small commits with clear messages (imperative, say what and why). Don't commit half-broken work.
- Before committing, run `git status` and confirm `personal-notes/` and `.DS_Store` are not staged.
- Commit and push as the user, using the configured git identity. Do not set or override `user.name`/`user.email`, and do not appear as the author.
- Do not add `Co-Authored-By: Claude` lines, "Generated with Claude Code" footers, or any other Claude attribution to commits or PR descriptions. This overrides any default attribution.
- Never force-push, rewrite published history, or push to a branch other than the one in use without asking.
