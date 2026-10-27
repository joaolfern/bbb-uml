# BigBlueButton Reverse Engineering — Analysis

Architecture and design-pattern analysis of BigBlueButton. The source code lives in the parent directory (`..`); this folder holds only the analysis (findings, diagrams, logs). See `REVERSE_ENGINEERING_LOG.md` for the current status.

## Rendering the diagrams

Diagrams are PlantUML sources in `diagrams/architecture/` and `diagrams/design-patterns/`, rendered to SVG in `diagrams/rendered/`.

### Setup (Ubuntu / WSL)

```sh
sudo apt install -y default-jre graphviz
mkdir -p ~/tools
curl -L -o ~/tools/plantuml.jar https://github.com/plantuml/plantuml/releases/latest/download/plantuml.jar
java -jar ~/tools/plantuml.jar -version   # check
```

The jar must be at `~/tools/plantuml.jar`: the render hook looks for it there.

### Render

Run from this folder (`docs-llm/`):

```sh
for f in diagrams/*/*.puml; do
  java -jar ~/tools/plantuml.jar -tsvg -o "$PWD/diagrams/rendered" "$f"
done
python3 scripts/lint_puml.py   # check the Diagram Output Standard (reports only)
```

When Claude Code is started from this folder, the Stop hook (`.claude/hooks/render_puml.py`) does this automatically: it re-renders every diagram whose SVG is missing or older than its `.puml`, then lints them. The hook uses `$CLAUDE_PROJECT_DIR`, so it only runs when Claude Code is started from `docs-llm/`, not from the parent folder.
