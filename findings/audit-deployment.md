# Audit — Deployment view

> **Fixes applied after this audit (2026-12-10, same session as the audit).** The results below describe the files as audited. Applied to [deployment.md](deployment.md) and [view-deployment.puml](../diagrams/architecture/view-deployment.puml): browser → nginx is HTTP on port 80 (TLS outside the repository) in the Verdict, the path row and the diagram; the stray `SNY:17-18` is gone from export-annotations → bbb-web; the WAR is `bigbluebutton-0.10.0.war` (unpacked); the `.deb` names cite `build.sbt:45/46`; PostgreSQL lists `hasura_app`; the Hasura binary is described as built from a fork; the optional citations of rows 18, 25 and R1–R3 were added; bbb-webrtc-recorder, LibreOffice and export-annotations → bbb-pads are open threads. S1 applied later the same day by user decision: the confidence is now `probable`, the overridable paths are named, and the claim that the topology does not change was removed (graphql-actions' Redis host can point off the server, `bbb-graphql-actions/src/config.ts:2`). The skill was not changed.

Independent audit of [deployment.md](deployment.md) with the [audit-findings](../.claude/skills/audit-findings/SKILL.md) skill, judged against [analyze-deployment](../.claude/skills/analyze-deployment/SKILL.md). Each sampled row and the diagram went to its own fresh subagent (general-purpose, model inherited from the main session claude-opus-5-5). Dispatch prompts are in [prompts/2026-12-10_11-23_deployment-and-message-flows-audit/agents/](../prompts/2026-12-10_11-23_deployment-and-message-flows-audit/agents/) (`*_dispatch-audit-dep-*`). The audit ran in a session other than the one that produced the findings (461424c7…, 2026-12-10).

## Date
2026-12-10

## Sampling
`deployment.md` has no `Presented` column, and it has no Findings table in the pattern-file format. As in [audit-architecture.md](audit-architecture.md), the sampling was adapted:
- Always included: the single Summary row (S1, `confirmed`). It was given with the whole file, because the Summary row has no citations of its own.
- No row is `Presented: yes`. The diagram is the analysis deliverable of the confirmed view, so it was audited (D1). Its subagent was given the whole file as "the row".
- Remaining Findings rows: Nodes 1–16 and Communication paths 17–35, numbered as one pool in file order (N = 35).
  `python3 -c "import random; random.seed('deployment-2026-12-10'); print(sorted(random.sample(range(1, 35+1), 3)))"` → `[4, 18, 25]`
  - 4 = Nodes row 4, JVM bbb-web
  - 18 = Communication paths row 2, nginx → graphql-middleware (WebSocket)
  - 25 = Communication paths row 9, graphql-middleware → akka-apps (HTTP, session variables)
- Rejected Candidates (here: Rejected interpretations, N = 4):
  `python3 -c "import random; random.seed('deployment-2026-12-10'); print(sorted(random.sample(range(1, 4+1), 3)))"` → `[1, 2, 3]`
  - R1 `bbb-common-message` as a node; R2 `bbb-fsesl-client` as a node; R3 `bbb-graphql-server` as a separate runtime from Hasura.
- No selected row groups several classes: 0 grouped rows. The Redis path row groups 8 processes, but it was not selected.

## Citation check
`python3 scripts/check_citations.py findings/deployment.md diagrams/architecture/view-deployment.puml` → `0 problem(s)`.

## Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| S1 | Single-server deployment, `confirmed` | Summary | verdict-wrong | The topology holds. Every unit, nginx rule and 127.0.0.1 config line checks out: 9 process groups, 4 public proxy locations, internal-only processes, and the Redis, PostgreSQL, HTTP and ESL paths. The **confidence label** is what fails. The skill's rule is "probable: the node is confirmed but some paths come from default configuration that an installer may override (say which)". The row itself says "ports are shipped defaults (overridable)", and the code confirms the overrides (`${?INTERFACE}`/`${?PORT}` in akka-apps, env-driven Redis host and port in graphql-actions, optional env files for Hasura and bbb-web). "The topology does not change" is not a criterion in the skill. A second problem: the Verdict and the Browser → nginx path say HTTPS, but the cited block listens on port 80 only, and no `listen 443`/`ssl_certificate` exists under `build/` (TLS is set up outside the repository). | `.claude/skills/analyze-deployment/SKILL.md:49`; `akka-bbb-apps/src/universal/conf/application.conf:84,86`; `bbb-graphql-actions/src/config.ts:2-5`; `build/packages-template/bbb-graphql-server/bbb-graphql-server@.service:16`; `build/packages-template/bbb-web/bbb-web.service:14`; `build/packages-template/bbb-html5/bigbluebutton.nginx:2-3` |
| 4 | JVM bbb-web | Findings (Nodes) | holds | `ExecStart=java … WarLauncher` is a JVM execution environment, and the systemd unit is a running process. Optional: the built file is `bigbluebutton-0.10.0.war`, not `bigbluebutton.war`. It is unpacked into `/usr/share/bbb-web` and then deleted (`build.sh:87-90`), so the deployed artifact is the exploded WAR. | `build/packages-template/bbb-web/bbb-web.service:12,15`; `build/packages-template/bbb-web/build.sh:79,87-90` |
| 18 | nginx → graphql-middleware | Findings (Communication paths) | holds | `location /graphql` (l. 2) has `proxy_pass http://127.0.0.1:8378; #Graphql Middleware` (l. 8). The Upgrade headers (l. 4-5) show WebSocket, and the middleware listens on 8378. Optional: cite l. 4-5 and `config.yml:3`. | `build/packages-template/bbb-graphql-middleware/graphql.nginx:1-5,8`; `bbb-graphql-middleware/config/config.yml:3` |
| 25 | graphql-middleware → akka-apps | Findings (Communication paths) | holds | `session_vars_hook.url: http://127.0.0.1:8901/userInfo` points at akka-apps' `http.port = 8901`. The middleware sends a GET per browser connection, and akka-apps serves `path("userInfo")`. Optional: add the client call and the route to the Evidence cell (both cited lines are configuration). | `bbb-graphql-middleware/config/config.yml:41`; `akka-bbb-apps/src/universal/conf/application.conf:83-85`; `bbb-graphql-middleware/internal/akka_apps/client.go:39-48`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/ApiService.scala:130` |
| R1 | `bbb-common-message` as a node | Rejected interpretations | holds | It is published as a library (`sbt publish`) and depended on by akka-apps, akka-fsesl and bbb-web. It has no unit and no `mainClass`. Optional: l. 14 also rewrites bbb-web's `build.gradle`, so "the akka builds" is narrow; "published" is shown by l. 19-21, not 13-15. | `build/packages-template/bbb-apps-akka/build.sh:13-15,19-21`; `akka-bbb-apps/project/Dependencies.scala:117`; `bigbluebutton-web/build.gradle:102` |
| R2 | `bbb-fsesl-client` as a node | Rejected interpretations | holds | It is a pure Java library with no `mainClass`, linked into akka-fsesl (`Dependencies.scala:88`) and shipped inside the `bbb-fsesl-akka` package. Optional: cite `Dependencies.scala:88`, because `build.sbt:6` only shows that akka-fsesl is the packaged app. | `akka-bbb-fsesl/build.sbt:6`; `akka-bbb-fsesl/project/Dependencies.scala:88`; `bbb-fsesl-client/build.sbt:48-53` |
| R3 | `bbb-graphql-server` as a separate runtime | Rejected interpretations | holds | `Type=oneshot`, `ExecStart=/bin/true`, `RemainAfterExit=on`. The real process is `hasura-graphql-engine serve` in the templated unit. Optional: cite `build.sh:27-31`, which installs the Hasura fork as that binary. | `build/packages-template/bbb-graphql-server/bbb-graphql-server.service:13-16`; `build/packages-template/bbb-graphql-server/bbb-graphql-server@.service:20`; `build/packages-template/bbb-graphql-server/build.sh:27-31` |
| D1 | `view-deployment.puml` | Diagram | reason-imprecise | All nodes and paths are drawn with evidence comments and nothing goes beyond the finding; lint is clean. Failing items: (1) `BROWSER -- NGINX <<HTTPS, WebSocket>>`: the cited lines are `listen 80`, and the repo has no HTTPS config (same issue as S1). (2) `E_EA -- E_WEB` also cites `SNY:17-18`, which is the shared-notes config; `EAJ:23` alone supports the arrow. (3) The artifact label "bigbluebutton.war" should be `bigbluebutton-0.10.0.war` (`build.sh:79`). (4) The `*.deb` artifact names come from uncited `build.sbt` `name :=` lines; the cited `build.sh` lines only copy `./target/*.deb`. | `build/packages-template/bbb-html5/bigbluebutton.nginx:2-3`; `diagrams/architecture/view-deployment.puml:129`; `bbb-shared-notes-server/config/default.yml:17-18`; `build/packages-template/bbb-web/build.sh:79`; `akka-bbb-apps/build.sbt:45`; `akka-bbb-fsesl/build.sbt:46` |

## Summary
8 audited (7 rows + 1 diagram): 6 holds, 1 reason-imprecise, 1 verdict-wrong, 0 evidence-invalid; 0 grouped rows.

Before accepting each result, I re-opened the code it cites: `application.conf:84-86` (`${?INTERFACE}`, `${?PORT}`); `SKILL.md:49`; `bigbluebutton.nginx:1-4` (`listen 80` only), plus a grep for `listen 443|ssl_certificate` under `build/` (no hits); `view-deployment.puml:129-130`; `bbb-web/build.sh:79,87-90`; `graphql.nginx:1-9`; `config.yml:3,41`; `ApiService.scala:130`; `bbb-apps-akka/build.sh:13-21`; `akka-bbb-fsesl/project/Dependencies.scala:88`; `bbb-graphql-server.service:13-16`; `bbb-graphql-server@.service:20`.

S1 is `verdict-wrong` because of the confidence label only (`confirmed` vs the skill's `probable` rule). The topology itself was not contradicted.

**Recommendation (skill rule for `verdict-wrong`):** audit 3 more rows. The Summary section has only S1, so take them from the detail pool. Communication paths row 1 (Browser → nginx, HTTPS) is already known to have an invalid HTTPS citation (see S1 and D1). Audit stopped here.

Observed outside the sample (not audited rows):
- Communication paths row 1 cites `bigbluebutton.nginx:2-3` for "HTTPS". Those lines are `listen 80`.
- The PostgreSQL node omits Hasura's default database `hasura_app` (`build/packages-template/bbb-graphql-server/hasura-config.env:1`).
- "9 processes built from this repository" counts the Hasura engine, a third-party binary (`bbb-graphql-server@.service:20`). Only its metadata comes from the repo.
- Packaged but neither drawn nor listed in Open threads: bbb-webrtc-recorder (`build/packages-template/bbb-webrtc-recorder/`) and the LibreOffice conversion setup (`build/packages-template/bbb-libreoffice-docker/`).
- export-annotations → bbb-pads at `http://127.0.0.1:9002` (`bbb-export-annotations/config/settings.json:24`) is not recorded as a path. bbb-pads is outside the macro view.

Optional fixes for the user (not applied; neither the findings file nor the diagram was edited):
- S1: change the confidence to `probable` and name the overridable paths (as the skill asks). Alternatively, change the skill if overridable defaults that keep the topology should still count as `confirmed`.
- Browser → nginx (Verdict, Communication paths row 1, D1): say HTTP on port 80 in the repository, with TLS added at install time outside it, or cite a TLS source.
- D1: drop `SNY:17-18` from the export-annotations → bbb-web arrow; correct the WAR name; cite `build.sbt:45/46` for the `.deb` names.

## Follow-up audit (round 2, 2026-12-10)

Done because of the `verdict-wrong` on S1 above, as the skill requires. It ran in a fresh session (7a8d1235…, main session claude-opus-5-5, account 2). That session did not produce the findings or apply the fixes. Each row went to its own fresh general-purpose subagent (model inherited, claude-opus-5-5), which got only the row, the skill path and the source. Dispatch prompts: [prompts/2026-12-10_11-42_audit-findings-skill-on-deployment-md/agents/](../prompts/2026-12-10_11-42_audit-findings-skill-on-deployment-md/agents/) (`01_*_dispatch-audit-dep-*`). The rows were audited as they stand **after** the fixes listed at the top of this file.

### Sampling
- Section: the detail pool (Nodes 1–16, Communication paths 17–35), because the Summary has only S1.
- Row 17 (Communication paths row 1, Browser → nginx) was picked on purpose. It is the row the first round found to cite `listen 80` for "HTTPS", and its fix had not yet been audited.
- Two more were drawn at random from the 31 remaining rows (1–35 without 4, 17, 18, 25), numbered 1–31 in pool order:
  `python3 -c "import random; random.seed('deployment-2026-12-10-round2'); rem=[i for i in range(1,36) if i not in (4,17,18,25)]; print([rem[i-1] for i in sorted(random.sample(range(1,len(rem)+1),2))])"` → `[28, 32]`
  - 28 = Communication paths row 12, export-annotations → bbb-web (HTTP)
  - 32 = Communication paths row 16, akka-apps → PostgreSQL (SQL)
- 0 grouped rows.

### Citation check
`python3 scripts/check_citations.py findings/deployment.md diagrams/architecture/view-deployment.puml` → `0 problem(s)`.

### Results

| Row | Class | Section | Result | Explanation | Evidence |
|---|---|---|---|---|---|
| 17 | Web browser → nginx | Findings (Communication paths) | holds | The shipped server block listens on port 80 only. `location /graphql` sets the Upgrade headers (WebSocket), and that location is included into the same port-80 server. No `listen 443` or `ssl_certificate` exists under `build/`. The only TLS match in the repository is a GNS3 test-lab script, which is not packaging. Optional: cite the include chain (`bigbluebutton.nginx:20`, `bbb-config/include_default.nginx:9`) and `graphql.nginx:1-2`. | `build/packages-template/bbb-html5/bigbluebutton.nginx:2-3,20`; `build/packages-template/bbb-graphql-middleware/graphql.nginx:1-5,8`; `build/packages-template/bbb-config/include_default.nginx:9`; `bigbluebutton-tests/gns3/gns3-bbb.py:373-378` |
| 28 | export-annotations → bbb-web | Findings (Communication paths) | holds | `bbbWebAPI` is `http://127.0.0.1:8090`, plain HTTP on loopback that bypasses nginx. The notifier builds the `/bigbluebutton/presentation/<token>/upload` URL and sends it with `axios.post`. bbb-web listens on 8090 and maps that route to `presentation.upload` (POST). Optional: cite the client call and the receiving end. The protocol could say "HTTP (multipart POST)". | `bbb-export-annotations/config/settings.json:23`; `bbb-export-annotations/workers/notifier.js:53,63`; `build/packages-template/bbb-web/bbb-web.env:3`; `bigbluebutton-web/grails-app/controllers/org/bigbluebutton/web/UrlMappings.groovy:6-7` |
| 32 | akka-apps → PostgreSQL | Findings (Communication paths) | holds | The `postgres` block sets `PGSimpleDataSource`, `127.0.0.1:5432`, `bbb_graphql` and `bbb_core`. Slick loads it with `Database.forConfig("postgres")`, and the DAOs run queries through it. The packaging creates the `bbb_graphql` database and the `bbb_core` user "for akka-apps". Optional: cite `DatabaseConnection.scala:18` (the client call the skill asks for) and `after-install.sh:12,24-25`. | `akka-bbb-apps/src/universal/conf/application.conf:47-52`; `akka-bbb-apps/src/main/scala/org/bigbluebutton/core/db/DatabaseConnection.scala:18`; `build/packages-template/bbb-graphql-server/after-install.sh:12,24-25` |

### Summary
3 audited: 3 holds, 0 reason-imprecise, 0 verdict-wrong, 0 evidence-invalid; 0 grouped rows.

Before accepting each result, I re-opened what it cites: `bigbluebutton.nginx:2-3,20` and `include_default.nginx:9`, plus a grep for `listen 443|ssl_certificate` under `build/` (no hits); `settings.json:23`, `notifier.js:53,63`, `bbb-web.env:3` and `UrlMappings.groovy:6-7`; `application.conf:47-52`, `DatabaseConnection.scala:18` and `after-install.sh:12,24-25`.

The S1 failure did not recur in the detail rows, and the HTTPS fix to row 17 holds. No further follow-up is required. Combined over both rounds: 11 audited (10 rows + 1 diagram): 9 holds, 1 reason-imprecise, 1 verdict-wrong (S1, since fixed), 0 evidence-invalid.

Optional fixes for the user (not applied): add the client-call citations to rows 28 and 32, and the include-chain citation to row 17. The skill asks for "the client call … that uses it", and both rows currently cite configuration only.
