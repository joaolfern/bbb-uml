# Factory Method — `createGeoObject` (finding)

Finding: [factory-method.md](../factory-method.md), row `createGeoObject` (`Presented = no`). Diagram: [factory-method-createGeoObject.puml](../../diagrams/design-patterns/factory-method-createGeoObject.puml). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

Paths are relative to `bbb-export-annotations/`.

### 1. `workers/process.js:20`, `:72-75`

Client `overlayGeo` (`process::overlayGeo`): imports the factory and none of its 16 products, passes the annotation and uses the result only through `draw()`.

```js
import {createGeoObject} from '../shapes/geoFactory.js';
// ... (lines 21-71 omitted)
async function overlayGeo(svg, annotation) {
  const geo = createGeoObject(annotation);
  const geoDrawn = await geo.draw();
  svg.add(geoDrawn);
```

### 2. `shapes/geoFactory.js:25-62`

Creator `createGeoObject` (`geoFactory::createGeoObject`, parameterized factory function): JSDoc return type `Geo`, one concrete product per `annotations.props.geo`, `Geo` as default.

```js
 * @return {Geo} The created geometric object.
 // ... (line 26 omitted)
export function createGeoObject(annotations) {
  switch (annotations.props?.geo) {
    case 'rectangle':
      return new Rectangle(annotations);
    // ... (lines 31-60 omitted: 15 more cases)
    default:
      return new Geo(annotations);
```

### 3. `shapes/Geo.js:9`, `shapes/Shape.js:579-580`

Product `Geo` and the product operation `draw`, declared in its base class `Shape`.

```js
export class Geo extends Shape {
  async draw() {
    return new G();
```

### 4. `shapes/Rectangle.js:10`, `:19`, `shapes/XBox.js:11`

Concrete products (2 of 16 shown; the others are `Ellipse`, `Diamond`, `Triangle`, `Trapezoid`, `Rhombus`, `Hexagon`, `Oval`, `Star`, `ArrowRight`, `ArrowLeft`, `ArrowUp`, `ArrowDown`, `Checkbox` and `Cloud`): each overrides `draw`; `XBox` and `Checkbox` sit under `Rectangle`.

```js
export class Rectangle extends Geo {
  // ... (lines 11-18 omitted)
  async draw() {
export class XBox extends Rectangle {
```
