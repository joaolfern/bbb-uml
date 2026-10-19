<!-- session: b90a0726-a678-471e-a29e-492209b41fc0 -->



<pasted_content id="cd96">
Create a class diagram for the rejected Facade candidate RunningMeeting (akka-bbb-apps, core.running), for a presentation slide. Save it as diagrams/design-patterns/facade-rejected-RunningMeeting.puml and link it from the Diagram Index and from the RunningMeeting row in findings/facade.md Rejected Candidates.

Show, based only on the code (cite path:line in PlantUML comments for every element and relationship):
- RunningMeeting with its public vals (props, context, clientSettings, outMsgRouter, actorRef), its private models and liveMeeting, and no methods.
- What it creates: LiveMeeting, OutMsgRouter, and the MeetingActor it spawns via context.actorOf. Represent the models as one grouped element ("16 private models") instead of drawing each.
- Its only two clients, BigBlueButtonActor and RunningMeetings, and what BigBlueButtonActor actually does with it: uses actorRef and outMsgRouter directly (forward, send, stop), with path:line.
- One note with the rejection reason: "no operations to delegate; clients take internal handles (actorRef, outMsgRouter) and use them directly — composition root, not a Facade".

Do not invent methods or relationships. Show me the diagram when done.
</pasted_content id="cd96">

