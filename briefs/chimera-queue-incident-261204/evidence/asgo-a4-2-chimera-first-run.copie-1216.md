# A4-2: Jerry's first Chimera mission on Eury

Written by the session the mission is about: tmux `A4-2` on eury (miadi-tmux://gmusic@eury:A4-2), Claude Code session `7803cf37-c168-4cb2-bc9f-b55c20214732`, 2026-12-04, 17:08Z to 17:16Z.
Mission: `run_request:481f0f86-551c-4c35-97fc-23ec383f33ce`, version 2 (`sha256:edeeca540d514f8352d4a675ae26c156f6a946b1419e22a7aa682f0a88ab26fe`).
Brief read: `/srv/assembly/factory/briefs/brief-261204-752cd0c40271b444.md`.

Nothing was launched, configured or committed for this report. The only file written is this one.
The incident seat `A4-chimera-queue-incident-261204` had already repaired the queue and written
`~/.agents/briefs/chimera-queue-incident-261204/RAPPORT-POUR-MIA-IGGY.md` (17:09Z). This report cites it
and adds what it did not cover: the MCT reading, the registry and watcher behaviour, the ownership of each issue.

## In short

Chimera opened `A4-2` as a plain Claude Code session that only carries the name. It is not the A4 seat
that `asgo A4 2` opens:

- no A4 persona (`--agent nyro` absent),
- wrong folder (`/srv/assembly/factory` instead of `~/.agents/briefs`),
- no team tag (`@miadi-team` absent, binding line `team: unassigned`),
- no registry line in `~/.miadi/session-registry.jsonl` and no email.

The brief itself was delivered correctly, once, and Remote Control works.
The cause is in Chimera's runner (`@miadi/factory-runner` 0.1.6), which does not know teams and does not call MCT.
No MCT defect caused this. Two assembly-teams defects make the gap invisible: the watcher misses `A4-2`, and the registry blanks `remote_name`.

## Timeline (UTC, with eury local time EST)

| UTC | EST | event | evidence |
|---|---|---|---|
| 12-02 00:26 | 12-01 19:26 | earlier records `run_request:37c3b110…` (to `t8-2612011841`, pending) and `run_request:b939944c…` (blocked). Neither ran, so this mission is the first Chimera mission that reached a session | `~/connector-assembly/state/ledger.jsonl` |
| 16:30:31.664 | 11:30:31 | `run_request:481f0f86…` v1 created by gmusic (Jerry's label) through ChatGPT, `session: A4-2` | ledger |
| 16:32:32.055 | 11:32:32 | v2: refs and task changed ("Jerry identified assembly-teams as the ASGO repository") | ledger `revision` |
| 16:41:27.084 | 11:41:27 | approve via `card:ChatGPT` → `outcome: failed`, `EACCES: permission denied, mkdir '/srv/miadi/factory/queue'`, state `blocked`, 1 ms | journal `connector-assembly.service`, ledger `run_request:861982cf…` |
| 16:44:50 | 11:44:50 | approve replayed from the card → still `blocked` | journal `phase: replay` |
| 17:03:26 | 12:03:26 | `asgo` seat `A4-chimera-queue-incident-261204` opens, Claude session `83ca231a-ae05-4bff-bbc3-08943042a01b`, binding line `team A4 (declared)` | registry line 113, `terminal_bindings.jsonl` |
| 17:07:05 | 12:07:05 | `/srv/assembly/factory` created (`gmusic:bears 2770`) | `stat` birth time |
| 17:07:24 | 12:07:24 | connector restarted with `MIADI_FACTORY_DIR=/srv/assembly/factory`, `@miadi/connector 0.1.42` | journal |
| 17:07:38 | 12:07:38 | first runner pass (timer enabled), queue empty | journal `miadi-factory-runner.service` |
| 17:07:48.330 | 12:07:48 | `decision: rerun` via `nyro:chimera-queue-incident-261204`. Queue file written at .357, record `run_request:b2695354…` `in_progress`, `to: new:A4-2` | journal, ledger, `queue/delivered/` mtime |
| 17:07:56 | 12:07:56 | second runner pass, 18 s after the first, so started by hand rather than by the 5-minute timer. Brief written (.701), tmux session `A4-2` created in `/srv/assembly/factory` | journal, `briefs/` mtime, `tmux list-sessions` |
| 17:08:00 | 12:08:00 | `claude --model claude-opus-5-5 --remote-control A4-2` starts, pid 2113506 | `ps` |
| 17:08:02 | 12:08:02 | binding line `session.start`: name `factory-f4` (derived), `team: unassigned (no rule matched)`, episode `2026-06-28-episode-103-film-preprod-report-phase-2` (declared) | `/src/_sessiondata/data/terminal_bindings.jsonl` |
| 17:08:06.780 | 12:08:06 | delivered: pane `%106`, `enters: 1`, Remote Control active, bridge `session_01Mnuwajew7jhq5oydDqwctB`. Queue file moved to `queue/delivered/` | `/srv/assembly/factory/delivered.jsonl`, journal `QUEUE sent` |
| 17:08:55 | 12:08:55 | `asgo-watch` pass: no registry line for `A4-2`. The same holds for every pass since | `systemctl --user status asgo-watch`, registry |
| 17:09 | 12:09 | incident seat writes its report | file mtime |
| 17:12:51 | 12:12:51 | registry still has 0 lines for `A4-2` | `grep -c '"A4-2"'` |

## Session IDs

| what | id |
|---|---|
| A4-2, Claude Code session | `7803cf37-c168-4cb2-bc9f-b55c20214732` |
| A4-2, Remote Control bridge | `session_01Mnuwajew7jhq5oydDqwctB` (https://claude.ai/code/session_01Mnuwajew7jhq5oydDqwctB) |
| A4-2, tmux pane / process | `%106` / claude pid 2113506, shell 2112807 |
| incident seat `A4-chimera-queue-incident-261204` | `83ca231a-ae05-4bff-bbc3-08943042a01b` |
| mission record and its successors | `run_request:481f0f86-551c-4c35-97fc-23ec383f33ce` → `4ba89e79…` (v2) → `861982cf…` (blocked) → `b2695354-f0f3-4a1b-8941-a9038f4ef12b` (in progress) |
| delivery key | `752cd0c40271b444` |

## Is A4-2 the A4 seat?

`asgo A4 2` opens `A4-2`: asgo puts the team in front of a name that lacks it (`shell/asgo.sh:147-150`).
The README states that rule. No line in it literally says `asgo A4 2`, so the run request's wording is
an inference from the rule. What `asgo A4 2` would run, printed by MCT without running anything:

```
$ MIADI_DRAFT_SESSION_ID=00000000-0000-4000-8000-000000000000 MIADI_TEAMS_FILE=~/.config/assembly/teams.json \
  mct new --remote -d --launch "claude --agent nyro" --cwd /home/gmusic/.agents/briefs A4 A4-2 --dry-run
tmux new-session -d -s A4-2 -c /home/gmusic/.agents/briefs
tmux set-option -t =A4-2: @miadi-team A4
tmux respawn-pane -k -t =A4-2: -c /home/gmusic/.agents/briefs '/bin/bash -ic '\''claude --agent nyro -n A4-2 --remote-control A4-2 --session-id 00000000-0000-4000-8000-000000000000; exec /bin/bash -i'\'''
exit=0
```

After that, asgo calls `asgo-notify` (`shell/asgo.sh:168-170`), which appends the registry line and sends the email.

| point | `asgo A4 2` | A4-2 as Chimera opened it | verdict |
|---|---|---|---|
| persona | `claude --agent nyro` (`teams.json` A4 `agent: nyro`) | `claude --model claude-opus-5-5 --remote-control A4-2` | **no A4 persona** |
| folder | `/home/gmusic/.agents/briefs` (`teams.json` A4 `folders`) | `/srv/assembly/factory` (runner `defaultCwd`) | **wrong folder** |
| team tag | `@miadi-team A4` | none | **absent** |
| binding line | `team A4 (declared)`, name = session name | `team unassigned (no rule matched)`, name `factory-f4` | **unassigned** |
| session name in Claude | `-n A4-2` | none | absent |
| session id chosen before start | `--session-id <uuid>`, written to the registry | chosen by Claude Code, known after start from `~/.claude/sessions/<pid>.json` | different |
| registry `~/.miadi/session-registry.jsonl` | one line, `source: asgo` | none, and `asgo-watch` does not add one | **absent** |
| email (asgo-notify) | sent | not sent | absent |
| Remote Control | yes | yes | same |
| model | the host default | `claude-opus-5-5`, `source: configured_fallback`, `fallback_reasons: router_unconfigured` | Chimera chose it |

For comparison, two live asgo A4 seats on the same host, `A4-jamai-remote-mcp-261201` and
`A4-chimera-queue-incident-261204`, both run `claude --agent nyro -n <name> --remote-control <name>`
in `/home/gmusic/.agents/briefs` and carry `@miadi-team A4`.

## Brief intake and delivery

- The connector wrote one block `<input to="new:A4-2" status="send" type="connector-run" record=… version="2" provider="claude" model="claude-opus-5-5" model_source="configured_fallback">`. It has no `cwd`, `launcher` or team attribute.
- The runner kept the block's words in the brief file, typed one line asking the session to read it, saw the agent go busy (`enters: 1`), and recorded `sent: true`.
- This session read the brief whole as its first act. Intake is correct.
- The return path the brief names, `update_handoff` and `propose_session_completion` "through the connector", is not among this session's tools (F5).

## Findings and owners

Owners: **Chimera** is `@miadi/connector` 0.1.42 (local copy `~/connector-assembly`, `connector-assembly.service`) and `@miadi/factory-runner` 0.1.6 (`~/.npm-global`, `miadi-factory-runner.timer`), both from jgwill/Miadi. **assembly-teams** is Gerico1007/assembly-teams at `a63385b` plus uncommitted `ashe` work. **MCT** is `@miadi/chronicle-tui` 0.28.0.

### F1. Approval failed on another account's factory folder (Chimera deployment, repaired)

The connector unit named no `MIADI_FACTORY_DIR`, so it used the package default `/srv/miadi/factory`.
That folder is mia's (`mia:mia 0700`). The approve returned `failed` in 1 ms, and the replay stayed `blocked`.
The incident seat repaired it at 17:07Z. It reproduces on any host where the default folder belongs to another account.

### F2. No runner was installed on eury (Chimera deployment, repaired)

The incident seat installed `miadi-factory-runner.service` and `.timer` at 17:07Z. Without them, a writable queue would still have held the brief undelivered.

### F3. `new:<name>` opens a bare session with no team (Chimera, factory-runner)

`deliver.js` `openNew` calls `tmux new-session -d -s <name> -c <cwd>` (`tmux.js:18-19`), with `cwd` = the brief's `cwd` or `defaultCwd` (= the factory folder, `config.js:112`). It then types the launcher `claude` with `--remote-control <name>` and `--model` (`launchers.js:17`, `86-89`, `132-133`).
The runner never reads a team table, never sets `@miadi-team`, never passes `--agent`, `-n` or `--session-id`, and never calls `mct new`. The connector's run_request carries only `session: "A4-2"`, with no team or folder.
Reproduce: any connector run request whose session is `A<n>-…` opens outside its team.
The local checkout `/usr/local/src/mightyeagle` (`4bc200f2`, 2026-12-01) carries the same runner 0.1.6, and npm's latest is 0.1.6.

### F4. Mid-mission steering cannot reach A4-2 (Chimera deployment)

This repeats the incident seat's F5, and I verified it here. A4-2's environment has neither `MIADI_FACTORY_DIR` nor `MIADI_STEERING_DIR`. `/srv/assembly/factory/steering` does not exist, and the delivery line has no steering field. A steer would target mia's folder.
Chimera's `mission_status` for this record still reports `steerable: true`, `route: claude_hook_inbox`. It does not check that the inbox folder exists. It also reports `binding: receipt_only`: "Miadi's session registry knows the session but shows no live seat for it now".

### F5. The seat cannot return its result the way the brief asks (Chimera)

The brief tells the session to call `update_handoff` and `propose_session_completion` "through the connector". The runner launches the seat with no connector MCP server, so those tools are absent. The only route is the connector's own `/mcp` on `127.0.0.1:3338` with a Miadi person token used directly (`oauth.js` "terminal clients"). That route works only because this host keeps `MIADI_PERSON_TOKEN` in the environment.

### F6. `asgo-watch` cannot see a team seat opened by Chimera (assembly-teams)

The watcher registers only sessions tagged `@miadi-team` or named in `~/.miadi/primers/` (`bin/asgo-watch` docstring, `candidates()`). A4-2 has neither, so it has no registry line and no email, even though its name says A4.

### F7. The team table does not recognise the names asgo gives (assembly-teams)

Since `a63385b`, asgo names every seat `A<n>-…`. Yet `teams/teams.json` `name_patterns` are `^atelier-` (A1), `^forest-` (A2), `^voice-` (A3), `^nyro-` (A4), and `^A5-|^archive-` (A5). Only A5 matches its own prefix.
Separately, the binding line reads the kit's list (T1–T9) because `MIADI_TEAMS_FILE` is set only inside `asgo`'s call to `mct`. An undeclared `A4-2` therefore resolves to no team by any rule.

### F8. The registry blanks `remote_name` for Claude seats that carry a session id (assembly-teams)

`bin/asgo-notify` sets `payload["remote_name"] = args.thread_id` when `--claude-session-id` is given (line 276 at HEAD, 289-290 in the working tree). The value is empty for Claude.
Evidence: registry line 113 (`A4-chimera-queue-incident-261204`) has `"remote_name": ""`, while earlier asgo lines carry the session name. The line has been there since `2faa551` (2026-11-29). The "normal registry entry" is itself missing its Remote Control name today.

### F9. MCT does what A4-2 lacked, and Chimera does not use it (MCT, no defect reproduced)

`planNewSession` in `dist/teams.js` (0.28.0, lines 355-433) declares `@miadi-team` before the agent starts. It adds `-n`, `--remote-control`, `--model` and `--session-id`. The dry run above shows it producing the A4 seat.
One small gap: `mct new … A4-2 --dry-run` printed a plan and exited 0 while `A4-2` was live, and the plan's first command would fail. npm has 0.28.1, and assembly-teams pins 0.28.0 (`TESTED.md`). I did not compare 0.28.1.

### F10. Model and effort came from fallbacks (Chimera, informative)

The connector's model routing says `router_unconfigured` and picked `claude-opus-5-5` as `configured_fallback`. It routes no effort, so the seat runs at the host setting (`CLAUDE_EFFORT=xhigh` in its environment). This is not a defect. Without it, a reader cannot tell why this model was chosen.

## Deux portes, une clé (deux-portes-une-cle-261203)

Visible:
- the theme `~/.agents/briefs/decisions-morning-261203/deux-portes-une-cle.abc` (C: JamAI, 2026-12-03), in the A4 folder of the night seat, not an A1 folder,
- its publication `melody:deux-portes-une-cle-261203:4c6521a1df241f1a` at 2026-12-03T05:30:20Z in `~/.local/state/jamai/events/ledger.jsonl`, with the link https://gmusicassembly.com/jamai/melody/deux-portes-une-cle-261203.mp3,
- rows that cite it in `NIGHT-HANDOFF.md` (line 46) and in the notebook README.

Not visible: an A1/JamAI brief for it, an A1 tmux session, a registry line, or a Chimera record that names it. Observation stopped at the files above. Nothing was steered or edited.

## Missing evidence

- Who started the 17:07:56Z runner pass. It was not the timer, and the journal names no caller.
- Upstream jgwill/Miadi: `gh` and `ghm` both get 404, so jgwill/Miadi#815, #816 and the package sources upstream were not read. MCT and the runner were read from the installed packages and from `/usr/local/src/mightyeagle`.
- The incident seat's transcript was not read. Its report and `evidence/` folder were used.
- No email was expected for A4-2. The mailbox was not checked for the incident seat's email.
- Steering was not tested by sending a steer, because that would be an outward act.
- `git status` and `git diff` in the assembly-teams checkout may have refreshed `.git/index`'s stat cache. No content changed.

## Handoff and result

`mission_status` (read at 17:17Z) lists no handoff that names this record, so there is nothing to send to `update_handoff`. The result goes back through `propose_session_completion`, called on the local `/mcp` with the host's person token (F5).

## S6: which episode or issue holds this work

Reading does not settle it.
- The binding line's episode, `2026-06-28-episode-103-film-preprod-report-phase-2` (miadi-chronicle://103), comes from `MIADI_CHRONICLE_PROD_EPISODE`, set for every session on eury, so it does not name this mission.
- The brief's jgwill/Miadi#815 and #816 cover connector run requests in general and are unreadable from here.
- The closest issue is Gerico1007/assembly-teams#1. Its launch manifest "declares team, agent, workdir, provider/runner, model", which is the shape F3 lacks.
- A person names the holder.

## Focused fixes, by owner (none applied)

1. Chimera, runner: when a brief names a team (`team="A4"`) or the connector passes one, open the seat with `mct new <team> <name> --remote -d --launch <team agent> --cwd <team folder>` and a session id chosen first. The interim the incident seat proposed (`factory.json` launcher plus `cwd`) fixes persona and folder only. It leaves the tag, the binding line and the registry as they are now.
2. Chimera, connector: carry `team` (and optionally `cwd`) in the run_request body, so `A4-2` is more than a name.
3. Chimera, deployment: set `MIADI_FACTORY_DIR=/srv/assembly/factory` for gmusic's Claude sessions so steering reaches seats (incident action A4, left to Gérico).
4. Chimera: give launched seats the connector's tools, or a CLI, for `propose_session_completion` and `update_handoff`.
5. assembly-teams: add `^A<n>-` to each team's `name_patterns`. Let `asgo-watch` match those names as well as the tag.
6. assembly-teams: in `asgo-notify`, keep `remote_name = args.session` for Claude seats.
7. MCT: make `mct new --dry-run` say when the session name is already live.
