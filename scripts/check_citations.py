#!/usr/bin/env python3
"""Check that every `path:line` citation in findings/*.md and diagrams/**/*.puml points to a real file and line.
Usage (from the repo root):  python3 scripts/check_citations.py [findings/facade.md diagrams/design-patterns/x.puml ...]

Markdown: citations in backticks, checked per table cell.
Understands: `path/File.java:42`, ranges `:42-58`, comma lists `:42,57,89`,
open ranges `:494+`, and bare `:42` (same file as the previous citation in the cell).

PlantUML: citations in comment lines (starting with '), checked per line, without backticks.
Same forms, plus abbreviations declared in a header comment as `'   GW = path/to/File.scala`
(a file) or `'   CMR = path/to/dir` (a directory, used as `CMR/File.scala:12`)."""
import glob
import os
import re
import sys

REPO = os.path.abspath("bbb-source")
CITE = re.compile(r"`([\w./@-]+\.\w+)?:(\d+(?:-\d+)?\+?(?:,\s*\d+(?:-\d+)?\+?)*)`")
PUML_CITE = re.compile(r"(?<![\w/.@-])([\w./@-]+)?:(\d+(?:-\d+)?\+?(?:,\s*\d+(?:-\d+)?\+?)*)(?![\w:])")
PUML_ALIAS = re.compile(r"^\s*'\s+([A-Z][A-Z0-9]{1,5})\s*=\s*(\S+)\s*$")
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
    elif os.path.isfile(path):
        # a file of this analysis repo (diagram, skill) rather than of the BBB source
        result = os.path.abspath(path)
    else:
        # citations sometimes omit the leading subsystem dirs or use "..." — try a suffix match
        tail = path.replace(".../", "").lstrip("./")
        hits = [h for h in glob.glob(os.path.join(REPO, "**", tail), recursive=True)
                if "node_modules" not in h]
        if len(hits) == 1:
            result = os.path.relpath(hits[0], REPO)
    _resolved[path] = result
    return result


def check_lines(where, last, spec):
    """Check every line number in spec (e.g. "42-58, 60") against file `last`."""
    problems = 0
    total = nlines(last)
    for part in spec.split(","):
        part = part.strip().rstrip("+")
        start, _, end = part.partition("-")
        end = int(end or start)
        if end > total:
            print(f"{where}  LINE OUT OF RANGE  {last}:{part} (file has {total})")
            problems += 1
    return problems


def check_md(md):
    problems = 0
    for n, row in enumerate(open(md, encoding="utf-8"), 1):
        for cell in row.split("|"):
            last = None
            for m in CITE.finditer(cell):
                path = m.group(1)
                if path:
                    last = resolve(path)
                    if last is None:
                        print(f"{md}:{n}  FILE NOT FOUND (or ambiguous)  {path}")
                        problems += 1
                        continue
                elif last is None:
                    continue  # bare ":42" with no file earlier in the cell
                problems += check_lines(f"{md}:{n}", last, m.group(2))
    return problems


def check_puml(puml):
    lines = open(puml, encoding="utf-8").read().splitlines()
    aliases = dict(m.groups() for m in map(PUML_ALIAS.match, lines) if m)
    problems = 0
    for n, line in enumerate(lines, 1):
        if not line.lstrip().startswith("'") or PUML_ALIAS.match(line):
            continue  # only comment lines carry evidence; alias declarations are not citations
        last = None
        for m in PUML_CITE.finditer(line):
            token = m.group(1)
            if token:
                head, _, rest = token.partition("/")
                if token in aliases:
                    path = aliases[token]
                elif head in aliases and rest:
                    path = os.path.join(aliases[head], rest)
                elif "." in token:
                    path = token
                else:
                    print(f"{puml}:{n}  UNKNOWN ABBREVIATION  {token}")
                    problems += 1
                    continue
                last = resolve(path)
                if last is None:
                    print(f"{puml}:{n}  FILE NOT FOUND (or ambiguous)  {token}")
                    problems += 1
                    continue
            elif last is None:
                continue  # bare ":42" with no file earlier in the line
            problems += check_lines(f"{puml}:{n}", last, m.group(2))
    return problems


targets = sys.argv[1:] or sorted(glob.glob("findings/*.md")) + sorted(glob.glob("diagrams/**/*.puml", recursive=True))
errors = 0
for target in targets:
    errors += check_puml(target) if target.endswith(".puml") else check_md(target)

print(f"{errors} problem(s)")
sys.exit(1 if errors else 0)