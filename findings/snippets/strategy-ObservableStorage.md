# Strategy — `ObservableStorage` (finding, probable)

Finding: [strategy.md](../strategy.md), row `ObservableStorage` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/storage/index.ts:9-11`

Point of choice (configuration): `userSettingsStorage` selects the local or the session instance.

```ts
  if (!StorageSingleton) {
    StorageSingleton = APP_CONFIG.userSettingsStorage === 'local' ? Local : Session;
  }
```

### 2. `bigbluebutton-html5/imports/ui/services/storage/local.ts:3`, `session.ts:3`, `in-memory.ts:35`

Clients that choose: each module builds one Context around one concrete storage (two browser built-ins, one project class).

```ts
const singleton = new ObservableStorage(window.localStorage, 'BBB');
const singleton = new ObservableStorage(window.sessionStorage, 'BBB_');
const singleton = new ObservableStorage(new InMemoryStorage());
```

### 3. `bigbluebutton-html5/imports/ui/services/storage/observable.ts:13-19`

Context: a `readonly` field of the Strategy type `Storage`, set by the constructor.

```ts
  private readonly storage: Storage;

  constructor(storage: Storage, prefix = '') {
    this.observers = {};
    this.prefix = prefix;
    this.storage = storage;
  }
```

### 4. `bigbluebutton-html5/imports/ui/services/storage/observable.ts:51-53`, `:77`

Context delegates through `Storage`, adding key prefixing (and JSON handling, observer notification) around the call.

```ts
  public getItem(key: string): StorageData {
    const prefixedKey = this.prefixedKey(key);
    let value = this.storage.getItem(prefixedKey);
    // ... (lines 54-76 omitted)
    this.storage.setItem(prefixedKey, stringifiedValue);
```

### 5. `bigbluebutton-html5/imports/ui/services/storage/in-memory.ts:3`, `:18-20`

Concrete strategy (the only one with source in the repository): implements the DOM `Storage` interface over a `Map`.

```ts
class InMemoryStorage implements Storage {
  // ... (lines 4-17 omitted)
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
```
