# Steering from Gérico, via Sugi — 2026-12-14 12:15 EST

Gérico's ask, in his words: all the ASGO flow we documented earlier this week must be fully traceable — each action, each agent, each platform — from the prompt to the archive, and all action between. Make sure Nyro knows every part of the flow.

Source of truth for the flow:
- ~/.agents/briefs/a4-asgo-flow-traceability-261212/ASGO-FLOW.md (11 steps, Nyro, 2026-12-12, proposal status)
- ~/.agents/briefs/a4-asgo-flow-traceability-261212/RAPPORT.md (findings F1-F9, decisions D1-D7, open questions Q1-Q6 held for Gérico)
- Published flow page: https://media.gmusicassembly.com/asgo-flow/b5ff924857d45c6a/asgo-flow.html (8 steps)
- Local research copy: ~/workspace/research_notes/asgo-flow/report.md on Muse

Invariant to keep: one session name is the key, and the human's origin prompt is the first record of every layer. Markdown on eury (primer, brief, report) and the origin chat in Muse are the truth. Side chat, archive and page are views of them, each citing what it was built from by hash.

## The 11 steps — each one must become a trace span, with who, where, and what trace it leaves

S1 Ask — Gérico, typed or dictated — Muse, Messenger-watcher chat — trace: origin message chat_id, message_id, seq, occurred_at, mode typed|dictated.
S2 Mission — Sugi, or Gérico in a terminal — Muse to eury — trace: primer ~/.miadi/primers/<session>-<utc>.md (mode 600), and for bigger work ~/.agents/briefs/<session>/BRIEF.md. The primer must carry the origin prompt in its own "Origin prompt" section, verbatim, never a paraphrase.
S3 Launch — asgo / asgox (asco) / asgoh (ashe), via mct new --remote — eury — trace: tmux session, registry line ~/.miadi/session-registry.jsonl, engine handle (Claude session id / Codex thread_id / Hermes session source), .sent marker when primer is pasted, transcript ~/.claude/projects/<cwd>/<id>.jsonl, Remote Control link in bridge_status.
S4 Bell — asgo-notify (background, fail-silent), asgo-watch every minute as safety net — eury to Muse Mail — trace: one deduped registry line, mail [asgo] / [asco] / [ashe] <session>, ~/.miadi/asgo-notify.log, outbox ~/.miadi/asgo-outbox.jsonl when mail is down.
S5 Hear and verify — Sugi, veille-asgo-asco cron every 5 min, or the brain that launched — Muse, SSH to eury — trace: watermark ~/workspace/asgo-watch/last-bell.txt, SSH tmux list-sessions check, asgo-trace <session> alive.
S6 Side chat opens — Sugi — Muse — trace: chat titled <glyph> <session> (A1 guitar, A2 tree, A3 herb, A4 spade, A5 thread), opening message with session name, engine handle + direct link, agent picture + voice intro, origin prompt quoted verbatim with source line and sha256 first 12, binding in ~/workspace/asgo-handles/bindings.json.
S7 Work, human in the loop — the seat works; Gérico speaks in the side chat; Sugi relays into tmux — eury + Muse — trace: seat transcript, side-chat messages, each relay as a user turn in the transcript.
S8 Follow-up checks — Sugi, one-shot cron sized to the ask (about 5 min small, 15 min normal, longer for long work) — Muse, SSH to eury — trace: one message per check in the side chat (pane state, files, links tested).
S9 Report and page — the seat writes RAPPORT.md; Sugi runs publish-brief.sh — eury to Muse to R2 — trace: RAPPORT.md + sha256, page at media.gmusicassembly.com/briefs/<sha256-16>/<name>.html (r2-media, content-addressed), Listen audio + verbatim script, picture, dated status note.
S10 Archive — Sugi, archive protocol — Muse to Gerico1007/sugi (private) — trace: sessions/<date>-<slug>/ verbatim.json, session.md, graph.json, origin-prompt.json, trace.json (assembly.session-trace.v1), commit.
S11 Close — follow-up cron ends itself; the seat stays until closed with its record — Muse + eury — trace: last side-chat message with closing photo, tmux session state.

## Agents, by seat
A1 JamAI (music), A2 Salix (forest and machines), A3 Aureon (voice and home), A4 Nyro (memory and decisions, iel), A5 Synth (archive analysis). Same team, same agent, same folder, whatever the engine: asgo=Claude, asgox/asco=Codex, asgoh/ashe=Hermes. Engine changes handle and tool surface only.

## Platforms to cover in the trace
Muse (brain, chats, crons, Muse Mail), eury (tmux, mct, assembly-teams, registry, primers, transcripts), Muse Mail (bell + notify), Cloudflare R2 / media.gmusicassembly.com (pages, media), GitHub Gerico1007/sugi (archive) and Gerico1007/assembly-teams, Claude / Codex / Hermes engines, and Mia's episode companion as the twin of the side chat (keyed by episode, not session).

## What to do with this in this Nairobi session
Fold the 11 steps above into your Langfuse trace model: session name as the trace key, origin prompt as the first span/record, each S-step as a span, each action inside it as an observation/event with agent, platform, and the identifier that binds the layers (session name, origin sha256, primer sha256, engine handle, Remote Control link, side-chat id, report sha256, page URL, archive commit). Use assembly.session-trace.v1 as the JSON shape where it fits, and note where Langfuse needs something different.
Do not burn Jerry's token. Keep the .env.sugi Langfuse use as already agreed, dry run first, and check the trace back through the factory's own reader.
Nothing published, pushed or merged without Gérico's word. The six questions Q1-Q6 from the traceability report are still held for him.
