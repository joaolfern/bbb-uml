# Singleton — `DataStore` (presented example)

Finding: [singleton.md](../singleton.md), row `DataStore` (`Presented = yes`). Code extracted verbatim with `sed -n` from the repository on 2026-10-20; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:23-28`

Singleton: the static field of its own type holds the single instance; the private constructor stops other classes from creating one, and opens the shared Hibernate `SessionFactory`.

```java
    private SessionFactory sessionFactory;
    private static DataStore instance;

    private DataStore() {
        openConnection();
    }
```

### 2. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:41-46`

Access point: creates the instance on the first call and returns the same one afterwards. Lazy and unsynchronized (no concurrency protection).

```java
    public static DataStore getInstance() {
        if(instance == null) {
            instance = new DataStore();
        }
        return instance;
    }
```

### 3. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:35`

Client: obtains the instance through the access point (`RecordingExportHandler.java:39` does the same).

```java
        dataStore = DataStore.getInstance();
```
