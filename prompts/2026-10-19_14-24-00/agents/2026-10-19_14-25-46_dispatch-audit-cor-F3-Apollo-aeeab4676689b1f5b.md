You are auditing one row of a reverse-engineering findings table for the BigBlueButton source code. Work independently and read-only.

Inputs:
- The row (with its table header) is copied verbatim below.
- Detection skill: /home/joaolfern/dev/joao/bbb-uml/docs-llm/.claude/skills/detect-chain-of-responsibility/SKILL.md (read it first).
- Repository root: /home/joaolfern/dev/joao/bbb-uml (all citations in the row are relative to it).

Rules:
- Read-only. Do not create, edit or move any file.
- Do not read anything under /home/joaolfern/dev/joao/bbb-uml/docs-llm/ except the detection skill file above (no findings, logs, diagrams, prompts or other skills).

Task:
1. Open every cited location and enough surrounding code to judge it.
2. Check the claimed verdict (pattern classification and confidence) against the detection skill's signals, reject rules and confidence definitions.
3. Check whether the stated reason/description is true for this specific class or chain, not just plausible. Check each specific factual claim (who handles, who passes on, where it stops, assembly order, client call sites).
4. Return exactly one result:
   - `holds`: verdict and reason are both supported by the code.
   - `reason-imprecise`: the verdict is right, but the stated reason/description does not match the code (say which part).
   - `verdict-wrong`: the code contradicts the classification (pattern, framework-imposed label, or confidence level).
   - `evidence-invalid`: a citation does not show what the row claims (list each such citation and what it actually shows).
   Give a short explanation (at most ~150 words) and the `path:line` evidence you relied on. Also list any citation with a line offset, even if minor.

Row (Findings table):

| Pattern | Central class | Participants | Evidence | Confidence | Presented | Diagram |
|---|---|---|---|---|---|---|
| Chain of Responsibility (framework-imposed: Apollo Link; one project-owned link) | `ApolloLink` chain in `ConnectionManager` | `payloadSizeCheckLink` (project-owned: for mutations over the size limit it logs and returns `null`, stopping the operation; otherwise `forward(operation)`) → `errorLink` (Apollo `onError` with a project callback: only logs/flags errors, always passes on) → `GraphQLWsLink` (Apollo terminating link: sends over the WebSocket) | handler type: `ApolloLink` (`bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:2`, import); handlers: `bigbluebutton-html5/imports/ui/components/connection-manager/component.tsx:53-70` (escape `:64`, pass call `:69`), `:72` (`onError`), `:345` (terminating link); assembly and order: `:348` (`ApolloLink.from([payloadSizeCheckLink, errorLink, graphWsLink])`); client: `:360-361` (`new ApolloClient({ link: wsLink })`), `:377` (`ApolloProvider` gives the client to every component query/mutation) | confirmed (framework-imposed) | no | — |
