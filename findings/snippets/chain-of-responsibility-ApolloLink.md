# Chain of Responsibility — `ApolloLink` (finding)

Finding: [chain-of-responsibility.md](../chain-of-responsibility.md), row `ApolloLink` chain in `ConnectionManager` (`Presented = no`; framework-imposed: Apollo Link). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:360-378`

Client: `ConnectionManager` creates the `ApolloClient`, which takes the chain head as its `link` and is provided to every component query and mutation.

```tsx
        client = new ApolloClient({
          link: wsLink,
        // ... (lines 362-376 omitted)
        <ApolloProvider
          client={apolloClient}
```

### 2. `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:348`

Chain assembly: `ApolloLink.from` fixes the order payload-size check → error link → WebSocket link.

```tsx
        wsLink = ApolloLink.from([payloadSizeCheckLink, errorLink, graphWsLink]);
```

### 3. `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:53-70`

Project-owned concrete handler: stops an over-limit mutation by returning `null`, otherwise passes on with `forward(operation)` (the successor `forward` is Apollo's `NextLink`, passed per call).

```tsx
const payloadSizeCheckLink = new ApolloLink((operation, forward) => {
  if (operation.query.definitions.some((def) => 'operation' in def && def.operation === 'mutation')) {
    // ... (lines 55-57 omitted)
    if (size > maxPayloadSize) {
      // ... (lines 59-63 omitted)
      return null;
  // ... (lines 65-68 omitted)
  return forward(operation);
});
```

### 4. `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:72-97`

Concrete handler (Apollo `onError` with a project callback): only logs and flags errors, so the operation always passes on.

```tsx
const errorLink = onError(({ graphQLErrors, networkError }) => {
  // ... (lines 73-81 omitted)
  if (networkError) {
    // ... (lines 83-84 omitted)
      connectionStatus.setSubscriptionFailed(true);
    // ... (lines 86-96 omitted)
});
```

### 5. `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:345-347`

Terminating handler (Apollo `GraphQLWsLink`): sends the operation over the WebSocket; end of the chain.

```tsx
        const graphWsLink = new GraphQLWsLink(
          subscription,
        );
```
