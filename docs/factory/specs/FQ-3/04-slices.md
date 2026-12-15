# Gate 4: Slices. Household task tracker, first version

Status: **approved 2026-12-15.** The issues are parent #3 and slices #4-#16:

| Slice | 0 | 1 | 2a | 2b | 3a | 3b | 4 | 5 | 6 | W1 | W2 | W3 | W4 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Issue | #4 | #5 | #6 | #7 | #8 | #9 | #10 | #11 | #12 | #13 | #14 | #15 | #16 |

This gate splits the approved Gate 3 design into vertical slices. Each slice ships on its
own, is tested on its own, and is small enough to read in one sitting. Slice 0 is the
tracer bullet. Each later slice replaces one mock, or adds one capability, with real
behaviour.

## How the slices are built

Gate 2 decision 8a applies here. The load-bearing core is built **interactively**, in a
session with you and with deep gates, and you read each PR. Only slices that touch no
load-bearing path go to the unattended factory.

| Kind | Slices | Who builds it | Gate | Issue label when written |
|---|---|---|---|---|
| Interactive | 0, 1, 2a, 2b, 3a, 3b, 4, 5 | a session with you | `deep` | `factory:wait-to-implement`, blocker "interactive build (decision 8a)" |
| Unattended | 6, W1, W2, W3, W4 | the implement routine | `full` | `factory:wait-to-implement` until the slices it depends on have merged, then `factory:ready-to-implement` |

An unattended run only claims `factory:ready-to-implement`. So an interactive slice can
never be picked up by a routine, and an unattended slice can't start before the API it
builds on exists. Each issue's `factory-handoff:v1` comment names its blockers.

**The review cap.** The charter stops the factory when more than 3 items await review.
There are five unattended slices. I promote at most 3 to `ready-to-implement` at once, in
dependency order.

## Dependency order

```text
0 ─ 1 ─ 2a ─ 2b ─ 3a ─ 3b ─ 4 ─ 5
          │    │          │      ├─ W3
          6    W1 ────────┴─ W2  └─ W4
```

- 6 needs 2a.
- W1 needs 2b.
- W2 needs 3b and W1.
- W3 and W4 need 5 and W1.

## Size

The charter stops at 400 changed lines. The estimates below count source and tests. They
leave out `pnpm-lock.yaml`, which slice 0 will grow by thousands of generated lines. See
least-confident decision 1.

---

## Slice 0. Tracer bullet: the whole stack, mostly mocked

**Interactive. Load-bearing** (`eslint.config.js`). Estimate ~330 lines.

It proves the shape works end to end: two tsconfigs, Vite + React, Hono serving the built
SPA, Vitest projects, and the smoke test inside `build`. There is no database and no
login. `GET /api/lists` returns a **hard-coded fixture**, and the Lists screen renders it.
This slice settles Gate 3 doubt 3 (the static-serving path).

- **Files:**
  - `package.json` (dependencies, scripts, `engines` 24.x), `pnpm-lock.yaml`
  - `tsconfig.json`, `tsconfig.server.json`, `tsconfig.web.json`, `tsconfig.build.json`
  - `vite.config.ts`, `vitest.config.ts`
  - `eslint.config.js` (react-hooks, type-aware promise rules, the web/shared import
    boundaries)
  - `.gitignore`, `.env.example`
  - `src/shared/api.ts` (only `ListView` and `TodoView`), `src/shared/errors.ts`
  - `src/server/main.ts`, `config.ts`, `clock.ts`, `app.ts`
  - `src/server/http/routes/todos.ts` (the fixture `GET /api/lists` only)
  - `src/web/index.html`, `main.tsx`, `App.tsx`, `api.ts`, `screens/Lists.tsx` (read only),
    `styles.css`
  - `scripts/smoke.ts`
  - `test/server/config.test.ts`, `test/server/helpers.ts` (app only)
  - **deleted:** `src/index.ts`, `test/index.test.ts` (approved in Gate 3)
- **done_when:**
  - `gates.sh deep` is GREEN.
  - `config.test.ts` passes. A missing `PUBLIC_ORIGIN` and `BIND_ADDRESS` are both
    reported in one error.
  - `pnpm run build` runs `scripts/smoke.ts`, which starts `dist/server/main.js`.
    `/` returns HTML, `/invite/x` returns the same HTML, `/api/me` returns a 404 JSON
    error (no auth yet), and `/api/nope` returns a 404 JSON error.
  - Importing `src/server/app.ts` from `src/web/main.tsx` fails `pnpm run lint`. This is
    checked by hand once and recorded in the PR body.
- **Known mock:** the `/api/lists` fixture. It is not access-controlled, so nothing is run
  on the home network until slice 3b replaces it.

## Slice 1. The database and migrations

**Interactive. Load-bearing** (`src/server/db/**`, `**/migrations/**`,
`eslint.config.js`). Estimate ~300 lines.

- **Files:**
  - `src/server/db/database.ts`, `migrate.ts`
  - `src/server/db/migrations/0001_initial.ts`, `migrations/index.ts`
  - `src/server/main.ts` (open the database, then snapshot and migrate)
  - `eslint.config.js` (only `src/server/db/**` may import `node:sqlite`; no `async`
    callback passed to `transaction`)
  - `scripts/smoke.ts` (checks that migrations ran)
  - `test/server/migrate.test.ts`, `test/server/helpers.ts` (temporary database)
- **done_when:**
  - Every case Gate 3 lists for `migrate.test.ts` passes: a fresh database, a re-run that
    does nothing, a snapshot before an upgrade, both CHECK constraints, and droppable
    unique indexes.
  - The smoke test checks the schema version.
  - `gates.sh deep` is GREEN.
- **Replaces:** nothing yet. The fixture stays in place.

## Slice 2a. Accounts, passwords and sessions (domain only)

**Interactive. Load-bearing** (`src/server/auth/**`, `src/server/db/**`,
`eslint.config.js`). Estimate ~330 lines.

- **Files:**
  - `src/server/auth/passwords.ts`, `tokens.ts`, `sessions.ts`, `accounts.ts` (including
    `resetPassword`)
  - `src/server/db/queries/users.ts`, `sessions.ts`
  - `src/server/lists/visibility.ts` (**only** `createPrivateList`)
  - `src/server/db/queries/lists.ts` (insert only)
  - `eslint.config.js` (bans `as SessionUser` outside `auth/sessions.ts`)
  - `test/server/passwords.test.ts`, `sessions.test.ts`, `accounts.test.ts`
- **done_when:**
  - Those three test files pass with every case Gate 3 lists for them.
  - Registering creates exactly one private list.
  - `gates.sh deep` is GREEN.

## Slice 2b. Auth over HTTP, and the security middleware

**Interactive. Load-bearing** (it wires `auth/**`). Estimate ~350 lines.

- **Files:**
  - `src/server/http/security.ts`, `session.ts`, `throttle.ts`, `errors.ts`
  - `src/server/http/routes/auth.ts` (register without an invite, login, logout, me)
  - `src/server/app.ts`
  - `src/shared/api.ts` (auth bodies), `src/shared/errors.ts`
  - `scripts/smoke.ts` (`/api/me` now returns 401)
  - `test/server/api-security.test.ts`
- **done_when:**
  - Every case Gate 3 lists for `api-security.test.ts` passes: cookie flags, 421, 403,
    the 429 on the sixth failure, and a JSON 404.
  - The smoke test sees a 401 from `/api/me`.
  - `gates.sh deep` is GREEN.
- **Replaces:** the mocked "no auth" in slice 0.

## Slice 3a. The visibility module

**Interactive. Load-bearing** (`src/server/lists/visibility.ts`, `src/server/db/**`,
`eslint.config.js`). Estimate ~380 lines.

- **Files:**
  - `src/server/lists/visibility.ts` (all of it)
  - `src/server/db/queries/lists.ts`, `todos.ts`, `memberships.ts` (only `isMember`)
  - `eslint.config.js` (only `visibility.ts` may import the list and todo queries)
  - `test/server/visibility.test.ts`, `test/server/boundaries.test.ts`
- **done_when:**
  - `visibility.test.ts` passes for private lists and their todos on every operation.
    Shared-list cases use memberships inserted directly through test helpers, because
    households arrive in slice 4.
  - `boundaries.test.ts` fails when a `todos` SQL string is added outside `db/`. This is
    checked once by hand and recorded in the PR.
  - `gates.sh deep` is GREEN.

## Slice 3b. Todos over HTTP

**Interactive. Load-bearing** (it wires visibility). Estimate ~250 lines.

- **Files:**
  - `src/server/http/routes/todos.ts` (replaces the fixture with the real list, add,
    patch and delete)
  - `src/shared/api.ts` (todo bodies)
  - `src/web/api.ts` (if the response shape changed)
  - `test/server/api-todos.test.ts`
- **done_when:**
  - `api-todos.test.ts` passes:
    - someone else's todo id gets 404;
    - `PATCH { done: false }` unticks;
    - `createdBy` and `updatedBy` appear.
  - `/api/lists` returns 401 without a session.
  - `gates.sh deep` is GREEN.
- **Replaces:** the slice 0 fixture.

## Slice 4. Households and membership

**Interactive. Load-bearing** (`src/server/db/**`, and it calls `createSharedList`).
Estimate ~330 lines.

- **Files:**
  - `src/server/households/households.ts`
  - `src/server/db/queries/households.ts`, `memberships.ts`
  - `src/server/lists/visibility.ts` (`createSharedList`)
  - `src/server/http/routes/households.ts` (create, get, members, remove, leave)
  - `src/shared/api.ts`
  - `test/server/api-households.test.ts` (the household half)
- **done_when:**
  - The test file passes. Create, members, remove a member and leave all work, and a
    non-member gets 404 on each.
  - After leaving, the leaver loses the shared list but keeps their private list. This is
    added to `visibility.test.ts`, which is a **new case in an existing test file**. It is
    allowed because this slice is interactive and you approve it in the PR.
  - `gates.sh deep` is GREEN.

## Slice 5. Invites

**Interactive. Load-bearing** (`src/server/households/invites.ts`, `src/server/db/**`).
Estimate ~390 lines. This is the slice most likely to break the line limit. If it goes
over, invite creation, listing and revoking split from accepting and
registering-with-invite.

- **Files:**
  - `src/server/households/invites.ts`
  - `src/server/db/queries/invites.ts`
  - `src/server/http/routes/invites.ts` (preview, accept)
  - `src/server/http/routes/households.ts` (create, list and revoke invites)
  - `src/server/http/routes/auth.ts` (register with `inviteToken`)
  - `src/shared/api.ts`
  - `test/server/invites.test.ts`, plus the invite half of `api-households.test.ts`
- **done_when:**
  - Every case Gate 3 lists for `invites.test.ts` passes. In particular, two concurrent
    `registerWithInvite` calls with one token give exactly one success, one InviteGone,
    and no orphan user. Links are built from `PUBLIC_ORIGIN`.
  - `gates.sh deep` is GREEN.

---

## Slice 6. The admin password-reset command (unattended)

**Not load-bearing.** It calls `resetPassword` without changing it. Estimate ~120 lines.

- **files_expected:** `src/server/admin/cli.ts`, `test/server/admin.test.ts`,
  `package.json` (the `admin` script)
- **done_when:** `admin.test.ts` passes. Reset changes the hash and ends sessions, and an
  unknown email exits non-zero. `gates.sh full` is GREEN.
- **confidence:** high

## Slice W1. Register and log-in screens (unattended)

**Not load-bearing.** Estimate ~280 lines.

- **files_expected:**
  - `src/web/screens/Register.tsx`, `Login.tsx`
  - `src/web/App.tsx` (signed-out routing)
  - `src/web/api.ts`
  - `src/web/styles.css`
  - `test/web/Auth.test.tsx`
- **done_when:** `test/web/Auth.test.tsx` passes:
  - signing up sends the register body and goes to household setup;
  - a wrong password shows an error message and no stack trace;
  - a signed-out user who opens `/` is sent to log in.

  `gates.sh full` is GREEN.
- **confidence:** medium. `Auth.test.tsx` is **not** in the Gate 3 test list. It is added
  here so this slice has a checkable `done_when`.

## Slice W2. The real Lists screen (unattended)

**Not load-bearing.** Estimate ~300 lines.

- **files_expected:**
  - `src/web/screens/Lists.tsx`
  - `src/web/useRefetchOnFocus.ts`
  - `src/web/api.ts`
  - `src/web/styles.css`
  - `test/web/Lists.test.tsx`
- **done_when:** every case Gate 3 lists for `Lists.test.tsx` passes. Who added each todo
  is shown, done todos are crossed out and can be unticked, quick add appends, and the
  screen refetches on `visibilitychange`. `gates.sh full` is GREEN.
- **confidence:** high
- **Replaces:** the read-only fixture view from slice 0.

## Slice W3. Household setup and management screens (unattended)

**Not load-bearing.** Estimate ~350 lines.

- **files_expected:**
  - `src/web/screens/SetupHousehold.tsx`, `Household.tsx`
  - `src/web/App.tsx`
  - `src/web/api.ts`
  - `test/web/Household.test.tsx`
- **done_when:** every case Gate 3 lists for `Household.test.tsx` passes. The invite link
  is selectable text even when `navigator.clipboard` is undefined, and pending invites
  are listed and can be revoked. `gates.sh full` is GREEN.
- **confidence:** medium

## Slice W4. The invite-link screen (unattended)

**Not load-bearing.** Estimate ~220 lines.

- **files_expected:**
  - `src/web/screens/JoinInvite.tsx`
  - `src/web/screens/Register.tsx` (passes the invite token)
  - `src/web/App.tsx`
  - `test/web/JoinInvite.test.tsx`
- **done_when:** every case Gate 3 lists for `JoinInvite.test.tsx` passes. A valid invite
  shows the household and the inviter, and an expired one shows a message instead of the
  form. `gates.sh full` is GREEN.
- **confidence:** medium

---

## What approving this gate writes

1. **One GitHub issue per slice, 13 in all.** Each gets its
   `<!-- factory-handoff:v1 -->` comment with `done_when`, `files_expected`,
   `load_bearing`, `gate_level`, confidence and `triaged_at`, and the labels in the table
   above. There is also one parent issue, "Household task tracker v1", that links this
   spec. Its number (#3) replaced the original placeholder ID, and the spec folder was
   renamed to match.
2. **One `QUEUE.md` snapshot block per slice.**
3. **A `spec` run record** under `docs/factory/runs/`.
4. **A branch and a draft PR** with the spec, the snapshot and the run record. I won't
   merge it.

## The three decisions I'm least confident about

1. **The lockfile and the 400-line limit.** Slice 0 adds React, Vite, Hono and their
   dependencies, which means thousands of generated lines in `pnpm-lock.yaml`. I've
   counted the limit without the lockfile. Slice 0 is interactive, so you are the check.
   Your charter doesn't say how the limit treats generated files, so this is also a
   **charter gap**. An unattended dependency bump will hit the same question later.
2. **Labelling the interactive slices `wait-to-implement`.** No label means "built by a
   human session", and an issue with no state label would be picked up by triage. I chose
   `wait-to-implement` with the blocker named, because no routine acts on it. The
   alternative is a new label such as `factory:interactive`, which is a factory policy
   change only you can make.
3. **Slice 4 adds a case to an existing test file** (`visibility.test.ts`, from slice 3a).
   It's interactive, so the charter allows it with your approval and a human read. The
   other option is a new file, `visibility-membership.test.ts`. That keeps the rule
   cleaner at the cost of splitting one module's tests across two files. **I'd take the
   new file if you'd rather never touch an existing test.**
