// Parser tests on the real repository files (design §10, task 10.1).
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseCitations, mergeByFile, langOf } from '../scripts/lib/citations.ts';
import { parsePuml } from '../scripts/lib/puml.ts';
import { splitRow, parseFindings, parseSnippet } from '../scripts/lib/findings.ts';
import { isFresh, decodePlantumlSrc, stripSvg, links } from '../scripts/lib/svg.ts';
import { buildModel } from '../scripts/lib/model.ts';

const root = join(__dirname, '../..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const MODULES = new Set<string>(JSON.parse(read('diagrams/viewer.json')).modules.map((m: { id: string }) => m.id));

describe('citations', () => {
  it('expands abbreviations and continuations', () => {
    const c = parseCitations('MS:75 class declaration; field MS:91; setter MS:1636, :1637-1638', { abbr: { MS: 'a/b/MeetingService.java' } });
    expect(c.map((x) => x.ranges)).toEqual([[[75, 75]], [[91, 91]], [[1636, 1636], [1637, 1638]]]);
    expect(c.every((x) => x.path === 'a/b/MeetingService.java')).toBe(true);
  });
  it('resolves directory abbreviations and bare file names', () => {
    const c = parseCitations('AB/core/X.scala:7 and Y.scala:9', { abbr: { AB: 'akka-bbb-apps/src' } });
    expect(c.map((x) => x.path)).toEqual(['akka-bbb-apps/src/core/X.scala', 'akka-bbb-apps/src/core/Y.scala']);
  });
  it('applies a snippet base to relative paths only', () => {
    const c = parseCitations('services/storage/observable.ts:8-9, :21', { base: 'bigbluebutton-html5/imports/ui/' });
    expect(c[0].path).toBe('bigbluebutton-html5/imports/ui/services/storage/observable.ts');
    expect(c[0].ranges).toEqual([[8, 9], [21, 21]]);
  });
  it('puts a bare file name that opens a heading in the snippet base', () => {
    const c = parseCitations('Factory.java:31-50', { base: 'bbb-fsesl-client/src/outbound/' });
    expect(c[0].path).toBe('bbb-fsesl-client/src/outbound/Factory.java');
    expect(parseCitations('Factory.java:31')).toEqual([]);
  });
  it('ignores times and plain numbers', () => {
    expect(parseCitations('at 12:30 and 3:4')).toEqual([]);
  });
  it('merges overlapping ranges per file', () => {
    const m = mergeByFile([{ path: 'f.java', ranges: [[10, 12], [11, 20]], text: '' }, { path: 'f.java', ranges: [[30, 30]], text: '' }]);
    expect(m.get('f.java')).toEqual([[10, 20], [30, 30]]);
  });
  it('maps extensions to languages', () => {
    expect([langOf('a.java'), langOf('b.tsx'), langOf('c.rb'), langOf('d.yml'), langOf('e.groovy')]).toEqual(['java', 'ts', 'ruby', 'yaml', 'groovy']);
  });
});

describe('.puml parsing', () => {
  it('reads every diagram: entities, evidence blocks and arrows', () => {
    for (const dir of ['architecture', 'design-patterns']) for (const f of readdirSync(join(root, 'diagrams', dir))) {
      const info = parsePuml(read(`diagrams/${dir}/${f}`));
      expect(info.entities.length, f).toBeGreaterThan(2);
      expect(Object.keys(info.evidence).length, f).toBeGreaterThan(0);
    }
  });
  it('expands header abbreviations in evidence (strategy-RecordingService)', () => {
    const info = parsePuml(read('diagrams/design-patterns/strategy-RecordingService.puml'));
    const ms = info.entities.find((e) => e.alias === 'MeetingService')!;
    expect(info.evidence[String(ms.line0)][0]).toContain('bbb-common-web/src/main/java/org/bigbluebutton/api/MeetingService.java:75');
    expect(info.evidenceCitations[String(ms.line0)].map((c) => c.ranges[0][0])).toEqual([75, 91, 1636, 832, 841, 870]);
  });
  it('finds the 42 labelled arrows of the communication view and their SVG links', () => {
    const info = parsePuml(read('diagrams/architecture/view-system-pubsub.puml'));
    const svg = read('diagrams/rendered/view-system-pubsub.svg');
    expect(info.arrows.length).toBe(42);
    const lk = links(svg);
    for (const a of info.arrows) expect(lk.some((l) => l.sourceLine === a.line0), `line ${a.line0 + 1}`).toBe(true);
  });
});

describe('SVG freshness (F-11)', () => {
  it('every rendered SVG matches its .puml', () => {
    for (const dir of ['architecture', 'design-patterns']) for (const f of readdirSync(join(root, 'diagrams', dir))) {
      const id = f.replace(/\.puml$/, '');
      const svg = read(`diagrams/rendered/${id}.svg`);
      expect(isFresh(svg, parsePuml(read(`diagrams/${dir}/${f}`)).body), id).toBe(true);
    }
  });
  it('detects an edited .puml', () => {
    const svg = read('diagrams/rendered/strategy-RecordingService.svg');
    const body = parsePuml(read('diagrams/design-patterns/strategy-RecordingService.puml')).body.replace('MeetingService', 'MeetingServiceX');
    expect(isFresh(svg, body)).toBe(false);
  });
  it('strips only the prolog and processing instructions (C-2)', () => {
    const svg = read('diagrams/rendered/strategy-RecordingService.svg');
    const s = stripSvg(svg);
    expect(s).not.toMatch(/<\?plantuml/);
    expect(svg.replace(/<\?plantuml-src [^?]*\?>/, '').replace(/<\?plantuml [^?]*\?>/, '').replace(/^<\?xml[^>]*\?>\s*/, '')).toBe(s);
    expect(decodePlantumlSrc('SoWkIImgAStDuNBAJrBGjLDmpCbCJbMmKiX8pSd9vt98pKi1IW80')).toContain('Bob');
  });
});

describe('findings tables (§8.3)', () => {
  it('splits rows without breaking backtick spans', () => {
    expect(splitRow('| a | `x | y` | c |')).toEqual(['a', '`x | y`', 'c']);
  });
  it('parses every pattern file and assigns modules', () => {
    for (const pat of JSON.parse(read('diagrams/viewer.json')).patterns as string[]) {
      const r = parseFindings(read(`findings/${pat}.md`), `findings/${pat}.md`, MODULES);
      expect(r.rows.length, pat).toBeGreaterThan(0);
      expect(r.rows.filter((x) => x.module === 'Unassigned').length, pat).toBe(0);
    }
  });
  it('finds the presented Strategy row', () => {
    const r = parseFindings(read('findings/strategy.md'), 'findings/strategy.md', MODULES);
    const row = r.rows.find((x) => x.diagram === 'strategy-RecordingService')!;
    expect(row.central).toBe('RecordingService');
    expect(row.presented).toBe(true);
    expect(row.confidence).toBe('confirmed');
    expect(r.presentedExample).toContain('SonarGraph');
  });
});

describe('snippets → steps (R-8.1)', () => {
  it('splits titles at the first colon, verbatim', () => {
    const { steps } = parseSnippet(read('findings/snippets/strategy-RecordingService.md'));
    expect(steps.map((s) => s.title)).toEqual(['Point of choice (client)', 'Context', '', 'Strategy', 'Concrete strategy (wired by default)', 'Concrete strategy (alternative, not wired by default)']);
    expect(steps[2].citations[0].ranges).toEqual([[832, 834]]);
    expect(steps[0].lang).toBe('xml');
  });
  // one part per participant (CLAUDE.md): a pattern has at least two (e.g. a Singleton and its only client)
  it('parses every snippet into at least 2 steps with citations', () => {
    for (const f of readdirSync(join(root, 'findings/snippets'))) {
      const { steps } = parseSnippet(read(`findings/snippets/${f}`));
      expect(steps.length, f).toBeGreaterThanOrEqual(2);
      for (const s of steps) expect(s.citations.length, `${f} part ${s.n}`).toBeGreaterThan(0);
    }
  });
});

describe('model (§5.3)', () => {
  it('builds without errors and with the expected communication graph', () => {
    const p = { errors: [] as string[], warnings: [] as string[] };
    const m = buildModel(root, p);
    expect(p.errors).toEqual([]);
    expect(m.comm.edges.length).toBe(42);
    const to = m.comm.edges.filter((e) => e.to === 'REDIS.C_TOAPPS');
    expect(to.filter((e) => e.label === 'publishes').length).toBe(5);
    expect(to.filter((e) => e.label === 'subscribes').map((e) => e.from)).toEqual(['APPS']);
    expect(Object.values(m.design).every((d) => d.row)).toBe(true);
    expect(m.design['strategy-RecordingService'].steps[2].title).toBe('MeetingService');
  });
});
