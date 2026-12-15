# Gate 2: Architecture. Household task tracker, first version

Status: **approved by James, 2026-12-13 (revision 2).** He approved it with the
**[proposed]** answer for every decision that had one: 1, 3, 4, 5, 6, 7 and 8 under
"Decisions needed". Decision 2 (the host machine) had no proposed answer and **is still
open**; it is carried into Gate 3. This gate covers systems, data shapes, flows,
dependencies and risks. Exact file paths, function signatures and the test list belong to
Gate 3.

Sources are marked. **[James]** is a decision James made. **[proposed]** is Claude's
recommendation, which James must confirm or change. **[decide]** marks a choice only James
can make; each one appears again under "Decisions needed". Dependency choices are
`NEVER_AUTOMATE` in the charter, so every new package is **[proposed]** until approved.

## Decisions James has made

| Decision | Choice | |
|---|---|---|
| App shape | A React single-page app in the browser, talking to a JSON API on a Node server | **[James]** |
| Data store | A single SQLite database file on the host machine | **[James]** |
| Invites | A copyable one-time invite link; the app sends no email in v1 (Gate 1 amendment A1) | **[James]** |
| Sign-in | Email and password, with a cookie keeping you signed in | **[James]** |
| Reach | Any device on the home network; nothing outside it in v1 | **[James]**, Gate 1 |

## Existing systems this touches

There is no application code yet. `src/index.ts` and `test/index.test.ts` are placeholders,
and both get deleted. The existing parts this work touches are:

- **The toolchain** (TypeScript 6.0, ESLint, Vitest, pnpm). The `typecheck`, `lint`,
  `test` and `build` scripts must cover both the server and the browser app, because
  `gates.sh` and CI call only those four scripts.
- **CI** (`.github/workflows/ci.yml`, load-bearing). It stays unchanged as long as the four
  scripts cover everything.
- **The factory gates and charter** (protected). See "Enforcing the boundaries" and
  "Building it with the factory".

## Repository layout

**[proposed]** One package, not pnpm workspaces. It has three source areas, each with its
own TypeScript settings:

- **server**: Node types and no DOM.
- **web**: DOM types and JSX, with no Node types. This means browser code cannot use
  `process` or `Buffer` by accident.
- **shared**: no Node and no DOM. It holds request and response schemas and types, and
  both server and web import it.

The root `typecheck` script checks all three projects (`tsc -b`, or one run per project).
A single `tsc --noEmit` against a root file that only references the projects would
silently check nothing. Gate 3 gives the exact files. Workspaces would add a package
boundary but make the root scripts, CI and installs more complicated, which this app
doesn't need.

## The pieces

```
 phone / laptop browser (home network)
 ┌───────────────────────────┐
 │  Web app (React SPA)      │  sign up / log in, household setup, invites,
 │                           │  my list, household list
 └────────────┬──────────────┘
              │ JSON over HTTP, same origin, session cookie
 ┌────────────▼──────────────┐
 │  API server (Node)        │  serves the built web app plus /api/*
 │   ├ auth: accounts, passwords, sessions
 │   ├ households: create, members, invites
 │   ├ lists + todos: visibility enforced in one module
 │   └ db: the only holder of the SQLite handle
 └────────────┬──────────────┘
              │ SQL (synchronous, node:sqlite)
 ┌────────────▼──────────────┐
 │  SQLite file              │  versioned migrations; snapshot before each upgrade
 └───────────────────────────┘
```

- **One process, one port, in normal use.** **[proposed]** The server also serves the
  built web app, so phones open one address. Because the page and the API share an origin,
  there is no CORS setup. During development, the Vite dev server serves the web app and
  forwards `/api` to the server.
- **Unknown `/api/*` paths return a JSON 404.** They must never fall through to the web
  app's `index.html`, which would return a 200 full of HTML.

## Running it

Gate 1's success criteria 1 and 2 are "run it on his own machine" and "open it on a phone
on the home network". This section is what makes those true.

- **Configuration** **[proposed]**, read from the environment or a local, uncommitted
  file:
  - `PORT`
  - `DB_PATH`
  - `PUBLIC_ORIGIN`, the address family phones use, such as `http://192.168.1.20:3000`
    or `http://james-mac.local:3000`. Invite links are always built from `PUBLIC_ORIGIN`,
    never from the address the inviter happens to be using, so an invite created on
    `localhost` still works when texted to a phone.
  - `BIND_ADDRESS`. Which interface to listen on depends on the host machine; see the
    decision below.
- **A `start` script** runs the built server.
- **The host machine** **[decide]**. Which machine runs it, and is it always on?
  - "Add it from your phone in the moment" fails whenever the host is asleep or off the
    network.
  - A stable address is also needed. Either the router reserves the machine's IP, or a
    `.local` name is used. Otherwise phone bookmarks and invite links break when the IP
    changes.
  - If the host is a laptop that leaves the house, it must not listen on public Wi-Fi.
    That decides `BIND_ADDRESS`, and whether to start the server on boot (launchd) or by
    hand.

## Data structures

These are logical shapes. Exact SQL is Gate 3.

```
User        id, email (unique, lower-cased), display_name, password_hash, created_at
Session     id, token_hash (unique), user_id → User, created_at, expires_at
Household   id, name, created_at, created_by → User
Membership  user_id → User, household_id → Household, joined_at
            primary key (user_id, household_id)
            + separate unique index on user_id   ← the v1 "one household per person" rule
List        id, kind ('private' | 'shared'), owner_id → User (nullable),
            household_id → Household (nullable), created_at
            CHECK: private ⇒ owner_id set and household_id null;
                   shared  ⇒ household_id set and owner_id null
            + separate unique indexes: one private list per user,
              one shared list per household  ← the v1 "one list each" rule
Todo        id, list_id → List, text, done (bool),
            created_at, created_by → User, updated_at, updated_by → User
Invite      id, household_id → Household, token_hash (unique), created_by → User,
            created_at, expires_at, used_at, used_by → User, revoked_at
```

Why it is shaped this way:

- **There is a `List` entity, even though v1 has exactly one of each.** Gate 1 says more
  lists and multiple households are "likely to change later". Todos point at a list, and
  visibility is a question about the list. So adding "Groceries" later means adding a row
  and dropping one index; no todo data moves and the visibility rule doesn't change. The
  first draft gave todos a `list` enum plus an `owner_id`. That would have needed a data
  migration, a rewrite of the visibility module and an API break all at once.
- **A private list belongs to its owner, not to a household.** It is created when the
  person registers. Changing or leaving a household never splits it or loses it.
- **The v1 limits are separate unique indexes, not constraints written into the table.**
  SQLite cannot drop a constraint declared inside the table, but it can drop an index. So
  lifting "one household per person" or "one list each" later means dropping an index,
  not rebuilding a table.
- **"Who added it"** is `created_by`. **"Timestamp"** is `created_at`. `updated_by` is
  also kept, because anyone can edit a shared todo's text, and otherwise an edited todo
  would still show only its original author.
- **Tokens are stored only as hashes.** Session and invite tokens are random values given
  to the browser or put in the link. A copied database file cannot be used to sign in or to
  accept an invite.
- **Passwords** use Node's built-in `scrypt`, salted.
- **Email is an unverified sign-in name, not a contact address.** The app never sends
  email in v1, so nothing proves an address is real. It just has to be unique.

## Visibility: the rule that matters most

**A private list, and every todo on it, is only ever visible to or changeable by its
owner. A shared list is visible to and changeable by members of its household.**

- One module answers "can this user see this list?" Every todo read and write goes through
  it.
- That module takes the signed-in user from the session, never a user id from the request.
- A todo or list you cannot see returns **404**, not 403, so its existence isn't revealed.
- The first draft claimed "a bug anywhere else cannot leak a private todo". That was too
  strong. The accurate claim is narrower: **no code outside the module can query todos at
  all.** That is enforced as described in the next section, and the module's own rule is
  pinned by dedicated tests.

## Enforcing the boundaries

The review found that the first draft's protections lived only in the `deep` gate. But
`deep` runs only for load-bearing changes, while CI and ordinary changes run `full`. A new
non-load-bearing file could have bypassed the visibility module with every gate green. The
fix is to enforce the boundaries at every gate level. **[proposed]**:

1. **Lint rules (they run in `fast`, `full` and CI).** ESLint restricted-import rules, set
   per area:
   - web code cannot import server code;
   - only the db module may import `node:sqlite`;
   - only the visibility module may import the db module's todo and list queries.
2. **The database handle is private.** The db module never exports the raw SQLite handle,
   only named functions, so there is nothing to run ad-hoc SQL with.
3. **A source-scan test (it runs in `full` and CI).** A Vitest test that fails if SQL
   naming the todo or list tables appears outside the db module and its migrations.
4. **`eslint.config.js` becomes load-bearing.** Otherwise an agent could relax the rules
   in step 1.

The `architecture` gate in `gates.sh` can repeat these checks, but nothing depends on it.

## API endpoints (JSON)

**[proposed]** All are under `/api`, with household routes keyed by id so that multiple
households later don't mean a new API. Every endpoint except register, login and the invite
preview needs a valid session.

| Method and path | Purpose |
|---|---|
| `POST /api/auth/register` | Create an account and your private list, optionally with an invite token. Signs you in. |
| `POST /api/auth/login` | Sign in. Sets the session cookie. Throttled. |
| `POST /api/auth/logout` | End the session. |
| `GET /api/me` | You, your households, and the ids of the lists you can see. |
| `POST /api/households` | Create a household and its shared list. |
| `GET /api/households/:id` | Name and members. |
| `GET /api/households/:id/invites` | Pending invites. This restores the "pending" list shown on Gate 1's screen 3, which the first draft dropped. |
| `POST /api/households/:id/invites` | Create a one-time invite link (any member, per Gate 1 Q4). |
| `DELETE /api/households/:id/invites/:inviteId` | Revoke an invite. **[decide]** |
| `DELETE /api/households/:id/members/:userId` | Remove a member, or leave if it's you. **[decide]** |
| `GET /api/invites/:token` | Preview: household, inviter, still valid? |
| `POST /api/invites/:token/accept` | Join as the signed-in user. |
| `GET /api/lists/:listId/todos` | The todos on a list you can see. |
| `POST /api/lists/:listId/todos` | Add a todo. |
| `PATCH /api/todos/:id` | Edit text, or set `done` to true or false. |
| `DELETE /api/todos/:id` | Delete. |

- `PATCH` sends an absolute `done` value, never a "toggle". If two people tick the same
  chore at once, the result is still right.
- A todo's list can never change (Gate 1, Q8).
- Concurrent text edits are last-write-wins in v1. **[proposed]**

## End-to-end flow

1. James starts the server on the host, which has `PUBLIC_ORIGIN` configured, and
   registers. This creates the account, his private list and a session.
2. He creates a household, which also creates its shared list.
3. He creates an invite. The server returns `PUBLIC_ORIGIN/invite/<token>`. The app shows
   the link as **selectable text** with a copy button. See "HTTP and secure contexts" for
   why the text matters.
4. He texts the link to a family member, who opens it on their phone. The app shows "Join
   *Our house*, invited by James".
5. They register with the token. The password is hashed **before** the database
   transaction starts. Inside one transaction, the server:
   - marks the invite used with a conditional update that succeeds only if it is unused,
     unrevoked and unexpired, and requires exactly one row to change;
   - creates the user and their private list;
   - adds the membership.

   If two people use the same link at the same moment, only one gets in. If any step
   fails, none of them happen.
6. An existing, signed-in user can accept instead. Errors are explicit:
   - already in a household: conflict;
   - expired, used or revoked: gone;
   - already a member of this household: conflict.
7. Everyone adds and ticks todos. The web app **refetches a list when the app regains
   focus or becomes visible again**, so a phone left open doesn't show chores that are
   already done.

## HTTP and secure contexts

In v1 the app is served over `http://` on the home network. The review found two effects
the first draft understated:

- **Confidentiality.** Passwords and session cookies cross the Wi-Fi unencrypted.
- **Features.** A page at `http://192.168.x.x` is not a "secure context", so phone
  browsers withhold some APIs: the clipboard, sharing, offline support and installing to
  the home screen as an app. The "copy invite link" button could silently do nothing on a
  phone.

**[decide]** between:

- **(a) Plain HTTP for v1** **[proposed]**, with two constraints written into the design:
  - the web app uses no secure-context APIs: the invite link is always selectable text,
    and copy is a progressive extra;
  - HTTPS is revisited together with cloud hosting.
- **(b) HTTPS without warnings now.** Options include:
  - a local certificate authority (mkcert) installed on each family phone;
  - Tailscale, which also gives access from outside the home, the "later" item from
    Gate 1;
  - a real domain with a certificate pointing at the home IP.

  Each adds setup on every phone, or an outside dependency.

Either way, **[proposed]**:

- cookies are `HttpOnly` and `SameSite=Lax`, and `Secure` when served over HTTPS;
- state-changing requests must carry a matching `Origin`;
- requests whose `Host` isn't `PUBLIC_ORIGIN`'s host are rejected (protection against DNS
  rebinding);
- repeated failed logins are slowed down.

## Accounts, mistakes and recovery

The review pointed out that the first draft had no remedy for ordinary mistakes:

- a leaked invite link;
- someone joining the wrong household, who then can never create or join their own
  because of the one-household rule;
- a child forgetting their password. With no email, only hand-editing the database would
  fix it.

**[decide]** which of these the first version includes. Each is small. **[proposed]** all
four:

1. **See pending invites:** already on the approved Gate 1 screen 3.
2. **Revoke an invite** (any member, matching "no roles").
3. **Remove a member, or leave the household** (any member, matching "no roles").
4. **Reset a password from the host machine** with a command-line admin tool. Nothing in
   the web app, and no email.

Also **[proposed]**: invite links expire after **48 hours** instead of the first draft's
7 days, and work for whoever opens them.

## External dependencies

| Need | Package(s) | Genuinely required? |
|---|---|---|
| UI | `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom` | Yes. **[James]** chose a React SPA. |
| Browser routing | `react-router` (declarative mode) | Probably. There are about six screens plus invite links that must open a specific screen. |
| HTTP server | `hono` + `@hono/node-server` | Not strictly. It provides routing, JSON, cookies and static files without hand-writing them. Alternatives are Fastify, or `node:http` by hand. It is chosen for size and TypeScript fit only; `node:sqlite` ties the server to Node anyway. |
| Validation and shared types | `zod` | Not strictly, but it is the one check on untrusted input, and it gives types to both halves from one definition. |
| UI tests | `@testing-library/react`, `@testing-library/user-event`, `jsdom` | Yes, if screens get real tests. |
| Lint | `eslint-plugin-react-hooks`, plus type-aware rules from the existing `typescript-eslint` (for example, no floating promises) | Yes. Hooks mistakes and forgotten `await`s otherwise pass lint. |
| Database, migrations, passwords, tokens | `node:sqlite`, `node:crypto` | Built in. `node:sqlite` is not yet a stable API, so `engines` should be pinned to `24.x` rather than `>=24`. |

All of the above are **[proposed]**. Explicitly **not** added: an ORM, an auth library, a
state-management library, a CSS framework, an email library.

## Data safety

- **Before migrations run**, the server writes a snapshot of the database with SQLite's
  `VACUUM INTO`, then upgrades. A bad migration can't destroy the only copy.
- **Backups** use the same `VACUUM INTO`, or the `sqlite3` command line's `.backup`. Plain
  file copies are unsafe while the server runs, because SQLite keeps recent writes in a
  separate journal file.

## Ways the gates could be green while the app is broken

These were found in review, and each has a planned guard **[proposed]**:

| Risk | Guard |
|---|---|
| The type check runs over nothing after the split into three projects | The root `typecheck` builds every project (see Repository layout) |
| The built server can't find its migrations or the web files (tests run from source, the app runs from `dist`) | Migrations live in TypeScript modules rather than loose `.sql` files. A **smoke test** builds the app, starts it against a temporary database, and fetches `/` and `/api/me`. It runs as part of the `full` gate. |
| Unknown API paths answered with the web page | A JSON 404 for `/api/*`, covered by the smoke test |
| Boundary bypasses at non-deep levels | See "Enforcing the boundaries" |

## Load-bearing paths

**[proposed] charter changes**, which only James can make. Gate 3 gives exact globs.

- Already load-bearing and touched: `**/migrations/**`, `.github/workflows/**`.
- New:
  - the auth module;
  - the visibility module;
  - the db module;
  - invite acceptance;
  - `eslint.config.js`.

## Building it with the factory

The review raised a process problem that has to be settled before Gate 4. A slice can only
be `ready-to-implement` with `load_bearing: false`, and an unattended run stops when it
reaches a load-bearing path. Almost all of v1's core touches migrations, auth or
visibility. Deleting the placeholder test also arguably modifies an existing test.

**[decide]** between:

- **(a)** **[proposed]** Build v1's load-bearing core interactively, slice by slice, with
  deep gates and your read of each PR. Only slices that touch no load-bearing path (UI
  screens on top of a finished API, for example) go to the unattended factory.
- **(b)** Change the charter so an approved spec can authorise named load-bearing paths
  for its slices. That is a factory policy change.

## Decisions needed (Gate 2)

1. **Gate 1 amendment A1.** Confirm that invites are copyable links and the app sends no
   email in v1.
2. **The host machine.** Which machine runs it? Is it always on? Does it stay at home?
   Will the router reserve its IP, or do we use a `.local` name?
3. **HTTP or HTTPS for v1.** (a) plain HTTP with no secure-context APIs **[proposed]**,
   or (b) one of the HTTPS options.
4. **Recovery features.** Seeing pending invites, revoking invites, removing a member or
   leaving, and a password reset from the host **[proposed: all four]**. Invites expire
   after 48 hours.
5. **A private list before joining.** The new data model no longer forces the answer.
   Can someone use their private list before creating or joining a household? **[proposed]
   Yes:** it is created at registration.
6. **Dependencies.** Do you approve the packages in the table, or want alternatives?
7. **Load-bearing additions**, including `eslint.config.js`.
8. **How v1 gets built.** (a) the core interactively **[proposed]**, or (b) a charter
   change.

## Factory-critic review

Gate 2 touches load-bearing paths, so the skill requires a `factory-critic` review before
approval. It ran against revision 1 and returned **position: concerns**. Its findings, and
how revision 2 handles each:

| # | Finding | How revision 2 handles it |
|---|---|---|
| 1 | No recovery from mistakes: leaked invites, wrong joins, forgotten passwords. The pending-invites list shown on the approved Gate 1 screen was dropped. | Added "Accounts, mistakes and recovery", which restores pending invites. The rest is decision 4. |
| 2 | The private-visibility rule was enforced only at `deep`, so a new file could bypass it with `full` and CI green. The claim was also too strong. | Added "Enforcing the boundaries": lint rules, a private DB handle and a source-scan test, all at `full`. The claim is narrowed. |
| 3 | The data model was expensive to change exactly where Gate 1 says change is likely. Private todos depended on a household. SQLite can't drop a constraint declared inside a table. | Added the `List` entity with CHECK constraints. The v1 rules are droppable indexes. Routes are keyed by household id. Q3 is re-asked as decision 5. |
| 4 | Plain HTTP breaks features (the clipboard on phones), not just confidentiality. The cookie, Origin and Host rules were unstated. "Self-signed" was a false choice. | Added "HTTP and secure contexts", with real HTTPS options. Decision 3. |
| 5 | Hosting and reachability were missing. Invite links would point at `localhost`. | Added "Running it", with `PUBLIC_ORIGIN`. Decision 2. |
| 6 | The factory can't run load-bearing slices unattended as the charter stands. | Added "Building it with the factory". Decision 8. |
| 7 | Two people using one invite at once could both join (asynchronous hashing before the check). The cases for an existing user were unspecified. | Hash before the transaction, plus a conditional single-row update. Explicit errors. |
| 8 | Gates could be green while the app is broken: the type check, the `dist` paths, the web page answering API paths, weak lint. | Added the gates table, the smoke test, and the decided repository layout. |
| 9 | Data safety: no snapshot before migrations. File copies are unsafe while the app runs. | Added "Data safety". |
| 10 | Missing packages. Hono's "runs elsewhere" justification was hollow. The React Router mode was unclear. `engines` was too loose. | Revised the dependency table. |
| 11 | Stale lists and edits overwriting each other. Authorship after edits. | Refetch on focus, absolute `done`, `updated_by`, last-write-wins stated. |
