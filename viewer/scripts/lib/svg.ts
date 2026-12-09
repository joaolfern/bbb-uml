// PlantUML SVG helpers: embedded-source decoding (freshness, F-11), prolog
// stripping (C-2), entity and link extraction (F-1, F-4, F-13).
import { inflateRawSync } from 'node:zlib';

const ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

/** Decode PlantUML's text encoding (custom base64 alphabet + raw deflate). */
export function decodePlantumlSrc(enc: string): string {
  const bytes: number[] = [];
  let bits = 0;
  let n = 0;
  for (const ch of enc) {
    const v = ALPHA.indexOf(ch);
    if (v < 0) throw new Error(`invalid character ${ch} in plantuml-src`);
    bits = ((bits << 6) | v) & 0xffffff;
    n += 6;
    if (n >= 8) { n -= 8; bytes.push((bits >> n) & 0xff); }
  }
  return inflateRawSync(Buffer.from(bytes)).toString('utf8');
}

export function embeddedSource(svg: string): string | null {
  const m = /<\?plantuml-src (\S+)\?>/.exec(svg);
  return m ? decodePlantumlSrc(m[1]) : null;
}

const norm = (s: string) => s.replace(/\r\n/g, '\n').trim();

/** True when the SVG was rendered from exactly this .puml body. */
export function isFresh(svg: string, pumlBody: string): boolean | null {
  const src = embeddedSource(svg);
  if (src === null) return null;
  return norm(src) === norm(pumlBody);
}

/** Remove the XML prolog and PlantUML processing instructions; keep everything else byte-for-byte. */
export function stripSvg(svg: string): string {
  return svg
    .replace(/^<\?xml[^>]*\?>\s*/, '')
    .replace(/<\?plantuml-src [^?]*\?>/g, '')
    .replace(/<\?plantuml [^?]*\?>/g, '');
}

export function viewBoxOf(svg: string): [number, number, number, number] {
  const m = /viewBox="([\d.\s-]+)"/.exec(svg);
  if (!m) throw new Error('SVG has no viewBox');
  const v = m[1].trim().split(/\s+/).map(Number);
  return [v[0], v[1], v[2], v[3]];
}

/** entity id (ent0013) -> qualified name (REDIS.C_TOAPPS). */
export function entityIds(svg: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const m of svg.matchAll(/<g\b[^>]*>/g)) {
    const tag = m[0];
    const q = /data-qualified-name="([^"]+)"/.exec(tag);
    const id = /\bid="(ent\d+)"/.exec(tag);
    if (q && id) map.set(id[1], q[1]);
  }
  return map;
}

export function qualifiedNames(svg: string): string[] {
  return [...svg.matchAll(/data-qualified-name="([^"]+)"/g)].map((m) => m[1]);
}

export interface SvgLink { id: string; e1: string; e2: string; sourceLine: number }
export function links(svg: string): SvgLink[] {
  const out: SvgLink[] = [];
  for (const m of svg.matchAll(/<g class="link"([^>]*)>/g)) {
    const a = m[1];
    const get = (k: string) => new RegExp(`${k}="([^"]+)"`).exec(a)?.[1];
    const id = get('id'), e1 = get('data-entity-1'), e2 = get('data-entity-2'), sl = get('data-source-line');
    if (id && e1 && e2 && sl) out.push({ id, e1, e2, sourceLine: Number(sl) });
  }
  return out;
}

/** Texts of all <text> elements (decoded entities). */
export function texts(svg: string): string[] {
  return [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) =>
    m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
}

/** Resolve an alias the way the browser will (§7.4): attribute first, then exact label text. */
export function resolveAlias(svg: string, alias: string, label: string | undefined): 'attr' | 'text' | null {
  const names = qualifiedNames(svg);
  if (names.includes(alias)) return 'attr';
  if (names.filter((n) => n.endsWith('.' + alias)).length === 1) return 'attr';
  if (label && texts(svg).filter((t) => t === label).length === 1) return 'text';
  return null;
}
