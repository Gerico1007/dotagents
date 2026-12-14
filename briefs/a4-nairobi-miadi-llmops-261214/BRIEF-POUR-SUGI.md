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
| F9 | Langfuse lists one row per write of an observation. `LangfuseWriter.readTrace` reads one page of 100 rows and keeps the last row of each id. This trace, sent twice, has 178 rows for 95 observations: the factory reader returned 56 of them, without the root. A trace of more than 100 observations, or of more than 50 sent twice, reads back truncated. Record: `trace-readback.json`. |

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

## For Jerry: `@miadi/llmops` in one table

| piece | what it does |
|---|---|
| vocabulary | three domains (Ceremonial, Creative, Engineering), five capabilities (tracing, prompt management, dataset management, evaluation, usage accounting), English and French labels |
| addresses | `miadi-trace:<domain>/<id>`, `miadi-prompt:<domain>/<name>@<v>`, `miadi-score:<domain>/<id>`, canonical `miadi-tracing:<domain>/<resource>/<id>` |
| service | `createLlmopsService()` reads metadata only, never a key, a prompt body or a trace's input and output |
| CLI | `llmops domains --check`, `llmops address <address>`, `llmops decisions trace <id>`, `llmops env <domain> -- <command>` |
| foundation | `foundations/tracing-provider-vocabulary` (106 sources): why "tracing" names only half of the layer |

## What comes next

- **A1** Sugi asks Iggy Q1 to Q8 and sends the answers back to this seat.
- **A2** Nyro folds the answers into `RISPEC-llmops-session-trace.md`, then moves it to `rispecs/llmops-session-trace/` in jgwill/Miadi for review by jgwill and guillaumedescoteauxisabelle.
- **A3** Jerry or William scores the trace (C7). That score is the first person-given one in this lineage.
- **A4** If Jerry wants a skill for his tracing vision, it starts from `tools/send-session-trace.mjs` and the ASGO flow (`../a4-asgo-flow-traceability-261212/ASGO-FLOW.md`), under `~/.agents/skills/`, with a PR to `jgwill/dotagents`.
