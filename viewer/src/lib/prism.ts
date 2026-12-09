// Prism with only the languages the cited code uses (design §7.1); tokens are
// rendered as React spans, never as HTML strings (design §7.12).
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-scala';
import 'prismjs/components/prism-groovy';
import 'prismjs/components/prism-ruby';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-sql';
import type { LangId } from '../types.ts';

export interface Piece { text: string; cls: string }

const GRAMMAR: Record<string, string> = {
  java: 'java', scala: 'scala', groovy: 'groovy', ruby: 'ruby', go: 'go', yaml: 'yaml', json: 'json', sql: 'sql', xml: 'markup',
};

function grammarFor(lang: LangId, path: string) {
  if (lang === 'ts') return Prism.languages[path.endsWith('.tsx') ? 'tsx' : 'typescript'];
  if (lang === 'js') return Prism.languages[path.endsWith('.jsx') ? 'jsx' : 'javascript'];
  const g = GRAMMAR[lang];
  return g ? Prism.languages[g] : undefined;
}

/** Tokenise a block of lines and split the tokens back into lines (multi-line comments keep their colour). */
export function highlightLines(lines: string[], lang: LangId, path: string): Piece[][] {
  const grammar = grammarFor(lang, path);
  const text = lines.join('\n');
  const out: Piece[][] = [[]];
  const push = (s: string, cls: string) => {
    const parts = s.split('\n');
    parts.forEach((p, i) => {
      if (i > 0) out.push([]);
      if (p) out[out.length - 1].push({ text: p, cls });
    });
  };
  if (!grammar) { lines.forEach((l, i) => { if (i) out.push([]); if (l) out[out.length - 1].push({ text: l, cls: '' }); }); return out; }
  const walk = (tokens: (string | Prism.Token)[], cls: string) => {
    for (const t of tokens) {
      if (typeof t === 'string') push(t, cls);
      else {
        const c = [cls, `tok-${t.type}`, ...(t.alias ? (Array.isArray(t.alias) ? t.alias : [t.alias]).map((a) => `tok-${a}`) : [])].filter(Boolean).join(' ');
        if (typeof t.content === 'string') push(t.content, c);
        else walk(Array.isArray(t.content) ? t.content : [t.content], c);
      }
    }
  };
  walk(Prism.tokenize(text, grammar), '');
  while (out.length < lines.length) out.push([]);
  return out;
}
