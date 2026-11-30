# CLAUDE.md

OurPace: a mobile-first prototype built with plain HTML, CSS and ES modules. No build step, no runtime dependencies (dev tools only, for the checks). See `README.md` for the folder map and how to run it.

## Conventions

- Serve over http to test (`python3 -m http.server`). Modules don't load from `file://`.
- Style through the tokens in `styles/tokens.css` only. No hex/rgb/named colours, font names, raw px spacing, off-scale type or radii anywhere else.
- Never add a colour, font, spacing value or type size to resolve a design conflict. Flag it and ask the user.
- Colour rules: text is `--text-primary`; `--text-secondary` only on `--surface-base`; nothing below 24px regular / 18.66px bold on `--blue`; `--blue`, `--blue-soft`, `--accent-pink`, `--highlight-*` are fills, never text or icons. At most one `--accent-pink` button per screen.
- Buttons stay 32px tall (min-height) with the 48px hit area from `::before`; keep 16px between neighbouring buttons. Use `aria-disabled`, not `disabled`.
- Never convey meaning by colour alone: pair it with an icon and a text label (`Status`, `Badge` in `src/components.js`).
- After any re-render, focus must land somewhere sensible: give controls a `data-focus-key` (Button does this from `act`/`id`) or `data-focus-alias` when one control replaces another.
- Before committing UI changes, run `npm run check` (lint, contrast test, browser audit). All must pass; the 18px-label item is a known, flagged conflict.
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
