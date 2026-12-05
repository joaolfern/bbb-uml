<!-- session: 9d34edb1-9f61-4705-b50b-dbaad368ee8d -->



<pasted_content id="3794">
state-rejected-AudioManager.puml:
- Remove AudioContainer and its arrow. Add ' omitted: AudioContainer (calls Service.init, never AudioManager; container.jsx:183).
- Draw the three clients, each with an arrow to AudioManager and evidence/kind comments from the calls: audio/service.js (init :102, exitAudio :197), useMuteSoundAlert.ts (bridge :21), settings/submenus/notification/component.jsx (bridge :72). Use the stereotypes CLAUDE.md gives for modules/functions where they apply.
- Put them in a "Clients" package like the other diagrams.
Update the diagram description in findings/state.md. Run lint_puml.py, render, check overlaps. Do not commit.
</pasted_content id="3794">

