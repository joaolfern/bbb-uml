// About: the objective of the study, the analysed repository and the author (added 2026-12-10).
import { Caption } from './ui.tsx';

const REPO = 'https://github.com/bigbluebutton/bigbluebutton';
const COMMIT = '4c3a477fe3e34a7da6854c491be2c8d02e83c083';

export function AboutView() {
  return (
    <section className="flex-[999_1_720px] min-w-0 max-w-[820px] border border-border rounded-[14px] bg-white shadow-card px-8 py-7 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Caption>Objective</Caption>
        <p className="m-0 text-base leading-relaxed">
          Reverse engineering of BigBlueButton, an open-source web conferencing system: map its architecture, check whether it
          follows a layered or a publish-subscribe style, and find the GoF design patterns in its code. Every finding is backed
          by a <span className="font-mono text-sm">file:line</span> citation and drawn as a UML diagram.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Caption>Analysed source</Caption>
        <p className="m-0 text-base">
          <a href={REPO} target="_blank" rel="noreferrer">github.com/bigbluebutton/bigbluebutton</a>, at commit{' '}
          <a href={`${REPO}/tree/${COMMIT}`} target="_blank" rel="noreferrer" className="font-mono text-sm">{COMMIT.slice(0, 10)}</a>
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Caption>Author</Caption>
        <p className="m-0 text-base">João Luiz Fernandes</p>
      </div>
    </section>
  );
}
