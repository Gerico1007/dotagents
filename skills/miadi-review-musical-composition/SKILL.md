---
name: miadi-review-musical-composition
description: Use when preparing a Miadi review of an authorized score, a JamAI render, or a reproducible instrument. Determine provenance and permitted uses before opening media; stage the review locally before any service write.
version: 0.1.0
---

# Miadi review of a musical composition

This extends Mia's Episode 590 stub for Jerry's review. It adds a local review method, not a new deployed Review Service kind. Start from a composition reference and the smallest evidence that can answer the review question.

## 1. Classify before reading

- `source_take`: the original capture, private by default. No playback, extraction, transcription, embedding, replication, upload, training or human access for restricted takes. Keep custody in place. A composition can be reviewed without its take.
- `rendered_song`: bind the output to a trusted JamAI job/output manifest and an exact artifact ID. Treat it as private until an explicit grant covers the intended listeners and use. Rendered does not mean released; a render may contain source audio.
- `score_or_patch`: review notes, timing, instrumentation and transformation separately from audible identity. A score or patch can also be restricted.
- `unknown`: no playback or sharing until provenance and permission are resolved. Filenames, extensions, resemblance and duration do not establish origin or permission.

A protected local reviewer may emit only approved role/status fields from an authorized manifest: `role`, `evidence_basis`, `confidence`, `allowed_use`. Never include raw paths, filenames, lyrics, audio or voice-derived identifiers in provider context, traces, handoffs or reviews. Never expand permissions to make an inconclusive review pass.

## 2. Choose the review

1. **Recording / rendered song.** Examine the producer receipt, local job graph, schema, versions and transform order first. Keep separate hypotheses: conventional vocal DSP/mixing, sample reuse, singing voice conversion, and voice-conditioned generation. A report of hearing one's voice is evidence of perception, not of the engine used. Reproduce suspected stages with synthetic fixtures before using any separately authorized input. Mark each claim as observed, inferred, or unknown. List listening candidates only from explicit output grants.
2. **Score / instrument.** Review form, timing, articulation, timbre and suitability for the intended scene. Define a replay packet with score or control input, engine and patch versions, sample rights and locations by reference, seed, sample rate, tempo, event ordering, export settings, and expected output. Test byte equality for a pinned deterministic baseline where possible; otherwise state measurable timing/timbre tolerances and report reproducibility as bounded, not exact. Use a synthetic fixture for shared tests.

## 3. Review packet and route

Record: reference; review question; evidence and gaps; artistic finding; technical finding; repeatability test and actual result; permission scope; one next decision and its owner. Keep a private packet for local-only work and a separate, explicitly releasable summary. One useful field vocabulary is vocal production and electroacoustic composition for the musical practice; audio DSP, singing voice conversion, singing synthesis and music information retrieval for competing technical explanations.

Where the owner has authorized a service write, use `miadi-review` for the existing create/import/version flow, then `miadi-review-academic-fields` and `miadi-review-internal-usage` for approved grounding and factory relations. Link by non-sensitive reference rather than attaching source media. If the routing kind or fields do not yet exist, keep the packet local and propose a v0 prompt through Miadi; do not claim the route exists or force a video field to carry a recording. A screenwalk requires a producer completion receipt, explicit publication scope, and an idempotent trigger before automatic routing.

## Rights decision

Separate the code/patch license, rights in sample/voice assets, and release terms for renders. Default sacred material to keeper-controlled, purpose-specific access: no redistribution, model training, or transfer by default. Record affirmative grants per artifact, audience, use and term. Define withdrawal for future use and do not promise recall of exported copies. Publish a synthetic reference patch only when its own dependencies are cleared.

## Exit checks

- An unknown or restricted source cannot appear on a human-listening list.
- A synthetic input exercises provenance, denied access, and at least one replay check.
- No audio is required to create the initial review packet.
- Any released summary contains only fields and links expressly cleared for that audience.
