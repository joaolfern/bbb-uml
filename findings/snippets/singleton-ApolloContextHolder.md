# Singleton — `ApolloContextHolder` (finding)

Finding: [singleton.md](../singleton.md), row `ApolloContextHolder` (bigbluebutton-html5). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/core/graphql/apolloContextHolder/apolloContextHolder.ts:4-7`, `:26-31`

Singleton (language-imposed): a module-private class (not exported) holding the shared `ApolloClient` and graphql-ws link.

```ts
class ApolloContextHolder {
  private client: ApolloClient<NormalizedCacheObject> | null = null;

  private link: Client | null = null;
  // ... (lines 8-25 omitted)
  public getLink(): Client {
    if (!this.link) {
      throw new Error('SubscriptionClient has not been initialized yet');
    }
    return this.link;
  }
```

### 2. `bigbluebutton-html5/imports/ui/core/graphql/apolloContextHolder/apolloContextHolder.ts:42`

Access point: the module is evaluated once, so its default export is the only instance.

```ts
export default new ApolloContextHolder();
```

### 3. `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:11`, `:152`

Client (1 of 5 drawn; the others are `common/error-boundary`, `meeting-ended`, `presentation/presentation-uploader/service`, `singletons/subscriptionStore`): imports the shared instance and terminates the shared link.

```tsx
import apolloContextHolder from '../../core/graphql/apolloContextHolder/apolloContextHolder';
              // ... (lines 12-151 omitted)
              apolloContextHolder.getLink().terminate();
```
