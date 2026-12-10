# Strategy — `RecordingService` (presented example)

Finding: [strategy.md](../strategy.md), row `RecordingService` (`Presented = yes`). Code extracted verbatim with `sed -n` from the repository on 2026-10-21; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-web/grails-app/conf/spring/resources.xml:52-56`, `:163`

Point of choice (client): the Spring bean configuration creates the concrete strategy and injects it into the Context. Swapping the class on line 163 swaps the strategy.

```xml
    <bean id="meetingService" class="org.bigbluebutton.api.MeetingService"
        <!-- ... (lines 53-55 omitted) -->
        <property name="recordingService" ref="recordingService"/>
    <!-- ... (lines 57-162 omitted) -->
    <bean id="recordingService" class="org.bigbluebutton.api.service.impl.RecordingServiceFileImpl">
```

### 2. `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:91`, `:1636-1638`

Context: a field of the Strategy type, supplied from outside through a setter.

```java
  private RecordingService recordingService;
  // ... (lines 92-1635 omitted)
  public void setRecordingService(RecordingService s) {
    recordingService = s;
  }
```

### 3. `bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:832-834`

Context delegates through the interface and never names a concrete strategy (1 of 17 delegating lines).

```java
  public boolean isRecordingExist(String recordId) {
    return recordingService.isRecordingExist(recordId);
  }
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/api/RecordingService.java:32`, `:39`

Strategy: the interface of the family (1 of 15 operations shown).

```java
public interface RecordingService {
    // ... (lines 33-38 omitted)
    boolean isRecordingExist(String recordId);
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceFileImpl.java:53`, `:287-289`

Concrete strategy (wired by default): looks the recording up in the published/unpublished directories.

```java
public class RecordingServiceFileImpl implements RecordingService {
    // ... (lines 54-286 omitted)
    public boolean isRecordingExist(String recordId) {
        List<String> publishList = getAllRecordingIds(publishedDir);
        List<String> unpublishList = getAllRecordingIds(unpublishedDir);
    // ... (lines 290-295 omitted)
```

### 6. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:21`, `:71-73`

Concrete strategy (alternative, not wired by default): looks the recording up in the database through `DataStore`.

```java
public class RecordingServiceDbImpl implements RecordingService {
    // ... (lines 22-70 omitted)
    public boolean isRecordingExist(String recordId) {
        return dataStore.findRecordingByRecordId(recordId) != null;
    }
```
