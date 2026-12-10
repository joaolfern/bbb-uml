# Facade — `DataStore` (finding)

Finding: [facade.md](../facade.md), row `DataStore` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingImportHandler.java:35-89`

Client: the recording importer gets the facade and saves through it.

```java
        dataStore = DataStore.getInstance();
                // ... (lines 36-88 omitted)
                dataStore.save(recording);
```

### 2. `bbb-recording-imex/src/main/java/org/bigbluebutton/RecordingExportHandler.java:39-51`

Client: the recording exporter reads all recordings through the facade.

```java
        dataStore = DataStore.getInstance();
        // ... (lines 40-50 omitted)
        List<Recording> recordings = dataStore.findAll(Recording.class);
```

### 3. `bbb-common-web/src/main/java/org/bigbluebutton/api/service/impl/RecordingServiceDbImpl.java:42-72`

Client: the database-backed recording service (dormant by default) queries through the facade.

```java
        dataStore = DataStore.getInstance();
        // ... (lines 43-71 omitted)
        return dataStore.findRecordingByRecordId(recordId) != null;
```

### 4. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:19-38`

Facade: the private `openConnection` hides the Hibernate `Configuration` and `SessionFactory` build.

```java
public class DataStore {
    // ... (lines 20-29 omitted)
    private void openConnection() {
        sessionFactory = new Configuration()
                .configure()
                // ... (lines 33-37 omitted)
                .buildSessionFactory();
```

### 5. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:48-56`

Facade method: `save` wraps Hibernate `Session` and `Transaction` handling.

```java
    public <T> void save(T entity) {
        // ... (line 49 omitted)
        Session session = sessionFactory.openSession();
            // ... (lines 51-53 omitted)
            transaction = session.beginTransaction();
            session.saveOrUpdate(entity);
            transaction.commit();
```

### 6. `bbb-common-web/src/main/java/org/bigbluebutton/api/util/DataStore.java:91-103`

Facade method: `findAll` hides the JPA Criteria API (`CriteriaBuilder`, `CriteriaQuery`, `Root`; the filtered finders also build `Predicate`s).

```java
    public <T> List<T> findAll(Class<T> entityClass) {
            // ... (lines 92-98 omitted)
            CriteriaBuilder criteriaBuilder = session.getCriteriaBuilder();
            CriteriaQuery<T> criteriaQuery = criteriaBuilder.createQuery(entityClass);
            Root<T> root = criteriaQuery.from(entityClass);
            CriteriaQuery<T> allEntities = criteriaQuery.select(root);
            result = session.createQuery(allEntities).getResultList();
```
