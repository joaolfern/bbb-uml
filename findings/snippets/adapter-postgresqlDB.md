# Adapter — `postgresqlDB` (finding, probable)

Finding: [adapter.md](../adapter.md), row `postgresqlDB`. Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/hocuspocus/index.ts:11-15`

Client registration: the adapter is handed to Hocuspocus as an extension; the third-party `Database` extension calls `fetch` / `store` (not in the repository).

```ts
const hocuspocus = new Hocuspocus({
  name: "bigbluebutton-hocuspocus",
  extensions: [
    postgresqlDB,
  ],
```

### 2. `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:1`

Target: the `{fetch, store}` configuration of `@hocuspocus/extension-database` (third-party, only its import is citable).

```ts
import { Database } from '@hocuspocus/extension-database'
```

### 3. `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:12-19`

Adapter (fetch): the object literal passed to `new Database` translates `fetch({documentName})` into a SQL `SELECT` and unwraps the row.

```ts
const postgresqlDB = new Database({
  fetch: async ({ documentName }) => {
    const result = await pool.query(
      'SELECT content FROM documents WHERE name = $1',
      [documentName]
    )
    return result.rows[0]?.content
  },
```

### 4. `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:20-25`

Adapter (store): `store({documentName, state})` becomes an upsert query.

```ts
  store: async ({ documentName, state }) => {
    await pool.query(
      'INSERT INTO documents (name, content) VALUES ($1, $2) ON CONFLICT (name) DO UPDATE SET content = $2',
      [documentName, state]
    )
  }
```

### 5. `bbb-shared-notes-server/src/hocuspocus/extensions/postgresql.ts:8-10`

Adaptee: the `pg` `Pool`, module-level and captured by closure.

```ts
const pool = new Pool({
  connectionString
})
```
