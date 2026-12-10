# Adapter — `InMemoryStorage` (finding)

Finding: [adapter.md](../adapter.md), row `InMemoryStorage`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/services/storage/observable.ts:13`, `:15`, `:53`

Client: `ObservableStorage` holds its backend as the Target type `Storage` (the DOM interface, not in the repository) and calls `getItem` on it.

```ts
  private readonly storage: Storage;
  // ... (line 14 omitted)
  constructor(storage: Storage, prefix = '') {
    // ... (lines 16-52 omitted)
    let value = this.storage.getItem(prefixedKey);
```

### 2. `bigbluebutton-html5/imports/ui/services/storage/in-memory.ts:3-8`

Adapter: implements the DOM `Storage` Target and holds the Adaptee, a JS `Map`, which it creates itself in the constructor.

```ts
class InMemoryStorage implements Storage {
  private readonly store: Map<string, string>;

  constructor() {
    this.store = new Map<string, string>();
  }
```

### 3. `bigbluebutton-html5/imports/ui/services/storage/in-memory.ts:18-19`, `:22-23`, `:30-31`

Adapter (translation): each `Storage` operation is mapped onto the `Map` API (`get` with `null` for a miss, index over `keys()`, `set`).

```ts
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  // ... (lines 20-21 omitted)
  key(index: number): string | null {
    return Array.from(this.store.keys()).at(index) ?? null;
  // ... (lines 24-29 omitted)
  setItem(key: string, value: string): void {
    this.store.set(key, value);
```

### 4. `bigbluebutton-html5/imports/ui/services/storage/in-memory.ts:35`

Creation: the adapter is wrapped by the client and exported as the in-memory storage singleton.

```ts
const singleton = new ObservableStorage(new InMemoryStorage());
```
