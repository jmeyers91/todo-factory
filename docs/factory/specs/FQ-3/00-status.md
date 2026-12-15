# Spec status

```
item: FQ-3
issue: https://github.com/jmeyers91/todo-factory/issues/3 (parent; slices #4-#16)
title: Household task tracker, initial vision
gate_1_product: approved 2026-12-13
gate_2_architecture: approved 2026-12-13
gate_3_design: approved 2026-12-13
gate_4_slices: approved 2026-12-15
slices_completed: 0 / 13
open_questions:
  - Host machine (Gate 2 decision 2): which machine, always on, stays at home, reserved
    IP or .local name. Decides the BIND_ADDRESS value and start-on-boot (owner: James)
  - Charter edits for the approved load-bearing additions, using the exact globs Gate 3
    names. Needed before slice 2a (owner: James)
  - Charter gap: whether generated files such as pnpm-lock.yaml count toward the
    400-line stop condition (Gate 4 doubt 1) (owner: James)
```

## History

- 2026-12-13: Gate 1 drafted from James's answers to the seven product questions.
- 2026-12-13: James answered open questions 1 (web app on the home network; cloud later)
  and 2 (email invites; no special accounts for children). Gate 1 is still pending.
- 2026-12-13: James answered open question 3 (one private list per person and one shared
  list per household for now; likely to change later).
- 2026-12-13: James answered open questions 4-9: anyone can change shared todos for now;
  show who added a todo with no highlighting; todos can be unticked; the timestamp is the
  creation date; no moving todos between lists for now; the working name is "household
  task tracker".
- 2026-12-13: **Gate 1 approved by James.** The approval covers all [proposed] items and
  both "to confirm" readings: there is no owner or admin, so any member can invite; and a
  ticked-off todo stays in its list, crossed out, until someone deletes it.
- 2026-12-13: James made four Gate 2 decisions: a React SPA with a JSON API, a SQLite
  file, copyable invite links (recorded as Gate 1 amendment A1, which needs his
  confirmation), and email + password sign-in. Gate 2 drafted.
- 2026-12-13: factory-critic reviewed Gate 2 revision 1 and returned "concerns", with 11
  ranked findings. Revision 2 addresses each one; see the table at the end of
  02-architecture.md. Eight decisions are left for James.
- 2026-12-13: **Gate 2 approved by James (revision 2)** with the proposed answers:
  - Gate 1 amendment A1 confirmed: invites are copyable links and the app sends no email;
  - plain HTTP in v1 with no secure-context APIs;
  - all four recovery features, with invites expiring after 48 hours;
  - a private list from registration;
  - the proposed dependencies;
  - the proposed load-bearing additions;
  - the v1 core built interactively.

  Decision 2 (the host machine) is still open.
- 2026-12-13: Gate 1 amendment A2 recorded (recovery features and a private list from
  registration, both approved in Gate 2). Gate 3 drafted.
- 2026-12-13: **Gate 3 approved by James** as drafted. All three least-confident decisions
  are taken as proposed: the smoke test runs inside `build` (no new gate); no extra ban on
  `eslint-disable`; the static-serving path is settled in the tracer bullet. The approval
  also covers deleting the placeholder test `test/index.test.ts` in the slice that
  replaces it. Gate 4 drafted.
- 2026-12-15: **Gate 4 approved by James** as drafted, including the 14 issues, the queue
  snapshot and the draft PR. All three least-confident decisions are taken as proposed:
  the lockfile is excluded from the line estimate; interactive slices carry
  `factory:wait-to-implement` with a named blocker; slice 4 adds a case to
  `visibility.test.ts`. Parent issue #3 created and the spec folder renamed from
  `FQ-vision` to `FQ-3`. Slice issues #4-#16 created, each labelled
  `factory:wait-to-implement` with a `factory-handoff:v1` comment.
