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

On Ubuntu / WSL (needs `make`: `sudo apt install -y make`):

```sh
git clone <this-repo-url> bbb-uml
cd bbb-uml
make setup
```

`make setup` installs the system packages (Java, Graphviz, Python 3, curl, git), downloads the PlantUML jar to `~/tools/plantuml.jar`, and runs `scripts/clone_bbb_source.sh`, which does a shallow fetch of only the pinned commit into `bbb-source/`. Each step is also its own target: `make deps`, `make plantuml`, `make bbb-source`.

For BigBlueButton's full history (around 1 GB), run `./scripts/clone_bbb_source.sh --full` instead of `make bbb-source`. Start Claude Code from the repository root so the hooks run.

## Rendering the diagrams

Diagrams are PlantUML sources in `diagrams/architecture/` and `diagrams/design-patterns/`, rendered to SVG in `diagrams/rendered/`.

`make setup` installs PlantUML (see [Workspace setup](#workspace-setup)). The jar must be at `~/tools/plantuml.jar`: the render hook looks for it there.

```sh
make render
```

It runs `scripts/render_diagrams.sh`, which renders every diagram to `diagrams/rendered/`, then runs `scripts/lint_puml.py` to check the Diagram Output Standard (reports only).

When Claude Code is started from this folder, the Stop hook (`.claude/hooks/render_puml.py`) does this automatically: it re-renders every diagram whose SVG is missing or older than its `.puml`, then lints them. The hook uses `$CLAUDE_PROJECT_DIR`, so it only runs when Claude Code is started from the repository root, not from `bbb-source/`.
