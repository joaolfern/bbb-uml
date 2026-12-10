- agent-type: general-purpose (same agent, continued with SendMessage)
- model: opus (actual: claude-opus-5-5)
- effort: not set
- account: 2
- plan: plans/2026-12-09-system-wide-snippets.md, step 3 (follow-up fix)

---

Follow-up fix on your Singleton tier-1 snippets: some participants drawn in the .puml are not named in the snippet. Plan rule (step 3): every participant drawn in the .puml must have a part OR be named in a part's description line. For each file below, add the missing names to the description line of the matching part (usually the client part, e.g. "Client (2 of 7 drawn; the others are X, Y, ...)"). Do not add code unless needed. Some names come from a rough parse of the .puml (paths like `audio/service` are module clients); check each against the .puml and ignore any that the snippet already names in another spelling.
- singleton-ApolloContextHolder: common/error-boundary, meeting-ended, presentation/presentation-uploader/service, singletons/subscriptionStore
- singleton-AudioManager: settings/submenus/notification, audio/service, audio/audio-modal/container, audio/hooks/useAudioManagerStateSync, connection-status/service, livekit, screenshare/container
- singleton-Auth: audio/client/bridge/sfu-audio-bridge, audio/service, connection-manager, user-list/service, video-provider/service, whiteboard/service, logoutRouteHandler
- singleton-ClientSettings: MeetingActor, UsersApp, HandlerHelpers, PluginModel, CreateBreakoutRoomsCmdMsgHdlr, SendGroupChatMessageMsgHdlr
- singleton-ColorPicker: UserJoinedVoiceConfEvtMsgHdlr, VoiceApp
- singleton-ConnectionStatus: connection-manager, connection-status/service, livekit, video-provider/hooks, nav-bar/container, chat/chat-graphql/chat-message-form, actions-bar/container
- singleton-DatabaseConnection: UserDAO, UserStateDAO, ChatMessageDAO, PollDAO, PresPresentationDAO, PresPageDAO
- singleton-GrahqlSubscriptionStore: hooks/createUseSubscription, AudioManager
- singleton-IntlHolder: settings/service
- singleton-MeetingStaticDataStore: audio/audio-graphql/audio-controls/input-stream-live-selector/service, audio/service, connection-status/service, settings-loader, hooks/useMeeting, meeting-settings
- singleton-Settings: audio/bridge/service, settings/service, useSettings, video-provider/service, notifications/service, user-list/service, whiteboard/container
- singleton-VoiceApp: SetRecordingStatusCmdMsgHdlr, HandlerHelpers, MeetingActor, MuteUserCmdMsgHdlr, UserJoinedVoiceConfEvtMsgHdlr, UserLeftVoiceConfEvtMsgHdlr
- singleton-config: common/logger, exportDocumentToPdf, sessionTokeConnectionLimiterHandler, hocuspocus/extensions/postgresql, redis/handler, redis/subscriber, uploadPresentation
- singleton-connection-registry: redis/handler
Edit only these snippet files, re-run `python3 scripts/check_snippets.py` on them (0 errors), and report briefly which names you added and any you judged not to be participants.
