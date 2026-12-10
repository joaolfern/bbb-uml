// Data generator (design §8): validates the manifest and the repository files and
// writes src/generated/data.json. `--check` validates without writing.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildModel, type Problems } from './lib/model.ts';
import { readPrompts } from './lib/prompts.ts';
import type { ViewerData, IconData, ExcerptFile } from '../src/types.ts';

const here = dirname(fileURLToPath(import.meta.url));
const viewerDir = join(here, '..');
const root = join(viewerDir, '..');
const check = process.argv.includes('--check');

const p: Problems = { errors: [], warnings: [] };
const model = buildModel(root, p);

// ---- excerpt cache (R-22.4, §8.6) ----
const cachePath = join(viewerDir, 'data/code-excerpts.json');
let code: Record<string, ExcerptFile> = {};
let codeCommit: string | null = null;
if (existsSync(cachePath)) {
  const cache = JSON.parse(readFileSync(cachePath, 'utf8')) as { commit: string; resolve?: Record<string, string>; files: Record<string, ExcerptFile> };
  code = cache.files;
  codeCommit = cache.commit;
  // paths the excerpt script resolved by suffix (relative or bare names in the findings): rewrite every citation
  const resolve = cache.resolve ?? {};
  const fix = (v: unknown): void => {
    if (Array.isArray(v)) { v.forEach(fix); return; }
    if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      if (typeof o.path === 'string' && Array.isArray(o.ranges) && resolve[o.path]) o.path = resolve[o.path];
      Object.values(o).forEach(fix);
    }
  };
  fix(model.design); fix(model.diagrams); fix(model.citations);
  if (cache.commit !== model.manifest.source.commit) p.errors.push(`code-excerpts.json is for commit ${cache.commit}, manifest pins ${model.manifest.source.commit}`);
  let missing = 0;
  const seen = new Set<string>();
  for (const c of model.citations) {
    for (const [a, b] of c.ranges) {
      const key = `${c.path}:${a}-${b}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const f = code[c.path];
      const ok = f?.chunks.some((ch) => ch.from <= a && ch.from + ch.lines.length - 1 >= b);
      if (!ok) missing++;
    }
  }
  if (missing) p.warnings.push(`${missing} cited ranges are not in code-excerpts.json (run make viewer-excerpts with bbb-source/ present)`);
} else {
  p.warnings.push('viewer/data/code-excerpts.json not found: the Code view shows snippet code only (R-8.8)');
}

// ---- icons (R-23.2) ----
const ICONS: Record<string, string> = { java: 'openjdk', scala: 'scala', groovy: 'apachegroovy', ts: 'typescript', js: 'javascript', ruby: 'ruby', go: 'go', hasura: 'hasura' };
const TITLES: Record<string, string> = { java: 'Java', scala: 'Scala', groovy: 'Groovy', ts: 'TypeScript', js: 'JavaScript', ruby: 'Ruby', go: 'Go', hasura: 'Hasura' };
const siDir = join(viewerDir, 'node_modules/simple-icons');
const siData = JSON.parse(readFileSync(join(siDir, 'data/simple-icons.json'), 'utf8')) as { title: string; hex: string; slug?: string }[] | { icons: { title: string; hex: string; slug?: string }[] };
const siList = Array.isArray(siData) ? siData : siData.icons;
const icons: Record<string, IconData> = {};
for (const [lang, slug] of Object.entries(ICONS)) {
  const svg = readFileSync(join(siDir, 'icons', `${slug}.svg`), 'utf8');
  const path = /<path d="([^"]+)"/.exec(svg)?.[1];
  const entry = siList.find((i) => i.slug === slug) ?? siList.find((i) => i.title.toLowerCase().replace(/[^a-z0-9]/g, '') === slug);
  if (!path || !entry) { p.errors.push(`simple-icons: ${slug} not found`); continue; }
  icons[lang] = { title: TITLES[lang], hex: lang === 'java' ? '#0f1419' : `#${entry.hex}`, path };
}

// ---- content commit (R-14.4): last commit touching an input, no wall-clock time ----
let build: ViewerData['build'] = 'unknown';
try {
  const inputs = ['diagrams', 'findings', '.claude/skills', 'prompts', 'viewer', ':!viewer/dist', ':!viewer/node_modules'];
  const out = execFileSync('git', ['log', '-1', '--format=%h%x09%cs', '--', ...inputs], { cwd: root, encoding: 'utf8' }).trim();
  const [commit, date] = out.split('\t');
  const dirty = execFileSync('git', ['status', '--porcelain', '--', ...inputs], { cwd: root, encoding: 'utf8' }).trim() !== '';
  if (commit) build = { commit, date, dirty };
} catch {
  p.warnings.push('git not available: footer shows "unknown" build');
}

// ---- prompt history: index inline, contents in public/prompts/<session>.json (fetched on demand) ----
const prompts = readPrompts(root);

const data: ViewerData = {
  manifest: model.manifest, diagrams: model.diagrams, design: model.design, counts: model.counts,
  unassigned: model.unassigned, comm: model.comm, code, codeCommit, icons, build,
  skills: model.skills, arch: model.arch,
  prompts: { sessions: prompts.index.filter((s) => s.group === 'session').length, files: prompts.index.reduce((n, s) => n + s.files.length, 0) },
};

// stable key order (R-14.3): objects sorted, arrays as built (manifest order)
function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]));
  return v;
}
const json = JSON.stringify(sortKeys(data));

// ---- summary ----
const nDesign = Object.keys(model.design).length;
const nSteps = Object.values(model.design).reduce((s, d) => s + d.steps.length, 0);
console.log(`viewer data: ${Object.keys(model.diagrams).length} diagrams (${nDesign} design, ${nSteps} code steps), ${model.manifest.modules.length} modules, ` +
  `${model.comm.nodes.length} communication nodes, ${model.comm.edges.length} edges, ${Object.keys(code).length} excerpt files, ` +
  `${prompts.index.length} prompt sessions (${prompts.index.reduce((n, s) => n + s.files.length, 0)} files), ` +
  `data ${(json.length / 1024).toFixed(0)} KB, build ${typeof build === 'string' ? build : `${build.commit}${build.dirty ? '+dirty' : ''}`}`);
for (const w of p.warnings) console.log(`warning: ${w}`);
for (const e of p.errors) console.error(`error: ${e}`);
if (p.errors.length) { console.error(`${p.errors.length} error(s)`); process.exit(1); }
if (!check) {
  mkdirSync(join(viewerDir, 'src/generated'), { recursive: true });
  writeFileSync(join(viewerDir, 'src/generated/data.json'), json);
  // generated, git-ignored; Vite copies public/ into dist/ (and serves it in dev)
  const pdir = join(viewerDir, 'public/prompts');
  rmSync(pdir, { recursive: true, force: true });
  mkdirSync(pdir, { recursive: true });
  writeFileSync(join(pdir, 'index.json'), JSON.stringify(prompts.index));
  for (const [id, files] of Object.entries(prompts.contents)) writeFileSync(join(pdir, `${id}.json`), JSON.stringify(files));
}
