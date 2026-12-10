// Skills: the project skills (.claude/skills/<name>/SKILL.md) that produced every finding and
// diagram, shown verbatim so a reader can see how each result was obtained (added 2026-12-10).
import type { Route, SkillData, SkillGroup } from '../types.ts';
import { data, designEntries, skillOf } from '../data.ts';
import { ARCH_TAB_NAMES, PATTERN_NAMES, archRouteOf } from '../lib/route.ts';
import { Markdown } from './CodePage.tsx';
import { Caption, Dashed } from './ui.tsx';

type SkillsRoute = Extract<Route, { level: 'skills' }>;

const GROUPS: { id: SkillGroup; label: string; purpose: string }[] = [
  { id: 'architecture', label: 'Architecture', purpose: 'How the subsystems are deployed, layered and connected' },
  { id: 'patterns', label: 'Design patterns', purpose: 'One detection procedure per GoF pattern, plus the targeted search for a presentable example' },
  { id: 'verification', label: 'Verification', purpose: 'Independent audits of the findings and of the SonarGraph records' },
  { id: 'viewer', label: 'Viewer', purpose: 'How this site is built from the findings and diagrams' },
];

/** What a skill produced, as links into the viewer. */
function usedFor(k: SkillData): { label: string; to: Route }[] {
  const out: { label: string; to: Route }[] = [];
  for (const d of data.manifest.diagrams) {
    if (d.level === 'architecture' && d.skill === k.name) out.push({ label: d.tab === 'scenario' ? `Communication · ${d.title}` : `Architecture · ${ARCH_TAB_NAMES[d.tab]}`, to: archRouteOf(d) });
  }
  const pat = /^detect-(.+)$/.exec(k.name)?.[1];
  if (pat && data.manifest.patterns.includes(pat)) {
    const n = designEntries.filter((d) => d.pattern === pat).length;
    out.push({ label: `Design · ${PATTERN_NAMES[pat]} (${n} diagram${n === 1 ? '' : 's'})`, to: { level: 'design', by: 'pattern', pattern: pat } });
  }
  return out;
}

function SkillLink({ k, current, navigate }: { k: SkillData; current: boolean; navigate: (r: Route) => void }) {
  return (
    <li>
      <a href={`#/skills/${k.name}`} aria-current={current ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); navigate({ level: 'skills', skill: k.name }); }}
        className={`flex items-center min-h-9 px-2 rounded-lg font-mono text-sm no-underline ${current ? 'bg-[rgb(15_112_215/.10)] text-bbb-navy font-semibold' : 'text-link hover:bg-panel-2'}`}>
        {k.name}
      </a>
    </li>
  );
}

export function SkillsView({ route, navigate }: { route: SkillsRoute; navigate: (r: Route) => void }) {
  const sel = skillOf(route.skill);
  const go = (to: Route) => (e: React.MouseEvent) => { e.preventDefault(); navigate(to); };
  return (
    <>
      <section className="flex-[999_1_560px] min-w-0 border border-border rounded-[14px] bg-white shadow-card p-6 flex flex-col gap-4">
        {sel ? (
          <>
            <Caption>Skills · {GROUPS.find((g) => g.id === sel.group)?.label}</Caption>
            <h2 className="m-0 text-[28px] font-semibold font-mono text-bbb-navy">{sel.name}</h2>
            <p className="m-0 text-[15px] leading-normal text-muted">{sel.description}</p>
            {usedFor(sel).length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Caption>Produced</Caption>
                {usedFor(sel).map((u) => (
                  <a key={u.label} href="#" onClick={go(u.to)}
                    className="inline-flex items-center min-h-8 px-3 border border-border-2 rounded-full bg-white text-sm no-underline hover:border-bbb-blue">{u.label} →</a>
                ))}
              </div>
            )}
            <Dashed />
            <div className="skill-body"><Markdown text={sel.body} /></div>
          </>
        ) : (
          <>
            <Caption>Skills</Caption>
            <h2 className="m-0 text-[28px] font-semibold text-bbb-navy">How the findings were obtained</h2>
            <p className="m-0 text-[15px] leading-normal text-muted max-w-[70ch]">
              Every diagram and finding on this site was produced by following one of these procedures (Claude Code skills, stored in the
              repository as <code className="font-mono text-[13px]">.claude/skills/&lt;name&gt;/SKILL.md</code>). Each one defines the pattern or view,
              the signals to look for, the reasons to reject a candidate, the evidence required, and how confidence is graded.
            </p>
            {GROUPS.map((g) => {
              const ks = data.skills.filter((k) => k.group === g.id);
              if (!ks.length) return null;
              return (
                <div key={g.id} className="flex flex-col gap-2.5">
                  <Dashed />
                  <h3 className="m-0 text-lg font-semibold text-bbb-navy">{g.label} <span className="font-normal text-sm text-muted">— {g.purpose}</span></h3>
                  <ul className="list-none m-0 p-0 grid gap-3 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
                    {ks.map((k) => (
                      <li key={k.name}>
                        <a href={`#/skills/${k.name}`} onClick={go({ level: 'skills', skill: k.name })}
                          className="h-full flex flex-col gap-1.5 p-3.5 border border-border rounded-xl bg-white no-underline text-text hover:border-bbb-blue">
                          <span className="font-mono font-semibold text-link">{k.name}</span>
                          <span className="text-[13px] leading-snug text-muted line-clamp-3">{k.description}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </>
        )}
      </section>
      <aside aria-label="Skills" className="side-panel sticky-col flex-[1_1_280px] max-w-[340px] min-w-0 border border-border rounded-[14px] bg-white shadow-card p-5 flex flex-col gap-3 self-start">
        <a href="#/skills" onClick={go({ level: 'skills' })} className="text-sm no-underline">All skills</a>
        {GROUPS.map((g) => {
          const ks = data.skills.filter((k) => k.group === g.id);
          if (!ks.length) return null;
          return (
            <div key={g.id} className="flex flex-col gap-1">
              <Caption>{g.label} · {ks.length}</Caption>
              <ul className="list-none m-0 p-0 flex flex-col">{ks.map((k) => <SkillLink key={k.name} k={k} current={k.name === route.skill} navigate={navigate} />)}</ul>
            </div>
          );
        })}
      </aside>
    </>
  );
}
