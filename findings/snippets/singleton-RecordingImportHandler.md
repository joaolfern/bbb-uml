# Singleton — `RecordingImportHandler` (finding, probable)

Finding: [singleton.md](../singleton.md), row `RecordingImportHandler` (bbb-recording-imex). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:30`, `:34-37`

Singleton: the static field of its own type holds the single instance; the private constructor stops other classes from creating one.

```java
    private static RecordingImportHandler instance;
    // ... (lines 31-33 omitted)
    private RecordingImportHandler() {
        dataStore = DataStore.getInstance();
        xmlService = new XmlServiceImpl();
    }
```

### 2. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:39-44`

Access point: creates the instance on the first call and returns the same one afterwards (lazy, unsynchronized).

```java
    public static RecordingImportHandler getInstance() {
        if (instance == null) {
            instance = new RecordingImportHandler();
        }
        return instance;
    }
```

### 3. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingApp.java:113`, `:145`

Only client class: both call sites are in `RecordingApp`.

```java
            RecordingImportHandler handler = RecordingImportHandler.getInstance();
        // ... (lines 114-144 omitted)
        RecordingImportHandler handler = RecordingImportHandler.getInstance();
```
