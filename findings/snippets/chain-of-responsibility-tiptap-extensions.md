# Chain of Responsibility — tiptap `extensions` (finding, hypothesis)

Finding: [chain-of-responsibility.md](../chain-of-responsibility.md), row tiptap `extensions` list of the shared-notes editor (`Presented = no`; framework-imposed: tiptap/ProseMirror). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added. The keymap iteration and the pass-on ("first handler returning `true` wins") are inside `@tiptap/core` / `prosemirror-view`, not in the repository.

### 1. `bigbluebutton-html5/imports/ui/components/bn-shared-notes/component.tsx:507-509`

Client: the editor view receives the editor whose extension list holds the handlers; key presses and transactions enter the framework's dispatch from here.

```tsx
      <BlockNoteView
        editable={editable}
        editor={editor}
```

### 2. `bigbluebutton-html5/imports/ui/components/bn-shared-notes/component.tsx:270-294`

Chain assembly: one list literal in the editor options fixes the extension order.

```tsx
  const editor = useCreateBlockNote({
    // ... (lines 271-291 omitted)
    _tiptapOptions: {
      extensions: [maxDocumentCharsExtension, fixCursorAtOriginExtension, escapeBlurExtension],
    },
```

### 3. `bigbluebutton-html5/imports/ui/components/bn-shared-notes/component.tsx:77-84`

Project-owned keyboard handler: handles Escape, blurs the editor and returns `true`, which claims the key so later keymaps do not get it.

```tsx
const escapeBlurExtension = Extension.create({
  name: 'bbbEscapeBlur',
  addKeyboardShortcuts() {
    return {
      Escape: () => {
        this.editor.commands.blur();
        return true;
      },
```

### 4. `bigbluebutton-html5/imports/ui/components/bn-shared-notes/component.tsx:49-67`

Project-owned transaction filter (factory; the instance is created at `:254-255` with `createMaxDocumentCharsExtension(...)`): lets a transaction through with `true`, vetoes an over-limit one with `false`.

```tsx
const createMaxDocumentCharsExtension = (
    // ... (lines 50-57 omitted)
        filterTransaction(tr) {
          if (!tr.docChanged) return true;
          // ... (lines 60-66 omitted)
          return charCount <= maxChars;
```
