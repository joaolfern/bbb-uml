# BigBlueButton Reverse Engineering

**Architecture and design-pattern analysis of [BigBlueButton](https://github.com/bigbluebutton/bigbluebutton), the open-source web conferencing system, drawn as UML diagrams. Every claim is backed by a `file:line` citation.**

### ▶ [Open the interactive viewer: ai-uml-bigbluebutton.pages.dev](https://ai-uml-bigbluebutton.pages.dev/)

The viewer goes from the whole system to single lines of code. You can browse the deployment and how subsystems communicate, open each design pattern's class diagram, and follow a walkthrough of the code behind it. It also shows the prompt history that produced the analysis.

---

## What the study found

### Architecture

<p align="center">
  <img src="diagrams/rendered/view-deployment.svg" alt="Deployment view of BigBlueButton" width="820">
</p>

- **Deployment:** one server runs 9 in-repo processes as systemd units: 3 JVMs, Hasura, a Go binary, 3 Node.js services and Ruby workers. nginx is the only public entry point. ([findings](findings/deployment.md))
- **System level, partly Publish-Subscribe:** the server processes talk over named Redis pub/sub channels, and no publisher holds a direct reference to a subscriber. `akka-apps` is the hub: it is on one end of 9 of the 13 channels. Some paths are not pub/sub: the html5 client reads a shared PostgreSQL database through Hasura, and the system also uses HTTP hooks, a Redis list used as a job queue, and ESL to FreeSWITCH. ([findings](findings/architecture.md))
- **Module level, mostly layered:** the JVM modules' code dependencies form 3 acyclic levels. There are no upward dependencies, but there are 3 skip calls and one real cycle (`bbb-common-web` java ↔ scala).
- **Runtime:** one chat message is traced end to end through the browser, graphql-middleware, graphql-actions, Redis, akka-apps, PostgreSQL and Hasura. ([sequence diagram](diagrams/architecture/view-flow-chat-message.puml), [findings](findings/message-flows.md))

<p align="center">
  <img src="diagrams/rendered/view-system-pubsub.svg" alt="Redis pub/sub channels between BigBlueButton processes" width="820">
</p>

### Design patterns (GoF)

Each pattern was searched across the whole repository. Every candidate was classified as `confirmed`, `probable`, `hypothesis` or rejected, with evidence. An independent audit then re-checked a sample of the rows. For each pattern, one example is shown in the presentation.

| Pattern | Confirmed | Probable | Hypothesis | Rejected | Presented example | Details |
|---|---:|---:|---:|---:|---|---|
| Facade | 8 | 8 | 3 | 49 | `BbbWebApiGWApp` | [facade.md](findings/facade.md) |
| Singleton | 15 | 14 | – | 47 | `DataStore` | [singleton.md](findings/singleton.md) |
| Adapter | 7 | 6 | 1 | 73 | `OutMessageGatewayImp` | [adapter.md](findings/adapter.md) |
| Chain of Responsibility | 4 | 1 | 1 | 49 | `BaseWorker` | [chain-of-responsibility.md](findings/chain-of-responsibility.md) |
| Factory Method | 3 | 2 | – | 66 | `ValidationService` | [factory-method.md](findings/factory-method.md) |
| Observer | 2 | 3 | – | 48 | `ObservableStorage` | [observer.md](findings/observer.md) |
| Strategy | 1 | 7 | – | 89 | `RecordingService` | [strategy.md](findings/strategy.md) |
| State | – | – | 1 | 53 | none (no deliberate State) | [state.md](findings/state.md) |
| Composite | – | – | – | 57 | none (no Composite found) | [composite.md](findings/composite.md) |

Counts include language- and framework-imposed occurrences (Scala `object`s, ES module instances, the Netty and Apollo pipelines), which are labelled separately from deliberate design decisions.

<p align="center">
  <img src="diagrams/rendered/facade-BbbWebApiGWApp.svg" alt="Facade: BbbWebApiGWApp" width="720">
  <br><em>Example: <code>BbbWebApiGWApp</code>, the Facade between bbb-web and akka-apps</em>
</p>

The current status, structural problems (cycles, god objects) and open threads are in [REVERSE_ENGINEERING_LOG.md](REVERSE_ENGINEERING_LOG.md). The latest slides are in [presentation/presentation-3.pdf](presentation/presentation-3.pdf); the previous deck is [presentation/presentation-2.pdf](presentation/presentation-2.pdf).

---

## How it was done

The analysis was carried out with Claude Code, following the rules in [CLAUDE.md](CLAUDE.md):

- **One skill per pattern** ([`.claude/skills/`](.claude/skills)): the skill states the pattern's criteria, how to screen for candidates and how to assign confidence. Large subsystems were delegated to subagents, and the main session verified their results by opening the cited code.
- **Auditable diagrams:** every element and arrow in a `.puml` has an `' evidence: path:line` comment directly above it. Scripts check the citations, keep the snippets verbatim and enforce the diagram style:
  - [`check_citations.py`](scripts/check_citations.py)
  - [`check_snippets.py`](scripts/check_snippets.py)
  - [`lint_puml.py`](scripts/lint_puml.py)
- **Independent audits:** the `audit-findings` skill re-checks each pattern file in a fresh context, not the one that produced it. Results are in `findings/audit-*.md`.
- **SonarGraph cross-check:** the user ran SonarGraph by hand on the presented examples and on system-level metrics, and each result was recorded as convergent or divergent with the code. The records are in [sonargraph/](sonargraph).
- **Full prompt history:** every prompt and subagent dispatch is logged in [prompts/](prompts) and can be browsed in the viewer.

## Repository layout

```
diagrams/        PlantUML sources (architecture/, design-patterns/) and rendered SVGs
findings/        one file per pattern: findings table, rejected candidates, audits, code snippets
viewer/          the interactive viewer (React + Vite, built to one self-contained HTML file)
sonargraph/      SonarGraph screenshots and their comparison records
prompts/         prompt history, one folder per Claude Code session
.claude/skills/  pattern-detection, architecture and audit skills
scripts/         setup, rendering and citation/snippet/lint checks
REVERSE_ENGINEERING_LOG.md   status, summaries, diagram index, technical debt, backlog
```

## Workspace setup

The analysis was done against BigBlueButton commit [`4c3a477f`](https://github.com/bigbluebutton/bigbluebutton/tree/4c3a477fe3e34a7da6854c491be2c8d02e83c083), the merge of PR #25781 on 2026-09-11. Every `path:line` citation is relative to the BigBlueButton repository root. The source itself is not part of this repository: it goes in `bbb-source/`, a git-ignored clone.

```
<this repo>/
├── bbb-source/      BigBlueButton source, pinned at 4c3a477f (git-ignored)
├── diagrams/
├── findings/
└── ...
```

On Ubuntu / WSL (needs `make`: `sudo apt install -y make`):

```sh
git clone https://github.com/joaolfern/bbb-uml.git
cd bbb-uml
make setup
```

`make setup` does three things:
- installs the system packages (Java, Graphviz, Python 3, curl, git);
- downloads the PlantUML jar to `~/tools/plantuml.jar`;
- runs `scripts/clone_bbb_source.sh`, which fetches only the pinned commit (a shallow fetch) into `bbb-source/`.

Each step is also its own target: `make deps`, `make plantuml`, `make bbb-source`. For BigBlueButton's full history (around 1 GB), run `./scripts/clone_bbb_source.sh --full` instead of `make bbb-source`.

Start Claude Code from the repository root so the hooks run.

## Repository history

The analysis began on 2026-10-13 inside a full BigBlueButton checkout. The analysis files lived in a `docs-llm/` folder, and the first analysis commit (`e3f22a79ac`) sat on top of BigBlueButton commit `4c3a477fe3`. Until 2026-10-29, `main` on GitHub therefore also contained BigBlueButton's history: 47,712 commits by 369 authors.

On 2026-10-29 the history was rewritten so that it holds only the analysis:
- `docs-llm/` became the repository root, and every BigBlueButton commit was dropped;
- the 41 analysis commits kept their messages, authors and dates, and the analysis files in each rewritten commit are byte-for-byte the same as in the matching original commit's `docs-llm/` tree. This was checked one commit at a time by comparing tree hashes: `git rev-parse <old>:docs-llm` = `git rev-parse <new>^{tree}`;
- the rewritten history was force-pushed to `main` (`c50d136f24` → `a9123f7a12`). The new root commit is `4407bd921f`.

The BigBlueButton source was then moved to the git-ignored `bbb-source/` clone (see [Workspace setup](#workspace-setup)), so it will not enter the history again.

Two things still show the old history:
- **GitHub's "Contributors" count** (about 237) is GitHub's stored count from before the rewrite. Every author, committer and `Co-authored-by` email in the current `main` history is the repository owner's. Pushing again does not always refresh the count; GitHub Support can clear the cached data.
- **A local branch, `old-main`**, may still exist on the original machine. It holds the pre-rewrite history (BigBlueButton plus the analysis under `docs-llm/`). It has not been pushed and is kept only as a backup.
