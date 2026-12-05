<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
Final touches to diagrams/design-patterns/facade-BbbWebApiGWApp.puml (keep all evidence comments):
1. Fix the title: recordings go to from-bbb-web-redis-channel, so use "Facade — BbbWebApiGWApp (bbb-common-web → Redis pub/sub)".
2. Remove the line number from the arrow label "publishes to (send, :122)" → "publishes to (send)"; the line stays in the evidence comment.
3. Apply layout hints for a top-to-bottom flow (clients → interface → facade → subsystem → Redis) and shorten the facade arrows that loop around the left edge, as you did for the BaseWorker diagram.
Re-render, run the citation check, and commit with this session's prompts folder.
</pasted_content id="414d">

