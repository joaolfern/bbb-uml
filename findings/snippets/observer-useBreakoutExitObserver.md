# Observer — `useBreakoutExitObserver` (finding, probable)

Finding: [observer.md](../observer.md), row `useBreakoutExitObserver`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added. Paths are relative to `bigbluebutton-html5/imports/ui/components/breakout-join-confirmation/breakout-join-confirmation-graphql/`.

### 1. `hooks.ts:6`, `:8-11`

Subject and Observer type: the hook instance holds the room count and two callback collections of type `Callback`.

```ts
type Callback = () => void;
// ... (line 7 omitted)
const useBreakoutExitObserver = () => {
  const [numberOfCurrentRooms, setNumberOfCurrentRooms] = useState<number>(0);
  const callbacks = useRef<Map<string, Callback>>(new Map());
  const oneTimeCallbacks = useRef<Callback[]>([]);
```

### 2. `component.tsx:270-275`

Client and registration: the only caller creates the Subject, attaches the concrete observer `rejoinAudio` on mount and detaches it on unmount.

```tsx
  const breakoutExitObserver = useBreakoutExitObserver();
  useEffect(() => {
    breakoutExitObserver.setCallback('rejoinAudio', rejoinAudio);
    return () => {
      breakoutExitObserver.removeCallback('rejoinAudio');
    };
```

### 3. `hooks.ts:33-41`

Attach and detach: keyed `setCallback`, `addOneTimeCallback` (never called), `removeCallback`; the other detach, `resetCallbacks` (`hooks.ts:29-32`), is never called either.

```ts
    setCallback: (key: string, callback: Callback) => {
      callbacks.current.set(key, callback);
    },
    addOneTimeCallback: (callback: Callback) => {
      oneTimeCallbacks.current.push(callback);
    },
    removeCallback: (key: string) => {
      callbacks.current.delete(key);
    },
```

### 4. `hooks.ts:16-20`

Notify: when the room count drops to 0, every keyed and one-time callback runs.

```ts
    if (numberOfCurrentRoomsGql !== numberOfCurrentRooms) {
      setNumberOfCurrentRooms((prevNumberOfCurrentRooms) => {
        if (numberOfCurrentRoomsGql === 0 && prevNumberOfCurrentRooms > 0) {
          callbacks.current.forEach((value) => value());
          oneTimeCallbacks.current.forEach((c) => c());
```
