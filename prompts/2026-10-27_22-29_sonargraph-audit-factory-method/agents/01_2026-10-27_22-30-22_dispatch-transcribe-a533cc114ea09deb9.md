You are transcribing a SonarGraph dependency-table screenshot. Read this image with the Read tool:
- /home/joaolfern/dev/bbb/docs-llm/sonargraph/2026-10-27/patterns/factory-method-ValidationService/06-deps-in-out-RequestWithChecksum.png

Do not read any other file in the repository. Do not write any file.

Instructions:
1. Transcribe every row of the Incoming and Outgoing panes, exactly as shown (keep truncated text with `...`). Columns: `pane`, `from`, `dependency type`, `to`, `scope`, `count`. Skip the Internal pane entirely.
2. If rows repeat because of overlapping parts, remove the duplicates. Rows that look alike but differ in dependency type or count are distinct rows: keep them.
3. Report, per pane, the element count in the pane header (e.g. "Incoming - To [N elements]") and the number of rows you transcribed.

Return: the header counts and row counts per pane, then the rows as a tab-separated block with header line `pane	from	dependency_type	to	to_scope	number_of_dependencies`. Mark any cell you cannot read with `?` and say which ones.
