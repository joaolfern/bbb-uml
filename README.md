# BigBlueButton Reverse Engineering — Analysis

Architecture and design-pattern analysis of BigBlueButton. This repository holds only the analysis (findings, diagrams, logs); the BigBlueButton source code it cites is expected in the parent directory (`..`), see [Workspace setup](#workspace-setup). See `REVERSE_ENGINEERING_LOG.md` for the current status.

## Workspace setup

The analysis was done against BigBlueButton commit `4c3a477fe3e34a7da6854c491be2c8d02e83c083` (merge of PR #25781, 2026-09-11):
https://github.com/bigbluebutton/bigbluebutton/tree/4c3a477fe3e34a7da6854c491be2c8d02e83c083

Every `path:line` citation, `scripts/check_citations.py`, `scripts/jvm_root_deps.py` and the Claude Code settings resolve source paths through `..`, so this repository must be cloned **inside** a BigBlueButton checkout of that commit, as the folder `docs-llm/`:

```
bbb/                 BigBlueButton source, pinned at 4c3a477f
└── docs-llm/        this repository
```

```sh
# 1. BigBlueButton source at the pinned commit (shallow: only that snapshot)
mkdir bbb && cd bbb
git init
git remote add origin https://github.com/bigbluebutton/bigbluebutton.git
git fetch --depth 1 origin 4c3a477fe3e34a7da6854c491be2c8d02e83c083
git checkout --detach FETCH_HEAD

# 2. This repository inside it
git clone <this-repo-url> docs-llm
echo docs-llm/ >> .git/info/exclude   # keep the BBB repo from seeing the nested repo

# 3. Work from here, so the Claude Code hooks and relative paths work
cd docs-llm
```

Drop `--depth 1` if you want BigBlueButton's full history (around 1 GB).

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
