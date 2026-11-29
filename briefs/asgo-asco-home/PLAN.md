# The home of ASGO and ASCO: survey and plan

Session `A4-asgo-asco-home-261129` (Nyro, team A4), 2026-11-29. Mission primer:
`~/.miadi/primers/A4-asgo-asco-home-261129-20261129181023.md`.

Nothing was moved, no repo was created, `~/.bashrc` was not changed. Every
`mct new` below ran with `--dry-run`.

Codes used here: `F` findings, `M` MCT functions, `S` plan steps (not `A`,
which would collide with team ids A1 to A5), `R` risks, `D` decisions.

## 1. Where ASGO and ASCO live on eury today

None of it is in git. The only history is `.bak` files.

| piece | path | what it does |
|---|---|---|
| `asgo()` | `~/.bashrc` lines 195 to 293 | Claude seat. Maps team to agent and folder, prints the French help, runs `MIADI_TEAMS_FILE=~/.config/assembly/teams.json mct new --remote -d --launch "claude --agent $agent" --cwd "$dir" "$@"`, then `asgo-notify` in the background |
| `asco()` | `~/.bashrc` lines 295 to 356 | Codex thread. Maps team to folder, titles the thread `<team>X-<short>`, calls `asco-launch`, then `asgo-notify --tool codex` |
| `asco-launch` | `~/.local/bin/asco-launch` (Python, stdlib) | WebSocket JSON-RPC client of the Codex app-server daemon socket `~/.codex/app-server-control/app-server-control.sock`: `thread/start`, `thread/name/set`, `turn/start`, `thread/list` |
| `asgo-notify` | `~/.local/bin/asgo-notify` (Python) | appends one deduplicated line to `~/.miadi/session-registry.jsonl` and mails Sugi through msmtp, with an outbox when mail fails. Fail-silent |
| `asgo-watch` | `~/.local/bin/asgo-watch` (Python) and `~/.config/systemd/user/asgo-watch.{service,timer}` (every minute, active) | registers team sessions and Codex threads started outside asgo |
| team list | `~/.config/assembly/teams.json` (+ `teams.json.bak-roster-261125`) | the catalog mct reads: id, name, level, leads, folders, name patterns |
| team agents | `~/.claude/agents/{jamai,salix,aureon,nyro,synth}.md` (+ `.bak` files) | what `claude --agent <name>` loads |
| state | `~/.miadi/session-registry.jsonl` (91 lines: 83 watcher-seed, 4 asco, 3 asgo, 1 test), `asgo-outbox.jsonl` (empty), `asgo-notify.log`, `primers/`, `.asgo-watch-*-seeded` | runtime records |
| page | `~/salix/production/ngrok-mux/static/assembly-teams/index.html`, served at https://gmusicassembly.com/assembly-teams/ | the 2026-11-07 proposal |

The engine is `mct` from `@miadi/chronicle-tui` 0.28.0 (npm global), the same
version as its source in `/usr/local/src/mightyeagle/packages/chronicle-tui`
(last change `95d31b1d`, 2026-11-25). William's wrappers in
`/usr/local/src/mightyeagle/scripts/fn_miadi.sh` (`mctgo`, `mctgocm`, `mctsh`,
`mctshcm`, `mctdraft`) are already defined in Jerry's interactive shell, and
they set `MIADI_TEAM_LAUNCH=miadia2`, `MIADI_TEAM_LAUNCHES=claudeyolochronicle,claude`.

## 2. Findings

### F1. The team table is written five times

Team to agent to folder appears in the `asgo` case, the `asgo` help text, the
`asco` case, `TEAM_AGENT` in `asgo-watch`, and `teams.json` (folders only).
`asco` and `asgo-watch` also hard-code `[1-5]`. A sixth team means five edits.

### F2. `mct list` and `mct A1` show no team text

mct reads each team's text from a `README.md` beside `teams.json`, from its
`## A1 · …` section and its `- **Desired outcome**` line. `~/.config/assembly/`
has no README, so `mct list --json` gives `summary: null` for all five teams.

### F3. `asgo … --dry-run` registers and mails a session that never started

`asgo` passes every word to `mct new`. With `--dry-run`, mct prints the plan
and exits 0, and `asgo` then calls `asgo-notify`, which writes the registry
line and mails Sugi. Found by reading the code. Not run, because running it
would send the mail.

### F4. `--mission` is in the help and cannot run here

`miadi-run` is not installed on eury. The help says so.

### F5. mct ignores fields it does not know in `teams.json`

`parseTeams` keeps only id, name, level, leads, sessions, folders and
name_patterns. An `agent` field can be added to each team without changing
what mct does. This is what lets one file serve mct and the Assembly scripts.

## 3. MCT functions ASGO does not use yet

Source: `mct --help`, the package README, `dist/teams.js`, and
`fn_miadi.sh`. "passes" means the flag already reaches mct through `"$@"` but
the help does not name it.

| code | MCT function | what it gives | ASGO today |
|---|---|---|---|
| M1 | `--model <id>` | the model the seat starts on. Dry run shows `--model claude-opus-5-5` appended | passes, undocumented |
| M2 | `--env NAME=value` | a variable for the agent alone, unset when it exits | passes, undocumented |
| M3 | Code Mode: `--no-remote --env CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1`, the model asked at a terminal (`mctgo --code`, `mctgocm`) | a Code Mode seat. mct refuses Code Mode with Remote Control | passes only if Jerry types both `--no-remote` and the `--env` after the words (dry run checked), no model question, undocumented |
| M4 | `--no-launch` (`mctsh`, `mctshcm`) | a shell alone on the team, its team declared, the agent started by hand | not offered |
| M5 | `--prompt-file <file>` or `-` | the primer read from a brief file instead of typed words | passes, undocumented |
| M6 | `--dry-run` | the tmux commands, nothing run | passes, and triggers F3 |
| M7 | `--json` and `--expect <fingerprint>` | the plan and its fingerprint, then a start of that plan only, answering with the pane | not used |
| M8 | a session id chosen before the start (`MIADI_DRAFT_SESSION_ID`, passed as `--session-id`) | the registry could hold the Claude session id at launch, so `miadi-hooks-interpret digest <id>` works from it. Dry run shows `--session-id <uuid>` appended | not used: the registry keeps the name only |
| M9 | `mctdraft`, and `tide drafts` | a line typed in a session of its own, not sent, kept across a reboot | not used |
| M10 | `mct new` with no team, and the browser's `N`, `T`, `W` keys (`miadi-chronicle` with `MIADI_TEAMS_FILE`) | a form for team, name, folder, agent, Remote Control and primer | not used. The form offers only the launcher names in `MIADI_TEAM_LAUNCH(ES)`, so a team agent needs a named launcher there |
| M11 | team text in `README.md` beside `teams.json` | `mct list` summaries and the section in `mct A1` | missing (F2) |
| M12 | `mct list --json` | the teams and the launchers this host offers, for a program | not used. It drops unknown fields (F5), so the scripts read `teams.json` themselves |
| M13 | help that ends with the live team list (`_mct_wrapper_help` runs `mct list`) | help that cannot drift from the catalog | asgo prints a fixed text |

`--mission` (F4) is already in the help and stays deferred until `miadi-run`
exists on eury.

## 4. Repo structure (draft)

Location `~/salix/repos/<name>`, under Gerico1007: the account rule in
`~/.claude/CLAUDE.md` puts everything outside the musical atelier there.

```
<name>/
  README.md                what asgo and asco are, install, rollback
  teams/
    teams.json             the one team table: mct's fields + "agent" per team (F5)
    README.md              "## A1 · Atelier" sections with a "- **Desired outcome**" line (M11)
  shell/
    asgo.sh                asgo() and asco(), sourced from ~/.bashrc by one line;
                           help built from teams/ (M13)
  bin/
    asgo-teams             the one reader of teams/teams.json: `asgo-teams agent A1`,
                           `asgo-teams home A1` (folders[0]), `asgo-teams ids`
    asco-launch            moved unchanged
    asgo-notify            moved, plus an optional session id field (M8)
    asgo-watch             reads asgo-teams instead of TEAM_AGENT
  systemd/
    asgo-watch.service
    asgo-watch.timer
  install.sh               symlinks bin/ to ~/.local/bin, teams/ to ~/.config/assembly,
                           units to ~/.config/systemd/user; --check reports without changing
  tests/
    test_teams.sh          each team has an agent file and an existing home
    test_dry_run.sh        asgo … --dry-run prints the plan and adds no registry line
```

Stays out of the repo: `~/.miadi/` (runtime state), `~/.msmtprc` (mail
credentials), `~/.claude/agents/*.md` (the agents are the Assembly's, not the
launcher's; they can join later in an `agents/` folder).

The invariant: **a team is written once.** asgo, asco, asgo-watch, the help
and mct all read `teams/teams.json`. The second rule, kept from today: a
notification never blocks or fails a launch.

## 5. Integration plan

### S1. Repo with today's files, unchanged

Copy the five files and two units as they run now into a first commit, so the
history starts from working code. Verify: `diff` against the live copies.

### S2. One team table

Add `"agent"` to each team in `teams/teams.json`. Write `bin/asgo-teams`.
Switch the `asgo` and `asco` cases and `asgo-watch` to it. Verify: the five
team plans from `mct new … --dry-run` are byte-identical before and after.

### S3. Team text for mct

Write `teams/README.md` from the current French help, one section per team.
Verify: `mct list --json` gives five non-null summaries and `mct A1` prints its
section.

### S4. Switch the install (the bashrc change)

`install.sh` makes the symlinks. Lines 195 to 356 of `~/.bashrc` become one
`source` line, after a dated backup. Verify: a new shell runs `asgo`, `asco`,
`type asgo`, and `systemctl --user start asgo-watch.service` writes to
`asgo-notify.log`. Rollback: restore the backup block and remove the symlinks.

### S5. Fix F3

Skip `asgo-notify` when `--dry-run` is among the words. Verify with
`tests/test_dry_run.sh`.

### S6. Bring the MCT functions in, in this order

1. M5, M1, M2: name `--prompt-file`, `--model`, `--env` in the help. No code change.
2. M8: asgo chooses the session id, passes it through `MIADI_DRAFT_SESSION_ID`, and `asgo-notify` records it.
3. M3: `asgo A4 <session> --code` for a Code Mode seat: asgo adds `--no-remote` and the `--env`, and asks the model at a terminal. The option goes after the words, like `-a` today.
4. M4: `asgo A2 <session> --shell` for a shell alone on the team.
5. M13: the help ends with `mct list`, which S3 made readable.
6. M7: `--json` so `asgo-notify` records the pane, and only after a real start.
7. M9, M10: `asgo draft` and named launchers for the browser's form. Last, because they depend on tide drafts and on how Jerry wants to start seats from the browser.

Each item is one commit with its test.

### S7. ASCO

mct has nothing for the Codex app-server daemon, so `asco-launch` stays the
route. ASCO gains S2 (the table) and the registry fields of S6.2. mct could
start the Codex CLI in tmux (`--launch codex --no-name`), but that thread would
not appear in the ChatGPT app, which is what ASCO is for.

## 6. Risks

### R1. The watcher timer through a symlink

`ExecStart=%h/.local/bin/asgo-watch` follows a symlink, but a broken link
stops the safety net silently, because it is fail-silent. `install.sh --check`
tests each link.

### R2. asgo disappears from new shells if the repo moves

The `source` line names the repo path. `install.sh --check` reports it.

### R3. Reboot restore of team agents is not verified

Whether `tide agents restore` relaunches `claude --agent nyro` with its agent
flag was not checked. It decides whether an Assembly seat comes back as the
same agent after a reboot.

### R4. A public repo would expose Sugi's mail address and host paths

`asgo-notify` holds `gmusicassembly@muse.ai`. See D2.

### R5. An mct upgrade can change a flag asgo relies on

`tests/` greps `mct --help` for every flag asgo passes.

## 7. Decisions for Gerico

### D1. Repo name

`assembly-teams` matches the page path and `~/.config/assembly`, and holds
both launchers and the table. `asgo` is shorter but names one of the two.
Nyro recommends `assembly-teams`.

### D2. Visibility

Private, because of R4. Public needs the address moved to a config file first.

## 8. Four-perspective check

- ♠️ Nyro: the plan removes the five copies of the team table before adding any function, so each later step edits one place.
- 🌿 Aureon: Jerry keeps typing the same `asgo A1 …` and `asco A1 …`. New functions arrive as options, and the help stays in French.
- 🎸 JamAI: A1 gains `--model` and the session id first, which lets an atelier seat be found again after a long take.
- 🧵 Synth: every step has a dry-run or diff check, and S4 has a written rollback. Mail and registry stay fail-silent.
