// Excerpt cache (design §8.6, R-22.4–22.6): every cited range ±12 lines, verbatim,
// from bbb-source/ at the pinned commit. Run by hand: npm run excerpts.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildModel, type Problems } from './lib/model.ts';
import { mergeByFile, langOf } from './lib/citations.ts';
import type { ExcerptFile } from '../src/types.ts';

const CONTEXT = 12;
const BUDGET = 800 * 1024;
const here = dirname(fileURLToPath(import.meta.url));
const viewerDir = join(here, '..');
const root = join(viewerDir, '..');
const src = join(root, 'bbb-source');

const p: Problems = { errors: [], warnings: [] };
const model = buildModel(root, p);
if (p.errors.length) { p.errors.forEach((e) => console.error(`error: ${e}`)); process.exit(1); }
if (!existsSync(src)) { console.error('error: bbb-source/ is missing (make bbb-source)'); process.exit(1); }
const head = execFileSync('git', ['-C', src, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (head !== model.manifest.source.commit) { console.error(`error: bbb-source/ is at ${head}, the manifest pins ${model.manifest.source.commit} (C-5)`); process.exit(1); }

// Paths written relative to a subfolder or as bare file names may not resolve on their own:
// find the unique file in bbb-source/ whose path ends with the longest tail of the written path.
const allFiles = execFileSync('git', ['-C', src, 'ls-files'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter(Boolean);
const resolve: Record<string, string> = {};
function locate(path: string): string | null {
  if (existsSync(join(src, path))) return path;
  const segs = path.split('/');
  for (let k = segs.length - 1; k >= 1; k--) {
    const tail = '/' + segs.slice(segs.length - k).join('/');
    const hits = allFiles.filter((f) => ('/' + f).endsWith(tail));
    if (hits.length === 1) return hits[0];
    if (hits.length > 1) return null;
  }
  return null;
}
const merged = new Map<string, [number, number][]>();
const unresolved: string[] = [];
for (const [path, ranges] of mergeByFile(model.citations)) {
  const real = locate(path);
  if (!real) { unresolved.push(path); continue; }
  if (real !== path) resolve[path] = real;
  merged.set(real, [...(merged.get(real) ?? []), ...ranges].sort((x, y) => x[0] - y[0]));
}
for (const u of unresolved) console.log(`warning: cited path not found in bbb-source/ (shown with the GitHub link only): ${u}`);
const files: Record<string, ExcerptFile> = {};
let failed = 0;
for (const [path, ranges] of [...merged].sort(([a], [b]) => a.localeCompare(b))) {
  const full = join(src, path);
  const lines = readFileSync(full, 'utf8').replace(/\r\n/g, '\n').split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  const windows: [number, number][] = [];
  for (const [a, b] of ranges) {
    if (b > lines.length) { console.error(`error: ${path}:${a}-${b} is past the end of the file (${lines.length} lines)`); failed++; continue; }
    const w: [number, number] = [Math.max(1, a - CONTEXT), Math.min(lines.length, b + CONTEXT)];
    const last = windows[windows.length - 1];
    if (last && w[0] <= last[1] + 1) last[1] = Math.max(last[1], w[1]);
    else windows.push(w);
  }
  files[path] = { lang: langOf(path), chunks: windows.map(([a, b]) => ({ from: a, lines: lines.slice(a - 1, b) })) };
}
const out = JSON.stringify({ commit: head, context: CONTEXT, resolve, files }, null, 1) + '\n';
console.log(`excerpts: ${Object.keys(files).length} files, ${Object.keys(resolve).length} paths resolved by suffix, ${unresolved.length} unresolved, ${(out.length / 1024).toFixed(0)} KB`);
if (out.length > BUDGET) { console.error(`error: cache is ${(out.length / 1024).toFixed(0)} KB, budget ${BUDGET / 1024} KB (R-22.6)`); failed++; }
if (failed) { console.error(`${failed} error(s); cache not written`); process.exit(1); }
mkdirSync(join(viewerDir, 'data'), { recursive: true });
writeFileSync(join(viewerDir, 'data/code-excerpts.json'), out);
