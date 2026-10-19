<!-- session: a068d8cb-f85f-4ed0-a738-c7c23a48f6a9 -->



<pasted_content id="414d">
Improve diagrams/design-patterns/facade-BbbWebApiGWApp.puml for UML correctness (keep all evidence comments):
1. One operation per line (split endMeeting/destroyMeeting and publishedRecording/deletedRecording).
2. Draw the pipeline relationships as dashed dependencies with labels (subscribes / publishes to), consistent with the facade arrows, based on the cited code.
3. Replace the "Redis → akka-apps" node with a class stereotyped «external system».
4. Rename the subsystem frame to "Subsystem hidden by the facade" (or move RedisStorageService out if it is not part of the outbound path).
5. Add a legend: «actor» = Pekko actor, «object» = Scala singleton object, red dashed = bypass, (...) = parameters omitted.
Show me the rendered result.
</pasted_content id="414d">

