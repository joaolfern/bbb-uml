# State — tldraw tool state chart (`@bigbluebutton/tldraw` `Editor`) (finding, hypothesis)

Finding: [state.md](../state.md), Findings row "tldraw tool state chart" (framework-imposed). The Context (`Editor`, holding the current tool), the State type `StateNode` and the delegation of events to the current tool live in the third-party package and are not in the repository; only the dependency, the registration, the client calls and the two project-owned concrete states can be shown. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bigbluebutton-html5/package.json:56`

Library dependency: the Context (`Editor`) and the State type (`StateNode`) come from this package.

```json
    "@bigbluebutton/tldraw": "^2.0.0-alpha.35",
```

### 2. `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:105`, `:2517-2518`

Registration: the two project-owned concrete states are added to the Context's state chart next to tldraw's built-in tools.

```jsx
const customTools = [NoopTool, DeleteSelectedItemsTool];
// ... (lines 106-2516 omitted)
        onMount={handleTldrawMount}
        tools={customTools}
```

### 3. `bigbluebutton-html5/imports/ui/components/whiteboard/component.jsx:457-458`, `:490-492`, `:500`

Client: the whiteboard switches the current state by id when access or presenter rights change, without knowing the current state.

```jsx
    if (!hasWBAccess && !isPresenter) {
      tlEditorRef?.current?.setCurrentTool('noop');
    // ... (lines 459-489 omitted)
    if (!hasWBAccessRef.current && !isPresenter) {
      tlEditorRef?.current?.setCurrentTool('noop');
    }
    // ... (lines 493-499 omitted)
      tlEditorRef?.current?.setCurrentTool(isInfiniteWhiteboard ? 'hand' : 'noop');
```

### 4. `bigbluebutton-html5/imports/ui/components/whiteboard/custom-tools/noop-tool/component.ts:4-14`

Concrete state `NoopTool`: overrides the `StateNode` hooks `onEnter`/`onExit` (default cursor) and handles no pointer event.

```typescript
export default class NoopTool extends StateNode {
  // ... (lines 5-7 omitted)
  override onEnter = () => {
    this.editor.setCursor({ type: 'default', rotation: 0 });
  }

  override onExit = () => {
    this.editor.setCursor({ type: 'default', rotation: 0 });
  }
```

### 5. `bigbluebutton-html5/imports/ui/components/whiteboard/custom-tools/delete-selected-items/component.ts:3-7`

Concrete state `DeleteSelectedItemsTool`: on pointer down it makes the transition itself, asking its parent state node to switch to `draw`.

```typescript
export default class DeleteSelectedItemsTool extends StateNode {
  static override id = 'delete-selected-items';

  override onPointerDown: TLEventHandlers['onPointerDown'] = () => {
    this.parent.transition('draw');
```
