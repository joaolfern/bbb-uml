// Hash routes and breadcrumbs: a diagram reached through its pattern keeps that path (via=pattern).
import { describe, it, expect } from 'vitest';
import { parseHash, formatRoute, canonicalPath } from '../src/lib/route.ts';

const labels = (hash: string) => canonicalPath(parseHash(hash)!).map((c) => c.label);

describe('routes', () => {
  it('round-trips the pattern path', () => {
    for (const h of ['#/design?by=coverage', '#/design?by=pattern&pattern=facade', '#/design/facade-DataStore?via=pattern', '#/code/facade-DataStore?via=pattern&step=2'])
      expect(formatRoute(parseHash(h)!)).toBe(h);
  });
  it('rejects an unknown pattern', () => expect(parseHash('#/design?pattern=nope')).toBeNull());
  it('breadcrumb follows the subsystem path by default', () => {
    expect(labels('#/design/facade-DataStore')).toEqual(['Architecture', 'Design', 'bbb-web', 'Facade: DataStore']);
    const p = canonicalPath(parseHash('#/design/facade-DataStore')!);
    expect(formatRoute(p[2].route)).toBe('#/design?subsystem=WEB&module=bbb-common-web');
  });
  it('a module link opens the subsystem that runs it', () => {
    expect(parseHash('#/design?module=akka-bbb-fsesl')).toMatchObject({ by: 'subsystem', subsystem: 'FSESL', module: 'akka-bbb-fsesl' });
    expect(parseHash('#/design?module=bbb-recording-imex')).toMatchObject({ subsystem: 'bbb-recording-imex' });
  });
  it('breadcrumb follows the pattern path', () => {
    expect(labels('#/design?by=pattern&pattern=facade')).toEqual(['Architecture', 'Design', 'Facade']);
    expect(labels('#/design/facade-DataStore?via=pattern')).toEqual(['Architecture', 'Design', 'Facade', 'DataStore']);
    expect(labels('#/code/facade-DataStore?via=pattern')).toEqual(['Architecture', 'Design', 'Facade', 'DataStore', 'Code']);
    const p = canonicalPath(parseHash('#/code/facade-DataStore?via=pattern')!);
    expect(formatRoute(p[1].route)).toBe('#/design?by=pattern');
    expect(formatRoute(p[2].route)).toBe('#/design?by=pattern&pattern=facade');
    expect(formatRoute(p[3].route)).toBe('#/design/facade-DataStore?via=pattern');
  });
});
