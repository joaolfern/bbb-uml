// Renders the derived diagram variants (scripts/lib/variants.ts) to diagrams/rendered/.
// Run by `make render` after the .puml files are rendered. The derived .puml is written to a
// temporary hidden folder inside diagrams/ (so `!include ../style.iuml` resolves) and removed.
import { readFileSync, writeFileSync, mkdirSync, rmSync, renameSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { VARIANTS } from './lib/variants.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const manifest = JSON.parse(readFileSync(join(root, 'diagrams/viewer.json'), 'utf8')) as { diagrams: { id: string; puml: string }[] };
const tmp = join(root, 'diagrams/.variants');
const out = join(root, 'diagrams/rendered');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp);
try {
  for (const v of VARIANTS) {
    const base = manifest.diagrams.find((d) => d.id === v.base);
    if (!base) throw new Error(`variant ${v.id}: base diagram ${v.base} is not in the manifest`);
    const src = readFileSync(join(root, base.puml), 'utf8');
    // the @startuml name decides the output file name
    const derived = v.derive(src).replace(/^@startuml\s+\S+/m, `@startuml ${v.id}`);
    const f = join(tmp, `${v.id}.puml`);
    writeFileSync(f, derived);
    execFileSync('java', ['-jar', join(homedir(), 'tools/plantuml.jar'), '-tsvg', '-o', tmp, f], { stdio: 'inherit' });
    renameSync(join(tmp, `${v.id}.svg`), join(out, `${v.id}.svg`));
    console.log(`rendered variant ${v.id} (from ${v.base})`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
