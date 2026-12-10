# Composite (rejected) — `Frame` (presented rejected candidate)

Finding: [composite.md](../composite.md), Rejected Candidates row `Frame`. Rejection: the children of `Frame` are annotation JSON, not `Shape` objects, and they are drawn through a type switch in the dispatcher instead of a `draw()` call on a Component. Code extracted verbatim with `sed -n` from the repository on 2026-10-26; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-export-annotations/workers/process.js:263-266`

Children source: the client puts each child's raw `annotationInfo` JSON into the frame's `children` list.

```javascript
    if (frameMap.has(parentId)) {
      const frame = frameMap.get(parentId);
      frame.children.push(child.annotationInfo);
    }
```

### 2. `bbb-export-annotations/workers/process.js:192-218`

Dispatcher: a `switch` on `annotation.type` picks the overlay function, so groups and leaves are told apart by a type check.

```javascript
export async function overlayAnnotation(svg, annotation) {
  try {
    switch (annotation.type) {
      // ... (lines 195-197 omitted)
      case 'geo':
        await overlayGeo(svg, annotation);
        break;
      // ... (lines 201-215 omitted: highlight, line, arrow, text, note)
      case 'frame':
        await overlayFrame(svg, annotation);
        break;
```

### 3. `bbb-export-annotations/shapes/Frame.js:12-22`

Composite candidate: `Frame` extends `Shape` but stores the JSON list unchanged as `children`.

```javascript
export class Frame extends Shape {
  // ... (lines 13-15 omitted)
  constructor(frame) {
    super(frame);
    // ... (lines 18-20 omitted)
    this.children = frame.children;
  }
```

### 4. `bbb-export-annotations/shapes/Frame.js:80-85`

Forwarding loop: each child goes back to the dispatcher, not to a `child.draw()`.

```javascript
    const children = this.children || [];

    // Add the children to the clipGroup so they will be clipped
    children.forEach((child) => {
      overlayAnnotation(clipGroup, child);
    });
```
