# Singleton — `GrahqlSubscriptionStore` (finding)

Finding: [singleton.md](../singleton.md), row `GrahqlSubscriptionStore` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/core/singletons/subscriptionStore.ts:28-32`, `:100-102`

Singleton (language-imposed): a module-private class (not exported) caching one reactive var per subscription.

```ts
class GrahqlSubscriptionStore {
  // @ts-ignore
  private graphqlSubscriptions: { [key: string]: ReactiveVar<SubscriptionStructure> } = {};

  makeSubscription<T>(
  // ... (lines 33-99 omitted)
  unsubscribe(subscription: DocumentNode | TypedQueryDocumentNode, variables?: Record<string, unknown>) {
    const subscriptionHash = stringToHash(JSON.stringify({ subscription, variables }));
    const subscriptionStored = this.graphqlSubscriptions[subscriptionHash];
```

### 2. `bigbluebutton-html5/imports/ui/core/singletons/subscriptionStore.ts:119`

Access point: the module is evaluated once, so its default export is the only instance.

```ts
export default new GrahqlSubscriptionStore();
```

### 3. `bigbluebutton-html5/imports/ui/core/hooks/useDeduplicatedSubscription.ts:2`, `:49`

Client (1 of 3 drawn; the others are `hooks/createUseSubscription` and the `AudioManager` class): imports the shared instance and asks it for a (deduplicated) subscription.

```ts
import GrahqlSubscriptionStore, { stringToHash, SubscriptionStructure } from '/imports/ui/core/singletons/subscriptionStore';
    // ... (lines 3-48 omitted)
    const newSubVar = GrahqlSubscriptionStore.makeSubscription<T>(
```
