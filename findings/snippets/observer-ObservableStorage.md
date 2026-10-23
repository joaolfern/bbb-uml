# Observer — `ObservableStorage` (presented example)

Finding: [observer.md](../observer.md), row `ObservableStorage` (`Presented = yes`). Code extracted verbatim with `sed -n` from the repository on 2026-10-23; only the `... (lines X-Y omitted)` comments were added. Paths are relative to `bigbluebutton-html5/imports/ui/`.

### 1. `services/storage/observable.ts:8-9`, `:21-24`, `:30-33`

Subject: one set of observer callbacks per key, with attach (`registerObserver`) and detach (`revokeObserver`).

```ts
export default class ObservableStorage {
  private readonly observers: Record<string, Set<(value: StorageData) => void>>;
  // ... (lines 10-20 omitted)
  public registerObserver(key: string, observer: (value: StorageData) => void) {
    // ... (lines 22-23 omitted)
    this.observers[prefixedKey].add(observer);
  // ... (lines 25-29 omitted)
  public revokeObserver(key: string, observer: (value: StorageData) => void) {
    // ... (lines 31-32 omitted)
    this.observers[prefixedKey].delete(observer);
```

### 2. `services/storage/hooks.ts:43-49`

Concrete observer: the hook creates the callback (update = `setValue`, which re-renders the calling component), registers it, and revokes it on unmount.

```ts
    const observer = (newValue: StorageData) => {
      setValue(newValue);
    };
    source.registerObserver(key, observer);
    return () => {
      source.revokeObserver(key, observer);
    };
```

### 3. `components/audio/container.jsx:199`

State change: a client writes the key on the in-memory instance (imported as `Session`, line 3).

```jsx
    Session.setItem('audioModalIsOpen', true);
```

### 4. `services/storage/observable.ts:66`, `:77-82`

Notify: after writing the value, the Subject calls every observer registered on that key.

```ts
  public setItem(key: string, value: NonNullable<StorageData>) {
    // ... (lines 67-76 omitted)
    this.storage.setItem(prefixedKey, stringifiedValue);
    this.observers[prefixedKey].forEach((observer) => {
      if (typeof observer === 'function') {
        observer(value);
      }
    });
```

### 5. `components/wake-lock/container.jsx:29`, `:36-38`; `components/webcam/component.tsx:444`, `:446`

Two observers of the same key react differently: the wake-lock container ends the audio setup, the webcam container hides the camera dock.

```jsx
  const audioModalIsOpen = useStorageKey('audioModalIsOpen');
  // ... (lines 30-35 omitted)
  useEffect(() => {
    if (wereAudioModalsOpen && !areAudioModalsOpen && !endedAudioSetup) {
      setEndedAudioSetup(true);
```

```tsx
  const audioModalIsOpen = useStorageKey('audioModalIsOpen');
  // ... (line 445 omitted)
  return cameraDock?.display && !audioModalIsOpen && (usersVideo.length > 0 || isGridEnabled)
```
