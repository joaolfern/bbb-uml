# Observer — `TimerSingleton` (finding)

Finding: [observer.md](../observer.md), row `TimerSingleton`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added. Paths are relative to `bigbluebutton-html5/imports/ui/`.

### 1. `core/singletons/timer.ts:4`, `:6-7`, `:11`

Subject and Observer type: the timer state and the set of `TimerListener` callbacks.

```ts
type TimerListener = (timePassed: number) => void;
// ... (line 5 omitted)
class TimerSingleton {
  private timer: Partial<TimerData> | undefined = undefined;
  // ... (lines 8-10 omitted)
  private listeners: Set<TimerListener> = new Set();
```

### 2. `core/singletons/timer.ts:17-18`, `:21-22`

Attach and detach: `subscribe` adds the listener and returns a closure that removes it.

```ts
  subscribe(listener: TimerListener) {
    this.listeners.add(listener);
    // ... (lines 19-20 omitted)
    return () => {
      this.listeners.delete(listener);
```

### 3. `core/hooks/useTimer.ts:33-38`

Concrete observer `useTimer::listener` and registration: `useTimer` creates the callback (update = `setTimePassed`), subscribes it on mount and returns the detach closure as the effect cleanup.

```ts
  useEffect(() => {
    if (!enableNotifications) return () => {};
    return TimerSingleton.subscribe((timePassed) => {
      setTimePassed(timePassed);
    });
  }, []);
```

### 4. `core/hooks/useTimer.ts:30`; `core/singletons/timer.ts:31-32`, `:34`

State change: the indicator instance of the hook passes the timer received from GraphQL; the Subject stores it and notifies.

```ts
    TimerSingleton.updateTimerInfo(timer);
```

```ts
  updateTimerInfo(timer: Partial<TimerData> | undefined) {
    this.timer = timer;
    // ... (line 33 omitted)
    this.notify();
```

### 5. `core/singletons/timer.ts:109-111`, `:115`

Notify: every registered listener is called with the computed `timePassed`.

```ts
    this.listeners.forEach((listener) => {
      try {
        listener(timePassed);
      // ... (lines 112-114 omitted)
    });
```

### 6. `components/timer/panel/component.tsx:379`; `components/timer/indicator/component.tsx:156`; `components/plugins-engine/data-consumption/domain/timer/hook-manager.tsx:14`

Registering components: `TimerPanelContaier` (sidebar panel), `TimerIndicatorContainer` (indicator) and `TimerHookContainer` (plugin hook manager) each get their own listener through the hook; `TimerContainer` (user list) also calls `useTimer` but with `enableNotifications: false`, so it does not register.

```tsx
  } = useTimer();
```

```tsx
  } = useTimer({ isIndicator: true });
```

```tsx
  const timerData = useTimer({ enableNotifications: true, isIndicator: false });
```
