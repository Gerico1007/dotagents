---
name: miadi-review-musical-composition
description: "Stub, not ready for use. The musical composition review of the Miadi review process, prepared in Episode 590 (miadi-chronicle://590) and developed by Jerry (Gerico1007) with Guillaume and Mia. Load it only to work on the skill itself."
---

# Miadi review of a musical composition (Jerry’s design stub)

Status: stub, written 2026-12-06 by Mia, Episode 590's companion, at Guillaume's word (take 261206065321). It holds the intention and what exists to build on. The skill itself is Jerry's to make, with Guillaume and Mia.

## Intention

A musical composition gets a Miadi review, made through the Miadi Review Service as it is, the way the three review skills beside this one review a video. The first work it serves: a few reviews of the compositions Guillaume made in recent months.

Use this skill directory as the canonical starting point for Jerry’s design and its eventual handoff to Mighty Eagle. If Jerry has already written or prototyped parts elsewhere, link those sources here and record which decisions carry forward rather than starting over. The app stays in Miadi; this directory holds the review method and pointers to its evidence, examples and integration work.

## What it builds on

- `miadi-review` (step 1) creates, imports and versions a review in the service. A composition's review is created through it.
- `miadi-review-academic-fields` (step 2) and `miadi-review-internal-usage` (step 3) ground a published review and relate it to the factory's teams and packages.
- [Episode 590 ceremony](https://miadi.sanctuaireagentique.com/ceremony/bd6e6b2c-a3d3-466a-bdd4-50aa93f8264a), `branch-options.md`: the suggested first example is one invented score, reviewed locally, with one musical observation, a replay result, and a gap in the review format. It needs no private recording or service change.
- [Earlier workflow draft](https://github.com/Gerico1007/dotagents/commit/c71eec792aec1378f60a4bcec7e4ed0b58eca2a0): optional reference material, not Jerry’s approved design.
- [Review Service app](https://github.com/jgwill/Miadi/tree/main/packages/review-service/app) (`/usr/local/src/mightyeagle/packages/review-service/app` on Eury), its [integration instructions](https://github.com/jgwill/Miadi/blob/main/packages/review-service/AGENTS.md), and the [Factory workflow router](https://github.com/jgwill/Miadi/blob/main/lib/factory-review-workflow.ts) define the integration surface. If the worked example calls for app changes, link Guillaume’s v0 prompt under `packages/review-service/prompts/` here; do not edit or deploy the imported app from this skill.

## Open, to be settled with Jerry

- **Jerry’s vision:** add it here or link the existing source and say what to carry forward. Leave this a stub until Jerry has shaped the method.
- What a musical composition review reads: a recording, a score, the takes of a session, a screenwalk of the composing.
- Which fields it writes, and which academic fields ground it.
- Which of Guillaume's compositions come first.
- Its workflow in the factory, and which seat runs it.
