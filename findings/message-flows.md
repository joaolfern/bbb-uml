# Message Flows — Findings

Skill: [trace-message-flow](../.claude/skills/trace-message-flow/SKILL.md). One section per traced user action. Paths are relative to `bbb-source/`.

## Summary

| Action | Confidence | Diagram |
|---|---|---|
| Public chat message | confirmed | [view-flow-chat-message.puml](../diagrams/architecture/view-flow-chat-message.puml) · snippet: [view-flow-chat-message.md](snippets/view-flow-chat-message.md) |

## Public chat message

Traced 2026-12-10 in the main session (claude-opus-5-5), no subagents.

### Verdict

Sending a chat message uses **three of the architecture's paths in one action**: a synchronous request chain (GraphQL over WebSocket, then HTTP), **Redis publish-subscribe** in both directions around akka-apps, and the **shared PostgreSQL database** read by Hasura.

- **The broker decouples the write from the reply.** graphql-actions publishes `SendGroupChatMessageMsg` and answers `200 true` right away (hops 4–6). The browser's mutation therefore succeeds before akka-apps has validated or stored the message. Errors found later in akka-apps, such as a failed permission check that ejects the user, never reach that mutation. Errors raised by graphql-actions itself (input validation) do reach it, through the middleware's non-200 check (`bbb-graphql-middleware/internal/gql_actions/client.go:188`).
- **Hasura is not on the write path.** `actions.yaml` declares `chatSendMessage` as a Hasura action, but graphql-middleware intercepts every browser mutation and posts it to graphql-actions itself (hops 2–3). The Hasura action handler is still configured; this trace did not determine which callers use it (open thread).
- **Two read paths.** New messages reach the open clients through a middleware-handled stream fed by Redis (`getChatMessageStream`, hops 10–11), not through a database subscription. The message list (`chat_message_public`) is a Hasura subscription over the view `v_chat_message_public` of the table akka-apps writes (hops 12–13). That read is the shared-database bypass of the broker recorded in [architecture.md](architecture.md).

### Hops

| # | From | To | Message (wire name) | Sync/async | Evidence (send) | Evidence (receive) |
|---|---|---|---|---|---|---|
| 1 | User | html5 client | submit | sync | `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/component.tsx:651` | `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/component.tsx:434` |
| 2 | html5 client | graphql-middleware | `chatSendMessage` (GraphQL mutation over WebSocket) | sync | `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/component.tsx:479-481`, `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/mutations.tsx:4-6` | `bbb-graphql-middleware/internal/websrv/reader/reader.go:83-86`, `bbb-graphql-middleware/internal/gql_actions/client.go:80` |
| 3 | graphql-middleware | graphql-actions | `chatSendMessage` (HTTP POST) | sync | `bbb-graphql-middleware/internal/gql_actions/client.go:80-82,174` | `bbb-graphql-actions/src/index.ts:18,36`, `bbb-graphql-actions/src/imports/redisMessageFactory.ts:7-8`, `bbb-graphql-actions/src/actions/chatSendMessage.ts:14` |
| 4 | graphql-actions | `to-akka-apps-redis-channel` | `SendGroupChatMessageMsg` | async (publish) | `bbb-graphql-actions/src/index.ts:60` | — (broker) |
| 5 | graphql-actions | graphql-middleware | `200 true` | reply | `bbb-graphql-actions/src/index.ts:64` | `bbb-graphql-middleware/internal/gql_actions/client.go:174` |
| 6 | graphql-middleware | html5 client | `chatSendMessage = true` | reply | `bbb-graphql-middleware/internal/gql_actions/client.go:110-119` | `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/component.tsx:161-163` |
| 7 | `to-akka-apps-redis-channel` | akka-apps | `SendGroupChatMessageMsg` | async (subscribe) | — (broker) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/Boot.scala:102-103`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/pubsub/senders/ReceivedJsonMsgHandlerActor.scala:441-442`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/MeetingActor.scala:776-777`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/groupchats/SendGroupChatMessageMsgHdlr.scala:19` |
| 8 | akka-apps | PostgreSQL | insert into `chat_message` | async (queued) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/groupchats/GroupChat.scala:43`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/ChatMessageDAO.scala:55-57` | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/ChatMessageDAO.scala:26`, `bbb-graphql-server/bbb_schema.sql:1243` |
| 9 | akka-apps | `from-akka-apps-redis-channel` | `GroupChatMessageBroadcastEvtMsg` | async (publish) | `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/groupchats/SendGroupChatMessageMsgHdlr.scala:125-131`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/FromAkkaAppsMsgSenderActor.scala:152-153` | — (broker) |
| 10 | `from-akka-apps-redis-channel` | graphql-middleware | `GroupChatMessageBroadcastEvtMsg` | async (subscribe) | — (broker) | `bbb-graphql-middleware/internal/websrv/rediscli.go:38,50,152-153` |
| 11 | graphql-middleware | html5 client (each participant) | `getChatMessageStream` data | async (push) | `bbb-graphql-middleware/internal/streaming_server/chatMessageStream.go:35-40` | `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/alert/queries.ts:21-23`, `bbb-graphql-middleware/internal/websrv/reader/reader.go:19` |
| 12 | html5 client | Hasura (through graphql-middleware) | `chat_message_public` subscription | async (live query) | `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-list/page/queries.ts:4-6` | `bbb-graphql-middleware/config/config.yml:35`, `bbb-graphql-middleware/internal/hasura/client.go:96`, `bbb-graphql-server/metadata/databases/BigBlueButton/tables/public_v_chat_message_public.yaml:2,7` |
| 13 | Hasura | PostgreSQL | select from `v_chat_message_public` | sync | `bbb-graphql-server/metadata/databases/databases.yaml:19` | `bbb-graphql-server/bbb_schema.sql:1474-1476` |

### Gaps and stop points

- The trace stops at the browsers that receive the stream (hop 11) and at the database read (hop 13). Recording (`RedisRecorderActor`) and analytics (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/AnalyticsActor.scala:162`) also observe the message. They are side branches and are not drawn.
- Open thread: who calls the Hasura action handler for `chatSendMessage` (`bbb-graphql-server/metadata/actions.yaml:149-152`) when the middleware diverts browser mutations. Plugins send the same mutation from the browser (`bigbluebutton-html5/imports/ui/components/plugins-engine/server-commands/chat/send-message/mutations.ts:9`), so they also go through the middleware.

### Confidence

confirmed: every hop is cited on both ends by the shared wire name (mutation, message type, channel, table or view).
