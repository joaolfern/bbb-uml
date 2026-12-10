# Singleton — `ModalController` / `controller` (finding, probable)

Finding: [singleton.md](../singleton.md), row `ModalController` / `controller` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/core/singletons/modalController.tsx:47`

Module state: the modal state lives in a module-level reactive var, not in the controller.

```tsx
const modalStateVar = makeVar<ModalState>(initialState);
```

### 2. `bigbluebutton-html5/imports/ui/core/singletons/modalController.tsx:56-57`, `:64`

Singleton (language-imposed): a module-private class (not exported) with a public constructor.

```tsx
class ModalController {
  private requestSeq = 0;
  // ... (lines 58-63 omitted)
  constructor(private weights: Record<string, number>) {}
```

### 3. `bigbluebutton-html5/imports/ui/core/singletons/modalController.tsx:183-184`

Access point: the one exported instance, created at module evaluation.

```tsx
// Singleton instance using static weights
export const controller = new ModalController(PRIORITY_WEIGHTS);
```

### 4. `bigbluebutton-html5/imports/ui/core/singletons/modalController.tsx:192`, `:212`

Only client: the same module's hook `useModalRegistration` calls the instance; other modules import the hook, not the instance.

```tsx
export function useModalRegistration({
    // ... (lines 193-211 omitted)
    const uniqueId = controller.register(id, priority);
```
