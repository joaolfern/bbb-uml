# Audit — Message flows

> **Fixes applied after this audit (2026-12-10, same session as the audit).** The results below describe the files as audited. Applied to [message-flows.md](message-flows.md) and [view-flow-chat-message.puml](../diagrams/architecture/view-flow-chat-message.puml): hop 12 is drawn `->>`; the hop-7 receive citation moved from arrow 4 to arrow 7 and `AkkaAppsRedisSubscriberActor.scala:46` was dropped; arrow 6 cites its receive end; the Verdict says errors found later *in akka-apps* and that graphql-actions' own validation errors reach the mutation (`client.go:188`); hops 2, 3 and 10 got the optional receive citations (`client.go:80`, `index.ts:18`, `rediscli.go:38`).

Independent audit of [message-flows.md](message-flows.md) with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [trace-message-flow](../.claude/skills/trace-message-flow/SKILL.md). Each sampled row and the diagram went to its own fresh subagent (general-purpose, model inherited from the main session claude-opus-5-5). Dispatch prompts are in [prompts/2026-12-10_11-23_deployment-and-message-flows-audit/agents/](../prompts/2026-12-10_11-23_deployment-and-message-flows-audit/agents/) (`*_dispatch-audit-mf-*`). The audit ran in a session other than the one that produced the findings (461424c7…, 2026-12-10).

## Date
2026-12-10

## Sampling
`message-flows.md` has one traced action (public chat message), no `Presented` column and no Rejected Candidates section. The sampling was adapted:
- Always included: the single Summary row (S1, `confirmed`). It was given with the whole "Public chat message" section, because its Verdict refers to hop numbers.
- No row is `Presented: yes`. The sequence diagram is the deliverable of the confirmed trace, so it was audited (D1), with the same section as "the row".
- Remaining Findings rows: Hops 1–13 (N = 13).
  `python3 -c "import random; random.seed('message-flows-2026-12-10'); print(sorted(random.sample(range(1, 13+1), 3)))"` → `[2, 6, 10]`
- Rejected Candidates: none in the file (N = 0), so none were sampled.
- 0 grouped rows.

## Citation check
`python3 scripts/check_citations.py findings/message-flows.md diagrams/architecture/view-flow-chat-message.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| S1 | Public chat message, `confirmed` | Summary | holds | Every hop is cited on both ends by the shared wire name. Each Verdict claim checks out against the code. The middleware diverts every `"query":"mutation` frame to graphql-actions, and the Hasura fallback is commented out ("Fallback to Hasura was disabled"). graphql-actions publishes and then answers `200 true`, and akka-apps' permission checks (which eject the user) run later. New messages reach clients through the Redis-fed `getChatMessageStream`, and history is read through the view `v_chat_message_public` over `chat_message`. Optional: errors raised in graphql-actions itself (input validation) do reach the mutation through the non-200 check (`client.go:188`), so "errors found later" could say "in akka-apps". Hop 3's receive end could cite `app.post('/')` (`index.ts:18`). | `bbb-graphql-middleware/internal/websrv/reader/reader.go:83-86`; `bbb-graphql-middleware/internal/gql_actions/client.go:110-119,131-132,188`; `bbb-graphql-actions/src/index.ts:60,64`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/groupchats/SendGroupChatMessageMsgHdlr.scala:33-38,125-131`; `bbb-graphql-server/bbb_schema.sql:1474-1476` |
| 2 | html5 client → graphql-middleware, `chatSendMessage` | Findings (Hops) | holds | `chatSendMessage` comes from `useMutation(CHAT_SEND_MESSAGE)` and is awaited with `.then()`. The client uses `graphql-ws`, and `reader.go:83-86` forwards mutation frames. The hop is sync because the middleware replies only after `SendGqlActionsRequest` returns. Optional: `reader.go` matches any mutation; the name is first read in `parseGraphQLMutation` (`client.go:80`), which would prove the shared name at the receiving end. | `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/component.tsx:163,479-481`; `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/mutations.tsx:4-6`; `bbb-graphql-middleware/internal/websrv/reader/reader.go:83-86`; `bbb-graphql-middleware/internal/gql_actions/client.go:80-82` |
| 6 | graphql-middleware → html5 client, `chatSendMessage = true` | Findings (Hops) | holds | After `SendGqlActionsRequest` succeeds, the middleware sends a `next` frame with `data: {<mutationFuncName>: true}`. `mutationFuncName` is parsed from the query, so here it is `chatSendMessage`. The receiver is the `useMutation` hook. Optional: the reply means "forwarded to graphql-actions", not "stored". | `bbb-graphql-middleware/internal/gql_actions/client.go:83,110-119,221-226`; `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/component.tsx:161-163` |
| 10 | `from-akka-apps-redis-channel` → graphql-middleware | Findings (Hops) | holds | go-redis `Subscribe` on `from-akka-apps-redis-channel`. The listener loop never replies (async). `GroupChatMessageBroadcastEvtMsg` is allowlisted and dispatched by name to `HandleGroupChatMessageBroadcastEvtMsg`. The listener is started in `main.go:40`. Optional: cite the allowlist entry (`rediscli.go:38`); without it the message is dropped at l. 70. | `bbb-graphql-middleware/internal/websrv/rediscli.go:38,50,152-153`; `bbb-graphql-middleware/cmd/bbb-graphql-middleware/main.go:40` |
| D1 | `view-flow-chat-message.puml` | Diagram | reason-imprecise | All 9 lifelines and 13 messages have evidence comments that show what they claim, the order and wire names match the Hops table, and nothing goes beyond the finding. Failing items: (1) Arrow 12 `HTML5 -> HASURA : chat_message_public` is drawn synchronous (`->`), but the finding marks hop 12 "async (live query)", and the skill's notation draws async as `->>`. (2) Arrow 4 `GAC ->> C_TO` cites receive-side lines of hop 7 (`AkkaAppsRedisSubscriberActor.scala:46`, a generic `subscribe()` that does not name the channel and is not in the finding; `ReceivedJsonMsgHandlerActor.scala:441-442`). The finding's receive end for hop 4 is "— (broker)". (3) Arrow 6 `MWC --> HTML5` cites only the send side; the finding's receive end `component.tsx:161-163` is left out. | `diagrams/architecture/view-flow-chat-message.puml:57-58,61-62,73-74`; `.claude/skills/trace-message-flow/SKILL.md:8` |

## Summary
5 audited (4 rows + 1 diagram): 4 holds, 1 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows.

Before accepting each result, I re-opened the code it cites: `index.ts:60-64`; `client.go:80-84,110-119,131-132`; `reader.go:83-86`; `rediscli.go:38,50,152-153`; `view-flow-chat-message.puml:54-76`; `trace-message-flow/SKILL.md:8`.

Optional fixes for the user (not applied; neither the findings file nor the diagram was edited):
- D1: draw hop 12 as `->>` (or, if a subscription start counts as a call, mark it sync in the Hops table). Move the hop-7 receive citations from arrow 4 to arrow 7 and drop `AkkaAppsRedisSubscriberActor.scala:46` (or add it to hop 7 in the finding). Add `component.tsx:161-163` to arrow 6.
- S1 Verdict: "Errors found later" → "errors found later in akka-apps"; validation errors in graphql-actions still reach the mutation (`client.go:188`).
