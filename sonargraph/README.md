# SonarGraph evidence

Screenshots from the user's manual SonarGraph runs, organised so that every result in a findings file can be traced to a file. SonarGraph is a desktop GUI that only the user runs (see `CLAUDE.md`, section SonarGraph). **Screenshots are the only export available.** Tables cannot be copied out of the tool, so they are transcribed by hand (see below).

## Layout

One folder per session, named by date:

```
sonargraph/
  README.md
  <YYYY-MM-DD>/
    session.md                     date, edition/version, roots loaded, languages not parsed, notes
    setup/                         module roots, language checks (e.g. Ruby)
    patterns/<pattern>-<Class>/    one folder per presented example, e.g. facade-BbbWebApiGWApp
    architecture/                  graph overview, expanded cycle groups
    metrics/                       dashboard, histograms, I/A/D, ML, LCOO (system / module / package level)
```

Each subject folder (`setup/`, every `patterns/<pattern>-<Class>/`, `architecture/`, `metrics/`) has a `manifest.md`, even when the session produced no screenshot for it. Per-class metrics of a presented example go in that example's pattern folder, not in `metrics/`. `<pattern>-<Class>` uses the same names as the diagram files (`diagrams/design-patterns/<pattern>-<Class>.puml`).

## File names

`<nn>-<view>-<element>[-<part>].png`

- `nn`: two digits, in the order a reader should look at the files within the folder.
- `view`: one of the vocabulary below, nothing else.
- `element`: the element the view is centred on (selected), as SonarGraph names it, without the file extension (e.g. `BbbWebApiGWApp`, `IBbbWebApiGWApp`). For a source root, use its path with `/` → `-` and without `src/main` when unambiguous. For a `cycle`, use the module(s) of its members (e.g. `bbb-common-web`). For `graph`, use the module name (`Core-JVM`).
- `part`: only when one table or view spans several screenshots. Parts share `nn` and are numbered `-1`, `-2`, … in row order.

| View | What the screenshot shows |
|---|---|
| `graph` | Graph view of a whole module, nothing selected (element = module name, e.g. `Core-JVM`) |
| `graph-in` | Graph view of the incoming dependencies of the element |
| `graph-out` | Graph view of the outgoing dependencies of the element |
| `deps-in` | Dependency table, incoming ("Incoming – To [N elements]") |
| `deps-out` | Dependency table, outgoing ("Outgoing – From [N elements]") |
| `metrics` | Metrics table of one element |
| `cycle` | An expanded cycle group |
| `dashboard` | System dashboard |
| `histogram` | Metric histogram |
| `roots` | Module / source-root configuration |

If a screenshot's content or its centred element cannot be identified, it is not filed. It is listed in `session.md` until the user identifies it.

## Transcribed tables

Every `deps-in` / `deps-out` table is transcribed into a `.tsv` next to its screenshots. The `.tsv` has the same name without the part suffix (e.g. `02-deps-out-BbbWebApiGWApp.tsv`).

- Columns: `from`, `dependency_type`, `to`, `to_scope`, `number_of_dependencies`. One row per target, as SonarGraph lists it.
- Parts are merged in row order. Rows repeated because screenshots overlap are dropped. Rows that look alike but differ in dependency type or count are distinct SonarGraph rows and are kept.
- The row count is checked against the element count in the table header. Any mismatch is reported in the manifest.
- Text truncated in the screenshot is transcribed as shown (with `...`).
- The "Internal" section is not transcribed.
- In the manifest, a transcribed table is marked "transcribed from screenshot".

SonarGraph counts dependencies per file, not per class. A `to` file stands for every type declared in it.

## Manifest format

```
| File | Shows | Checklist items | Prediction | Observed | Outcome |
|---|---|---|---|---|---|
```

- One row per file (parts of the same view may share a row). A file that covers several items with different outcomes gets one row per item group.
- **Checklist items:** IDs from the matching findings file's SonarGraph checklist (`findings/<pattern>.md`: B1, C1, D2, …; `findings/architecture.md`: A1, C1, …; session checklist: S1, S2).
- **Prediction:** the statement of each item, copied verbatim from the session plan (`findings/sonargraph-session-<date>.md`, sections 1–4); several items are joined with `; `. Rows with no checklist item read `— (not predicted)`.
- **Observed:** only what the screenshot shows. Where a findings file's section E already records the result, cite it instead of repeating it.
- **Outcome:** `convergent`, `divergent` or `not checked`. Checklist items with no screenshot get a row with File `—` and `not checked`.

Results are then recorded in the findings file's section **E. Results**. Every result there must point to a file listed in a manifest.
