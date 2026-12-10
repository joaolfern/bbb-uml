// Derived renderings of a diagram for the viewer (never stored as .puml): the source
// .puml stays the only reviewed file, and the variant is computed from it on every
// render, so the two cannot drift. Line numbers are kept, so SVG links map to the same
// .puml arrows (data-source-line) in both renderings.
import { ARROW } from './puml.ts';

export interface Variant {
  /** id of the manifest diagram it is derived from */
  base: string;
  /** id of the derived rendering: diagrams/rendered/<id>.svg */
  id: string;
  /** turn the .puml text into the variant's .puml text (same number of lines) */
  derive: (src: string) => string;
}

/** Communication view without arrow labels: the labels made the full view unreadable when fitted. */
const plainComm: Variant = {
  base: 'view-system-pubsub',
  id: 'view-system-pubsub--plain',
  derive: (src) => src.replace(/\r\n/g, '\n').split('\n').map((l) => {
    if (/^\s*'/.test(l)) return l;
    if (/^skinparam nodesep\b/.test(l)) return 'skinparam nodesep 24';
    if (/^skinparam ranksep\b/.test(l)) return 'skinparam ranksep 110';
    return ARROW.test(l) ? l.replace(/\s*:\s*[^:]+$/, '') : l;
  }).join('\n'),
};

export const VARIANTS: Variant[] = [plainComm];
