---
name: miadi-review-musical-composition
description: Use when reviewing an editable musical draft, checking how a take became music, or evaluating a responsive instrument and its reproducible render. Produce a local Miadi review draft with one decision, evidence, and a next musical action; synthetic examples need no recordings or service access.
argument-hint: "<composition-draft|take-to-music|instrument-replay> [approved artifact or fixture] [review question]"
metadata:
  version: "0.1.0"
---

# Miadi musical composition review

Review one creative decision at the moment it can still change the work. Produce a short Markdown draft; do not change the composition, instrument, or release state. Pick one mode per draft, even if the same composition is reviewed again in another mode.

## Before opening evidence

1. State the intended musical change and the question being decided. Identify the exact revision and approved audience. Prefer an original synthetic fixture when learning the method or testing integrations.
2. Choose the smallest explicitly allowed evidence for the mode. Unclear rights or audience means **stop before opening or sending**. Do not ingest raw or private takes, personal text, prompts, private filenames or paths, voice features or identifiers, or source hashes into this skill, fixtures, a shared report, telemetry, or a remote tool. An agent review is not permission for a human to listen, and a rendered result is not automatically shareable. Prefer local approved summaries and purpose-scoped references.
3. Label each assertion **observed**, **inferred**, or **not tested**. A file name, extension, similarity, or manifest field alone is not proof of source lineage or approval. Keep listening observations separate from measured signal or note facts. End with `continue`, `revise`, or `hold` for the stated musical decision, not a release authorization.

## Three review modes

### `composition-draft` — before arranging or rendering

- **Trigger:** An editable sketch or a new revision is ready for a musical choice: keep the motif, change the phrase, or test an arrangement.
- **Allowed input:** An approved score or note/event summary, intended effect, exact revision, and optional approved comparison. No recording required.
- **Review result:** Cite a bar, beat, or section and name what it does musically (contour, rhythm, harmony, dynamics, or form). Compare with the intention. Propose one reversible A/B edit and a criterion for keeping it. Do not claim to have heard a score that was only read.
- **Synthetic check:** In the four-bar fixture, locate the literal rhythmic/pitch return in bar 3 and compare the last notes of bars 2 and 4. A review should name the audible hypothesis, not merely list detected pitches.

### `take-to-music` — after capture or extraction, before the seed is reused

- **Trigger:** You need to judge what was retained, altered, or lost between an input take and an editable or rendered output.
- **Allowed input:** Synthetic input or a separately authorized minimized local comparison summary; a receipt naming source/output roles, method, version and parameters, with an approved event/duration summary. Use an explicitly cleared rendition only if listening is authorized. Do not request raw private takes to fill a missing receipt.
- **Review result:** Identify which route is evidenced: `notes-only` (e.g., pitch/timing to MIDI), `processed-signal` (e.g., audio effects), `model-conditioned`, or `unknown`. State one musically significant difference in timing, contour, dynamics or articulation and one next check. A notes-only link does not demonstrate reuse of the person's voice. If the receipt is missing, contradictory, or cannot establish the input used, report `unknown` and `hold` any attribution claim. Approval for play/share is a separate decision about an exact rendition and audience.
- **Synthetic check:** Compare the invented onsets to a fixed beat-grid revision; one late onset moves to the grid, notes remain unchanged, and the checked receipt identifies the note-quantization method. This supports a notes-only conclusion. Remove the source link and the conclusion must become `unknown`/`hold`.

### `instrument-replay` — when a preset or behavior is ready to try

- **Trigger:** A new instrument, preset, render recipe, or UI control is meant to respond to a performer or score and be tried again later.
- **Allowed input:** A synthetic or cleared score/event list, instrument and code version, declared input-to-sound rule, normalized parameters, and authorized asset identifiers/licenses if applicable. Use a replay receipt with the input revision, engine version, random seed when relevant, and comparison method. Include UI evidence only if actually exercised.
- **Review result:** Describe what the instrument does musically in response to one input or control change. Replay the same input/settings and change one control for contrast. Record the renderer, assets, versions, parameters, result and comparison (e.g., bit-identical PCM in a pinned stack, or note/timing tolerance when platforms differ). If a provider is nondeterministic, report measured variation, not exact replay. Separately report whether a user could choose the preset, trigger it, hear it, and reopen it in the UI; no UI test means `not tested`. Note unresolved rights without equating replayability with permission to use, redistribute or train.
- **Synthetic check:** Render the identical note events twice with the same original toy preset, then lower velocity. Equal PCM on replay and a lower peak with the changed control demonstrate repeatability and response only; neither proves the behavior of a different instrument or delivery in Studio.

## Write the local review

```markdown
# Musical review — <title and mode>
Question: <one musical decision>
Evidence: <approved revision/ref, observed limits>
Finding: <location, evidence class, musical consequence>
Result: <continue | revise | hold> — <reason>
Next: <one edit or repeatable check and the expected observation>
Audience: local draft; playback, sharing and service import not authorized by this review.
```

For an approved recording or render, record the evaluation method rather than quoting private content. Keep conclusions within the tested boundary. For terminology, use composition/analysis for form and harmony; music information retrieval for pitch and onset extraction; audio DSP for effects; singing-voice synthesis/conversion only when evidenced; computer music and instrument design for interactive behavior and replay.

## Use the existing Review Service, only when approved

This is the composition review method, not a new service or media-upload path. Default to a local draft. If the person approves the **exact sanitized Markdown** and its intended destination/audience, follow [`miadi-review`](../miadi-review/SKILL.md) for `import-markdown`. Do not upload a source recording or invent a URL, transcript, service review ID, or workflow kind. If the service cannot preserve the evidence distinction, note the format gap and keep the draft; do not edit or deploy the app from this skill. Once a review exists, academic grounding and internal relations belong to [`miadi-review-academic-fields`](../miadi-review-academic-fields/SKILL.md) and [`miadi-review-internal-usage`](../miadi-review-internal-usage/SKILL.md).

Start with the [worked synthetic review](examples/synthetic-review.md). It requires no credentials, network, media import, or UI changes.
