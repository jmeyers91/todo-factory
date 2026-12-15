# Factory queue snapshot

The operational queue lives in GitHub issue labels. This file is a reviewable snapshot
written by `factory-triage` and reported by `/factory`; implementation routines query
GitHub directly.

An unmerged update to this file must never block a later routine from seeing work. Durable
run evidence lives in one file per run under `docs/factory/runs/`.

**Dispositions**

| Disposition | Next stage |
|---|---|
| `ready-to-implement` | factory-implement picks it up |
| `ready-to-spec` | human runs factory-spec |
| `needs-info` | parked, question is on the issue |
| `wait-to-implement` | parked, blocker named below |
| `awaiting-review` | PR open, human owns it |
| `done` | merged by a human |

The corresponding live labels use the `factory:` prefix, for example
`factory:ready-to-implement` and `factory:awaiting-review`. The live issue also carries a
`factory-handoff:v1` comment with the fields needed by implementation.

---

## Snapshot: 2026-12-15T19:05:00Z

Written by spec run `2026-12-15T190500Z-spec-3` after James approved Gate 4 of spec FQ-3
(`docs/factory/specs/FQ-3/`). The live state is the GitHub labels and
`factory-handoff:v1` comments on issues #3-#16. This file is only a snapshot.

| Disposition | Count |
|---|---|
| `ready-to-implement` | 0 |
| `ready-to-spec` | 0 |
| `needs-info` | 0 |
| `wait-to-implement` | 14 (parent #3 and slices #4-#16) |
| `in-progress` | 0 |
| `awaiting-review` | 0 |

Slices 0-5 are built interactively (Gate 2 decision 8a) and never become
`ready-to-implement`. Slices 6 and W1-W4 are promoted to `ready-to-implement` once their
blockers merge, at most 3 at once.

## FQ-3: Household task tracker v1 (spec FQ-3)
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/3
- last_triaged: 2026-12-15
- repro: not-attempted (tracking issue for a new feature; nothing to reproduce)
- files_expected: none (tracking issue)
- load_bearing: true
- gate_level: none
- done_when: slices #4-#16 have all merged
- confidence: high
- notes: Not a work item. Blocker: its slices.

## FQ-4: FQ-3 slice 0: Tracer bullet: whole stack, mostly mocked
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/4
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: package.json, pnpm-lock.yaml, tsconfig.json, tsconfig.server.json, tsconfig.web.json, tsconfig.build.json, vite.config.ts, vitest.config.ts, eslint.config.js, .gitignore, .env.example, src/shared/api.ts, src/shared/errors.ts, src/server/main.ts, src/server/config.ts, src/server/clock.ts, src/server/app.ts, src/server/http/routes/todos.ts, src/web/index.html, src/web/main.tsx, src/web/App.tsx, src/web/api.ts, src/web/screens/Lists.tsx, src/web/styles.css, scripts/smoke.ts, test/server/config.test.ts, test/server/helpers.ts; deletes src/index.ts, test/index.test.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/config.test.ts passes (missing PUBLIC_ORIGIN and BIND_ADDRESS reported together); `pnpm run build` runs scripts/smoke.ts against dist/server/main.js: / and /invite/x return the same HTML, /api/me and /api/nope return 404 JSON errors; a src/web -> src/server import fails lint (checked by hand, recorded in PR body)
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a). GET /api/lists returns a hard-coded fixture with no access control; do not run on the home network until slice 3b. Settles Gate 3 doubt 3 (serveStatic path). Deleting test/index.test.ts was approved in Gate 3. pnpm-lock.yaml growth is excluded from the 400-line estimate (Gate 4 doubt 1).

## FQ-5: FQ-3 slice 1: Database and migrations
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/5
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/db/database.ts, src/server/db/migrate.ts, src/server/db/migrations/0001_initial.ts, src/server/db/migrations/index.ts, src/server/main.ts, eslint.config.js, scripts/smoke.ts, test/server/migrate.test.ts, test/server/helpers.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/migrate.test.ts passes every Gate 3 case (fresh db reaches latest, re-run is a no-op, existing db is snapshotted before upgrade, both list CHECK constraints reject, v1 unique indexes exist as droppable indexes); smoke test checks the schema version
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a); #4 (slice 0). Adds lint rules: node:sqlite only under src/server/db/**; no async callback passed to transaction().

## FQ-6: FQ-3 slice 2a: Accounts, passwords and sessions (domain only)
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/6
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/auth/passwords.ts, src/server/auth/tokens.ts, src/server/auth/sessions.ts, src/server/auth/accounts.ts, src/server/db/queries/users.ts, src/server/db/queries/sessions.ts, src/server/db/queries/lists.ts, src/server/lists/visibility.ts, eslint.config.js, test/server/passwords.test.ts, test/server/sessions.test.ts, test/server/accounts.test.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/passwords.test.ts, sessions.test.ts and accounts.test.ts pass every Gate 3 case; registering creates exactly one private list
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a); #5 (slice 1). visibility.ts gets only createPrivateList; queries/lists.ts only an insert. accounts.ts includes resetPassword (slice 6 depends on it). Adds the lint ban on `as SessionUser` outside auth/sessions.ts.

## FQ-7: FQ-3 slice 2b: Auth over HTTP and the security middleware
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/7
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/http/security.ts, src/server/http/session.ts, src/server/http/throttle.ts, src/server/http/errors.ts, src/server/http/routes/auth.ts, src/server/app.ts, src/shared/api.ts, src/shared/errors.ts, scripts/smoke.ts, test/server/api-security.test.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/api-security.test.ts passes every Gate 3 case (HttpOnly + SameSite=Lax cookie, bad Host 421, missing/mismatched Origin on a write 403, sixth failed login in 15 minutes 429, unknown /api/x JSON 404); smoke test sees 401 from /api/me
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a); #6 (slice 2a). Register here is without an invite; register-with-invite arrives in slice 5.

## FQ-8: FQ-3 slice 3a: The visibility module
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/8
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/lists/visibility.ts, src/server/db/queries/lists.ts, src/server/db/queries/todos.ts, src/server/db/queries/memberships.ts, eslint.config.js, test/server/visibility.test.ts, test/server/boundaries.test.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/visibility.test.ts passes: another user gets null for a private list and its todos on every operation, a non-member gets null for a shared list, every member can edit/tick/delete any shared todo (memberships inserted via test helpers); test/server/boundaries.test.ts fails when a `todos` SQL string is added outside src/server/db (checked by hand, recorded in PR)
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a); #7 (slice 2b). queries/memberships.ts gets only isMember. Adds the lint rule that only visibility.ts imports the list and todo queries.

## FQ-9: FQ-3 slice 3b: Todos over HTTP
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/9
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/http/routes/todos.ts, src/shared/api.ts, src/web/api.ts, test/server/api-todos.test.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/api-todos.test.ts passes (someone else's todo id gets 404 not 403, PATCH {done:false} unticks, responses carry createdBy and updatedBy display names); /api/lists returns 401 without a session
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a); #8 (slice 3a). Replaces the slice 0 fixture. After this the app is safe to run on the home network.

## FQ-10: FQ-3 slice 4: Households and membership
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/10
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/households/households.ts, src/server/db/queries/households.ts, src/server/db/queries/memberships.ts, src/server/lists/visibility.ts, src/server/http/routes/households.ts, src/shared/api.ts, test/server/api-households.test.ts, test/server/visibility.test.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/api-households.test.ts passes for create, get, members, remove member and leave, each 404 for a non-member; a new case in visibility.test.ts proves a leaver loses the shared list but keeps their private list
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a); #9 (slice 3b). Adds a case to an existing test file (visibility.test.ts). Allowed only because this slice is interactive; James approves it in the PR (Gate 4 doubt 3).

## FQ-11: FQ-3 slice 5: Invites
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/11
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/households/invites.ts, src/server/db/queries/invites.ts, src/server/http/routes/invites.ts, src/server/http/routes/households.ts, src/server/http/routes/auth.ts, src/shared/api.ts, test/server/invites.test.ts, test/server/api-households.test.ts
- load_bearing: true
- gate_level: deep
- done_when: gates.sh deep GREEN; test/server/invites.test.ts passes every Gate 3 case, including: two concurrent registerWithInvite calls with one token give exactly one success, one InviteGone and no orphan user; expired or revoked invite is InviteGone; links use PUBLIC_ORIGIN; the invite half of api-households.test.ts passes (create, list pending, revoke, each 404 for a non-member)
- confidence: medium
- notes: Blocked by interactive build (Gate 2 decision 8a); #10 (slice 4). Closest to the 400-line limit. If it goes over, split create/list/revoke from accept/register-with-invite.

## FQ-12: FQ-3 slice 6: Admin password-reset command
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/12
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/server/admin/cli.ts, test/server/admin.test.ts, package.json
- load_bearing: false
- gate_level: full
- done_when: gates.sh full GREEN; test/server/admin.test.ts passes: `admin reset-password <email>` changes the stored hash and ends that user's sessions, and an unknown email exits non-zero
- confidence: high
- notes: Blocked by #6 (slice 2a) must merge first. Calls auth/accounts.ts resetPassword without modifying it. Any change to src/server/auth/** means stop: that path is load-bearing.

## FQ-13: FQ-3 slice W1: Register and log-in screens
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/13
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/web/screens/Register.tsx, src/web/screens/Login.tsx, src/web/App.tsx, src/web/api.ts, src/web/styles.css, test/web/Auth.test.tsx
- load_bearing: false
- gate_level: full
- done_when: gates.sh full GREEN; new test/web/Auth.test.tsx passes: signing up sends the register body and navigates to household setup; a wrong password shows an error message and no stack trace; a signed-out user who opens / is sent to log in
- confidence: medium
- notes: Blocked by #7 (slice 2b) must merge first. Auth.test.tsx is not in the Gate 3 list; Gate 4 added it so this slice has a checkable done_when. Web only: no change under src/server/**.

## FQ-14: FQ-3 slice W2: The real Lists screen
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/14
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/web/screens/Lists.tsx, src/web/useRefetchOnFocus.ts, src/web/api.ts, src/web/styles.css, test/web/Lists.test.tsx
- load_bearing: false
- gate_level: full
- done_when: gates.sh full GREEN; new test/web/Lists.test.tsx passes every Gate 3 case: shows who added each todo, done todos are crossed out and can be unticked, quick add appends a todo, the screen refetches on visibilitychange
- confidence: high
- notes: Blocked by #9 (slice 3b); #13 (slice W1) must merge first. Replaces the read-only fixture view from slice 0. Web only: no change under src/server/**.

## FQ-15: FQ-3 slice W3: Household setup and management screens
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/15
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/web/screens/SetupHousehold.tsx, src/web/screens/Household.tsx, src/web/App.tsx, src/web/api.ts, test/web/Household.test.tsx
- load_bearing: false
- gate_level: full
- done_when: gates.sh full GREEN; new test/web/Household.test.tsx passes every Gate 3 case: the invite link is selectable text even when navigator.clipboard is undefined; pending invites are listed and can be revoked
- confidence: medium
- notes: Blocked by #11 (slice 5); #13 (slice W1) must merge first. Plain HTTP in v1: do not depend on navigator.clipboard or any secure-context API. Web only: no change under src/server/**.

## FQ-16: FQ-3 slice W4: The invite-link screen
- disposition: wait-to-implement
- source: https://github.com/jmeyers91/todo-factory/issues/16
- last_triaged: 2026-12-15
- repro: not-attempted (new feature slice; nothing to reproduce)
- files_expected: src/web/screens/JoinInvite.tsx, src/web/screens/Register.tsx, src/web/App.tsx, test/web/JoinInvite.test.tsx
- load_bearing: false
- gate_level: full
- done_when: gates.sh full GREEN; new test/web/JoinInvite.test.tsx passes every Gate 3 case: a valid invite shows the household and inviter; an expired one shows a clear message instead of the form
- confidence: medium
- notes: Blocked by #11 (slice 5); #13 (slice W1) must merge first. Web only: no change under src/server/**.

---
