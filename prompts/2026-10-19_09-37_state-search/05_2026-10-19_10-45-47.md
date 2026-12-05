<!-- session: 25ff3633-2c81-4ed3-b2fa-e58142154d3e -->



<pasted_content id="3f6c">
Create a class diagram for the rejected State candidate AudioManager.bridge (bigbluebutton-html5), for a presentation slide. Save it as diagrams/design-patterns/state-rejected-AudioManager.puml, link it from its row in findings/state.md Rejected Candidates, and in the Presented Example section write: "No findings; presented rejected example: AudioManager.bridge".

Show, based only on the code (`' evidence: path:line` comment on every element and arrow):
- BaseAudioBridge and its 3 subclasses (SFUAudioBridge, LiveKitAudioBridge, SIPBridge).
- AudioManager with its bridge slots and the `bridge` getter; delegation calls (joinAudio, exitAudio).
- loadBridges choosing the bridge from configuration (the switch), and the container passing meeting.audioBridge.
- One note: "Looks like State (abstract type, subclasses, delegation), but the bridge is chosen once by configuration and never swapped by events during the session: Strategy, not State."
Keep it to these elements. Show me the diagram when done.
</pasted_content id="3f6c">

