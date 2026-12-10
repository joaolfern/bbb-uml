# Singleton — `IntlHolder` (finding)

Finding: [singleton.md](../singleton.md), row `IntlHolder` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/core/singletons/intlHolder.ts:3-12`

Singleton (language-imposed): a module-private class (not exported) holding the `IntlShape`.

```ts
class IntlHolder {
  private intl: IntlShape | null = null;

  public setIntl(intl: IntlShape) {
    this.intl = intl;
  }

  public getIntl() {
    return this.intl;
  }
```

### 2. `bigbluebutton-html5/imports/ui/core/singletons/intlHolder.ts:15`

Access point: the module is evaluated once, so its default export is the only instance.

```ts
export default new IntlHolder();
```

### 3. `bigbluebutton-html5/imports/startup/client/intlAdapter.tsx:10`, `:36`

Client (writer): stores the `IntlShape` in the shared instance.

```tsx
import intlHolder from '/imports/ui/core/singletons/intlHolder';
    // ... (lines 11-35 omitted)
    intlHolder.setIntl(intl);
```

### 4. `bigbluebutton-html5/imports/ui/components/error-screen/component.jsx:6`, `:124`

Client (reader): reads it back outside the React tree (`settings/service`, also drawn, reads it the same way).

```jsx
import intlHolder from '../../core/singletons/intlHolder';
    // ... (lines 7-123 omitted)
    const intl = intlHolder.getIntl();
```
