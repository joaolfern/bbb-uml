# Chain of Responsibility — `ExpressApp` (finding)

Finding: [chain-of-responsibility.md](../chain-of-responsibility.md), row Express app in `bbb-shared-notes-server` (`Presented = no`; framework-imposed: Express middleware). Code extracted verbatim with `sed -n` from the repository on 2026-12-09; only the `... (lines X-Y omitted)` comments were added.

### 1. `bbb-shared-notes-server/src/redis/handler.ts:212-218`

Client: sends an HTTP `GET` for the PDF export to the first middleware of this server's chain.

```ts
    const apiEndpoint = `http://127.0.0.1:8787/api/documents/${documentName}/export/${notesFormat}`;
    // ... (lines 213-217 omitted)
      response = await fetch(apiEndpoint, { method: 'GET', signal: controller.signal });
```

### 2. `bbb-shared-notes-server/src/express/index.ts:80-82`

Chain assembly: `startExpressApp` (express/index) calls `app.use` on the Express `Application` to register the middlewares in order `express.json` → `limiter` → `express.raw()`, then the meeting-id check (part 4).

```ts
  app.use(express.json());
  app.use(limiter);
  app.use('/api/documents', express.raw({ type: 'application/octet-stream', limit: '10mb' }));
```

### 3. `bbb-shared-notes-server/src/express/index.ts:17-38`

Concrete handler (`express-rate-limit`): an over-limit request is answered here and does not reach the next handler.

```ts
const limiter = rateLimit({
    // ... (lines 18-22 omitted)
    handler: (req, res, _next, options) => {
      // ... (lines 24-37 omitted)
        res.status(options.statusCode).json({ error: options.message }).end();
```

### 4. `bbb-shared-notes-server/src/express/index.ts:83-98`

Project-owned concrete handler: passes on with `next()` (the successor, an Express `NextFunction` passed per call) when there is no `meeting-id` header or it matches; otherwise answers 403 and stops.

```ts
  app.use('/api/documents/:documentName', (req, res, next) => {
    const meetingIdHeader = req.get('meeting-id');
    if (!meetingIdHeader) {
      next();
    // ... (lines 87-94 omitted)
      res.sendStatus(403);
    // ... (lines 96-97 omitted)
    next();
```

### 5. `bbb-shared-notes-server/src/express/index.ts:105-106`, `bbb-shared-notes-server/src/express/rest-api.ts:13-14`

End of the chain: `app.get` on the `Application` registers the route handlers, typed as Express `RequestHandler`, which answer the request.

```ts
  app.get("/api/documents/:documentName/export/:format", documentApi.export);
  app.get("/api/documents/:documentName", documentApi.get);
  get: RequestHandler;
  export: RequestHandler;
```
