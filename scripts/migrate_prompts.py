"""One-off migration (2026-12-05): per-input prompt folders -> per-session folders.

Old: prompts/<stamp>/prompt.md + prompts/<stamp>/agents/<file>
New: prompts/<YYYY-MM-DD_HH-MM>_<title>/<NN>_<stamp>.md + agents/<NN>_<file> + session.md

Files are moved with `git mv` (untracked ones with os.rename); their content is not
changed. Every old path cited in tracked text files outside prompts/ is rewritten,
and the old -> new mapping is written to prompts/MIGRATION.md.
Usage: python3 scripts/migrate_prompts.py [--dry-run]
"""
import os
import re
import subprocess
import sys

DRY = "--dry-run" in sys.argv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, "prompts")

# session id prefix (or NOHDR-<date> for folders without a session header) -> title slug
TITLES = {
    "NOHDR-2026-09-17": "initial-pattern-exploration",
    "b90a0726": "facade-search-and-audit",
    "25ff3633": "state-search",
    "e4a59d1e": "chain-of-responsibility-screening",
    "a068d8cb": "chain-of-responsibility-audit-and-diagram-style",
    "3d265da8": "adapter-search",
    "915bbcb1": "adapter-audit",
    "d3b5c152": "singleton-search",
    "0d6e5b68": "singleton-audit",
    "5cd720a8": "factory-method-search",
    "260d0749": "factory-method-audit",
    "c3b93666": "strategy-search",
    "9ca77880": "strategy-audit",
    "86af7128": "composite-search",
    "a3cda6b2": "composite-audit",
    "788f6025": "observer-search",
    "98cc241a": "observer-audit",
    "cb53e500": "coverage-table",
    "5c2acd0c": "architecture-style-analysis",
    "fdb8221d": "architecture-audit",
    "8d7d1011": "sonargraph-session-plan",
    "495da569": "composite-rejected-frame-diagram",
    "ea8c69e1": "pubsub-view-layout",
    "5b65b98e": "diagram-rendering-setup",
    "e89eccb7": "sonargraph-evidence-filing",
    "b8cdab8b": "sonargraph-metrics-transcription",
    "0fd32007": "sonargraph-manifests",
    "8da37484": "sonargraph-audit-factory-method",
    "NOHDR-2026-10-28": "sonargraph-audit-adapter",
    "b65a6a42": "sonargraph-audit-singleton",
    "0e64817c": "sonargraph-audit-strategy",
    "7f1b98fb": "sonargraph-audit-fixes",
    "9d34edb1": "diagram-rules-update",
    "487b1fbd": "coverage-table-update",
    "4a993ffe": "repo-root-restructure",
    "70cf765c": "publish-and-setup-scripts",
    "0537bb61": "final-week-plan",
}

LEGACY = re.compile(r"^(\d{4}-\d{2}-\d{2})_prompt-(\d+)$")


def tracked(path):
    r = subprocess.run(["git", "ls-files", "--error-unmatch", path], cwd=ROOT,
                       capture_output=True)
    return r.returncode == 0


def move(src, dst):
    if DRY:
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if tracked(src):
        subprocess.run(["git", "mv", src, dst], cwd=ROOT, check=True)
    else:
        os.rename(src, dst)


sessions = {}
for d in sorted(os.listdir(P)):
    f = os.path.join(P, d, "prompt.md")
    if not os.path.isfile(f):
        continue
    with open(f, encoding="utf-8") as fh:
        m = re.match(r"<!-- session: (\S+) -->", fh.readline())
    sid = m.group(1) if m else None
    key = sid[:8] if sid else f"NOHDR-{d[:10]}"
    sessions.setdefault(key, {"sid": sid, "inputs": []})["inputs"].append(d)

mapping = []
for key, s in sessions.items():
    if key not in TITLES:
        sys.exit(f"no title for session {key}: {s['inputs']}")
    first = s["inputs"][0]
    lm = LEGACY.match(first)
    start = lm.group(1) if lm else first[:16]
    new = f"{start}_{TITLES[key]}"
    new_abs = os.path.join(P, new)
    for n, d in enumerate(s["inputs"], 1):
        lm = LEGACY.match(d)
        stamp = f"{lm.group(1)}_prompt-{lm.group(2)}" if lm else d
        dst_name = f"{n:02d}_{stamp}.md"
        move(os.path.join(P, d, "prompt.md"), os.path.join(new_abs, dst_name))
        mapping.append((f"prompts/{d}/prompt.md", f"prompts/{new}/{dst_name}"))
        adir = os.path.join(P, d, "agents")
        if os.path.isdir(adir):
            for a in sorted(os.listdir(adir)):
                move(os.path.join(adir, a), os.path.join(new_abs, "agents", f"{n:02d}_{a}"))
                mapping.append((f"prompts/{d}/agents/{a}", f"prompts/{new}/agents/{n:02d}_{a}"))
        mapping.append((f"prompts/{d}/agents/", f"prompts/{new}/agents/"))
        mapping.append((f"prompts/{d}/", f"prompts/{new}/"))
        if not DRY:
            for sub in ("agents", ""):
                p = os.path.join(P, d, sub)
                if os.path.isdir(p) and not os.listdir(p):
                    os.rmdir(p)
    if not DRY:
        sid = s["sid"] or "unknown (no session header)"
        with open(os.path.join(new_abs, "session.md"), "w", encoding="utf-8") as fh:
            fh.write(f"# {TITLES[key]}\n\n- session: {sid}\n- started: {first}\n"
                     f"- inputs: {len(s['inputs'])}\n\n## Models\n\n"
                     "- not recorded (session before 2026-12-05)\n")
    print(f"{new}  <- {len(s['inputs'])} inputs")

# Rewrite citations in tracked text files outside prompts/ (longest old path first).
mapping.sort(key=lambda t: -len(t[0]))
files = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True).stdout.split()
for rel in files:
    if rel.startswith("prompts/") or not rel.endswith((".md", ".py", ".puml", ".json")):
        continue
    if rel == "scripts/migrate_prompts.py":
        continue
    path = os.path.join(ROOT, rel)
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    new_text = text
    for old, new in mapping:
        new_text = new_text.replace(old, new)
    if new_text != text:
        print(f"links rewritten: {rel}")
        if not DRY:
            with open(path, "w", encoding="utf-8") as fh:
                fh.write(new_text)

if not DRY:
    with open(os.path.join(P, "MIGRATION.md"), "w", encoding="utf-8") as fh:
        fh.write("# Prompt folder migration (2026-12-05)\n\nOld path -> new path. "
                 "File contents were not changed.\n\n| Old | New |\n|---|---|\n")
        for old, new in sorted(mapping):
            if not old.endswith("/"):
                fh.write(f"| `{old}` | `{new}` |\n")
