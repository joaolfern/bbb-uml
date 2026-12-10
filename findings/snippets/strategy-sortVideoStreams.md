# Strategy — `sortVideoStreams` (finding, probable)

Finding: [strategy.md](../strategy.md), row `sortVideoStreams` (`Presented = no`). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/private/config/settings.yml:497-499`

Point of choice (configuration): one sorting mode name for full mesh, one for pagination.

```yaml
    cameraSortingModes:
      defaultSorting: LOCAL_ALPHABETICAL
      paginationSorting: VOICE_ACTIVITY_LOCAL
```

### 2. `bigbluebutton-html5/imports/ui/components/video-provider/hooks/index.ts:662-664`, `:691`, `:698`

Client: the video-provider hook picks one of the two configured modes by page count and passes its name to the Context.

```ts
  const {
    paginationSorting: PAGINATION_SORTING,
    defaultSorting: DEFAULT_SORTING,
    // ... (lines 665-690 omitted)
    const sortingMethod = (numberOfPages > 1) ? PAGINATION_SORTING : DEFAULT_SORTING;
    // ... (lines 692-697 omitted)
      const sortedStreams = sortVideoStreams(streams, sortingMethod, moderatorFirst);
```

### 3. `bigbluebutton-html5/imports/ui/components/video-provider/stream-sorting.ts:199-205`

Context: resolves the comparator from the mode name and hands it to `Array.sort`, never branching on a concrete comparator.

```ts
export const getSortingMethod = (identifier: string): SortingMethodConfig => {
  return SORTING_METHODS[identifier as keyof typeof SORTING_METHODS] || SORTING_METHODS[DEFAULT_SORTING_MODE];
};

export const sortVideoStreams = (streams: StreamItem[], mode: string, moderatorFirst = false) => {
  const { sortingMethod } = getSortingMethod(mode);
  const sorted = streams.sort((s1, s2) => sortingMethod(s1, s2, moderatorFirst));
```

### 4. `bigbluebutton-html5/imports/ui/components/video-provider/stream-sorting.ts:9-12`

Strategy: the comparator function type `sortingMethod`.

```ts
export interface SortingMethodConfig {
  sortingMethod: (s1: StreamItem, s2: StreamItem, moderatorFirst?: boolean) => number;
  localFirst: boolean;
}
```

### 5. `bigbluebutton-html5/imports/ui/components/video-provider/stream-sorting.ts:175-178`

Registry: comparators registered by mode name (1 of 5 entries shown).

```ts
const SORTING_METHODS = Object.freeze({
  // Default
  LOCAL_ALPHABETICAL: {
    sortingMethod: sortLocalAlphabetical,
```

### 6. `bigbluebutton-html5/imports/ui/components/video-provider/stream-sorting.ts:78`, `:111`

Concrete strategies: two of the five comparators (the others: `sortLocalVoiceActivity` `:101`, `sortLocalPresenterAlphabetical` `:130`, `sortPresenterLocalPinned` `:155`).

```ts
export const sortVoiceActivityLocal = (s1: StreamItem, s2: StreamItem, moderatorFirst = false) => {
// ... (lines 79-110 omitted)
export const sortLocalAlphabetical = (
```
