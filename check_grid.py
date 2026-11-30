"""Check that Crew Week follows the 8-point grid.

    python3 check_grid.py

Rules (see styles/tokens.css):
  - Spacing tokens are only --space-8, --space-16, --space-24, --space-32.
  - --space-*, --size-*, --control-* tokens are multiples of 8.
  - Stylesheets don't put raw px on spacing or size properties; they use tokens.
  - JS icons are 16 or 24px, and ring sizes are multiples of 8.
Exempt: type, border/stroke widths, radii, focus outlines, the phone frame,
and any CSS line marked with a /* grid-exempt */ comment (say why next to it).
Exits 1 and lists every problem if anything is off-grid.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).parent
SPACE_ALLOWED = {"8", "16", "24", "32"}
SPACING_PROPS = re.compile(
    r"(?<![\w-])(padding|margin|gap|row-gap|column-gap|width|height|min-width|min-height|"
    r"max-width|max-height|top|right|bottom|left|inset)(-[a-z]+)?\s*:\s*([^;}]*)"
)
problems = []


def report(path, line_no, msg):
    problems.append(f"{path.relative_to(ROOT)}:{line_no}: {msg}")


def lines(path):
    return enumerate(path.read_text().splitlines(), 1)


# Tokens: grid-based scales must be multiples of 8
tokens = ROOT / "styles" / "tokens.css"
for n, line in lines(tokens):
    m = re.search(r"--(space|size|control)-[\w-]+\s*:\s*(\d+)px", line)
    if m and int(m.group(2)) % 8:
        report(tokens, n, f"{m.group(0)} is not a multiple of 8")

# Stylesheets and docs: only allowed space tokens, no raw px on spacing/size props
for path in [*(ROOT / "styles").glob("*.css"), ROOT / "docs" / "design-system.html"]:
    for n, line in lines(path):
        for m in re.finditer(r"var\(--space-(\d+)\)", line):
            if m.group(1) not in SPACE_ALLOWED:
                report(path, n, f"--space-{m.group(1)} is not on the grid (use 8/16/24/32)")
        if path == tokens or "grid-exempt" in line:
            continue
        for m in SPACING_PROPS.finditer(line):
            for px in re.findall(r"(?<![\w.-])(\d+(?:\.\d+)?)px", m.group(3)):
                if float(px) % 8:
                    report(path, n, f"{m.group(1)}{m.group(2) or ''}: {px}px is off-grid; use a token")

# JS: icon sizes and ring sizes
for path in [*(ROOT / "src").rglob("*.js"), ROOT / "docs" / "design-system.html"]:
    for n, line in lines(path):
        for m in re.finditer(r"icon\([^,()]+,\s*(?:[\w.]+\s*\|\|\s*)?(\d+)", line):
            if m.group(1) not in {"16", "24"}:
                report(path, n, f"icon size {m.group(1)} (use 16 or 24)")
        for m in re.finditer(r"iconSize:\s*(\d+)", line):
            if m.group(1) not in {"16", "24"}:
                report(path, n, f"iconSize {m.group(1)} (use 16 or 24)")
        for m in re.finditer(r"Ring\((?:[^,()]+,\s*)?(\d+),\s*\d+,\s*\d+\)", line):
            if int(m.group(1)) % 8:
                report(path, n, f"ring size {m.group(1)} is not a multiple of 8")

if problems:
    print("Off the 8-point grid:")
    print("\n".join("  " + p for p in problems))
    sys.exit(1)
print("8-point grid check passed.")
