# Singleton — PostgreSQL `pool` / `postgresqlDB` (finding, probable)

Finding: [singleton.md](../singleton.md), row PostgreSQL `pool` / `postgresqlDB` (bbb-shared-notes-server). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:8-10`, `:12-14`

Singleton (language-imposed): one `pg.Pool` and one Hocuspocus `Database` extension built on it, created once at module evaluation; both classes are third-party with public constructors.

```ts
const pool = new Pool({
  connectionString
})
// ... (line 11 omitted)
const postgresqlDB = new Database({
  fetch: async ({ documentName }) => {
    const result = await pool.query(
```

### 2. `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:43`

Access point: the default export is the shared extension.

```ts
export default postgresqlDB;
```

### 3. `bbb-shared-notes-server/src/hocuspocus/index.ts:5`

Client: imports the shared extension.

```ts
import postgresqlDB from "./extensions/postgresql";
```

### 4. `bbb-shared-notes-server/src/redis/handler.ts:10`

Client: imports a function of the same module that queries the shared `pool`.

```ts
import { markDocumentEnded } from '../hocuspocus/extensions/postgresql';
```

### 5. `bbb-shared-notes-server/src/index.ts:3`

Client: likewise.

```ts
import { removeExpiredDocuments } from "./hocuspocus/extensions/postgresql";
```
