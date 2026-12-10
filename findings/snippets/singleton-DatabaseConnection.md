# Singleton — `DatabaseConnection` (finding)

Finding: [singleton.md](../singleton.md), row `DatabaseConnection` (akka-bbb-apps). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/DatabaseConnection.scala:13`, `:18`, `:21-22`

Singleton (language-imposed): a Scala `object` has exactly one instance, created by the JVM on first access; it holds the shared Slick pool `db`, the write queue and the batch flag.

```scala
object DatabaseConnection {
  // ... (lines 14-17 omitted)
  val db = Database.forConfig("postgres")
  // ... (lines 19-20 omitted)
  val queue = new ConcurrentLinkedQueue[DBIO[_]]()
  val isProcessing = new AtomicBoolean(false)
```

### 2. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/DatabaseConnection.scala:42-51`

Access point: clients call the object's operations directly; `enqueue` adds to the shared queue and `compareAndSet` lets only one caller start a batch.

```scala
  def enqueue(action: DBIO[_]): Unit = {
    queue.add(action)
    tryProcessBatch()
  }

  private def tryProcessBatch(): Unit = {
    if (isProcessing.compareAndSet(false, true)) {
      processBatch()
    }
  }
```

### 3. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/BigBlueButtonActor.scala:76`

Client: initializes the shared database connection when the actor starts.

```scala
    DatabaseConnection.initialize()
```

### 4. `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/MeetingDAO.scala:104-106`

Client: one of the `*DAO` objects; writes go through the single queue (the other drawn DAOs, `UserDAO`, `UserStateDAO`, `ChatMessageDAO`, `PollDAO`, `PresPresentationDAO` and `PresPageDAO`, call `enqueue` the same way).

```scala
object MeetingDAO {
  def insert(meetingProps: DefaultProps, clientSettings: Map[String, Object], pluginProps: PluginModel) = {
    DatabaseConnection.enqueue(
```
