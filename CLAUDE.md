# todo-app

A small command-line todo list (`todo add|done|rm|ls`) that stores its data in a local
JSON file (`$TODO_FILE`, default `~/.todo.json`). It is a personal greenfield project and
nobody depends on it yet. The data file is the one thing that must not be corrupted.

## Commands

```bash
pnpm install                       # Node 24, pnpm 10
pnpm run typecheck                 # tsc --noEmit
pnpm run lint                      # eslint .
pnpm test                          # vitest run
pnpm run build                     # tsc -> dist/
node dist/cli.js ls                # run the built CLI
./.claude/scripts/gates.sh fast    # types + lint
./.claude/scripts/gates.sh full    # + test + build (the factory's deterministic verdict)
./.claude/scripts/gates.sh deep    # + pnpm audit + architecture rules
```

## Conventions

- TypeScript strict mode, ESM with `NodeNext` resolution. Relative imports use the `.js`
  suffix.
- `src/todo/` holds pure domain logic. Functions take the current list (and a `Date` when
  they need the time) and return a new list. They do no I/O and never import storage or
  the CLI.
- `src/storage/` is the only code that touches the filesystem. It owns the versioned JSON
  format (`STORE_VERSION`). Changing the format means bumping the version and handling
  old files. It is a load-bearing path.
- `src/cli.ts` stays thin: parse argv, load, call one domain function, save, and print.
- Tests live in `test/*.test.ts` (vitest). Storage tests use a fresh temp dir and never
  touch `~/.todo.json`.
- `typescript` is pinned to `~6.0` because `typescript-eslint` 8 does not support
  TypeScript 7 yet. Bump them together.
- The architecture rules in `gates.sh deep` enforce the storage/domain boundaries above.

---

# Factory rules

This repository runs a software factory. Read `docs/factory/CONTRACT.md`, then
`docs/factory/CHARTER.md`, before acting. The contract is shared with Codex through
`AGENTS.md`; it is the source of truth for queue semantics and non-negotiable rules.
For first-time setup and the local dry run, follow `docs/factory/README.md`.

## Read first

The live queue is GitHub issue labels plus `factory-handoff:v1` comments.
`docs/factory/QUEUE.md` is a snapshot for humans and audit, so an unmerged snapshot must
never be used as the handoff between routines.

## Non-negotiable

1. **Never merge.** GitHub branch protection is the enforcement boundary; the local hook is
   a second layer.
2. **Never edit factory policy** unless the human explicitly asks in this session. Protected
   paths are listed in the contract.
3. **Never modify an existing test in an unattended run.** An interactive change needs
   explicit human approval and a human read.
4. **Gates fail closed.** Quote the `FACTORY_GATES:` line verbatim. `RED`,
   `MISCONFIGURED`, and required skips all block progress.
5. **Verification uses a fresh context.** Delegate to `factory-verifier`.
6. **Claim one live issue per run.** Win the deterministic remote-branch claim described in
   the contract, then replace `factory:ready-to-implement` with `factory:in-progress`.

## Stopping conditions

Stop and hand back to a human when any of these is true:

- gates went red twice on the same item
- the work turns out to touch a `LOAD_BEARING` path
- the diff would exceed the charter's line limit
- the item is still ambiguous after one clarification attempt
- the review queue is already at the charter's limit

The last one is the important one and the easiest to ignore. The constraint on this factory
is not how many agents can run in parallel. It is how many decisions are pending a human's
judgment at once. When that queue is full, producing more is not progress.

## State lives in files, not conversations

Write one immutable record under `docs/factory/runs/` using its documented format. Update
GitHub labels for operational state. Sessions end and transcripts are not the queue.

## Writing for the next reader

Commit messages and PR bodies are written for someone who was not in this session and
cannot ask you what you were thinking. On a `client-production` repo, assume that reader is
not the author and the time is six months from now.
