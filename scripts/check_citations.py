#!/usr/bin/env python3
"""Check that every `path:line` citation in findings/*.md points to a real file and line.
Usage (from docs-llm/):  python3 scripts/check_citations.py [findings/facade.md ...]

Understands: `path/File.java:42`, ranges `:42-58`, comma lists `:42,57,89`,
open ranges `:494+`, and bare `:42` (same file as the previous citation in the cell)."""
import glob
import os
import re
import sys

REPO = os.path.abspath("..")
CITE = re.compile(r"`([\w./@-]+\.\w+)?:(\d+(?:-\d+)?\+?(?:,\s*\d+(?:-\d+)?\+?)*)`")
_lines = {}
_resolved = {}


def nlines(path):
    if path not in _lines:
        full = os.path.join(REPO, path)
        _lines[path] = sum(1 for _ in open(full, errors="ignore")) if os.path.isfile(full) else None
    return _lines[path]


def resolve(path):
    if path in _resolved:
        return _resolved[path]
    result = None
    if os.path.isfile(os.path.join(REPO, path)):
        result = path
    else:
        # citations sometimes omit the leading subsystem dirs or use "..." — try a suffix match
        tail = path.replace(".../", "").lstrip("./")
        hits = [h for h in glob.glob(os.path.join(REPO, "**", tail), recursive=True)
                if "node_modules" not in h]
        if len(hits) == 1:
            result = os.path.relpath(hits[0], REPO)
    _resolved[path] = result
    return result


errors = 0
for md in sys.argv[1:] or sorted(glob.glob("findings/*.md")):
    for n, row in enumerate(open(md, encoding="utf-8"), 1):
        for cell in row.split("|"):
            last = None
            for m in CITE.finditer(cell):
                path = m.group(1)
                if path:
                    last = resolve(path)
                    if last is None:
                        print(f"{md}:{n}  FILE NOT FOUND (or ambiguous)  {path}")
                        errors += 1
                        continue
                elif last is None:
                    continue  # bare ":42" with no file earlier in the cell
                total = nlines(last)
                for part in m.group(2).split(","):
                    part = part.strip().rstrip("+")
                    start, _, end = part.partition("-")
                    end = int(end or start)
                    if end > total:
                        print(f"{md}:{n}  LINE OUT OF RANGE  {last}:{part} (file has {total})")
                        errors += 1

print(f"{errors} problem(s)")
sys.exit(1 if errors else 0)