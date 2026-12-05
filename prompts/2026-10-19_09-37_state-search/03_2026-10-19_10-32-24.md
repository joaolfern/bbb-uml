<!-- session: 25ff3633-2c81-4ed3-b2fa-e58142154d3e -->

/detect-state

Phase 1 (screening, whole repository, all subsystems): find State candidates using only structural signals — classes/traits named *State*, sealed traits or interfaces with several implementations used as a field type, fields of such types reassigned at runtime, Akka `context.become` / `FSM`. Do NOT verify in depth. Write a ranked candidate list to findings/state.md (one line each: class, subsystem, signal found, path:line), ranking higher the classes central to the system (meeting lifecycle, voice, recording, client calls).

Phase 2 (verification): apply the full skill to the top 5 candidates only. Stop early if 2 are confirmed. Record rejections. Label Akka `become`/`FSM` as framework-imposed.
