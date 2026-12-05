<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
1. Add to the Diagram Output Standard in CLAUDE.md: "Source paths and line numbers go only in evidence comments, never in rendered text (labels, notes, titles). No code or pseudocode in diagrams; behaviour is shown in the snippets. Notes are short plain-language facts only. Partial views say what is shown: 'N of M shown'. One operation per line. Every non-standard stereotype or notation is explained in a legend."
2. Apply it to every .puml under diagrams/. In facade-LoggerFactory specifically:
   - retitle the clients box "Clients (4 of 112 importing files shown)" and confirm 112 with a grep (record the command in an evidence comment);
   - remove the path/line note (keep its references as evidence comments);
   - split the combined error/warn/info and debug/trace operations;
   - draw the error-boundary bypass as a red arrow, as in the BbbWebApiGWApp diagram;
   - add a legend (underline = static/module-level, «module», «function», «not exported», «3rd party», red arrow = bypass).
   In facade-BbbWebApiGWApp: remove the createMeeting pseudocode note.
3. List any other diagram the rule changed. Keep evidence comments, re-render, run the citation check.
</pasted_content id="414d">

