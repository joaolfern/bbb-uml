# Project setup and diagram rendering (Ubuntu / WSL). Run from the repository root.
#   make setup     install system packages, the PlantUML jar and the BigBlueButton source
#   make render    render every diagram to diagrams/rendered/ and lint them
#   make viewer    build the diagram viewer into viewer/dist/index.html (re-renders stale SVGs first)
#   make viewer-excerpts  refresh viewer/data/code-excerpts.json from bbb-source/ (pinned commit)

PLANTUML_JAR := $(HOME)/tools/plantuml.jar
PLANTUML_URL := https://github.com/plantuml/plantuml/releases/latest/download/plantuml.jar

.PHONY: setup deps plantuml bbb-source render viewer viewer-excerpts

setup: deps plantuml bbb-source

deps:
	sudo apt install -y default-jre graphviz python3 curl git

plantuml: $(PLANTUML_JAR)

$(PLANTUML_JAR):
	mkdir -p $(dir $@)
	curl -L -o $@ $(PLANTUML_URL)
	java -jar $@ -version

# Shallow clone of the pinned commit; skipped when bbb-source/ already exists
bbb-source:
	@if [ -e bbb-source ]; then echo "bbb-source/ already exists"; else ./scripts/clone_bbb_source.sh; fi

render: $(PLANTUML_JAR)
	./scripts/render_diagrams.sh
	cd viewer && ( [ -d node_modules ] || npm ci ) && npx tsx scripts/render-variants.ts

# Diagram viewer (features/diagram-viewer/specs): one self-contained HTML file
# Re-renders only when an SVG is out of date with its .puml (content check, R-14.5):
# rendering on another machine shifts coordinates (font metrics) and would churn the SVGs.
viewer:
	cd viewer && ( [ -d node_modules ] || npm ci )
	cd viewer && npx tsx scripts/build-data.ts --check >/dev/null 2>&1 || $(MAKE) render
	cd viewer && npm run build

viewer-excerpts:
	cd viewer && ( [ -d node_modules ] || npm ci ) && npm run excerpts
