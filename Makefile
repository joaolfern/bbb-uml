# Project setup and diagram rendering (Ubuntu / WSL). Run from the repository root.
#   make setup     install system packages, the PlantUML jar and the BigBlueButton source
#   make render    render every diagram to diagrams/rendered/ and lint them

PLANTUML_JAR := $(HOME)/tools/plantuml.jar
PLANTUML_URL := https://github.com/plantuml/plantuml/releases/latest/download/plantuml.jar

.PHONY: setup deps plantuml bbb-source render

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
