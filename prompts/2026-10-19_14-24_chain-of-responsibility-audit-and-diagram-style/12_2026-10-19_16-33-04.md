<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
Align all diagrams with the professor's UML style (classic GoF/UML, as in his Adapter and Facade slides):

1. Create diagrams/style.iuml with: hide circle, skinparam style strictuml, white class background, black lines, no shadows, plain sans-serif font. Show interfaces with the <<interface>> stereotype above the name. Include it with !include in every .puml under diagrams/ and add the rule to the Diagram Output Standard in CLAUDE.md.
2. Relationships, decided from the code (cite it in the evidence comments):
   - the class holds a field/constructor param of the other → association: solid line, open arrow, role label = the field name (e.g. gw, msgSender, redisStorage);
   - static call, local variable, parameter use, or subscription → dashed dependency.
   Apply this to facade-BbbWebApiGWApp, chain-of-responsibility-BaseWorker, facade-rejected-RunningMeeting and state-rejected-AudioManager.
3. In facade-BbbWebApiGWApp: style the subsystem box like the GoF facade figure (grey border, small italic label "subsystem classes"), and replace the line-number note with a note on createMeeting(...) showing its orchestration as short pseudocode from GW:307-308. Keep the line numbers in evidence comments only.
4. Keep every evidence comment. Re-render, run the citation check, and show me the facade result.
</pasted_content id="414d">

