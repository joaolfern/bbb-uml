<!-- session: b90a0726-a678-471e-a29e-492209b41fc0 -->



<pasted_content id="cd96">
Fix diagrams/design-patterns/facade-BbbWebApiGWApp.puml:
1. RecMetaXmlHelper depends on the concrete BbbWebApiGWApp, not the interface (B2).
2. Remove "Spring-injected" from the Clients title; title it "Clients (5 of 7 shown)".
3. Move WebRedisSubscriberActor out of the outbound box; label it "inbound — created, not fronted".
4. Verify the :122 citation on the JsonMsgToAkkaAppsBus arrow; correct or remove it.
5. Add a final node "Redis → akka-apps" after RedisPublisher.
6. Draw MeetingService → RedisStorageService as a red dashed "bypass" arrow.
Cite path:line in comments for every change. Show me the result.
</pasted_content id="cd96">




<pasted_content id="cd96">
Make diagrams auditable:
1. CLAUDE.md, Diagram Output Standard: every element and relationship in a .puml must have a `' evidence: path:line` comment.
2. CLAUDE.md: when a finding row changes, update its diagram in the same step.
3. scripts/check_citations.py: also scan diagrams/**/*.puml.
4. audit-findings skill: for the presented example, also audit its diagram (every element and arrow must match the row and the cited code).
Do not re-audit existing diagrams. Show diffs.
</pasted_content id="cd96">

