// Build output check (R-14.2, C-3 as amended 2026-12-10, design §10): dist/ holds the app as one
// index.html (everything inline, under 3 MB) plus prompts/<session>.json, the prompt history the
// viewer fetches on demand; no remote asset references and no font CDN.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const dist = join(dirname(fileURLToPath(import.meta.url)), '../dist');
const errors: string[] = [];
const files = readdirSync(dist);
const extra = files.filter((f) => f !== 'index.html' && f !== 'prompts');
if (!files.includes('index.html')) errors.push('dist/ has no index.html');
if (extra.length) errors.push(`dist/ may hold only index.html and prompts/, has also: ${extra.join(', ')}`);
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const size = statSync(join(dist, 'index.html')).size;
if (size > 3 * 1024 * 1024) errors.push(`index.html is ${(size / 1048576).toFixed(2)} MB (limit 3 MB)`);
for (const m of html.matchAll(/<(script|link|img)\b[^>]*\b(src|href)="([^"]+)"/g)) {
  if (!m[3].startsWith('data:') && !m[3].startsWith('#')) errors.push(`external ${m[1]} ${m[2]}="${m[3].slice(0, 80)}"`);
}
if (/fonts\.googleapis|fonts\.gstatic/.test(html)) errors.push('references a Google Fonts URL');
// CSS url() must point inside the file: strip inline SVGs and data: URIs, then look for any url() left
const css = html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/data:[a-z]+\/[a-z0-9+.-]+[;,][^"')\s]*/gi, 'data:');
for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
  if (!/^(data:|#|%23)/.test(m[1])) errors.push(`CSS url() to a non-inline resource: ${m[1].slice(0, 80)}`);
}
if (/\b(linear|radial|conic)-gradient\(/.test(css)) errors.push('the UI CSS contains a gradient (R-19.2)');
let promptFiles = 0, promptBytes = 0;
if (files.includes('prompts')) for (const f of readdirSync(join(dist, 'prompts'))) {
  if (!f.endsWith('.json')) errors.push(`dist/prompts/${f} is not a session JSON file`);
  if (f !== 'index.json') promptFiles++;
  promptBytes += statSync(join(dist, 'prompts', f)).size;
}
const sha = createHash('sha256').update(html).digest('hex').slice(0, 16);
console.log(`dist/index.html ${(size / 1024).toFixed(0)} KB, sha256 ${sha}; dist/prompts/ index + ${promptFiles} sessions, ${(promptBytes / 1024).toFixed(0)} KB`);
errors.forEach((e) => console.error(`error: ${e}`));
if (errors.length) process.exit(1);
