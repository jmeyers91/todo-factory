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

## Snapshot: 2026-12-13T21:24:37Z

Written by triage run `2026-12-13T212437Z-triage-none`. At that time
`jmeyers91/todo-factory` had **0 open issues**, so the queue was empty.

| Disposition | Count |
|---|---|
| `ready-to-implement` | 0 |
| `ready-to-spec` | 0 |
| `needs-info` | 0 |
| `wait-to-implement` | 0 |
| `in-progress` | 0 |
| `awaiting-review` | 0 |

---
