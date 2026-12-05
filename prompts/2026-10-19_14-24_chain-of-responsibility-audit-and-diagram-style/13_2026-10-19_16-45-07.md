<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
In facade-BbbWebApiGWApp.puml the Clients box says "5 of 7 shown" and two clients are only in a "not drawn" comment (SupportedDocumentFilter, OfficeToPdfConversionSuccessFilter).
1. Confirm 7 is the complete count: grep the whole repo for references to IBbbWebApiGWApp and BbbWebApiGWApp (imports, fields, constructor params, Spring XML injection), excluding the facade itself and tests. Report the list with path:line.
2. For each of the two filters, say whether it depends on the interface or the concrete class, and whether it is a field (association) or not.
3. Draw every client found, retitle the box "Clients" (no "x of y"), and use two rows if needed for layout. Update findings/facade.md if the count or the interface/concrete split changes.
Keep evidence comments, re-render, run the citation check.
</pasted_content id="414d">

