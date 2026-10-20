#!/usr/bin/env python3
"""Stop hook: render every .puml in diagrams/ whose SVG is missing or older than the source,
then lint the diagrams it rendered with scripts/lint_puml.py (report only, nothing is fixed).
On a PlantUML syntax error or a lint problem, report it back to Claude so it fixes the diagram."""
import glob, json, os, subprocess, sys

data = json.load(sys.stdin)
root = os.environ.get("CLAUDE_PROJECT_DIR", data.get("cwd", "."))
jar = os.path.expanduser("~/tools/plantuml.jar")
out_dir = os.path.join(root, "diagrams", "rendered")
os.makedirs(out_dir, exist_ok=True)

errors = []
rendered = []
for src in glob.glob(os.path.join(root, "diagrams", "**", "*.puml"), recursive=True):
    svg = os.path.join(out_dir, os.path.splitext(os.path.basename(src))[0] + ".svg")
    if os.path.exists(svg) and os.path.getmtime(svg) >= os.path.getmtime(src):
        continue  # already up to date
    r = subprocess.run(["java", "-jar", jar, "-tsvg", "-o", out_dir, src],
                       capture_output=True, text=True)
    if r.returncode == 0:
        rendered.append(os.path.relpath(src, root))
    if r.returncode != 0:
        errors.append(f"{os.path.relpath(src, root)}: {(r.stderr or r.stdout).strip()}")
        if os.path.exists(svg):
            os.remove(svg)  # PlantUML writes an error-image SVG; drop it so the next run retries

# Lint what was just rendered (Diagram Output Standard, CLAUDE.md)
if rendered:
    lint = subprocess.run([sys.executable, os.path.join(root, "scripts", "lint_puml.py")] + rendered,
                          capture_output=True, text=True, cwd=root)
    if lint.returncode != 0:
        errors.append("lint_puml.py:\n" + lint.stdout.strip())

# Report syntax errors once; don't block again if Claude is already responding to this hook
if errors and not data.get("stop_hook_active"):
    print("Diagram problems (render or lint):\n" + "\n".join(errors), file=sys.stderr)
    sys.exit(2)
sys.exit(0)