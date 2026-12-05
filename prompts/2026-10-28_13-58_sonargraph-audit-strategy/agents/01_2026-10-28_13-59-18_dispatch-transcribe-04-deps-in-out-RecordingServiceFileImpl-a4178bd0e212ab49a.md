Transcribe a SonarGraph dependency-table screenshot. Image path (read it with the Read tool):

/home/joaolfern/dev/joao/bbb-uml/docs-llm/sonargraph/2026-10-27/patterns/strategy-RecordingService/04-deps-in-out-RecordingServiceFileImpl.png

Do not read any other file. Only transcribe what is visible in the image.

Instructions:
1. Transcribe every row of the Incoming and Outgoing panes, with these columns: `pane`, `from`, `dependency type`, `to`, `scope`, `count`. Skip the Internal pane. Copy names exactly as shown (including `$` suffixes, package paths, and truncation marks if any text is cut off). If a cell is unreadable, write `?` and say so.
2. If the image shows a table that is split across parts, merge them and remove duplicate rows. (Here there is a single image.)
3. Report the header count of each pane (e.g. `Incoming - To [N elements]`, exactly as printed) and the number of rows you transcribed for that pane.

Return:
- A TSV block (tab-separated, header line `pane	from	dependency type	to	scope	count`) with all rows.
- Then, per pane: header text as printed, header count, rows transcribed.
- Any notes on rows that were hard to read, collapsed tree nodes, or rows that might be cut off at the image edge.
