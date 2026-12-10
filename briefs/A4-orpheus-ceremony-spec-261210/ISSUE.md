## Context

On 2026-12-09 and 2026-12-10, on eury, Sugi (Gérico's agent on Muse) facilitated a circle around Jerry with two Assembly seats and brought a film change from his voice to a published video watched with William. What happened, in order:

- **2026-12-09, 23:26 to 23:27.** Four seats were launched with `asgo` around `~/studio-berceuse/README.md`: `A2-studio-archi-261209` (Salix), `A5-studio-companion-261209` (Synth), `A4-studio-film-room-261209` (Nyro), `A1-studio-music-desk-261209` (JamAI). Each launch wrote a line in `~/.miadi/session-registry.jsonl` and emailed its payload through `asgo-notify`.
- **23:29.** Two minutes after the A4 seat was registered, the payload had woken Sugi and she was speaking in the side chat « ♠️ A4-studio-film-room-261209 », cast with Nyro's persona.
- **2026-12-10, morning.** Jerry and William spoke to Sugi by voice in that side chat. Sugi turned each instruction into a brief typed into the tmux seats (film for Nyro, music for JamAI), with constraints: a copy, no publishing, a verification gate. She read their reports from the panes.
- She built a remote on Tilia (Jerry's phone, a Muse gadget since 2026-12-08), over USB with `adb reverse`: Play, Pause, Back-to-start for Kdenlive on eury, and a status label, one line per agent with its glyph. William asked that it be event-driven. A watcher samples the two seats every 20 s and writes an event only on a transition. Sugi writes the milestones.
- **10:35.** A Space explains the process beside the film. **10:54.** "r6 verified 26/26, opened for Jerry". **11:13.** The film is in the Space, to be played together. **11:15.** The Space player failed to load the video, so the 720p copy was published at https://gmusicassembly.com/dash/studio/presentations-r6.mp4. **11:27.** The link went to the development circle.
- **11:40.** William asked for this issue, a specification of the mechanic and a pull request, so he can understand it by reading it. At 11:43 he and Jerry added a gadget chapter (a session card on Tilia with facilitate and notify) and episode integration: every conversation between them gets an episode number automatically and every action carries it. Today belongs to Episode 259 (miadi-chronicle://259), together with Tilia's birth as a gadget over the weekend.

What was observed in code and records on eury, by the A4 seat `A4-orpheus-ceremony-spec-261210`:

- The launch and the announcement are code: Gerico1007/assembly-teams `shell/asgo.sh` and `bin/asgo-notify` at `f213dc2`, on `mct` (`@miadi/chronicle-tui` 0.28.0). The announcement's payload is eleven keys for a Claude seat. Its `remote_name` is empty on all 20 Claude registry lines that carry a session id: `asgo-notify` overwrites it with a thread id that `asgo` never passes.
- The in-session notice is code: `email-notify`, ten strict keys, types `done`, `release`, `alert`, replies read in IMAP read-only mode.
- The side chat and the relay are Sugi's practice. Nothing on eury records which side chat belongs to which seat. The Muse Linux Gadget SDK can post into a side chat by id (`musegadget send-user-msg --session-id`).
- Status is inferred from pane text. Events carry a clock time without a date and a display name instead of the seat. Every Claude seat already fires `UserPromptSubmit` and `Stop` hooks through `miadi-session-observability`.
- `mct` 0.28.0 opens four ceremony types (`talking_circle`, `opening`, `smudging`, `spirit_feeding`) and records a `closing`. None starts a seat. The four-seat night left no ceremony record.
- No payload or event carries an episode. Episode 259 is reserved for the work with Jerry, staged, and not minted.

Why the kit: assembly-teams runs on the kit's team schema and on `mct` (jgwill/miadi-orchestration-kit#213). The facilitated ceremony is a pattern any factory with a facilitator agent and team seats can run, and it walks beside the session-types draft (jgwill/miadi-orchestration-kit#175), whose open relation "a session has with a ceremony" it records, and beside the Orpheus episode companion proposal.

## Desired State

`rispecs/orpheus-facilitation-ceremony/` in this kit specifies the mechanic in RISE 2.5.1, with its drawings checked: the entities and their payloads, the seat and media-change machines, the two notify triggers, the event envelope seats write themselves, the ceremony types as eury holds them, the session card Jerry builds on Tilia, and the rule that gives every conversation its episode and every act its labels. William can read the mechanic there, and each owner can take up their part from it.

## Action Steps

- [ ] R: observations from code, registry, events and Sugi's archive, each with its source (`01-reverse-engineer.md`)
- [ ] I: desired outcome, tension, beloved qualities, the kin file
- [ ] S: `SPEC.md` and four parts (launch, notify and side chat; seat events; gadget; episode moment), with an ERD, two state machines, one sequence and the system file, `check_system` clean and the scenario replayed
- [ ] E: who takes up each part, a row in `rispecs/README.md`
- [ ] The pull request from `Gerico1007/miadi-orchestration-kit:feat/orpheus-facilitation-ceremony-261210`, not merged: Jerry decides
- [ ] After review, the parts proposed to their owners: assembly-teams (the `remote_name` fix, payload keys), `miadi-session-observability` (seat events from hooks), the Tilia card (Jerry)
- [ ] When Episode 259 is minted, its `rispecs:` entry names this folder

## Structural Tension

The mechanic ran because Sugi held its relations in her own thread: which side chat goes with which seat, which episode a voice instruction belongs to, when a result was verified. The factory records none of them, so the moment cannot be read, replayed or run again by another facilitator.

## Related

- jgwill/miadi-orchestration-kit#213 and jgwill/miadi-orchestration-kit#214: what the kit's teams receive from assembly-teams
- jgwill/miadi-orchestration-kit#175: session types, and the relation a session has with a ceremony (draft)
- jgwill/miadi-orchestration-kit#44: the atelier plugin, and the `orpheus-episode-companion` proposal on branch `claude/orpheus-companion-specs-g7tg4b`
- Gerico1007/assembly-teams at `f213dc2` (branch `1-ashe-manifest-foundation`): `asgo`, `asgo-notify`, `email-notify`
- Sugi's archive of the moment: Gerico1007/sugi `sessions/2026-12-09-studio-film-room-episode-moment/` (private)
- Episode 259, miadi-chronicle://259, staged as « a participant's experience of the Miadi Factory »
- Asked by William, relayed by Sugi for Jerry, 2026-12-10 11:40 and 11:43
