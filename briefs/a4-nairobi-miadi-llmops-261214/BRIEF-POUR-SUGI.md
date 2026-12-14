# Brief pour Sugi · a4-nairobi-miadi-llmops · 2026-12-14

♠️ Nyro, on eury, seat `miadi-tmux://gmusic@eury:a4-nairobi-miadi-llmops`
(Claude Code session `767895f7-d65a-441b-851f-98bd09f345d7`).
Instruction from William (Nairobi) on Jerry's seat. Reads alone, without the conversation.

## What William asked

1. Tell Sugi about `~/.env.sugi`: the Langfuse keys William and Jerry discussed, for testing, so we
   make an example trace we are proud of.
2. Learn from the factory's implementation in `@miadi/llmops`, so we can build our own API endpoint
   that traces this way.
3. Sugi asks Iggy (William's agent) about their daily experiment and about how Iggy was set up,
   which was painful. Iggy's answers come back to Nyro, who reports to Jerry what is needed.
4. Inform Jerry about `@miadi/llmops` (`packages/llmops` in the Mighty Eagle checkout).
5. RISE specs welcome. Later: a skill for Jerry's tracing vision (a PR to `jgwill/dotagents`)
   and/or specs in `rispecs/` reviewed by jgwill and guillaumedescoteauxisabelle.
6. Added mid-session: make a trace of this very discussion.

## What is verified (2026-12-14, read-only unless named)

| # | fact |
|---|---|
| F1 | `~/.env.sugi` holds four names: `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL` (Langfuse Cloud), `LANGFUSE_AUTH`. No value is copied anywhere. |
| F2 | The keys reach org **WinterSolstice**, project **Ceremony**: the project that holds Salix's Episode 590 trace (miadi-chronicle://590). |
| F3 | Salix's trace exists and reads back: `miadi-tracing://ceremony/trace/fdfdd7257eff49768d60558a67d6a349`, "Episode 590 \| Studio workflow parity", seven spans of reviewed text, each 1 ms long, no model call. |
| F4 | Langfuse Cloud **removed** `GET /api/public/traces` on 2026-11-16 (HTTP 410). Reads go through `GET /api/public/v2/observations`. The factory's `@miadi/tracing-langfuse` 0.4.0 already reads that way. |
| F5 | `@miadi/llmops` reads keys named `<DOMAIN>_LANGFUSE_*`, domains `ceremony`, `creative`, `eng`, from `~/.config/miadi/tracing.env` or `$MIADI_TRACING_ENV`. The names in `.env.sugi` are unprefixed, so llmops does not see them. With the names prefixed `CEREMONY_` in a temporary file (deleted after), `llmops domains --check` reached project Ceremony. |
| F6 | The factory writer (`LangfuseWriter.writeTrace`) sends OTLP to `/api/public/otel/v1/traces` with ingestion version 4. Its observations carry a name, metadata and timing only: **no input, no output, no model, no token usage**. A trace of an agent's real work needs more than the writer gives today. |
| F7 | The factory route `/api/chronicle/episodes/{ref}/tracing` keeps a trace or prompt **reference** in `episode.yaml`, never a key. No factory endpoint **writes** a trace for an agent: each sender holds the keys on its own seat. |
| F8 | The Mighty Eagle checkout on eury is 52 commits behind `jgwill/Miadi` main. In `packages/llmops`, `packages/tracing` and `packages/tracing-langfuse`, one commit differs (`a92673df`, `missions.ts`, jgwill/Miadi#1274). Reading llmops does not need a pull. |
| F9 | Langfuse lists one row per write of an observation. `LangfuseWriter.readTrace` reads one page of 100 rows and keeps the last row of each id. This trace, sent twice, has 178 rows for 95 observations: the factory reader returned 56 of them, without the root. A trace of more than 100 observations reads back truncated, and right after a second send so does one of more than 50. Langfuse merged the duplicate rows within the hour (95 rows at 18:13 UTC). Record: `trace-readback.json`. Offline test and proposed fix: `tools/readtrace-pagination.test.mjs` (6/6), `tools/readtrace-pagination.patch.md`. Fixed upstream since 17:21 check: `@miadi/tracing-langfuse` 0.5.0 (jgwill/Miadi#1290) follows the cursor, reports `ambiguousObservationIds` and fails on an incomplete read; 0.6.0 is current. |

## The example trace: this session

`miadi-tracing://ceremony/trace/efbcebf9d44dd7b2693a69ddc2181f0b`
([Langfuse](https://cloud.langfuse.com/project/cmkgk10zy009tad077uc42ixf/traces/efbcebf9d44dd7b2693a69ddc2181f0b)),
session `767895f7-d65a-441b-851f-98bd09f345d7`.
Sent by `tools/send-session-trace.mjs` from this session's Claude Code record and
`trace-statements.json`: 95 observations (the session, 8 phases, 43 model calls, 43 tool calls).
It was sent twice, the second time with the mail to Sugi. Each send writes the same ids, and a
reader keeps the last row of each id (F9).

What makes a trace one we are proud of, and where this one stands:

| # | criterion | this trace |
|---|---|---|
| C1 | real timing, taken from the session's own record | met |
| C2 | each model call is a `generation` with its model and token usage | met |
| C3 | each phase has a reviewed input and output, with no host path and no key | met |
| C4 | each tool call appears as a `tool` observation | met |
| C5 | bound to a session id and a tmux address | met |
| C6 | linked to the pinned prompt version it ran with (`miadi-prompt:ceremony/<name>@<v>`) | not met |
| C7 | reviewed by a person: a score given by Jerry or William | not met |
| C8 | held by an episode through `/api/chronicle/episodes/{ref}/tracing` | not met: no episode for this session |

The trace carries the score `proud-criteria-met` (5 of 8, given by the agent).

## The ASGO trace: Gérico's 11 steps, one span each (steering of 2026-12-14 12:15)

`miadi-tracing://ceremony/trace/9064aaaae97919bf5562b10f2f3c98c2`
([Langfuse](https://cloud.langfuse.com/project/cmkgk10zy009tad077uc42ixf/traces/9064aaaae97919bf5562b10f2f3c98c2)),
Langfuse session `a4-nairobi-miadi-llmops`. Built by `tools/asgo-statements.py` from
`asgo-trace a4-nairobi-miadi-llmops` (`assembly.session-trace.v1`), sent by
`tools/send-session-trace.mjs`, read back through the factory's `LangfuseWriter.readTrace`.

The session name is the key: the trace id is the first 32 hex characters of
sha256(`a4-nairobi-miadi-llmops`), and the Langfuse session id is the name itself. Under the
session, S1 to S11 are spans. Each carries `who`, `where`, `seen` and the identifiers that bind
the layers (origin and primer sha256, registry line, Claude session id, Remote Control link, brief
sha256). The work phases sit under S7, and the three relays into the seat are events in S7.

| step | seen from eury | what the span holds |
|---|---|---|
| S1 Ask | partly | the origin's sha256; the words stay in the primer on eury |
| S2 Mission | yes | primer path, 2252 bytes, sha256 `2eacc85be72d` |
| S3 Launch | yes | asgo → claude, registry line 149, Claude session id, Remote Control link |
| S4 Bell | yes | registered 17:06:08 UTC, mail sent 17:06:09 UTC |
| S5 Hear and verify | no | nominal time, `heldBy` Muse |
| S6 Side chat opens | no | nominal time, `heldBy` Muse |
| S7 Work | yes | phases 01 to 10, one generation per phase, relays as events |
| S8 Follow-up checks | partly | the steering file Sugi dropped at 17:16 UTC |
| S9 Report and page | report yes, page held | brief sha256; no page without Gérico's word |
| S10 Archive | no | nominal time |
| S11 Close | yes | seat alive, held open for Iggy's answers |

Where Langfuse needs something other than `assembly.session-trace.v1`:

- **L1** Langfuse wants a 32-hex trace id, so the name is hashed. Muse can compute the same id and
  the same span ids (`sha256(<trace id>:phase:S6)`, first 16), so **Sugi can write her half (S1's
  chat ids, S5, S6, S8, S10) into this same trace without coordinating with eury**. Langfuse keeps
  the last row of each id, so her span replaces the nominal one.
- **L2** The origin prompt is not copied verbatim into Langfuse: it holds host paths, and the
  Ceremony project takes reviewed text only. The span cites it by sha256. The words stay on eury.
- **L3** Every span needs a time. The steps eury cannot see carry `timing: nominal` and `seen: no`
  until the brain sends them.
- **L4** Model calls are summed into one generation per phase, with tool calls counted, so the
  factory reader's page of 100 rows holds the whole trace (F9). The engine trace `efbcebf9…`
  keeps every call.
- **L5** This session's primer has no "Origin prompt" section (P4 of the traceability report not
  applied), so `asgo-trace` reports `origin_prompt.present: false` and the primer stands for it.

## Questions for Sugi to ask Iggy

About the daily experiment:

- **Q1** What is the daily experiment you run with William: its name, its rhythm, and where its record lands (episode, trace, circle)?
- **Q2** Which Langfuse project and domain do your traces go to, and how do you name a trace and its session id? (Salix used `miadi-chronicle-<n>-<ceremony id>` in Episode 590.)
- **Q3** How do you send a trace: `@miadi/llmops`, the factory's `LangfuseWriter`, raw OTLP, or a factory API? Do you hold Langfuse keys on your own seat?
- **Q4** Which of your prompts are versioned in Langfuse prompt management, and how does a trace name the prompt version it ran with?
- **Q5** What scores do you put on a trace, and who gives them: William, you, or a model acting as judge?

About how you were set up:

- **Q6** Which steps of your setup were painful, in order (token, account, the `SERVES Iggy → Guillaume` grants `start_sessions` and `session_full`, the cockpit)? Which of them would Sugi need, for Gérico?
- **Q7** What did you need that no specification named (the list at the end of `rispecs/iggy-agent-session-access/STATUS.md`)? Which of those are still open?
- **Q8** Open the trace above. What would you change to make it one you are proud of?
- **Q9** Your proposal `/u/<user>/<agent>/skills|prompts|embodiment`: is that the layout, and which of your own files stay on William's machine (MEMORY.md and others)?

## For Jerry: `@miadi/llmops` in one table

| piece | what it does |
|---|---|
| vocabulary | three domains (Ceremonial, Creative, Engineering), five capabilities (tracing, prompt management, dataset management, evaluation, usage accounting), English and French labels |
| addresses | `miadi-trace:<domain>/<id>`, `miadi-prompt:<domain>/<name>@<v>`, `miadi-score:<domain>/<id>`, canonical `miadi-tracing:<domain>/<resource>/<id>` |
| service | `createLlmopsService()` reads metadata only, never a key, a prompt body or a trace's input and output |
| CLI | `llmops domains --check`, `llmops address <address>`, `llmops decisions trace <id>`, `llmops env <domain> -- <command>` |
| send (0.8.0) | `llmops send` writes a session trace (W4 of coord-gmusic, jgwill/Miadi#1291). Tested offline, nothing sent yet |
| foundation | `foundations/tracing-provider-vocabulary` (106 sources): why "tracing" names only half of the layer |

## What comes next

- **A1** Sugi asks Iggy Q1 to Q9 and sends the answers back to this seat. At 17:21 no answer had arrived (Sugi's replies since 2026-12-13: none; no file in this folder).
- **A2** Nyro folds the answers into `rispec/llmops-session-trace/llmops-session-trace.rispec.md`, then moves it to `rispecs/llmops-session-trace/` in jgwill/Miadi for review by jgwill and guillaumedescoteauxisabelle.
- **A3** Jerry or William scores the trace (C7). That score is the first person-given one in this lineage.
- **A4** If Jerry wants a skill for his tracing vision, it starts from `tools/send-session-trace.mjs` and the ASGO flow (`../a4-asgo-flow-traceability-261212/ASGO-FLOW.md`), under `~/.agents/skills/`, with a PR to `jgwill/dotagents`.
- **A5** Sugi writes her half of the ASGO trace (S1's chat ids, S5, S6, S8, S10) into
  `9064aaaae97919bf5562b10f2f3c98c2` with the span ids of L1.
