# Gate 3: Program design. Household task tracker, first version

Status: **approved by James, 2026-12-13.** This gate gives the exact paths, type signatures,
contracts, call stacks and tests. It contains no implementations. Everything here follows
the approved Gate 2 (revision 2). Where Gate 3 had to choose something Gate 2 left open,
it is marked **[proposed]**.

Verified on this machine before writing: Vitest 5 supports `test.projects` (per-project
environments), and Node 24.22 runs `.ts` files directly without a build step.

## 1. Files

### Toolchain and configuration (modified or new)

| Path | Change |
|---|---|
| `package.json` | New dependencies (Gate 2 table). `engines.node` becomes `24.x`. Scripts below. |
| `tsconfig.json` | Becomes the shared base options only; no `include`. |
| `tsconfig.server.json` | New. `src/server`, `src/shared`, `test/server`, `scripts`. Node types, no DOM. |
| `tsconfig.web.json` | New. `src/web`, `src/shared`, `test/web`. DOM lib, `jsx: react-jsx`, no Node types. |
| `tsconfig.build.json` | Rewritten. Emits `src/server` and `src/shared` under `dist/` (`dist/server/main.js`, `dist/shared/api.js`). |
| `vite.config.ts` | New. Root `src/web`, output `dist/web`, dev proxy `/api` to the server. |
| `vitest.config.ts` | New. Two projects: `server` (environment `node`, `test/server/**`) and `web` (environment `jsdom`, `test/web/**`). |
| `eslint.config.js` | Adds react-hooks, type-aware rules (`no-floating-promises`, `no-misused-promises`) and the boundary rules in §4. **Load-bearing.** |
| `.gitignore` | Adds `data/` (the default database folder) and `.env`. |
| `.env.example` | New. Documents `PORT`, `BIND_ADDRESS`, `DB_PATH`, `PUBLIC_ORIGIN`. No secrets. |
| `src/index.ts`, `test/index.test.ts` | **Deleted.** These are the placeholders. Deleting a test file needs your approval, which this gate asks for. |

`package.json` scripts **[proposed]**:

```text
typecheck   tsc -p tsconfig.server.json --noEmit && tsc -p tsconfig.web.json --noEmit
lint        eslint .
test        vitest run
build       tsc -p tsconfig.build.json && vite build && node scripts/smoke.ts
start       node dist/server/main.js
dev:server  tsc -p tsconfig.build.json --watch  (plus) node --watch dist/server/main.js
dev:web     vite
admin       node dist/server/admin/cli.js
```

The type check runs one pass per project, with no project references. That avoids the
"`tsc -b` over a solution file silently checks nothing" trap the critic found.
`dev:server` is shown as two commands; Gate 4 decides whether it needs a small script or
two terminals. No `concurrently` dependency is added.

### Shared (`src/shared/`)

| Path | Purpose |
|---|---|
| `src/shared/api.ts` | Zod schemas for every request and response body, plus their inferred types. The single source for both halves. |
| `src/shared/errors.ts` | `ApiErrorCode`, the stable error codes the API returns, such as `invite_gone`. |

### Server (`src/server/`)

| Path | Purpose | Load-bearing |
|---|---|---|
| `src/server/main.ts` | Entry point: config, open db, snapshot + migrate, build app, listen. | |
| `src/server/config.ts` | Reads and validates the environment. | |
| `src/server/clock.ts` | `Clock` type (`() => Date`), so tests control time. | |
| `src/server/app.ts` | `createApp`: wires middleware, routes, static web files, API 404. | |
| `src/server/http/security.ts` | Host allowlist, Origin check, cookie settings. | |
| `src/server/http/session.ts` | Middleware that resolves the session cookie into a `SessionUser`. | |
| `src/server/http/throttle.ts` | In-memory login throttle. | |
| `src/server/http/errors.ts` | Maps domain errors to HTTP status + `ApiErrorCode`. | |
| `src/server/http/routes/auth.ts` | register, login, logout, me | |
| `src/server/http/routes/households.ts` | households, members, invites | |
| `src/server/http/routes/invites.ts` | invite preview and accept | |
| `src/server/http/routes/todos.ts` | list, add, patch, delete todos | |
| `src/server/auth/passwords.ts` | scrypt hash and verify | **yes** |
| `src/server/auth/tokens.ts` | random tokens and their hashes | **yes** |
| `src/server/auth/sessions.ts` | create, resolve, end sessions; the only place a `SessionUser` is made | **yes** |
| `src/server/auth/accounts.ts` | register, verify login, reset password | **yes** |
| `src/server/households/households.ts` | create household, read it, remove a member or leave | |
| `src/server/households/invites.ts` | create, list, revoke, preview, accept, register-with-invite | **yes** |
| `src/server/lists/visibility.ts` | **The** visibility module: every todo and list operation | **yes** |
| `src/server/db/database.ts` | Opens SQLite, owns the handle, provides `transaction` | **yes** |
| `src/server/db/migrate.ts` | Snapshot (`VACUUM INTO`) then apply pending migrations | **yes** |
| `src/server/db/migrations/0001_initial.ts` | The v1 schema as an exported SQL string | **yes** (already) |
| `src/server/db/migrations/index.ts` | Ordered list of migrations | **yes** (already) |
| `src/server/db/queries/users.ts`, `sessions.ts`, `households.ts`, `memberships.ts`, `invites.ts` | Named SQL functions per table | **yes** |
| `src/server/db/queries/lists.ts`, `todos.ts` | Named SQL functions; importable **only** by `lists/visibility.ts` | **yes** |
| `src/server/admin/cli.ts` | `admin reset-password <email>` on the host | |

### Web (`src/web/`)

| Path | Purpose |
|---|---|
| `src/web/index.html` | Vite entry page |
| `src/web/main.tsx` | Mounts the app |
| `src/web/App.tsx` | Routes (React Router, declarative mode) |
| `src/web/api.ts` | Typed fetch client built on `src/shared/api.ts` |
| `src/web/useRefetchOnFocus.ts` | Refetches when the page becomes visible or regains focus |
| `src/web/screens/Register.tsx` | Sign up, including with an invite token |
| `src/web/screens/Login.tsx` | Log in |
| `src/web/screens/SetupHousehold.tsx` | Create a household |
| `src/web/screens/Household.tsx` | Members, pending invites, create, revoke, remove, leave |
| `src/web/screens/JoinInvite.tsx` | Opened from an invite link |
| `src/web/screens/Lists.tsx` | My list and the household list, with quick add |
| `src/web/styles.css` | Plain CSS, mobile first |

### Scripts and tests

| Path | Purpose |
|---|---|
| `scripts/smoke.ts` | Starts the **built** server against a temporary database and checks it (§5). Runs inside `build`. |
| `test/server/*.test.ts` | Server tests (§5) |
| `test/web/*.test.tsx` | Web tests (§5) |
| `test/server/helpers.ts` | Temporary database, fixed clock and in-process app for tests. New file. |

## 2. Types and contracts

Signatures only. "Throws X" means a named domain error class in the same module, and
`http/errors.ts` maps it to a status code.

### Identity: why a `SessionUser` can't be forged

```ts
// src/server/auth/sessions.ts
declare const sessionUserBrand: unique symbol;
export type SessionUser = {
  readonly id: number;
  readonly email: string;
  readonly displayName: string;
  readonly [sessionUserBrand]: true;
};

/** The only producers of SessionUser. Visibility and household functions require one,
 *  so a raw user id taken from a request can't be passed in. */
export function createSession(db: Db, userId: number, now: Date):
  { token: string; expiresAt: Date; user: SessionUser };
export function resolveSession(db: Db, token: string, now: Date): SessionUser | null; // null: unknown or expired
export function endSession(db: Db, token: string): void;
```

A TypeScript brand can be faked with `as SessionUser`. The lint rules in §4 ban that cast
outside `auth/sessions.ts`, and that is the actual enforcement.

### Configuration

```ts
// src/server/config.ts
export type Config = {
  port: number;
  bindAddress: string;      // required, no default (see "Still open")
  dbPath: string;           // default "data/household.db"
  publicOrigin: URL;        // required; every invite link is built from this
  sessionTtlDays: number;   // default 30
  inviteTtlHours: number;   // default 48 (Gate 2)
};
/** Throws ConfigError listing every problem at once, not just the first one. */
export function loadConfig(env: Record<string, string | undefined>): Config;
```

### Database

```ts
// src/server/db/database.ts
declare const dbBrand: unique symbol;
export type Db = { readonly [dbBrand]: true };  // opaque: the SQLite handle is never exported
export function openDatabase(path: string): Db;
/** Synchronous only. The callback must not be async (lint rule and runtime check),
 *  because an await inside would end the transaction early. */
export function transaction<T>(db: Db, fn: () => T): T;

// src/server/db/migrate.ts
export type Migration = { version: number; name: string; sql: string };
/** If the database already exists and has pending migrations, writes
 *  `<dbPath>.pre-v<N>.<timestamp>.bak` with VACUUM INTO first. */
export function migrate(db: Db, opts: { dbPath: string; now: Date }):
  { from: number; to: number; snapshotPath: string | null };
```

### Accounts and passwords

```ts
// src/server/auth/passwords.ts
export function hashPassword(plain: string): Promise<string>;   // scrypt, random salt, encoded
export function verifyPassword(plain: string, stored: string): Promise<boolean>; // constant-time compare

// src/server/auth/tokens.ts
export function newToken(): { token: string; hash: string };   // 32 random bytes, base64url; SHA-256 hash
export function hashToken(token: string): string;

// src/server/auth/accounts.ts
/** Creates the user and their private list in one transaction. The password is hashed
 *  by the caller first. Throws EmailTaken. */
export function registerUser(db: Db, input: { email: string; displayName: string; passwordHash: string }, now: Date): number;
/** Returns the user id, or null. Always runs a hash comparison, even for unknown emails,
 *  so response timing doesn't reveal which emails exist. */
export function verifyLogin(db: Db, email: string, password: string): Promise<number | null>;
/** Admin command only. Also ends all of that user's sessions. Throws UnknownEmail. */
export function resetPassword(db: Db, email: string, newPasswordHash: string): void;
```

### Households and invites

```ts
// src/server/households/households.ts
/** Creates the household, its shared list and the caller's membership. Throws AlreadyInHousehold. */
export function createHousehold(db: Db, user: SessionUser, name: string, now: Date): HouseholdView;
export function getHousehold(db: Db, user: SessionUser, householdId: number): HouseholdView | null; // null: not a member
/** Removes a member, or leaves when memberId is user.id. Never touches private lists.
 *  Returns false when the caller is not a member. */
export function removeMember(db: Db, user: SessionUser, householdId: number, memberId: number): boolean;

// src/server/households/invites.ts
export function createInvite(db: Db, user: SessionUser, householdId: number, now: Date, ttlHours: number):
  { inviteId: number; token: string; expiresAt: Date } | null;          // null: not a member
export function listPendingInvites(db: Db, user: SessionUser, householdId: number, now: Date): InviteView[] | null;
export function revokeInvite(db: Db, user: SessionUser, householdId: number, inviteId: number, now: Date): boolean;
export function previewInvite(db: Db, token: string, now: Date): InvitePreview | null; // null: gone or unknown
/** Inside one transaction: claim (a conditional UPDATE that must change exactly one row),
 *  then add the membership. Throws InviteGone, AlreadyInHousehold or AlreadyMember. */
export function acceptInvite(db: Db, user: SessionUser, token: string, now: Date): HouseholdView;
/** Inside one transaction: claim, create the user and their private list, add the
 *  membership. The password hash must already be computed. Throws InviteGone or EmailTaken. */
export function registerWithInvite(db: Db, input: { email: string; displayName: string; passwordHash: string },
  token: string, now: Date): number;
```

### Visibility (the load-bearing core)

```ts
// src/server/lists/visibility.ts
/** Your private list, plus the shared list of each household you belong to. */
export function visibleLists(db: Db, user: SessionUser): ListView[];
/** Each returns null when the list or todo doesn't exist OR isn't visible to `user`.
 *  The routes turn null into 404, so a caller can't tell the two apart. */
export function listTodos(db: Db, user: SessionUser, listId: number): TodoView[] | null;
export function addTodo(db: Db, user: SessionUser, listId: number, text: string, now: Date): TodoView | null;
export function updateTodo(db: Db, user: SessionUser, todoId: number,
  patch: { text?: string; done?: boolean }, now: Date): TodoView | null;   // done is absolute, never a toggle
export function deleteTodo(db: Db, user: SessionUser, todoId: number): boolean;
/** Called only inside an existing transaction, by account and household code. */
export function createPrivateList(db: Db, userId: number): number;
export function createSharedList(db: Db, householdId: number): number;
```

### HTTP

```ts
// src/server/app.ts
export function createApp(deps: { db: Db; config: Config; clock: Clock; throttle: LoginThrottle;
  webRoot: string | null }): Hono;   // webRoot null in tests: API only

// src/server/http/security.ts
export function hostAllowlist(publicOrigin: URL): MiddlewareHandler;   // other Host values → 421
export function originCheck(publicOrigin: URL): MiddlewareHandler;     // non-GET with a mismatched or missing Origin → 403
export function sessionCookie(token: string, expiresAt: Date, secure: boolean): string; // HttpOnly; SameSite=Lax; Path=/

// src/server/http/throttle.ts
export type LoginThrottle = { check(key: string, now: Date): boolean; fail(key: string, now: Date): void; reset(key: string): void };
export function createLoginThrottle(opts: { maxFailures: number; windowMinutes: number }): LoginThrottle; // [proposed] 5 per 15 minutes, keyed by email + IP
```

Status codes:
- 200 or 201 on success.
- 400 for a body that fails validation, including the zod details.
- 401 when there is no session.
- 404 for something you can't see, including any unknown `/api/*` path (as JSON).
- 409 for already in a household, already a member, or an email that's taken.
- 410 for an invite that has gone (used, revoked or expired).
- 421 for a bad `Host` header.
- 403 for a bad `Origin`.
- 429 when login is throttled.

The response body for every error is `{ error: ApiErrorCode, message: string }`.

## 3. Main call stacks

### Join from an invite link (the most load-bearing flow)

```text
POST /api/auth/register { email, displayName, password, inviteToken }
└ hostAllowlist → originCheck                         (http/security.ts)
  └ routes/auth.ts register
    ├ RegisterBody.parse(body)                        (shared/api.ts, zod)
    ├ await hashPassword(password)                    (auth/passwords.ts) ← before any transaction
    ├ registerWithInvite(db, input, inviteToken, now) (households/invites.ts)
    │ └ transaction(db, () => {                        (db/database.ts, synchronous)
    │     invitesQ.claim(hashToken(token), now)        UPDATE … SET used_at=? WHERE token_hash=?
    │                                                  AND used_at IS NULL AND revoked_at IS NULL
    │                                                  AND expires_at > ?   → changes must be 1, else InviteGone
    │     usersQ.insert(...)                           UNIQUE(email) → EmailTaken
    │     createPrivateList(db, userId)                (lists/visibility.ts; see the note below)
    │     membershipsQ.insert(userId, householdId)     unique index on user_id
    │     invitesQ.setUsedBy(inviteId, userId)
    │   })
    ├ createSession(db, userId, now)                  (auth/sessions.ts)
    └ 201 + Set-Cookie (sessionCookie) + MeResponse
```

### Tick off a shared chore

```text
PATCH /api/todos/:id { done: true }
└ hostAllowlist → originCheck → session (resolveSession → SessionUser or 401)
  └ routes/todos.ts patch
    ├ TodoPatchBody.parse(body)
    ├ updateTodo(db, user, id, { done: true }, now)   (lists/visibility.ts)
    │ ├ todosQ.findWithList(id)                        → null → return null
    │ ├ canSee(user, list):  private → list.owner_id === user.id
    │ │                      shared  → membershipsQ.isMember(user.id, list.household_id)
    │ └ todosQ.update(id, { done, updated_at, updated_by: user.id })
    └ 200 TodoView, or 404 when null
```

**Note on list creation.** Lists are created in `auth/accounts.ts` (private) and in
`households/*.ts` (private and shared), which are outside the visibility module. Rather
than loosen the boundary that lets only `visibility.ts` touch the list and todo queries,
`visibility.ts` exports `createPrivateList(db, userId)` and
`createSharedList(db, householdId)`. Both run inside the caller's transaction, and they
are the only list writes outside todo operations.

## 4. Boundary rules (all levels, approved in Gate 2)

These are ESLint `no-restricted-imports` and `no-restricted-syntax` rules in
`eslint.config.js`, applied per directory:

| Code in | Must not import |
|---|---|
| `src/web/**` | `src/server/**`, `node:*` |
| `src/shared/**` | `src/server/**`, `src/web/**`, `node:*` |
| everything except `src/server/db/**` | `node:sqlite` |
| everything except `src/server/lists/visibility.ts` | `src/server/db/queries/lists`, `src/server/db/queries/todos` |
| everything except `src/server/auth/sessions.ts` | the syntax `as SessionUser` |
| everything | an `async` function passed to `transaction(...)` |

Plus the **source-scan test** `test/server/boundaries.test.ts`. It fails if the
identifiers `todos` or `lists` appear in a SQL string outside `src/server/db/**`. That
catches SQL built by string concatenation, which import rules can't see.

## 5. Tests and what each one proves

Server tests use a fresh temporary SQLite file, a fixed clock, and Hono's in-process
`app.request`, so no network is needed. Each test file below is new.

| Test file | Proves |
|---|---|
| `boundaries.test.ts` | No SQL on todos or lists outside the db module (the bypass the critic found at `full`). |
| `visibility.test.ts` | Another user gets null for your private list and your private todos on every operation. A non-member gets null for a household's shared list. After someone leaves or is removed, they lose the shared list but keep their own private list. Every member can edit, tick and delete any shared todo. |
| `invites.test.ts` | An invite works once. Two concurrent `registerWithInvite` calls with the same token: exactly one succeeds, the other gets InviteGone, and no orphan user is left. An expired or revoked invite is InviteGone. Accepting while already in a household is a conflict. Links use `publicOrigin`, never the request's host. |
| `accounts.test.ts` | Registering creates the private list. Duplicate emails are rejected, ignoring case. `verifyLogin` returns null for an unknown email and a wrong password alike. `resetPassword` ends existing sessions. |
| `passwords.test.ts` | Hashes verify, wrong passwords don't, and two hashes of the same password differ (salt). |
| `sessions.test.ts` | Expired sessions resolve to null. Logout ends the session. The database stores only token hashes (it is scanned for the raw token). |
| `migrate.test.ts` | A fresh database reaches the latest version. Re-running is a no-op. An existing database gets a snapshot before upgrading. The CHECK constraint rejects a private list with a household, and a shared list with an owner. The v1 unique indexes exist as droppable indexes. |
| `config.test.ts` | A missing `PUBLIC_ORIGIN` or `BIND_ADDRESS` fails with every problem listed at once. |
| `api-security.test.ts` | Cookies are `HttpOnly` and `SameSite=Lax`. A bad `Host` gets 421. A write with a missing or mismatched `Origin` gets 403. The sixth failed login in 15 minutes gets 429. An unknown `/api/x` gets a JSON 404, not HTML. |
| `api-todos.test.ts` | End to end through HTTP: someone else's todo id gets 404 (not 403). `PATCH { done: false }` unticks. The response shows `createdBy` and `updatedBy` display names. |
| `api-households.test.ts` | Create, list members, create an invite, list pending invites, revoke, remove a member, leave. Every one of these gets 404 from a non-member. |
| `admin.test.ts` | `admin reset-password` changes the hash and ends sessions. An unknown email exits non-zero. |
| `test/web/Lists.test.tsx` | Shows who added each todo. Done todos are crossed out and can be unticked. Quick add appends a todo. Refetches on `visibilitychange`. |
| `test/web/Household.test.tsx` | The invite link appears as selectable text, even when `navigator.clipboard` is undefined (the plain-HTTP case). Pending invites are listed and can be revoked. |
| `test/web/JoinInvite.test.tsx` | A valid invite shows the household and inviter. An expired one shows a clear message, not the form. |
| `scripts/smoke.ts` (runs in `build`) | The **built** server starts from `dist` against a temporary database: `/` returns HTML, `/api/me` returns a 401 JSON error, `/api/nope` returns a 404 JSON error. Migrations ran. This catches green-tests-but-broken-build. |

## 6. The three decisions I'm least confident about

1. **Running the smoke test inside `build`.** `gates.sh` runs `test` before `build`, so
   the smoke test (which needs a built app) can't live in `test`. Putting it in `build`
   means a smoke failure shows up as "build failed". That is honest, but it couples two
   things. The cleaner alternative is a `smoke` gate in `gates.sh`, which is a protected
   file only you can edit. **I chose the build-script route because it needs no factory
   policy change. Tell me if you'd rather add a gate.**
2. **How strong the privacy guarantee really is.** It rests on three layers: the
   `SessionUser` brand, the lint rules that ban the cast and the imports, and the
   source-scan test. Each can be fooled on its own, for example by SQL hidden in an
   unusual string or by `// eslint-disable`. Together they're strong for a family app but
   not airtight. A database-level guard (SQLite has no row-level security) isn't
   available. **One possible addition: a lint rule that bans `eslint-disable` comments in
   `src/server/**` outright.**
3. **Hono's static serving plus a React Router fallback.** The server must send
   `index.html` for unknown non-API paths (so `/invite/<token>` deep links work), but
   never for `/api/*`. I'm confident in the rule and the smoke test that guards it. I'm
   less confident that Hono's `serveStatic` from `@hono/node-server` resolves `dist/web`
   the same way from `dist/server/...` as it does in development. Expect to adjust the
   path once the first slice runs. That slice is the tracer bullet, which is what it's
   for.

## 7. Still open

- **The host machine** (Gate 2, decision 2). The design doesn't depend on it, because
  `BIND_ADDRESS` is required and has no default, so the server won't start until it's set
  deliberately. Starting on boot (launchd) is left out of v1 until you answer.
- **Charter edits** (yours). Add these globs to `LOAD_BEARING`:
  ```
  - "src/server/auth/**"
  - "src/server/db/**"
  - "src/server/lists/visibility.ts"
  - "src/server/households/invites.ts"
  - "eslint.config.js"
  ```
  The existing `**/migrations/**` already covers `src/server/db/migrations/**`.
- **Deleting the placeholder test** `test/index.test.ts` needs your approval under the
  test-file rule. Approving this gate counts as that approval for the slice that replaces
  it.
