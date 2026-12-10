# Message flow — `view-flow-chat-message` (architecture)

Finding: [message-flows.md](../message-flows.md), section "Public chat message". Code extracted verbatim with `sed -n` from the repository on 2026-12-10; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/chat/chat-graphql/chat-message-form/component.tsx:479-481`

html5 client (hop 2): the form sends the `chatSendMessage` GraphQL mutation over the WebSocket.

```tsx
        chatSendMessage({
          variables: {
            chatMessageInMarkdownFormat: msg,
```

### 2. `bbb-graphql-middleware/internal/websrv/reader/reader.go:84-85`, `bbb-graphql-middleware/internal/gql_actions/client.go:80-82`

graphql-middleware (hops 2-3): mutations are diverted from the Hasura connection to the graphql-actions HTTP client.

```go
			if bytes.Contains(message, []byte("\"query\":\"mutation")) {
				browserConnection.FromBrowserToGqlActionsChannel.SendWait(browserConnection.Context, message)
					if strings.HasPrefix(browserMessage.Payload.Query, "mutation") {
						if funcName, inputs, err := parseGraphQLMutation(browserMessage.Payload.Query, browserMessage.Payload.Variables); err == nil {
							mutationFuncName = funcName
```

### 3. `bbb-graphql-actions/src/actions/chatSendMessage.ts:14`, `bbb-graphql-actions/src/index.ts:60`

graphql-actions (hop 4): turns the mutation into the `SendGroupChatMessageMsg` envelope and publishes it to the broker.

```ts
  const eventName = `SendGroupChatMessageMsg`;
      await redisClient.publish('to-akka-apps-redis-channel', JSON.stringify(redisPayload));
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/groupchats/GroupChat.scala:43`, `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/apps/groupchats/SendGroupChatMessageMsgHdlr.scala:125-131`

akka-apps (hops 8-9): stores the message in the shared database, then publishes the broadcast event.

```scala
      ChatMessageDAO.insert(meetingId, chat.id, msg, messageType)
              val event = buildGroupChatMessageBroadcastEvtMsg(
                liveMeeting.props.meetingProp.intId,
                msg.header.userId, msg.body.chatId,
                chat.users.map(u => u.id), gcMessage
              )

              bus.outGW.send(event)
```

### 5. `bbb-graphql-middleware/internal/websrv/rediscli.go:152-153`

graphql-middleware (hops 10-11): subscribes to the broadcast and streams it to the browsers of the chat's participants.

```go
		if messageName == "GroupChatMessageBroadcastEvtMsg" {
			go streamingserver.HandleGroupChatMessageBroadcastEvtMsg(
```
