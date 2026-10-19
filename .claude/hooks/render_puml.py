#!/usr/bin/env python3
"""Stop hook: render every .puml in diagrams/ whose SVG is missing or older than the source.
On a PlantUML syntax error, report it back to Claude so it fixes the diagram."""
import glob, json, os, subprocess, sys

data = json.load(sys.stdin)
root = os.environ.get("CLAUDE_PROJECT_DIR", data.get("cwd", "."))
jar = os.path.expanduser("~/tools/plantuml.jar")
out_dir = os.path.join(root, "diagrams", "rendered")
os.makedirs(out_dir, exist_ok=True)

errors = []
for src in glob.glob(os.path.join(root, "diagrams", "**", "*.puml"), recursive=True):
    svg = os.path.join(out_dir, os.path.splitext(os.path.basename(src))[0] + ".svg")
    if os.path.exists(svg) and os.path.getmtime(svg) >= os.path.getmtime(src):
        continue  # already up to date
    r = subprocess.run(["java", "-jar", jar, "-tsvg", "-o", out_dir, src],
                       capture_output=True, text=True)
    if r.returncode != 0:
        errors.append(f"{os.path.relpath(src, root)}: {(r.stderr or r.stdout).strip()}")
        if os.path.exists(svg):
            os.remove(svg)  # PlantUML writes an error-image SVG; drop it so the next run retries

# Report syntax errors once; don't block again if Claude is already responding to this hook
if errors and not data.get("stop_hook_active"):
    print("PlantUML failed to render:\n" + "\n".join(errors), file=sys.stderr)
    sys.exit(2)
sys.exit(0)