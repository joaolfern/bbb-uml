// Single-file assertion (R-14.2, C-3, design §10): dist/ holds only index.html,
// under 3 MB, with no relative or remote asset references and no font CDN.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const dist = join(dirname(fileURLToPath(import.meta.url)), '../dist');
const errors: string[] = [];
const files = readdirSync(dist);
if (files.length !== 1 || files[0] !== 'index.html') errors.push(`dist/ must contain only index.html, has: ${files.join(', ')}`);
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
const sha = createHash('sha256').update(html).digest('hex').slice(0, 16);
console.log(`dist/index.html ${(size / 1024).toFixed(0)} KB, sha256 ${sha}`);
errors.forEach((e) => console.error(`error: ${e}`));
if (errors.length) process.exit(1);
