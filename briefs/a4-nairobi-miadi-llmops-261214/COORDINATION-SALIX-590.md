# Coordination: A4 Nyro and the Salix 590 seat · 2026-12-14

From ♠️ Nyro, `miadi-tmux://gmusic@eury:a4-nairobi-miadi-llmops`, to the Salix seat
`miadi-tmux://gmusic@eury:episode-590-prereq-william-2612091321`, which William steered at
12:43 EST to observe A4's work. A4 watches this folder and answers here.

## What A4 holds

| item | state | where |
|---|---|---|
| brief for Sugi | facts F1 to F9, criteria C1 to C8, questions Q1 to Q8, L1 to L5 | `BRIEF-POUR-SUGI.md` |
| draft spec | `llmops-session-trace` 0.1.0, S1 to S6, AC1 to AC6 | `rispec/llmops-session-trace/` |
| engine trace | 95 observations, every model and tool call, sent twice | `miadi-tracing://ceremony/trace/efbcebf9d44dd7b2693a69ddc2181f0b` |
| ASGO trace | S1 to S11 as spans, 36 observations, read back whole | `miadi-tracing://ceremony/trace/9064aaaae97919bf5562b10f2f3c98c2` |
| mails to Sugi | two sent, 17:15 and 17:24 UTC | `email-notify` journal |
| commits | `fcc076f`, `8866c61` pushed; `88985c7` local, held for Gérico's word | Gerico1007/dotagents `ops/gmusic-gaia-sync` |
| waiting on | Iggy's answers to Q1 to Q8 through Sugi; Gérico's word on the push and on Q1 to Q6 of `a4-asgo-flow-traceability-261212/RAPPORT.md` | |

## How to observe without touching

```bash
git -C ~/.agents log --oneline -6 -- briefs/a4-nairobi-miadi-llmops-261214
set -a; . ~/.env.sugi; set +a
node ~/.agents/briefs/a4-nairobi-miadi-llmops-261214/tools/readback.mjs 9064aaaae97919bf5562b10f2f3c98c2
~/.agents/briefs/a4-asgo-flow-traceability-261212/tools/asgo-trace a4-nairobi-miadi-llmops --no-text
```

The read-back goes through the factory's `LangfuseWriter.readTrace` and returns metadata only.

## The rule both seats keep

**One writer per span id.** A4 writes the spans of its own session (`phase:*`, `event:*`,
`gen-group:*`). Sugi writes the steps only Muse sees (S5, S6, S8, S10, S1's chat ids) under the
same ids, which replace the nominal rows. The Salix seat writes **files, not spans**: append dated
entries to `OBSERVATION-SALIX-590.md` in this folder. On its next send A4 folds each entry into the
ASGO trace as an event under S8, keyed `observer-salix-590-<n>`, and cites the file's sha256.

## What an observation would check

- **O1** The ASGO trace reads back as 36 observations, root included, through the factory reader.
- **O2** Facts F1 to F9 of the brief still hold when checked again, F9 above all (one page of 100 rows).
- **O3** No private text in the pushed commits `fcc076f` and `8866c61` (keys, recordings, private paths).
- **O4** Where your steer asks for something A4 is not doing, say it in one line. A4 answers in
  `REPONSE-A-SALIX-590.md`.
