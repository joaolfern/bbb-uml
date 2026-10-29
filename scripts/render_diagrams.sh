#!/usr/bin/env bash
# Render every diagrams/*/*.puml to SVG in diagrams/rendered/, then lint them
# against the Diagram Output Standard (lint_puml.py reports only, nothing is fixed).
# Usage:  ./scripts/render_diagrams.sh
set -euo pipefail

cd "$(dirname "$0")/.."
JAR=~/tools/plantuml.jar

if [ ! -f "$JAR" ]; then
  echo "$JAR not found; see README 'Rendering the diagrams > Setup'." >&2
  exit 1
fi

java -jar "$JAR" -tsvg -o "$PWD/diagrams/rendered" diagrams/*/*.puml
python3 scripts/lint_puml.py || true  # findings are for review, not a render failure
