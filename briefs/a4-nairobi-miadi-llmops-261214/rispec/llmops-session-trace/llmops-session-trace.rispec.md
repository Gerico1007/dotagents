# llmops-session-trace — an agent's session becomes a trace the factory writes for it

**Status:** DRAFT, ENVISIONED, NOT IMPLEMENTED. Open questions Q1 to Q8 wait on Iggy's answers.

**Version:** 0.1.0 · **Drafted:** 2026-12-14 by ♠️ Nyro (Claude Opus 5.5), seat
`miadi-tmux://gmusic@eury:a4-nairobi-miadi-llmops`, on William's instruction.

**Destination:** `rispecs/llmops-session-trace/` in jgwill/Miadi. Moving it changes the folder, not
the file name. **Review:** jgwill, guillaumedescoteauxisabelle.

**Prototype it reverse-engineers:** `tools/send-session-trace.mjs` beside this brief, and the trace it
wrote, `miadi-tracing:ceremony/trace/efbcebf9d44dd7b2693a69ddc2181f0b`.

## Intent

William: learn from the factory's implementation in `@miadi/llmops`, so the factory has its own
endpoint that traces the way the example trace does. Jerry (ASGO flow, 2026-12-12): a session is
traceable from the person's first prompt to the media page. Both ask for the same thing: the record
of an agent's work, from the words that started it to what it delivered, kept where a person can
read and judge it.

## Desired outcome

An agent on any host ends a piece of work and sends its session to the factory. The factory writes
one trace in the domain's Langfuse project, with the keys only the factory holds, and answers with
the trace's `miadi-tracing:` address. The trace shows the origin prompt and the pinned prompt
version, each model call with its model and token usage, each tool call, each phase with a reviewed
input and output, and real timing. The episode that holds the work keeps the address. A person opens
the trace and scores it, and that score stays with it.

## R — Reverse engineering: current reality (verified 2026-12-14)

| # | what exists | what it does | what it does not do |
|---|---|---|---|
| R1 | `@miadi/tracing-langfuse` 0.4.0, `LangfuseWriter.writeTrace` | sends one trace of several observations over OTLP (`/api/public/otel/v1/traces`, ingestion v4), writes scores, reads back through `/api/public/v2/observations` | an observation carries name, metadata and timing only: no input, output, type, model or usage. `readTrace` reads one page of 100 rows, and Langfuse lists one row per write: the trace of this session, sent twice (178 rows, 95 ids), read back as 56 observations without its root |
| R2 | `@miadi/llmops` 0.7.1 | vocabulary, address grammar, `sendDecisionTrace` (jgwill/Miadi#1147), keys per domain `<DOMAIN>_LANGFUSE_*` | no adapter for an agent's session record |
| R3 | `/api/chronicle/episodes/{ref}/tracing` | GET lists, POST records a trace or prompt reference in `episode.yaml`, never a key | does not write a trace |
| R4 | Salix's `send-ceremony-spans.mjs` (Episode 590) | raw OTLP, reviewed statements only, refuses host paths and media file names, checks the project before writing | spans of 1 ms, no model call, keys on the seat |
| R5 | `send-session-trace.mjs` (this prototype) | reads a Claude Code transcript: one `generation` per model call with model and usage, one `tool` per tool call, phases from reviewed statements, deterministic ids, a score | runs on the seat with the seat's keys, Claude Code transcripts only, no prompt link |
| R6 | `asgo-trace` (Jerry's ASGO flow) | one JSON per session (`assembly.session-trace.v1`) from the registry, the primer, the transcript and the brief folders, origin prompt included | sends nothing to Langfuse |
| R7 | Langfuse Cloud | removed `GET /api/public/traces` on 2026-11-16 (410) | any reader on that endpoint is broken |

Beloved qualities to keep: R1's metadata-only read contract, R3's rule that an episode holds an
address and never a key, R4's refusal of unreviewed text, R5's ids derived from the trace id, so a
re-send writes the same observations again instead of new ones.

## Structural tension

Current reality: three senders, each on its own seat with its own copy of the keys, none linking a
prompt version, and the factory writer unable to carry the model's work. Desired: one factory door
that holds the keys and writes the whole session. The tension resolves through S1 to S5, in order.

## S — Specifications

- **S1 The record.** `TraceObservationRecord` gains `type` (`span`, `generation`, `tool`, `agent`,
  `event`), `parent` (another observation's key), `input`, `output`, `model`, `usage`
  (`input`, `output`, `cache_read_input_tokens`, `cache_creation_input_tokens`) and `prompt`
  (a `miadi-prompt:` address). Each new field is optional, so a record written today stays valid.
  `readTrace` follows the cursor until every row of the trace is read, then keeps the last row of
  each id.
- **S2 The door.** A factory route takes `{ domain, record }` from an agent that presents its own
  factory identity (as Iggy does since jgwill/Miadi#1204), writes it through `LangfuseWriter`, reads
  it back and answers `{ address, observations, scores }`. The factory holds `<DOMAIN>_LANGFUSE_*`.
  It refuses text that holds a host path, a key prefix or a media file name, as R4 does.
- **S3 The session binding.** `sessionId` is the runtime's session id. Metadata carries the tmux
  address (`miadi-tmux://<account>@<host>:<session>`), the agent, the person who gave the
  instruction, the episode and the ceremony when there are ones.
- **S4 The adapters.** In `@miadi/llmops`: a Claude Code transcript, an `assembly.session-trace.v1`
  and a Hermes session each become a record. The origin prompt is stored as a prompt version in the
  domain's prompt management, and the root observation points at it (C6).
- **S5 The holding and the review.** After the write, the door posts the address to
  `/api/chronicle/episodes/{ref}/tracing` when the record names an episode. A person's score is a
  score-config (`miadi-score:`), kept apart from the agent's own.

- **S6 The ASGO flow is the trace's shape** (Gérico's steering, 2026-12-14). The session name is
  the key: trace id = first 32 hex of its sha256, Langfuse session id = the name. S1 to S11 of
  `ASGO-FLOW.md` are spans with `who`, `where`, `seen` and the binding identifiers. The work sits
  under S7, relays are events. Each host writes the spans it can see, under span ids derived from
  the trace id, so Muse and eury fill one trace without coordinating. The origin prompt is cited
  by sha256 and stays verbatim on eury. Prototype: `tools/asgo-statements.py`.

- **S7 The agent's namespace** (Iggy's proposal, as William gave it to the Salix seat; already
  written by Salix as the skill `miadi-factory-portable-agent-context` 0.1.0). Beneath
  `/u/<tenant>/<agent>/` the Factory keeps `skills/<slug>`, `prompts/<slug>` and
  `embodiment/{SOUL,AGENTS,IDENTITY}.md`, each as an immutable revision with a Factory reference.
  `MEMORY.md` is never synced, searched, bundled, traced or put in a dataset by default. A session's
  origin prompt is `prompts/<session>` (Langfuse already accepts `/` in prompt names). Its root
  observation links that exact revision, which satisfies C6 and AC3. A second run of the same prompt
  is a new trace with `replayOf` pointing at the first. Factory references are the primary keys,
  never the provider's ids. Datasets start with evaluation. Training export needs examples cleared
  one by one.

## E — Exportation

| piece | lands in |
|---|---|
| S1 | `@miadi/tracing-langfuse` (minor version) |
| S4, a `llmops send` command | `@miadi/llmops` |
| S2 | a Miadi app route, next to `/api/chronicle/episodes/{ref}/tracing` |
| the agent's practice | a skill in `jgwill/dotagents` that calls the door instead of holding keys |

## Acceptance checks

- **AC1** The trace of this session, sent again through the door, shows the same observations as
  through the prototype, with no key on the sending seat.
- **AC2** A record with a host path in an input is refused, and nothing is written.
- **AC3** The root observation links a prompt version, and Langfuse shows the link.
- **AC4** An episode's `GET .../tracing` lists the address after the write.
- **AC5** Iggy and Sugi each send one trace of a day's work through the door.
- **AC6** The trace of this session reads back through `readTrace` as 95 observations, root
  included, after being sent twice.

## Open questions

Q1 to Q8 in `BRIEF-POUR-SUGI.md`, asked of Iggy through Sugi. Also: is the ASGO session trace a
projection of the seat events of jgwill/miadi-orchestration-kit#221, or the reverse (N1 of
`a4-asgo-flow-traceability-261212`).

## Kin

| relation | relative | what it asks of us |
|---|---|---|
| came from | William's instruction, 2026-12-14; Jerry's ASGO flow, 2026-12-12 | keep both intents in one door |
| we rely on | `@miadi/tracing-langfuse`, `@miadi/llmops`, `rispecs/langfuse-events` | change S1 there first, publish, then bump here |
| source of evidence | jgwill/miadi-orchestration-kit#221, `04-seat-events.spec.md` | seat and facilitator events are the evidence; `assembly.session-trace.v1` and this Langfuse trace are read-only projections of them, never a replacement event store (answers N1, pointed out by Salix 590) |
| walks beside | `rispecs/iggy-agent-session-access` | an agent's factory identity is how the door knows who sends |
| decides with | the Salix 590 seat and its skill `~gmusic/.hermes/skills/miadi/llmops/miadi-factory-portable-agent-context` | William asked Salix for the decision on the approach. This spec writes that decision down and does not make a second one |
| grounded by | `foundations/tracing-provider-vocabulary` | use its classes: a trace is a record, a prompt an instrument, a score an assessment |
