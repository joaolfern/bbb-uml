# Singleton — `RecordingExportHandler` (finding, probable)

Finding: [singleton.md](../singleton.md), row `RecordingExportHandler` (bbb-recording-imex). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:34`, `:38-41`

Singleton: the static field of its own type holds the single instance; the private constructor stops other classes from creating one.

```java
    private static RecordingExportHandler instance;
    // ... (lines 35-37 omitted)
    private RecordingExportHandler() {
        dataStore = DataStore.getInstance();
        xmlService = new XmlServiceImpl();
    }
```

### 2. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:43-48`

Access point: creates the instance on the first call and returns the same one afterwards (lazy, unsynchronized).

```java
    public static RecordingExportHandler getInstance() {
        if (instance == null) {
            instance = new RecordingExportHandler();
        }
        return instance;
    }
```

### 3. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingApp.java:119`, `:170`

Only client class: both call sites are in `RecordingApp`.

```java
            RecordingExportHandler handler = RecordingExportHandler.getInstance();
        // ... (lines 120-169 omitted)
        RecordingExportHandler handler = RecordingExportHandler.getInstance();
```
