#!/usr/bin/env python3
"""Check that code snippets under findings/snippets/ are verbatim extracts of bbb-source/.

Usage: python3 scripts/check_snippets.py [findings/snippets/<file>.md ...]
       (default: every findings/snippets/*.md)

A part heading `### N. `path:a-b`` may list several ranges and files:
`path:a-b`, `:c-d` (same file), `Other.java:e` (same directory, or a unique suffix),
and a header line "Paths are relative to `dir/`" sets a prefix for the whole file.
Every line of the part's fenced code block(s) must equal the source line at its position,
walking the ranges in order. A gap marker line `... (lines X-Y omitted...)` (any comment
syntax) skips lines X..Y and X must be the next line due; a jump between two ranges of the
same file needs a gap marker, a move to the next file does not.
Errors: mismatch, gap out of place, unmarked jump, line outside every range, range past the
end of the file, unknown path, bbb-source/ not at the pinned commit.
Warnings: a part over 10 code lines, a file over 30 code lines, a part that stops before the
end of its last range, a line that differs only in trailing whitespace.
Only reports; exit status 1 if there is any error.
"""
import glob
import os
import re
import subprocess
import sys

PINNED = "4c3a477fe3e34a7da6854c491be2c8d02e83c083"
SRC = "bbb-source"
HEAD_RE = re.compile(r"^###\s+\d+\.\s+(.*)$")
TOKEN_RE = re.compile(r"`([^`]*?):(\d+)(?:\s*-\s*(\d+))?`")
GAP_RE = re.compile(r"\.\.\.\s*\(lines?\s+(\d+)(?:\s*[-–]\s*(\d+))?\s+omitted[^)]*\)")
PREFIX_RE = re.compile(r"[Pp]aths are relative to `([^`]+)`")
PART_MAX, FILE_MAX = 10, 30

_cache = {}
_tracked = None


def tracked():
    global _tracked
    if _tracked is None:
        out = subprocess.run(["git", "-C", SRC, "ls-files"], capture_output=True, text=True).stdout
        _tracked = out.split("\n")
    return _tracked


def resolve(path, prefix, prev):
    cands = []
    if prefix:
        cands.append(os.path.join(prefix, path))
    cands.append(path)
    if prev and "/" not in path:
        cands.append(os.path.join(os.path.dirname(prev), path))
    for c in cands:
        if os.path.isfile(os.path.join(SRC, c)):
            return os.path.normpath(c)
    hits = [t for t in tracked() if t.endswith("/" + path)]
    return hits[0] if len(hits) == 1 else None


def source(path):
    if path not in _cache:
        with open(os.path.join(SRC, path), encoding="utf-8", errors="replace") as f:
            lines = f.read().split("\n")
        if lines and lines[-1] == "":
            lines.pop()
        _cache[path] = lines
    return _cache[path]


def parts(md_lines):
    """Yield (heading_lineno, heading_text, [block, ...]); a block is [(md_lineno, line), ...]."""
    cur = None
    in_block = False
    block = None
    for i, line in enumerate(md_lines, 1):
        if in_block:
            if line.startswith("```"):
                in_block = False
                if cur is not None:
                    cur[2].append(block)
            else:
                block.append((i, line))
            continue
        m = HEAD_RE.match(line)
        if m:
            if cur:
                yield cur
            cur = [i, m.group(1), []]
        elif line.startswith("```"):
            in_block = True
            block = []
        elif line.startswith("#") and cur:
            yield cur
            cur = None
    if cur:
        yield cur


def segments(heading, prefix, where, errors):
    segs, prev = [], None
    for m in TOKEN_RE.finditer(heading):
        path, a = m.group(1).strip(), int(m.group(2))
        b = int(m.group(3) or a)
        if path == "":
            if prev is None:
                errors.append(f"{where}: range `:{a}` without a file")
                return None
            full = prev
        else:
            full = resolve(path, prefix, prev)
            if full is None:
                errors.append(f"{where}: no such file (or ambiguous suffix) {path}")
                return None
        n = len(source(full))
        if a < 1 or b < a or b > n:
            errors.append(f"{where}: range {a}-{b} outside {full} (1-{n})")
            return None
        segs.append((full, a, b))
        prev = full
    if not segs:
        errors.append(f"{where}: heading cites no `path:a-b`")
        return None
    return segs


def check_file(md):
    errors, warnings = [], []
    with open(md, encoding="utf-8") as f:
        text = f.read()
    md_lines = text.split("\n")
    pm = PREFIX_RE.search(text)
    prefix = pm.group(1) if pm else ""
    total = nparts = 0
    for hline, heading, blocks in parts(md_lines):
        nparts += 1
        where = f"{md}:{hline}"
        segs = segments(heading, prefix, where, errors)
        if segs is None:
            continue
        if not blocks:
            errors.append(f"{where}: heading without a code block")
            continue
        k = 0
        path, pos = segs[0][0], segs[0][1]
        code = 0
        broken = False

        def settle():
            """Move to the segment that holds pos; False if pos is in no segment."""
            nonlocal k, path, pos
            while pos > segs[k][2] and k + 1 < len(segs):
                if segs[k + 1][0] != path:
                    k += 1
                    path, pos = segs[k][0], segs[k][1]
                    return True
                if pos < segs[k + 1][1]:
                    return False
                k += 1
            return segs[k][1] <= pos <= segs[k][2]

        for block in blocks:
            for mdl, line in block:
                if broken:
                    break
                g = GAP_RE.search(line)
                if g:
                    x, y = int(g.group(1)), int(g.group(2) or g.group(1))
                    if x != pos or y < x:
                        errors.append(f"{md}:{mdl}: gap {x}-{y} out of place (next line due {path}:{pos})")
                        broken = True
                    pos = y + 1
                    continue
                code += 1
                if not settle():
                    errors.append(f"{md}:{mdl}: line {path}:{pos} is outside the heading's ranges (unmarked jump or missing gap marker)")
                    broken = True
                    continue
                want = source(path)[pos - 1]
                if line != want:
                    if line.rstrip() == want.rstrip():
                        warnings.append(f"{md}:{mdl}: trailing whitespace differs from {path}:{pos}")
                    else:
                        errors.append(f"{md}:{mdl}: differs from {path}:{pos}\n      snippet: {line!r}\n      source:  {want!r}")
                        broken = True
                pos += 1
        if not broken:
            if k < len(segs) - 1 or pos <= segs[-1][2]:
                warnings.append(f"{where}: code stops at {path}:{pos - 1}, heading goes to {segs[-1][0]}:{segs[-1][2]}")
        if code > PART_MAX:
            warnings.append(f"{where}: part has {code} code lines (> {PART_MAX})")
        total += code
    if nparts == 0:
        errors.append(f"{md}: no `### N. path:a-b` part")
    if total > FILE_MAX:
        warnings.append(f"{md}: {total} code lines (> {FILE_MAX})")
    return errors, warnings


def main():
    try:
        head = subprocess.run(["git", "-C", SRC, "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        sys.exit(f"{SRC}/ missing or not a git checkout")
    if head != PINNED:
        sys.exit(f"{SRC}/ is at {head}, not the pinned {PINNED}; refusing to check")
    targets = sys.argv[1:] or sorted(glob.glob("findings/snippets/*.md"))
    ne = nw = 0
    for md in targets:
        errors, warnings = check_file(md)
        for e in errors:
            print("ERROR", e)
        for w in warnings:
            print("WARN ", w)
        ne += len(errors)
        nw += len(warnings)
    print(f"{len(targets)} files, {ne} errors, {nw} warnings")
    sys.exit(1 if ne else 0)


if __name__ == "__main__":
    main()
