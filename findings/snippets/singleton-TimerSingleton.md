# Singleton — `TimerSingleton` (finding, probable)

Finding: [singleton.md](../singleton.md), row `TimerSingleton` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/core/singletons/timer.ts:6-11`

Singleton (language-imposed): a module-private class (not exported) holding the timer data and its listeners.

```ts
class TimerSingleton {
  private timer: Partial<TimerData> | undefined = undefined;

  private timeOffset: number = 0;

  private listeners: Set<TimerListener> = new Set();
```

### 2. `bigbluebutton-html5/imports/ui/core/singletons/timer.ts:119`

Access point: the module is evaluated once, so its default export is the only instance.

```ts
export default new TimerSingleton();
```

### 3. `bigbluebutton-html5/imports/ui/core/hooks/useTimer.ts:4`, `:22`

Only client module: imports the shared instance and sets its time offset.

```ts
import TimerSingleton from '/imports/ui/core/singletons/timer';
    // ... (lines 5-21 omitted)
    TimerSingleton.setTimeOffset(timeSync);
```
