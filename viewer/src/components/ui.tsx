// Small shared UI pieces (design §9.3). Status chips are text + colour, never colour alone.
import type { ReactNode } from 'react';
import type { LevelId, LangId, Role } from '../types.ts';
import { data } from '../data.ts';

export function Caption({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`font-mono text-[11px] uppercase tracking-[.16em] text-muted ${className}`}>{children}</div>;
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="font-mono text-xs px-1.5 py-px border border-border-2 border-b-2 rounded-md bg-white text-text">{children}</kbd>;
}

const CHIP: Record<string, string> = {
  presented: 'text-link bg-[rgb(15_112_215/.12)]',
  finding: 'text-bbb-navy bg-[rgb(40_50_116/.08)]',
  rejected: 'text-rejected bg-[rgb(214_58_95/.10)]',
  confirmed: 'text-bbb-navy bg-[rgb(40_50_116/.10)]',
  probable: 'text-probable bg-[rgb(122_28_217/.10)]',
  hypothesis: 'text-ext bg-panel-2',
  neutral: 'text-muted bg-panel-2',
};
export function Chip({ kind = 'neutral', children }: { kind?: string; children: ReactNode }) {
  return <span className={`inline-flex items-center font-mono text-[11px] font-semibold tracking-[.06em] uppercase px-2.5 py-1 rounded-full whitespace-nowrap ${CHIP[kind] ?? CHIP.neutral}`}>{children}</span>;
}
// No badge for the presented example (user decision 2026-12-09, Q-20): only finding / rejected are labelled.
export const RoleChip = ({ role }: { role: Role }) => (role === 'presented' ? null : <Chip kind={role}>{role}</Chip>);

const LEVEL_ICON: Record<LevelId | 'skills' | 'prompts' | 'about', ReactNode> = {
  about: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></>,
  prompts: <><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" /><path d="M8 8.5h8M8 12h5" /></>,
  skills: <><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z" /><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3" /><path d="M8 7.5h8M8 11h6" /></>,
  architecture: <><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="19" r="2.5" /><path d="M12 7.5v4M12 11.5 6.8 17.2M12 11.5l5.2 5.7" /></>,
  design: <><rect x="2.5" y="3" width="8" height="9" rx="1" /><path d="M2.5 6.5h8" /><rect x="13.5" y="12" width="8" height="9" rx="1" /><path d="M13.5 15.5h8" /><path d="M10.5 7.5h3.5v4.5" /></>,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
};
export function LevelIcon({ level, size = 18 }: { level: LevelId | 'skills' | 'prompts' | 'about'; size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="block">
      {LEVEL_ICON[level]}
    </svg>
  );
}

const TEXT_LANG: Partial<Record<LangId, string>> = { xml: 'XML', yaml: 'YAML', json: 'JSON', sql: 'SQL', text: 'Text' };
export function LangChip({ lang, small = false }: { lang: LangId; small?: boolean }) {
  const icon = data.icons[lang];
  const size = small ? 14 : 16;
  return (
    <span className={`inline-flex items-center gap-1.5 border border-border rounded-full bg-white font-mono font-semibold text-text whitespace-nowrap ${small ? 'text-[11px] pl-1.5 pr-2 py-0.5' : 'text-xs pl-1.5 pr-2.5 py-[3px]'}`}>
      {icon && (
        <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} className="flex-none" style={lang === 'js' ? { background: '#0f1419', borderRadius: 3 } : undefined}>
          <path d={icon.path} fill={icon.hex} />
        </svg>
      )}
      {icon?.title ?? TEXT_LANG[lang] ?? lang}
    </span>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`border border-border rounded-[14px] bg-white shadow-card ${className}`}>{children}</section>;
}

export function Dashed() { return <hr className="border-0 border-t border-dashed border-border-2 m-0" />; }

export function GitHubLink({ href, label = 'GitHub ↗' }: { href: string; label?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center min-h-8 px-2.5 border border-border-2 rounded-lg bg-white no-underline text-[13px] whitespace-nowrap">
      {label}
    </a>
  );
}

/** Shortcut from a pattern to the skill that detects it (Skills page), e.g. Singleton → detect-singleton. */
export function SkillLink({ pattern, navigate, label = false }: { pattern: string; navigate: (r: import('../types.ts').Route) => void; label?: boolean }) {
  const skill = `detect-${pattern}`;
  if (!data.skills.some((k) => k.name === skill)) return null;
  return (
    <a href={`#/skills/${skill}`} title={`Skill: ${skill}`} aria-label={`Skill: ${skill}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate({ level: 'skills', skill }); }}
      onKeyDown={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1.5 rounded-md no-underline text-link hover:bg-[rgb(15_112_215/.10)] ${label ? 'min-h-8 px-2 text-[13px]' : 'justify-center w-7 h-7 flex-none'}`}>
      <LevelIcon level="skills" size={15} />
      {label && <span><span className="text-muted">Skill:</span> <span className="font-mono">{skill}</span></span>}
    </a>
  );
}
