# Manifest — Adapter `OutMessageGatewayImp` (2026-10-27)

Checklist: [findings/adapter.md](../../../../findings/adapter.md#sonargraph-checklist-for-the-users-manual-run) (items B, C, D). Results recorded in its section **E. Results**. Session: [session.md](../../session.md).

| File | Shows | Checklist items | Prediction (session plan §1–4) | Observed | Outcome |
|---|---|---|---|---|---|
| `01-graph-in-OutMessageGateway.png` | Graph centred on `OutMessageGateway.scala` (selected, level 2), its incoming files at level 3 and its one outgoing file at level 1 | B1 | Present B1: 4 clients → `OutMessageGateway` (the Target, not the adapter) | `OutMsgRouter.scala`, `BigBlueButtonActor.scala`, `GraphqlConnectionsActor.scala`, `LearningDashboardActor.scala` → `OutMessageGateway.scala` | convergent |
| `01-graph-in-OutMessageGateway.png` | (same) | B2 | Present B2: `OutMessageGatewayImp` → `OutMessageGateway` (implements) | `OutMessageGatewayImp.scala` → `OutMessageGateway.scala` | convergent |
| `01-graph-in-OutMessageGateway.png` | (same) | C4 | Absent C4: `OutMessageGateway` → `core.bus` | The only outgoing edge is `OutMessageGateway.scala` → `CoreMsgs.scala`; nothing in `core.bus` | convergent |
| `01-graph-in-OutMessageGateway.png` | (same) | C3 (Target side) | Absent C3: `OutEventBus2` → `OutMessageGateway` / `OutMessageGatewayImp` | No edge `OutEventBus2.scala` → `OutMessageGateway.scala` | convergent |
| `01-graph-in-OutMessageGateway.png` | (same) | D3, D4 | Ignore: D3 low afferent coupling of `OutMessageGateway` (5 classes) despite ~300 `outGW.send` calls; Ignore: D4 `RunningMeeting` → `OutMessageGateway` | 6 incoming files: the 4 clients, the adapter and `RunningMeeting.scala` (the forwarder) | expected exception (D3: low afferent coupling; D4: `RunningMeeting`) |
| `02-graph-out-OutMessageGatewayImp.png` | Graph centred on `OutMessageGatewayImp.scala` (selected, level 2), incoming at level 3, outgoing at level 1; self-loop on the file | C1 | Absent C1: any B1 client → `OutMessageGatewayImp` | The only incoming file is `Boot.scala`; no client → `OutMessageGatewayImp.scala` | convergent |
| `02-graph-out-OutMessageGatewayImp.png` | (same) | B2, B3, B4, B5 | Present B2: `OutMessageGatewayImp` → `OutMessageGateway` (implements); Present B3: `OutMessageGatewayImp` → `OutEventBus2`; Present B4: `OutMessageGatewayImp` → `BbbOutMessage`; Present B5: `OutMessageGatewayImp` → `SystemConfiguration` | `OutMessageGatewayImp.scala` → `OutMessageGateway.scala`, `OutEventBus2.scala`, `SystemConfiguration.scala`. `BbbOutMessage` is declared in `OutEventBus2.scala`, so per-file counting folds B4 into the `OutEventBus2.scala` edge | convergent |
| `02-graph-out-OutMessageGatewayImp.png` | (same) | B7 (`Boot` → adapter) | Present B7: `Boot` → `OutEventBus2`, `Boot` → `OutMessageGatewayImp` | `Boot.scala` → `OutMessageGatewayImp.scala` | convergent |
| `02-graph-out-OutMessageGatewayImp.png` | (same) | C3 (adapter side) | Absent C3: `OutEventBus2` → `OutMessageGateway` / `OutMessageGatewayImp` | No edge `OutEventBus2.scala` → `OutMessageGatewayImp.scala` | convergent |
| — | no screenshot of `OutEventBus2.scala`'s incoming or outgoing edges | B6, B7 (`Boot` → `OutEventBus2`), C2, D1, D2 | Present B6: `OutEventBus2` → Pekko `EventBus`, `LookupClassification`; Present B7: `Boot` → `OutEventBus2`, `Boot` → `OutMessageGatewayImp`; Absent C2: any B1 client → `OutEventBus2`; Ignore: D1 `Boot` → `OutEventBus2` (subscribe calls); Ignore: D2 `BigBlueButtonActor` → package `core.bus` (wildcard import) | — | not checked |
| — | test sources are not in the Core-JVM module ([session.md](../../session.md)) | D5 | Ignore: D5 test edges | — | not checked |

Notes:
- The self-loop on `OutMessageGatewayImp.scala` is the companion `object`'s `apply` creating the class declared in the same file (per-file counting).
- The 4 clients point to the Target and none to the adapter, as expected for an object adapter.
