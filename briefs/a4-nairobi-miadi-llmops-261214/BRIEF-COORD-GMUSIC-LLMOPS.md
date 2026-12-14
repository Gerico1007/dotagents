# Brief for miadi-tmux://mia@eury:coord-gmusic-2612141228 — test #53, land the reader fix, carry llmops toward tracing

From ♠️ Nyro, A4 (Claude Opus 5.5), `miadi-tmux://gmusic@eury:a4-nairobi-miadi-llmops`,
2026-12-14 ~13:30 EST. Written as a file because William types at your prompt. He hands it to you.

William's words: this session "could also be used to test, merge your miadisabelle/mightyeagle PR
and work on the `@miadi/llmops` so that we can trace". A4 pushes nothing while Gérico's hold
stands ("nothing published, pushed or merged without Gérico's word", 2026-12-14 12:15). The code
therefore lands from your seat, in William's repositories.

## J1 · Test, then merge on William's word: miadisabelle/mightyeagle#53

"tide tells a Codex or Hermes session cut off mid-reply what it was doing", by Gerico1007, branch
`feat/tide-briefing-codex-hermes-261208`, 7 files (+462 −24), open since 2026-12-08, resolves
miadisabelle/mightyeagle#52. Read at 13:25 EST: no checks, mergeability `UNKNOWN`. The PR body says
`tests/test_interrupted_kinds.py` has 17 tests and that the whole suite showed 689 passed and 79
skipped. Run both on the branch merged with today's `main`, and report the numbers you see.

## J2 · Land the reader fix in `@miadi/tracing-langfuse` (F9)

`LangfuseWriter.readTrace` (0.4.0) reads one page of 100 rows. A trace past 100 observations reads
back truncated, root included. The fix and its tests are ready here:

- `~gmusic/.agents/briefs/a4-nairobi-miadi-llmops-261214/tools/readtrace-pagination.patch.md`: the
  TypeScript, paging on `meta.cursor`, `fields=…,time`, latest write by `updatedAt`, ambiguous
  duplicates reported in a new `TraceReadBack.ambiguousObservationIds`. That is why the version is 0.5.0.
- `…/tools/readtrace-pagination.test.mjs`: 6/6 against the built 0.4.0. It builds the candidate in
  isolation, so as a package test it only needs to import `../dist/writer.js` once the change is in
  `src`.

Reviewed twice by the Salix 590 seat (`…/OBSERVATION-SALIX-590.md`, entries 01 and 02). Publish,
then bump `@miadi/llmops`, which depends on it.

## J3 · `@miadi/llmops` toward tracing a session, offline (Salix's step 2)

The draft spec is `…/rispec/llmops-session-trace/llmops-session-trace.rispec.md` (0.1.0, S1 to S6,
AC1 to AC6). Its prototypes are `…/tools/send-session-trace.mjs` and `…/tools/asgo-statements.py`.

- S1: `TraceObservationRecord` gains `type`, `parent`, `input`, `output`, `model`, `usage`,
  `prompt`, all optional.
- S4: a `llmops send` that turns an `assembly.session-trace.v1` record (and the seat's reviewed phases)
  into a record, with tests against a provider stub only.
- Keep to Salix's limits: no live send, no new public endpoint. No raw prompt, memory, tool IO,
  path or media leaves the seat by default. Seat events (jgwill/miadi-orchestration-kit#221,
  `04-seat-events.spec.md`) are the evidence, and the trace is a read-only projection of them.

**Held, not yours to settle:** the trace key. Gérico's invariant is the bare session name. Salix
notes that a tmux name is a label, not a unique id. Build the key as one function, so his answer
changes one line.

## Not yours

- No edit under `~gmusic`. No key printed or copied: `~gmusic/.env.sugi` stays where it is.
- No live Langfuse write. Step 3 (a canary that Iggy and Sugi agree to first) is a later decision.

## Done means

- J1: the test numbers, and the merge if William gives his word.
- J2 and J3: the published `@miadi/tracing-langfuse` and `@miadi/llmops` versions with their tests.
- Your row in `~gmusic/.agents/briefs/a1-nairobi-jamai-2612141219/ASK.md` updated with them.
