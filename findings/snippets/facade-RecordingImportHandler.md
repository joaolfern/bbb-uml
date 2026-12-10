# Facade — `RecordingImportHandler` (finding, hypothesis)

Finding: [facade.md](../facade.md), row `RecordingImportHandler` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingApp.java:113-117`

Client: the command-line `RecordingApp`, the only client, imports a recording with one call.

```java
            RecordingImportHandler handler = RecordingImportHandler.getInstance();
                // ... (lines 114-116 omitted)
                handler.importRecording(path, id, persist);
```

### 2. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:26-36`

Candidate facade: it holds the two subsystem objects, from different packages.

```java
public class RecordingImportHandler {
    // ... (lines 27-30 omitted)
    private DataStore dataStore;
    private XmlService xmlService;
        // ... (lines 33-34 omitted)
        dataStore = DataStore.getInstance();
        xmlService = new XmlServiceImpl();
```

### 3. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:68-89`

Candidate facade method: `importRecording` reads the file itself, then parses with `XmlService` and saves with `DataStore`.

```java
    public Recording importRecording(String path, String recordId, boolean persist) {
            // ... (lines 69-72 omitted)
            byte[] encoded = Files.readAllBytes(Paths.get(path));
            // ... (lines 74-83 omitted)
            recording = xmlService.xmlToRecording(recordId, content);
                // ... (lines 85-88 omitted)
                dataStore.save(recording);
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/XmlServiceImpl.java:33-282`

Subsystem: `XmlServiceImpl` maps metadata.xml to a `Recording`.

```java
public class XmlServiceImpl implements XmlService {
    // ... (lines 34-281 omitted)
    public Recording xmlToRecording(String recordId, String xml) {
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:19-48`

Subsystem: `DataStore` persists it (itself a facade over Hibernate).

```java
public class DataStore {
    // ... (lines 20-47 omitted)
    public <T> void save(T entity) {
```
