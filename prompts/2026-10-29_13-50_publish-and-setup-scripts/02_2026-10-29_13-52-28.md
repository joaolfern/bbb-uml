<!-- session: 70cf765c-602a-4cbe-9826-8db0ba12062a -->

this should be an ecapsulated script 

<pasted_content id="af56">

```sh
for f in diagrams/*/*.puml; do
  java -jar ~/tools/plantuml.jar -tsvg -o "$PWD/diagrams/rendered" "$f"
done
python3 scripts/lint_puml.py   # check the Diagram Output Standard (reports only)
```
</pasted_content id="af56">

