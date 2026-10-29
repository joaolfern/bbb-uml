# BigBlueButton Reverse Engineering — Analysis

Architecture and design-pattern analysis of BigBlueButton. This repository holds only the analysis (findings, diagrams, logs); the BigBlueButton source code it cites goes in `bbb-source/`, a git-ignored clone, see [Workspace setup](#workspace-setup). See `REVERSE_ENGINEERING_LOG.md` for the current status.

## Workspace setup

The analysis was done against BigBlueButton commit `4c3a477fe3e34a7da6854c491be2c8d02e83c083` (merge of PR #25781, 2026-09-11):
https://github.com/bigbluebutton/bigbluebutton/tree/4c3a477fe3e34a7da6854c491be2c8d02e83c083

Every `path:line` citation is relative to the BigBlueButton repository root, and `scripts/check_citations.py` and `scripts/jvm_root_deps.py` resolve them in `bbb-source/`:

```
<this repo>/
├── bbb-source/      BigBlueButton source, pinned at 4c3a477f (git-ignored)
├── diagrams/
├── findings/
└── ...
```

```sh
git clone <this-repo-url> bbb-uml
cd bbb-uml
./scripts/clone_bbb_source.sh
```

`scripts/clone_bbb_source.sh` does a shallow fetch of only the pinned commit into `bbb-source/`. The same by hand:

```sh
git init bbb-source
cd bbb-source
git remote add origin https://github.com/bigbluebutton/bigbluebutton.git
git fetch --depth 1 origin 4c3a477fe3e34a7da6854c491be2c8d02e83c083
git checkout --detach FETCH_HEAD
```

Pass `--full` to the script (or drop `--depth 1`) if you want BigBlueButton's full history (around 1 GB). Start Claude Code from the repository root so the hooks run.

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

Run from the repository root:

```sh
for f in diagrams/*/*.puml; do
  java -jar ~/tools/plantuml.jar -tsvg -o "$PWD/diagrams/rendered" "$f"
done
python3 scripts/lint_puml.py   # check the Diagram Output Standard (reports only)
```

When Claude Code is started from this folder, the Stop hook (`.claude/hooks/render_puml.py`) does this automatically: it re-renders every diagram whose SVG is missing or older than its `.puml`, then lints them. The hook uses `$CLAUDE_PROJECT_DIR`, so it only runs when Claude Code is started from the repository root, not from `bbb-source/`.
