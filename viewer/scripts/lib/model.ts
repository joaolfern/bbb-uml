// Builds the viewer model from the repository files and validates it (design §5.3, §8.1).
// Shared by build-data.ts (writes data.json) and build-excerpts.ts (needs the citations).
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import type {
  Manifest, DiagramData, DesignData, FindingRow, Citation, CommNode, CommEdge, ModuleCounts,
  ArchDiagramEntry, DesignDiagramEntry, SkillData, SkillGroup, ArchExtra,
} from '../../src/types.ts';
import { parsePuml, bodyOf, type PumlInfo } from './puml.ts';
import { isFresh, stripSvg, viewBoxOf, entityIds, links, resolveAlias, qualifiedNames } from './svg.ts';
import { parseFindings, parseSnippet } from './findings.ts';
import { parseCitations } from './citations.ts';
import { VARIANTS } from './variants.ts';

export interface Problems { errors: string[]; warnings: string[] }

export interface Model {
  manifest: Manifest;
  diagrams: Record<string, DiagramData>;
  design: Record<string, DesignData>;
  counts: Record<string, ModuleCounts>;
  unassigned: FindingRow[];
  comm: { nodes: CommNode[]; edges: CommEdge[] };
  /** every citation the viewer can show (for the excerpt cache) */
  citations: Citation[];
  pumls: Record<string, PumlInfo>;
  skills: SkillData[];
  arch: Record<string, ArchExtra>;
}

/** The text under the first "## Verdict" or "### Verdict" heading, up to the next heading of the same or a higher level. */
export function verdictOf(md: string): string | undefined {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const i = lines.findIndex((l) => /^#{2,3}\s+Verdict\b/.test(l));
  if (i < 0) return undefined;
  const depth = /^(#+)/.exec(lines[i])![1].length;
  let j = i + 1;
  while (j < lines.length && !(new RegExp(`^#{1,${depth}}\\s`).test(lines[j]))) j++;
  return lines.slice(i + 1, j).join('\n').trim();
}

const slug = (h: string) => h.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-');
/** The section under the heading whose slug is `anchor`, up to the next heading of the same or a higher level. */
export function sectionOf(md: string, anchor: string): string | undefined {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const i = lines.findIndex((l) => /^#+\s/.test(l) && slug(l.replace(/^#+\s+/, '')) === anchor);
  if (i < 0) return undefined;
  const depth = /^(#+)/.exec(lines[i])![1].length;
  let j = i + 1;
  while (j < lines.length && !(new RegExp(`^#{1,${depth}}\\s`).test(lines[j]))) j++;
  return lines.slice(i + 1, j).join('\n');
}

const SKILL_GROUP = (name: string): SkillGroup =>
  /^detect-|^find-pattern/.test(name) ? 'patterns'
    : /^audit-/.test(name) ? 'verification'
      : /viewer/.test(name) ? 'viewer' : 'architecture';

/** Project skills (.claude/skills/<name>/SKILL.md): frontmatter name + description, the rest verbatim. */
function readSkills(root: string, err: (m: string) => void): SkillData[] {
  const dir = join(root, '.claude/skills');
  if (!existsSync(dir)) return [];
  const out: SkillData[] = [];
  for (const name of readdirSync(dir).sort()) {
    const f = join(dir, name, 'SKILL.md');
    if (!existsSync(f)) continue;
    const src = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
    const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(src);
    if (!m) { err(`skill ${name}: SKILL.md has no frontmatter`); continue; }
    const fm = Object.fromEntries(m[1].split('\n').map((l) => /^(\w+):\s*(.*)$/.exec(l)).filter(Boolean).map((x) => [x![1], x![2]]));
    if (fm.name !== name) err(`skill ${name}: frontmatter name is ${fm.name}`);
    out.push({ name, description: fm.description ?? '', body: m[2].trim(), group: SKILL_GROUP(name) });
  }
  return out;
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const overlaps = (a: Citation, b: Citation) =>
  a.path === b.path && a.ranges.some(([x, y]) => b.ranges.some(([u, v]) => x <= v && u <= y));

export function buildModel(root: string, p: Problems): Model {
  const err = (m: string) => p.errors.push(m);
  const warn = (m: string) => p.warnings.push(m);
  const manifestPath = join(root, 'diagrams/viewer.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest;

  // ---- §5.3 validation: levels, modules, coverage ----
  const levelIds = manifest.levels.map((l) => l.id).join(',');
  if (levelIds !== 'architecture,design,code') err(`manifest: levels must be architecture,design,code (got ${levelIds})`);
  const moduleIds = new Set(manifest.modules.map((m) => m.id));
  if (moduleIds.size !== manifest.modules.length) err('manifest: duplicate module id');
  const pumlFiles = walk(join(root, 'diagrams')).filter((f) => f.endsWith('.puml')).map((f) => relative(root, f)).sort();
  const listed = manifest.diagrams.map((d) => d.puml);
  for (const f of pumlFiles) {
    const n = listed.filter((x) => x === f).length;
    if (n === 0) err(`manifest: ${f} has no entry (R-1.3)`);
    if (n > 1) err(`manifest: ${f} has ${n} entries (R-1.3)`);
  }
  const ids = new Set<string>();
  for (const d of manifest.diagrams) {
    if (ids.has(d.id)) err(`manifest: duplicate diagram id ${d.id}`);
    ids.add(d.id);
    if (!existsSync(join(root, d.puml))) err(`manifest: ${d.id}: ${d.puml} does not exist`);
    if (d.level === 'design') {
      if (!moduleIds.has(d.module)) err(`manifest: ${d.id}: module ${d.module} is not declared`);
      if (!manifest.patterns.includes(d.pattern)) err(`manifest: ${d.id}: pattern ${d.pattern} is not in "patterns"`);
      if (d.snippet && !existsSync(join(root, d.snippet))) err(`manifest: ${d.id}: snippet ${d.snippet} does not exist`);
      if (!existsSync(join(root, d.findings))) err(`manifest: ${d.id}: findings ${d.findings} does not exist`);
    }
  }
  const arch = manifest.diagrams.filter((d): d is ArchDiagramEntry => d.level === 'architecture');
  if (arch.filter((d) => d.tab === 'communication').length !== 1) err('manifest: exactly one architecture diagram must have tab "communication"');
  if (arch.filter((d) => d.tab === 'code-layers').length !== 1) err('manifest: exactly one architecture diagram must have tab "code-layers"');
  for (const t of ['deployment'] as const) if (arch.filter((d) => d.tab === t).length > 1) err(`manifest: at most one architecture diagram may have tab "${t}"`);
  if (arch.some((d) => d.tab === 'subsystems')) err('manifest: tab "subsystems" is built from the communication view and has no diagram');
  const designs = manifest.diagrams.filter((d): d is DesignDiagramEntry => d.level === 'design');
  for (const pat of manifest.patterns) {
    const pres = designs.filter((d) => d.pattern === pat && d.role === 'presented');
    if (pres.length > 1) err(`manifest: pattern ${pat} has ${pres.length} presented diagrams (at most one)`);
  }

  // ---- diagrams: freshness (R-14.5), SVG, .puml ----
  const diagrams: Record<string, DiagramData> = {};
  const pumls: Record<string, PumlInfo> = {};
  for (const d of manifest.diagrams) {
    const svgPath = join(root, 'diagrams/rendered', `${d.id}.svg`);
    if (!existsSync(svgPath)) { err(`${d.id}: rendered SVG ${relative(root, svgPath)} is missing (run make render)`); continue; }
    const rawSvg = readFileSync(svgPath, 'utf8');
    const src = readFileSync(join(root, d.puml), 'utf8');
    const info = parsePuml(src);
    pumls[d.id] = info;
    const fresh = isFresh(rawSvg, info.body);
    if (fresh === null) err(`${d.id}: no embedded source in the SVG; re-render it`);
    else if (!fresh) err(`${d.id}: SVG is out of date with ${d.puml} (run make render)`);
    const svg = stripSvg(rawSvg);
    const labels: Record<string, string> = {};
    const entityLines: Record<string, number> = {};
    for (const e of info.entities) { labels[e.alias] = e.label; entityLines[e.alias] = e.line0; }
    diagrams[d.id] = { id: d.id, svg, viewBox: viewBoxOf(svg), labels, evidence: info.evidence, evidenceCitations: info.evidenceCitations, entityLines };
  }

  // ---- derived renderings (variants.ts): same entities and arrows, other layout ----
  for (const v of VARIANTS) {
    const base = manifest.diagrams.find((d) => d.id === v.base);
    if (!base || !diagrams[base.id]) { err(`variant ${v.id}: base diagram ${v.base} not found`); continue; }
    const svgPath = join(root, 'diagrams/rendered', `${v.id}.svg`);
    if (!existsSync(svgPath)) { err(`${v.id}: rendered SVG ${relative(root, svgPath)} is missing (run make render)`); continue; }
    const rawSvg = readFileSync(svgPath, 'utf8');
    const fresh = isFresh(rawSvg, bodyOf(v.derive(readFileSync(join(root, base.puml), 'utf8'))));
    if (!fresh) err(`${v.id}: SVG is out of date with ${base.puml} (run make render)`);
    const svg = stripSvg(rawSvg);
    diagrams[v.id] = { ...diagrams[base.id], id: v.id, svg, viewBox: viewBoxOf(svg) };
  }

  // ---- hotspots, subsystems, focus (R-3.6, §5.3 items 3-4) ----
  const comm = arch.find((d) => d.tab === 'communication');
  const layers = arch.find((d) => d.tab === 'code-layers');
  const commNodes: CommNode[] = [];
  const commEdges: CommEdge[] = [];
  if (comm && diagrams[comm.id] && layers && diagrams[layers.id]) {
    const csvg = diagrams[comm.id].svg;
    const lsvg = diagrams[layers.id].svg;
    for (const s of comm.subsystems ?? []) {
      if (!resolveAlias(csvg, s.alias, diagrams[comm.id].labels[s.alias])) err(`${comm.id}: subsystem alias ${s.alias} not found in the SVG`);
      for (const m of s.modules) if (!moduleIds.has(m)) err(`${comm.id}: subsystem ${s.alias}: module ${m} is not declared`);
      for (const f of s.focus) if (!resolveAlias(lsvg, f, diagrams[layers.id].labels[f])) err(`${layers.id}: focus alias ${f} (from ${s.alias}) not found in the SVG`);
    }
    for (const h of layers.hotspots ?? []) {
      if (!moduleIds.has(h.to.module)) err(`${layers.id}: hotspot ${h.alias}: module ${h.to.module} is not declared`);
      if (!resolveAlias(lsvg, h.alias, h.label ?? diagrams[layers.id].labels[h.alias])) err(`${layers.id}: hotspot ${h.alias} cannot be located in the SVG (R-3.6)`);
    }

    // ---- communication graph (§7.11, F-13) ----
    const info = pumls[comm.id];
    const qn = new Set(qualifiedNames(csvg));
    const qualify = (alias: string) => {
      if (qn.has(alias)) return alias;
      const c = [...qn].filter((n) => n.endsWith('.' + alias));
      return c.length === 1 ? c[0] : alias;
    };
    const externals = new Set(['REDIS', 'PG', 'FS', 'PADS']);
    const srcLines = readFileSync(join(root, comm.puml), 'utf8').replace(/\r\n/g, '\n').split('\n');
    for (const e of info.entities) {
      const q = qualify(e.alias);
      const kind = e.parent === 'REDIS' ? 'channel' : externals.has(e.alias) || /<<external>>/.test(srcLines[e.line0]) ? 'external' : 'subsystem';
      commNodes.push({ alias: q, label: e.label, kind });
    }
    const ents = entityIds(csvg);
    const svgLinks = links(csvg);
    const plainId = VARIANTS.find((v) => v.base === comm.id)?.id;
    const plainLinks = plainId && diagrams[plainId] ? links(diagrams[plainId].svg) : undefined;
    const kindOf = new Map<string, string>();
    for (const k of comm.connectionKinds ?? []) for (const l of k.arrowLabels) {
      if (kindOf.has(l)) err(`${comm.id}: arrow label "${l}" is in two connection kinds`);
      kindOf.set(l, k.id);
    }
    for (const a of info.arrows) {
      const link = svgLinks.find((l) => l.sourceLine === a.line0);
      if (!link) { err(`${comm.id}: arrow on .puml line ${a.line0 + 1} has no SVG link`); continue; }
      const from = qualify(a.from), to = qualify(a.to);
      const ends = new Set([ents.get(link.e1), ents.get(link.e2)]);
      if (!ends.has(from) || !ends.has(to)) err(`${comm.id}: link ${link.id} joins ${[...ends].join(' and ')}, .puml line ${a.line0 + 1} says ${from} and ${to}`);
      const kind = kindOf.get(a.label);
      if (!kind) err(`${comm.id}: arrow label "${a.label}" (line ${a.line0 + 1}) belongs to no connection kind (R-20.3)`);
      const plain = plainLinks?.find((l) => l.sourceLine === a.line0);
      if (plainLinks && !plain) err(`${plainId}: arrow on .puml line ${a.line0 + 1} has no SVG link`);
      commEdges.push({ id: link.id, plainId: plain?.id, from, to, label: a.label, kind: kind ?? 'unknown' });
    }
    if (svgLinks.length !== info.arrows.length) err(`${comm.id}: ${svgLinks.length} SVG links but ${info.arrows.length} .puml arrows`);
  }

  // ---- findings (§8.3) ----
  const rowsByFile: Record<string, FindingRow[]> = {};
  const presentedByFile: Record<string, string | null> = {};
  for (const pat of manifest.patterns) {
    const file = `findings/${pat}.md`;
    if (!existsSync(join(root, file))) { warn(`${file} does not exist`); continue; }
    const r = parseFindings(readFileSync(join(root, file), 'utf8'), file, moduleIds);
    r.warnings.forEach(warn);
    rowsByFile[file] = r.rows;
    presentedByFile[file] = r.presentedExample;
  }
  const design: Record<string, DesignData> = {};
  const citations: Citation[] = [];
  for (const d of designs) {
    const w: string[] = [];
    const rows = rowsByFile[d.findings] ?? [];
    let row = rows.find((r) => r.diagram === d.id);
    if (!row) {
      const byCentral = rows.filter((r) => r.central === d.central || r.central.endsWith(d.central) || r.central.startsWith(d.central + '.'));
      const want = d.role === 'rejected' ? byCentral.filter((r) => r.kind === 'rejected') : byCentral.filter((r) => r.kind === 'finding');
      if (want.length >= 1) row = want[0];
      if (want.length > 1) w.push(`${d.id}: ${want.length} rows match central class ${d.central}; using the first`);
    }
    if (!row) { const m = `${d.id}: no row for ${d.central} in ${d.findings} (R-8.2 shows "row not found")`; w.push(m); warn(m); }
    if (row) {
      if (d.role === 'rejected' && row.kind !== 'rejected') err(`${d.id}: role rejected but its row is under Findings`);
      if (d.role !== 'rejected' && row.kind !== 'finding') err(`${d.id}: role ${d.role} but its row is under Rejected Candidates`);
      if (d.role === 'presented' && !row.presented) err(`${d.id}: role presented but its row has Presented = no`);
      if (d.role === 'finding' && row.presented) err(`${d.id}: role finding but its row has Presented = yes`);
      row.diagram = d.id;
    }
    let snippet: string | undefined;
    let steps: DesignData['steps'] = [];
    if (d.snippet) {
      const raw = readFileSync(join(root, d.snippet), 'utf8');
      snippet = d.snippet;
      steps = parseSnippet(raw).steps;
      if (!steps.length) { const m = `${d.snippet}: no parts found (could not be parsed)`; w.push(m); warn(m); }
      const info = pumls[d.id];
      for (const s of steps) {
        if (!s.citations.length) w.push(`${d.snippet}: part ${s.n} has no citation in its heading`);
        const first = s.citations[0];
        if (first && info) {
          // the step's class: the entity whose evidence cites the step's first file (best: overlapping lines)
          const cands = info.entities.filter((e) => (info.evidenceCitations[String(e.line0)] ?? []).some((c) => c.path === first.path));
          const exact = cands.find((e) => (info.evidenceCitations[String(e.line0)] ?? []).some((c) => overlaps(c, first)));
          s.entity = (exact ?? cands[0])?.alias;
        }
        // no colon in the description: name the step after its class, else its file (design §7.10)
        if (!s.title) s.title = s.entity ?? (first ? first.path.split('/').pop()! : `Part ${s.n}`);
      }
    }
    const fromDiagram = Object.values(diagrams[d.id]?.evidenceCitations ?? {}).flat();
    const fromRow = row ? parseCitations(row.cells['Evidence'] ?? '') : [];
    const inSteps = steps.flatMap((s) => s.citations);
    const other: Citation[] = [];
    for (const c of [...fromRow, ...fromDiagram]) {
      if (inSteps.some((s) => overlaps(s, c))) continue;
      // skip a citation whose every range is already inside one shown (same file)
      if ([...other, ...inSteps].some((o) => o.path === c.path && c.ranges.every(([a, b]) => o.ranges.some(([x, y]) => a >= x && b <= y)))) continue;
      other.push(c);
    }
    citations.push(...inSteps, ...other);
    const showPresented = d.role === 'presented' || (d.role === 'rejected' && !!d.snippet);
    design[d.id] = {
      id: d.id, row, snippet, steps, otherEvidence: other, warnings: w,
      presentedExample: showPresented ? presentedByFile[d.findings] ?? undefined : undefined,
    };
  }
  // evidence is shown (and its code cached) only for design diagrams: architecture views have no evidence popover or Code view
  for (const d of designs) if (diagrams[d.id]) citations.push(...Object.values(diagrams[d.id].evidenceCitations).flat());
  for (const d of [...arch.map((a) => a.id), ...VARIANTS.map((v) => v.id)]) if (diagrams[d]) diagrams[d] = { ...diagrams[d], evidence: {}, evidenceCitations: {} };

  // ---- counts per module × pattern (R-6.3, R-6.4) ----
  const counts: Record<string, ModuleCounts> = {};
  const unassigned: FindingRow[] = [];
  for (const m of manifest.modules) counts[m.id] = {};
  for (const pat of manifest.patterns) {
    for (const r of rowsByFile[`findings/${pat}.md`] ?? []) {
      if (r.module === 'Unassigned') { unassigned.push(r); continue; }
      const c = (counts[r.module][pat] ??= { confirmed: 0, probable: 0, hypothesis: 0, rejected: 0, rowsWithoutDiagram: [] });
      if (r.kind === 'rejected') c.rejected++;
      else {
        if (r.confidence === 'confirmed' || r.confidence === 'probable' || r.confidence === 'hypothesis') c[r.confidence]++;
        if (!r.diagram) c.rowsWithoutDiagram.push({ central: r.central, confidence: r.confidence ?? 'unknown' });
      }
    }
  }
  if (unassigned.length) warn(`${unassigned.length} finding rows have no module (shown in "Unassigned", Q-3)`);

  // ---- reachability eval (R-13.3, §5.3 item 8) ----
  const reachedModules = new Set<string>();
  for (const s of comm?.subsystems ?? []) s.modules.forEach((m) => reachedModules.add(m));
  for (const h of layers?.hotspots ?? []) reachedModules.add(h.to.module);
  // the Design index lists every module, so all are reachable from the ladder; the eval checks the drill-down links
  const unreachedModules = manifest.modules.filter((m) => !reachedModules.has(m.id)).map((m) => m.id);
  if (unreachedModules.length) err(`reachability: modules not linked from the Architecture level: ${unreachedModules.join(', ')}`);
  const unreachedDiagrams = designs.filter((d) => !reachedModules.has(d.module)).map((d) => d.id);
  if (unreachedDiagrams.length) err(`reachability: diagrams not reachable: ${unreachedDiagrams.join(', ')}`);

  // ---- skills and architecture-view extras (verdict, snippet) ----
  const skills = readSkills(root, err);
  const arch2: Record<string, ArchExtra> = {};
  for (const d of arch) {
    if (d.skill && !skills.some((k) => k.name === d.skill)) err(`manifest: ${d.id}: skill ${d.skill} not found in .claude/skills/`);
    const x: ArchExtra = {};
    if (d.findings) {
      // "file.md#section-slug" restricts the search to that section (architecture.md has one verdict per scope)
      const [file, anchor] = d.findings.split('#');
      if (!existsSync(join(root, file))) err(`manifest: ${d.id}: findings ${file} does not exist`);
      else {
        let md = readFileSync(join(root, file), 'utf8');
        if (anchor) {
          const sec = sectionOf(md, anchor);
          if (sec === undefined) err(`manifest: ${d.id}: section #${anchor} not found in ${file}`);
          md = sec ?? '';
        }
        x.verdict = verdictOf(md);
        if (!x.verdict) err(`manifest: ${d.id}: no "Verdict" heading in ${d.findings}`);
      }
    }
    if (d.snippet) {
      if (!existsSync(join(root, d.snippet))) err(`manifest: ${d.id}: snippet ${d.snippet} does not exist`);
      else x.snippet = readFileSync(join(root, d.snippet), 'utf8');
    }
    arch2[d.id] = x;
  }

  return { manifest, diagrams, design, counts, unassigned, comm: { nodes: commNodes, edges: commEdges }, citations, pumls, skills, arch: arch2 };
}
