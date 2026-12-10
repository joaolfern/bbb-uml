- agent-type: general-purpose
- model: opus
- effort: (not set)
- account: 2

# Dispatch — verify applied diagram-audit fixes (chain-of-responsibility)

Reused from the account-1 dispatch in `prompts/2026-12-09_22-06_diagram-audit-fixes-verification/agents/`, with the ReplayingDecoder question from the 22-20 handoff added.

```
You are independently verifying diagram fixes in a reverse-engineering project of BigBlueButton. Working directory: /home/joaolfern/dev/bbb-uml. The BigBlueButton source is in bbb-source/ (read-only). You did NOT apply these fixes; check them against the code.

READ-ONLY: do not edit, create or move any file in the repository. Report only.

Pattern: chain-of-responsibility

Inputs:
1. findings/audit-chain-of-responsibility.md — read ONLY the section "# Audit — ... diagrams of the confirmed rows (2026-12-09)": its Results table (what the audit found) and the "Proposed fixes (applied 2026-12-09)" section, especially the "**Applied:**" note (what was claimed to be changed).
2. The applied change itself: run `git show 02ed8e67ef -- diagrams/design-patterns/chain-of-responsibility-*.puml findings/chain-of-responsibility.md` to see the exact diff of the diagrams (and findings rows, if any) for this pattern.
3. CLAUDE.md (diagram rules: "Diagram Output Standard") and .claude/skills/detect-chain-of-responsibility/SKILL.md for the pattern's participants.
4. bbb-source/ for the code. Paths in `' evidence:` comments are relative to bbb-source/; header comments may declare abbreviations.

For EVERY changed item in the diff (each added/changed element, member, signature, arrow, evidence comment, `' omitted:` comment, rendered "N of M shown" text, and each changed findings row text):
- open the cited source line(s) and confirm the change matches the code (line numbers exact, types/return types right, counts re-counted from the source yourself, relationships real);
- confirm it resolves the audit finding it was meant to fix and does not introduce a new error;
- also check that each "Applied:" claim actually appears in the diff (claims with no matching change = not applied).

Special attention:
- Parameter-dependency convention chosen by the user: a framework's per-call successor is drawn as a dependency from the Handler to the type of its `next`/`forward` parameter (`ApolloLink ..> NextLink`, `RequestHandler ..> NextFunction`), replacing the earlier `0..1 successor` self-associations. Check in the code (and, where the type is declared in an external library not in bbb-source/, check the import/use sites and package.json version citations) that `forward` really is a parameter of type NextLink in the ApolloLink request handlers, and `next` a NextFunction parameter in the Express handlers; that no self-association remains; and that the convention is applied the same way in both diagrams.
- chain-of-responsibility-InboundPipelineFactory.puml: the Netty superclasses `ReplayingDecoder` and `SimpleChannelUpstreamHandler` were added between the handlers and `ChannelUpstreamHandler`. Verify in bbb-source/ each handler's actual `extends`/`implements` clause (which handler extends which Netty class), that these Netty classes really implement/extend ChannelUpstreamHandler in Netty 3 (cite the import and the Netty version from the build file; state explicitly when a fact comes from Netty itself, outside bbb-source/), the `Client.java:116`/`:117` line fix, and `InboundPipelineFactory --> AbstractEslClientHandler` (`:36`, `:53`).
- Open question from the previous session (unverified): the diagram draws a direct realization `ChannelUpstreamHandler <|.. ReplayingDecoder`. In Netty 3, `ReplayingDecoder` may reach `ChannelUpstreamHandler` only indirectly (`ReplayingDecoder extends FrameDecoder extends SimpleChannelUpstreamHandler implements ChannelUpstreamHandler`, or similar). Establish the real Netty 3 hierarchy (Netty sources/jars if present on this machine, e.g. ~/.ivy2, ~/.m2, ~/.cache/coursier; otherwise say it is from your knowledge of Netty 3 and flag it as such) and classify the drawn arrow: evidence-invalid if the drawn fact contradicts Netty, imprecise if it is a legitimate collapse of an intermediate class. Say what the arrow should be.

Classify each item as:
- `correct` — matches the code;
- `evidence-invalid` — a citation points to the wrong line/file, or the drawn fact contradicts the code (say what the right value is, with path:line);
- `imprecise` — not wrong, but a residual inaccuracy or rule deviation worth listing (not to be fixed now).

Return (under ~600 words): a table `| Diagram | Item | Result | Explanation | Evidence (path:line) |` with one row per item, then a one-line summary with counts. Cite path:line for every claim; counts must say how you counted (e.g. the grep command).
```
