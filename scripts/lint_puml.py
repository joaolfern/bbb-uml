#!/usr/bin/env python3
"""Lint PlantUML diagrams against the Diagram Output Standard in CLAUDE.md. Reports only; never edits.
Usage (from the repo root):  python3 scripts/lint_puml.py [diagrams/design-patterns/x.puml ...]
With no arguments, lints every .puml under diagrams/.

Checks, reported as path:line:
  legend         any legend block (diagrams have no legend)
  note           a note without a `' note-justification: <why>` comment directly above it
  role-label     any role label on an arrow, so a human can confirm it names a pattern participant
  path-in-text   rendered text (title, labels, notes, names) containing a file path or a :line reference
  long-label     an arrow label longer than 4 words
  partial-small  a group titled "N of M shown" with M <= 8 (groups of up to 8 classes are drawn in full)
  partial-count  a group titled "N of M shown" without exactly M - N `' omitted: <class> (<reason>)` comments
                 in the comment block directly above it
Exit status: 0 when clean, 1 when problems were found."""
import glob
import re
import sys

EXT = r"(?:java|scala|rb|js|jsx|ts|tsx|groovy|go|py|ya?ml|xml|puml|iuml|sh)"
PATH = re.compile(r"(?:[\w.@-]+/)+[\w.@-]+\.%s\b|\b[\w-]+\.%s\b" % (EXT, EXT))
LINE_REF = re.compile(r"(?<![\w#])(?:[\w.@/-]*):\d+(?:-\d+)?\b")
COLOR = re.compile(r"#[\w]+(?:;line:[\w]+)?|line:#?\w+|<color:[^>]*>|</color>|<size:\d+>|</size>")
STEREO = re.compile(r"<<\s*([^<>]+?)\s*>>|«([^»]+)»")
MULTIPLICITY = re.compile(r"^[\d*.\s]+$")
DECL = re.compile(r"^\s*(?:abstract\s+class|abstract|class|interface|enum|object|node|component|rectangle|package|together)\s+"
                  r"(?:\"((?:[^\"\\]|\\.)*)\"|([\w.:]+))(?:\s+as\s+([\w.]+))?(.*)$")
PARTIAL = re.compile(r"\b(\d+)\s+of\s+(\d+)\b[^\"]*\bshown\b", re.I)
GROUP = re.compile(r"^\s*(?:package|together|rectangle|node|component|frame|folder|namespace)\s+\"((?:[^\"\\]|\\.)*)\"", re.I)
OMITTED = re.compile(r"^'\s*omitted:\s*\S+.*\(.+\)\s*$")
NOTE = re.compile(r"^note\s+(?:(?:left|right|top|bottom)(?:\s+of\s+[\w.]+(?:::[\w]+)?)?|on\s+link|as\s+\w+)\s*(?::\s*(.*))?$", re.I)
ARROW = re.compile(r"^\s*([\w.]+)\s+(?:\"([^\"]*)\"\s+)?([<|*o#x}+^.\-\[\],=\w]*?(?:--|\.\.|-[\w\[\],=#.]*-|\.[\w\[\],=#.]*\.)[^\s\"]*)\s+"
                   r"(?:\"([^\"]*)\"\s+)?([\w.]+)\s*(?::\s*(.*))?$")


def words(label):
    text = STEREO.sub(" x ", label.replace("\\n", " "))
    return [w for w in re.split(r"[\s,/]+", text) if re.search(r"\w", w)]


def clean(text):
    return COLOR.sub(" ", text)


def justified(lines, idx):
    """True when the contiguous comment block right above lines[idx] has a note-justification line."""
    i = idx - 1
    while i >= 0 and lines[i].strip().startswith("'"):
        if re.match(r"^'\s*note-justification:\s*\S", lines[i].strip()):
            return True
        i -= 1
    return False


def omitted_above(lines, idx):
    """Number of `' omitted: <class> (<reason>)` lines in the contiguous comment block right above lines[idx]."""
    count, i = 0, idx - 1
    while i >= 0 and lines[i].strip().startswith("'"):
        if OMITTED.match(lines[i].strip()):
            count += 1
        i -= 1
    return count


def lint(path):
    problems = []
    lines = open(path, encoding="utf-8").read().split("\n")
    in_note = in_legend = False

    def report(n, kind, msg):
        problems.append(f"{path}:{n}: {kind}: {msg}")

    def check_text(n, text, where):
        t = clean(text)
        m = PATH.search(t) or LINE_REF.search(t)
        if m:
            report(n, "path-in-text", f"{where} contains '{m.group(0)}'")

    for n, raw in enumerate(lines, 1):
        line = raw.strip()
        if not line or line.startswith("'") or line.startswith("!"):
            continue
        low = line.lower()
        if in_legend:
            in_legend = low != "endlegend"
            continue
        if in_note:
            if low in ("end note", "endnote"):
                in_note = False
            else:
                check_text(n, line, "note")
            continue
        if low.startswith("legend"):
            report(n, "legend", "diagrams have no legend")
            in_legend = True
            continue
        if low.startswith("note "):
            if not justified(lines, n - 1):
                report(n, "note", "note without a `' note-justification:` comment directly above it")
            q = re.match(r'note\s+"((?:[^"\\]|\\.)*)"', line)
            m = NOTE.match(line)
            if q:                              # note "text" as N
                check_text(n, q.group(1), "note")
            elif m and m.group(1) is not None:  # one-line note: note right of X : text
                check_text(n, m.group(1), "note")
            else:                              # block note, closed by "end note"
                in_note = True
            continue
        if low.startswith(("title ", "header ", "footer ", "caption ")):
            check_text(n, line.split(None, 1)[1], "title")
            continue
        if low.startswith(("skinparam", "hide ", "show ", "@", "<style", "</style", "allowmixing",
                           "left to right", "top to bottom", "}")):
            continue
        g = GROUP.match(line)
        pm = PARTIAL.search(g.group(1)) if g else None
        if pm:
            shown, total = int(pm.group(1)), int(pm.group(2))
            if total <= 8:
                report(n, "partial-small", f"'{pm.group(0)}': groups of up to 8 are drawn in full")
            found = omitted_above(lines, n - 1)
            if found != total - shown:
                report(n, "partial-count", f"'{pm.group(0)}' needs {total - shown} `' omitted:` comment(s) above it, found {found}")
        d = DECL.match(line)
        if d:
            check_text(n, (d.group(1) or d.group(2)).replace("\\n", " "), "name")
            continue
        a = ARROW.match(line)
        if a:
            for role in (a.group(2), a.group(4)):
                if role:
                    name = " ".join(p for p in role.split("\\n") if not MULTIPLICITY.match(p)).strip()
                    if name:
                        report(n, "role-label", f"role '{name}': confirm it names a pattern participant")
                    check_text(n, role, "role")
            label = a.group(6) or ""
            if label:
                check_text(n, label, "arrow label")
                if len(words(label)) > 4:
                    report(n, "long-label", f"'{label}' has {len(words(label))} words")
            continue
        check_text(n, line, "text")        # class members and anything else that is rendered
    return problems


def main(paths):
    paths = paths or sorted(glob.glob("diagrams/**/*.puml", recursive=True))
    problems = []
    for p in paths:
        problems += lint(p)
    print("\n".join(problems + [f"{len(problems)} problem(s)"]))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
