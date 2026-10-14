# Log de Engenharia Reversa - BigBlueButton

## Status Atual
*   Análise de `LiveMeeting.scala` concluída (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core/running/LiveMeeting.scala`). Papel arquitetural: container de estado em memória de uma reunião ativa — não é um Actor, é um "state bag" injetado nos handlers de mensagem via self-type traits.
*   Identificado um Singleton clássico (GoF) no módulo Java: `DataStore.java` (`bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java`).
*   Investigado exemplo do padrão State: `VoiceConfActor.scala` (`akka-bbb-apps/src/main/scala/org/bigbluebutton/core2/voiceconf/VoiceConfActor.scala`) foi **descartado** após critério mais rigoroso (ver Padrões Descobertos). Nenhum exemplo genuíno de State (GoF) foi encontrado no código-fonte próprio do projeto até o momento.
*   Identificado exemplo do padrão Strategy no módulo Java: interface `RedirectValidator` (`bbb-common-web/src/main/java/org/bigbluebutton/api/service/RedirectValidator.java`) e suas implementações concretas.
*   Identificado exemplo do padrão Chain of Responsibility no módulo `bbb-fsesl-client` (cliente ESL do FreeSWITCH): pipelines Netty montados em `InboundPipelineFactory.java` e `AbstractOutboundPipelineFactory.java`.

## Padrões Descobertos
*   **`LiveMeeting` como State Container / Aggregate Root:** é uma classe simples (não um Actor Akka/Pekko) cujo único papel é agregar ~19 modelos de estado mutável de uma reunião em um único objeto (`props`, `status`, `users2x`, `voiceUsers`, `webcams`, `chatModel`, `polls`, `wbModel`, `presModel`, `pads`, `layouts`, `screenshareModel`, `externalVideoModel`, `timerModel`, `audioCaptions`, `registeredUsers`, `guestsWaiting`, `clientSettings`, `plugins`), além de dois objetos internos (`audioFloorManager`, `voiceUserReconciler`). É instanciado uma única vez por reunião, em `RunningMeeting.scala:60`, e passado para `MeetingActor.props(...)`.
*   **Composição via self-type traits ("cake pattern" leve):** `LiveMeeting` não é injetado via `implicit`. Em vez disso, dezenas de traits de handler (um por tipo de mensagem, ex. `MuteUserCmdMsgHdlr`) declaram `val liveMeeting: LiveMeeting` como membro abstrato (`this: UsersApp =>`) e são todos misturados (`extends ... with ...`) na classe `MeetingActor`. Esse padrão se repete em **196 arquivos**, concentrados em `core/apps/presentationpod` (31), `core/apps/users` (28), `core/apps/voice` (20), `core/apps/groupchats`+`chat` (19), `core/apps/pads` (13), `core/apps/webcam` (12), entre outros módulos menores.
*   **Singleton (GoF) — `DataStore`:** classe com construtor privado (`private DataStore()`, linha 26), campo estático `private static DataStore instance` (linha 24) e método de acesso `public static DataStore getInstance()` (linha 41) que cria a instância no primeiro uso (*lazy initialization*). Garante uma única `SessionFactory` (Hibernate) por processo. Consumida via `DataStore.getInstance()` em `RecordingServiceDbImpl.java:42`, `RecordingImportHandler.java:35` e `RecordingExportHandler.java:39` (módulo `bbb-recording-imex`), além dos testes em `RecordingStoreTest.java`.
*   **Critério de distinção State vs. Strategy (definido pelo usuário):** no padrão State (GoF) "puro", é a própria classe de estado concreta que decide e executa a transição, tipicamente instanciando a próxima classe de estado dentro do seu próprio método (ex.: `context.setState(new ProximoEstado())`). No Strategy, as classes são intercambiáveis mas nunca se referenciam/instanciam entre si. Esse critério foi usado para descartar `VoiceConfActor` (ver acima): seus `case object` de estado (`VoiceConfState`) não têm métodos, e a transição entre estados no Akka FSM é decidida externamente pelo ator via `goto(...)`, não pela própria classe de estado — portanto não atende ao critério.
*   **Strategy (GoF) — `RedirectValidator`:** interface (`isRedirectValid(url)`, `validateUrl(url)`) implementada por várias classes concretas intercambiáveis, todas herdando o esqueleto de algoritmo comum de `BaseUrlRedirectValidator` (Template Method interno) e sobrescrevendo apenas `isUrlBypassed(url)` para sua regra específica: `PresRedirectValidator` (download de apresentação), `CallbackRedirectValidatorService` (URLs de callback), `ClientSettingsOverrideUrlValidator` (override de client settings), `PluginRedirectValidatorService` (URLs de plugin), `SharedNotesRedirectValidatorService` (Etherpad/shared notes). O **contexto** — `RedirectFollowerService.followRedirectSecure(...)` — recebe a estratégia como parâmetro (`RedirectValidator redirectValidator`) e a executa polimorficamente, sem conhecer a implementação concreta. A **seleção da estratégia** ocorre externamente via injeção de dependência (setters Spring) em cada consumidor: `PresentationUrlDownloadService`, `CallbackUrlService`, `MeetingService` (shared notes) e `PluginUtils`. Nenhuma classe de estratégia referencia ou instancia outra — diferencial-chave frente ao State.
*   **Chain of Responsibility — pipeline Netty do cliente ESL (`bbb-fsesl-client`):** `InboundPipelineFactory.getPipeline()` e `AbstractOutboundPipelineFactory.getPipeline()` montam um `ChannelPipeline` como uma cadeia ordenada de handlers: `StringEncoder` → `EslFrameDecoder` (decodifica os frames do protocolo ESL do FreeSWITCH) → `ExecutionHandler` (despacha para thread própria) → o `ChannelHandler` de negócio concreto (`AbstractEslClientHandler`/subclasse). Cada handler processa o evento e o repassa ao próximo elo da cadeia via mecanismo interno do Netty (`ctx.sendUpstream(e)`), sem acoplamento direto entre handlers vizinhos. O framework (Netty, vendorizado no módulo) fornece o mecanismo de encadeamento; o projeto decide a composição e a ordem da cadeia.

## Diagramas Consolidados (Mermaid)

### Diagrama 1 — `LiveMeeting` e conexões principais

```mermaid
flowchart TD
    RM["RunningMeeting.scala<br/>(cria os submodelos vazios)"] -->|"new LiveMeeting(...)"| LM["LiveMeeting<br/>(state container, não é Actor)"]

    subgraph LM_STATE["Estado agregado por LiveMeeting"]
        S1["Users2x / RegisteredUsers / GuestsWaiting"]
        S2["VoiceUsers / AudioFloorManager / AudioCaptions"]
        S3["Webcams / ScreenshareModel / ExternalVideoModel"]
        S4["ChatModel / Polls / Pads / WhiteboardModel"]
        S5["PresentationModel / Layouts / TimerModel"]
        S6["DefaultProps / MeetingStatus2x / PluginModel / clientSettings"]
    end

    LM --- S1
    LM --- S2
    LM --- S3
    LM --- S4
    LM --- S5
    LM --- S6

    LM -->|"passado no construtor"| MA["MeetingActor<br/>(Actor Akka/Pekko)"]

    subgraph TRAITS["Traits mixados em MeetingActor (self-type: val liveMeeting: LiveMeeting)"]
        H1["UsersApp2x / handlers de users (28 arquivos)"]
        H2["VoiceApp2x / handlers de voz (20 arquivos)"]
        H3["handlers de presentationpod (31 arquivos)"]
        H4["GroupChat/Chat handlers (19 arquivos)"]
        H5["... e outros 196 arquivos no total"]
    end

    MA --- H1
    MA --- H2
    MA --- H3
    MA --- H4
    MA --- H5

    H1 -.->|"lê/escreve"| LM
    H2 -.->|"lê/escreve"| LM
    H3 -.->|"lê/escreve"| LM
    H4 -.->|"lê/escreve"| LM
```

## Dívidas Técnicas / God Objects
*   **`LiveMeeting` é candidato a God Object:** agrega ~19 campos de estado heterogêneo (usuários, voz, vídeo, chat, whiteboard, apresentações, timers, plugins, config) em uma única classe, e é consumido diretamente por **196 arquivos** de handlers via `val liveMeeting: LiveMeeting`. Qualquer mudança na assinatura do construtor de `LiveMeeting` tem alto raio de impacto. Vale investigar, em uma próxima etapa, se os handlers realmente precisam do objeto inteiro ou se apenas acessam 1-2 submodelos (o que indicaria oportunidade de segregação de interface).
*   **`DataStore.getInstance()` não é thread-safe:** o método de acesso ao Singleton usa lazy initialization simples (`if (instance == null) instance = new DataStore();`) sem `synchronized` nem double-checked locking. Se duas threads chamarem `getInstance()` concorrentemente na primeira invocação, há uma *race condition* que pode criar duas instâncias distintas (e duas `SessionFactory`/conexões Hibernate abertas simultaneamente). Além disso, o uso de Singleton global dificulta testes isolados (estado compartilhado entre testes, visto em `RecordingStoreTest.java`).

## Próximos Passos (Backlog)
1.  Analisar orquestração de mensagens.
2.  ~~Mapear ciclo de vida da reunião (`LiveMeeting`).~~ ✅ Concluído nesta sessão.
3.  Analisar `RunningMeeting.scala`: ciclo de vida completo de criação/destruição de uma reunião e como os submodelos vazios são inicializados antes de montar `LiveMeeting`.
4.  Analisar `MeetingActor.scala`: como o roteamento de mensagens funciona e como a composição de ~196 traits é organizada (ordem de mixing, resolução de conflitos, self-types).
5.  Aprofundar em um subsistema específico consumidor de `LiveMeeting` (ex.: `Users2x`/`UsersApp2x` ou `VoiceApp2x`) para entender o fluxo ponta-a-ponta de uma mensagem.