# The home of ASGO and ASCO: survey and plan

Session `A4-asgo-asco-home-261129` (Nyro, team A4), 2026-11-29. Mission primer:
`~/.miadi/primers/A4-asgo-asco-home-261129-20261129181023.md`.

**Revision 2, same day.** Gérico's steering, relayed by Sugi, set the
direction: consume the published mct package and never fork it, pin the tested
version, upgrade only after a test session, keep what is Assembly-specific in
our own layer beside mct, and offer what is generally useful upstream. This
revision folds that in, adds findings F6 to F9, steps S8 and S9, and updates
D1 and D2.

**Revision 3, 2026-11-29 13:27.** Gérico decided D1: the repo is
`Gerico1007/assembly-teams`, and it holds both asgo and asco.

**Revision 4, 2026-11-29 13:35.** Gérico decided D2: public, once the config
condition is met, and gave the go-ahead for S1 and the push.

Nothing was moved, no repo was created, `~/.bashrc` was not changed. Every
`mct new` below ran with `--dry-run`. One probe installed mct 0.28.0 into this
session's scratchpad to test the pin, and nothing else.

Codes used here: `F` findings, `M` MCT functions, `S` plan steps (not `A`,
which would collide with team ids A1 to A5), `U` upstream proposals, `R` risks,
`D` decisions.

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

### What ASGO and ASCO stand on

| dependency | where | version today | pinned? |
|---|---|---|---|
| mct | `@miadi/chronicle-tui`, published on npm, built from `packages/chronicle-tui` in jgwill/Miadi (its `package.json` `repository` field). Installed globally: `~/.npm-global/bin/mct`, the only mct on PATH (`type -a mct`) | 0.28.0, the npm `latest` | no |
| mct source on eury | `/usr/local/src/mightyeagle/packages/chronicle-tui` (account mia), last change `95d31b1d` 2026-11-25 | 0.28.0 | not used by asgo |
| William's wrappers | `/usr/local/src/mightyeagle/scripts/fn_miadi.sh`, loaded in Jerry's interactive shell (`mctgo`, `mctgocm`, `mctsh`, `mctshcm`, `mctdraft`). They set `MIADI_TEAM_LAUNCH=miadia2`, `MIADI_TEAM_LAUNCHES=claudeyolochronicle,claude` | follows that checkout | no |
| Codex | `~/.local/bin/codex` → `~/.codex/packages/standalone/current`, the daemon runs from the same release | `codex-cli 0.172.0`, current since 2026-11-23 19:26 | no |
| Node | `/usr/local/bin/node` | v24.15.0 (mct needs 22 or later) | no |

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

### F6. mct moves under asgo without a test

npm published 14 versions of `@miadi/chronicle-tui` from 0.20.0 (2026-10-31)
to 0.28.0 (2026-11-25), about one every two days. The global install moved to
0.28.0 today at 11:18 (`~/.npm/_logs/2026-11-29T16_18_40_233Z-debug-0.log`:
`npm install --global @miadi/chronicle-tui@0.28.0`). The session that ran it
is `A5-search-miadi-package-tui-261129` (`65ee0186`), answering Jerry's prompt
"be sure we have the last version of the tui". So the upgrade was asked for in
words, but no test session ran before asgo used it, and nothing records which
version asgo was tested on. The proposal page records a dry run on 0.22.0
(2026-11-07). The 0.26.0 record Sugi mentions is not in this account's briefs,
memory or page.

### F7. `mct --version` does not exist

`mct --version` answers `No team "--version". Teams: T1, …, T9`: it reads the
flag as a team id, and without `MIADI_TEAMS_FILE` it lists William's kit teams.
The installed version can only be read from the package's `package.json`.

### F8. jgwill/Miadi is out of reach from both of Jerry's accounts

`gh` (Gerico1007) and `ghm` (gmusic1007) both get 404 on `jgwill/Miadi`, so
issues or PRs on mct's code cannot be filed from here today.
`jgwill/miadi-orchestration-kit`, which owns `teams/teams.json`, its README and
step P5 (plugins per team), is public with issues open.

### F9. Codex is not pinned either, and asco speaks an experimental API

`asco-launch` opens the daemon with `capabilities: {experimentalApi: true}`.
The standalone installer keeps 22 releases and switches `current` itself
(`selection-history`: 0.171.0 then 0.172.0). asco was written on 2026-11-28 on
0.172.0, and `asco-launch --list-threads` still answers today (71 threads).

## 3. MCT functions ASGO does not use yet

Source: `mct --help`, the package README, `dist/teams.js`, and
`fn_miadi.sh`, all at 0.28.0. "passes" means the flag already reaches mct
through `"$@"` but the help does not name it.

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

## 4. Two layers

| layer | who owns it | how the home holds it |
|---|---|---|
| mct (`@miadi/chronicle-tui`) | William, jgwill/Miadi | consumed from npm at an exact version. Never copied, never patched |
| the Assembly layer | Jerry | our code: the A-teams table and texts, `asgo` and `asco`, the bell (`asgo-notify`), the watcher, `asco-launch` for Codex, the tests, the pin |

The Assembly layer calls mct only through the flags `mct --help` documents.
A function we need that mct lacks is built in our layer first, and offered
upstream once it has run here (S9).

## 5. Repo structure (draft)

Location `~/salix/repos/assembly-teams`, repo `Gerico1007/assembly-teams`
(D1, decided). The account rule in `~/.claude/CLAUDE.md` puts everything
outside the musical atelier under Gerico1007.

```
assembly-teams/
  README.md                what asgo and asco are, the two layers, install, rollback
  package.json             one dependency, exact: "@miadi/chronicle-tui": "0.28.0"
  package-lock.json        the tested tree (51 packages for 0.28.0)
  TESTED.md                the tested versions and the session that tested them:
                           mct 0.28.0, codex-cli 0.172.0, node v24.15.0
  UPGRADING.md             the upgrade procedure (S8) and its log
  UPSTREAM.md              what we offer upstream, where, and its state (S9)
  teams/
    teams.json             the one team table: mct's fields + "agent" per team (F5)
    README.md              "## A1 · Atelier" sections with a "- **Desired outcome**" line (M11)
  shell/
    asgo.sh                asgo() and asco(), sourced from ~/.bashrc by one line.
                           Both call the pinned mct, never the one on PATH.
                           Help built from teams/ (M13)
  bin/
    asgo-teams             the one reader of teams/teams.json: `asgo-teams agent A1`,
                           `asgo-teams home A1` (folders[0]), `asgo-teams ids`
    asgo-mct               runs node_modules/.bin/mct of this repo
    asco-launch            moved unchanged
    asgo-notify            moved, plus an optional session id field (M8)
    asgo-watch             reads asgo-teams instead of TEAM_AGENT
  systemd/
    asgo-watch.service
    asgo-watch.timer
  install.sh               npm ci, then symlinks bin/ to ~/.local/bin, teams/ to
                           ~/.config/assembly, units to ~/.config/systemd/user.
                           --check reports links, the pinned mct, the global mct
                           and the Codex release, without changing anything
  tests/
    test_teams.sh          each team has an agent file and an existing home
    test_dry_run.sh        asgo … --dry-run prints the plan and adds no registry line
    test_mct_flags.sh      every flag asgo passes appears in the pinned `mct --help`
    test_plans.sh          the five `mct new … --dry-run --json` plans match the recorded ones
    test_codex.sh          asco-launch --list-threads answers (read-only)
```

Why a local pin and not a pinned global: the global `mct` stays free for
Jerry's own `mct A1` and the chronicle browser, and any `npm i -g` by any
session no longer reaches asgo. mct's primer helper runs from the same install
(`spawnPrimer` resolves `./mct.js` from its own `import.meta.url`), so the pin
covers the primer paste too. Probe in the scratchpad: `npm install
--save-exact @miadi/chronicle-tui@0.28.0` added 51 packages, and its
`mct new A4 … --dry-run --json` answered `ready` with the same launch as the
global.

Stays out of the repo: `~/.miadi/` (runtime state), `~/.msmtprc` (mail
credentials), `~/.claude/agents/*.md` (the agents are the Assembly's, not the
launcher's; they can join later in an `agents/` folder).

The invariant: **a team is written once, and mct runs at the version that was
tested.** asgo, asco, asgo-watch, the help and mct all read
`teams/teams.json`, and asgo calls only the mct that `package-lock.json` names.
Kept from today: a notification never blocks or fails a launch.

## 6. Integration plan

### S1. Repo with today's files, unchanged, and the pin

Copy the five files and two units as they run now into a first commit, with
`package.json`, `package-lock.json` and `TESTED.md` at mct 0.28.0. Verify:
`diff` against the live copies, `npm ci` succeeds.

**Done 2026-11-29, 13:44.** https://github.com/Gerico1007/assembly-teams,
public, `main` at `2faa551`, 13 files, author and committer the GitHub
noreply address of Gerico1007.

- Personal values moved out of the code: the recipient and the host label are
  in `~/.config/assembly/config` (mode 600, outside the repo, `config` also in
  `.gitignore`). The repo has `config.example` with a placeholder.
- Names and host paths scrubbed from comments, help and docstrings.
  `teams/teams.json` writes folders as `~/…` and the human lead as
  `Gerico1007`. The live `~/.config/assembly/teams.json` is unchanged.
- Live switch: `~/.local/bin/asgo-notify` is a link to the repo copy. The
  original is in `~/.local/share/assembly-teams/backup-261129/`. Tested: the
  session `asgo-config-test-2611291340` was registered and its email sent, and
  with no config the payload waited in the outbox. The watcher's 13:41:55 run
  succeeded through the link.
- Not changed: `~/.bashrc`, `asco-launch` and `asgo-watch` in `~/.local/bin`,
  the units in `~/.config/systemd/user`.
- Scan before the push: no address but the placeholder, no absolute path, no
  token. Kept on purpose: William and `jgwill/Miadi` in the README (condition
  3), and the device names in the A2 help, which the public page already shows.

### S2. One team table

Add `"agent"` to each team in `teams/teams.json`. Write `bin/asgo-teams`.
Switch the `asgo` and `asco` cases and `asgo-watch` to it. Verify: the five
team plans from `mct new … --dry-run` are byte-identical before and after.

### S3. Team text for mct

Write `teams/README.md` from the current French help, one section per team.
Verify: `mct list --json` gives five non-null summaries and `mct A1` prints its
section.

### S4. Switch the install (the bashrc change)

`install.sh` runs `npm ci` and makes the symlinks. Lines 195 to 356 of
`~/.bashrc` become one `source` line, after a dated backup. `asgo` now calls
the pinned mct. Verify: a new shell runs `asgo`, `asco`, `type asgo`, a test
session `asgo A5 asgo-home-test-<stamp> "Réponds READY."`, and
`systemctl --user start asgo-watch.service` writes to `asgo-notify.log`.
Rollback: restore the backup block and remove the symlinks.

### S5. Fix F3

Skip `asgo-notify` when `--dry-run` is among the words. Verify with
`tests/test_dry_run.sh`.

### S6. Bring the MCT functions in, in this order

All of them come from the pinned version. A function that arrives in a later
mct reaches asgo only through S8.

1. M5, M1, M2: name `--prompt-file`, `--model`, `--env` in the help. No code change.
2. M8: asgo chooses the session id, passes it through `MIADI_DRAFT_SESSION_ID`, and `asgo-notify` records it.
3. M3: `asgo A4 <session> --code` for a Code Mode seat: asgo adds `--no-remote` and the `--env`, and asks the model at a terminal. The option goes after the words, like `-a` today.
4. M4: `asgo A2 <session> --shell` for a shell alone on the team.
5. M13: the help ends with `mct list`, which S3 made readable.
6. M7: `--json` so `asgo-notify` records the pane, and only after a real start.
7. M9, M10: `asgo draft` and named launchers for the browser's form. Last, because they depend on tide drafts and on how Jerry wants to start seats from the browser.

Each item is one commit with its test.

### S7. ASCO

mct has nothing for the Codex app-server daemon, so `asco-launch` stays in our
layer. ASCO gains S2 (the table) and the registry fields of S6.2. `TESTED.md`
records the Codex release it was tested on, and `tests/test_codex.sh` runs in
every upgrade test. mct could start the Codex CLI in tmux (`--launch codex
--no-name`), but that thread would not appear in the ChatGPT app, which is
what ASCO is for.

### S8. Upgrading mct, on purpose

1. `npm view @miadi/chronicle-tui version` shows a newer version. Read what changed: `git log --oneline -- packages/chronicle-tui` in `/usr/local/src/mightyeagle`, whose subjects name each version (`chronicle-tui 0.28.0: …`).
2. On a branch, set the exact new version, `npm install`, commit the lock.
3. Run `tests/`: flags, the five recorded plans, the dry-run rule, Codex.
4. One live test session per changed behaviour, named `asgo-upgrade-test-<yymmddHHmm>`, started with the branch's `asgo`.
5. Write the version, the date, the test session and its result in `UPGRADING.md` and `TESTED.md`.
6. Merge only on Gérico's yes. Until then asgo keeps the old version.

No session runs `npm i -g` for asgo's sake. A global upgrade for the browser
changes nothing for asgo, and `install.sh --check` shows both versions side by
side. Codex follows the same procedure when its release changes, with
`tests/test_codex.sh` as the gate.

### S9. Upstream proposals

Each is offered only after it has run in our layer, as an issue that stands on
its own text, with no link into our private code.

| code | proposal | where | why it is general |
|---|---|---|---|
| U1 | a team's default launch in `teams.json` (`"launch": "claude --agent jamai"`), used by `mct new` when `--launch` is absent | jgwill/miadi-orchestration-kit, under step P5 | the kit says every team starts with the same launcher, and asgo already needs one launcher per team |
| U2 | `mct --version` | the kit, for William to carry to jgwill/Miadi (F8) | today the flag is read as a team id (F7), and pinning needs a way to read the version |
| U3 | a hook that runs after a real start of `mct new`, given the `--json` answer | the kit, same route | a bell like `asgo-notify` could attach without a wrapper and could never fire on `--dry-run` (F3) |

ASCO's Codex client stays ours. It can be offered later if the factory wants
Codex threads from mct.

### S10. The agent → Sugi bridge (`sugi-notify`)

**Asked by Gérico on 2026-11-29.** Alongside the launch bell (`asgo-notify`), a
general bridge any agent seat, Claude or Codex, calls when it FINISHES a
piece of work.

| part | rule |
|---|---|
| command | `bin/sugi-notify`, linked at `~/.local/bin/sugi-notify` |
| call | `sugi-notify --type release --project jamai-core --version 0.5.0 --summary "…" --link URL` |
| types | `release` (published), `done` (finished), `alert` (needs Gérico). No other |
| subject | `[notify] <type> — <project> <version>` |
| body | strict JSON, exactly `{type, project, version, summary, links[], session, agent, host, at}` |
| bounds | project and version are names, summary at most 500 characters on one line, at most 5 http(s) links, `release` requires a version. Anything else is refused with exit 2 |
| transport | msmtp, as `asgo-notify`. Sender from `~/.msmtprc` (`gmusic@jgwill.com`), recipient from `ASSEMBLY_NOTIFY_TO` in the local config. No address in the code (D2) |
| failure | exit 1, payload kept in `~/.miadi/sugi-outbox.jsonl`, `--flush-outbox` sends it again |
| record | each sent payload in `~/.miadi/sugi-notify.jsonl`, one log line with its Message-ID in `~/.miadi/sugi-notify.log` |

The schema is the safety limit: an agent can report only these bounded facts,
never a free instruction. Sugi's side checks the fact before acting (for a
release, that the tag or the repo serves the version) and then announces to
the development team.

**Built 2026-11-29.** Commit `094ea06` in Gerico1007/assembly-teams, tests in
`tests/test_sugi_notify.sh` (13 checks, no send), record in `TESTED.md`
(`6fe35e2`). First real send at 13:59:44: `[notify] done — assembly-teams
094ea06`, Message-ID `<179597878450.1645954.1573606343992412878@eury>`,
accepted by Gmail SMTP (`smtpstatus=250`, `EX_OK`). That it reached Sugi
needs Sugi's own confirmation: this host sees only the SMTP acceptance.

**First real use: jamai-core 0.5.0.** Checked on 2026-11-29: the code is at
`cdd4ee7` ("0.5.0: listen/ hears a recording", 2026-11-27) in
gmusic1007/jamai-core, and the last tag is `v0.4.4`. Sugi reports that the
apt repo still serves 0.4.4. When the agent that publishes 0.5.0 finishes, it
runs:

```bash
sugi-notify --type release --project jamai-core --version 0.5.0 \
  --summary "jamai-core 0.5.0 publié : étiquette v0.5.0 et dépôt apt à jour." \
  --link https://github.com/gmusic1007/jamai-core/releases/tag/v0.5.0
```

Sugi then announces "published, launched" to the team, noting that the
documentation site refreshes on Monday around 9:00 (`jamai-docs-net.timer`,
next run 2026-11-30 09:03).

Follow-up for S2: `asgo-notify` and `sugi-notify` each carry the same
20-line config reader. S2 moves it into one shared module when the team table
gets its single reader.

#### S10, extended by Gérico at 14:01: a skill, its install, an instruction field

1. **The skill.** `skills/sugi-notify/SKILL.md` in the repo teaches what the
   bridge is, when to notify (`done`, `release`, `alert`) and when not, the
   command and the JSON schema, four complete examples, how to read the exit
   code, and the etiquette (a short summary, links that prove the fact, one
   notification per finished piece of work, no spam, no secrets). It is in
   French, and names the human lead `Gerico1007` because the repo is public.
2. **The `instruction` field.** Gérico allowed any agent on eury to pass an
   instruction to Sugi through this channel. `--instruction` is optional, one
   line, at most 500 characters. The JSON now has ten keys, always present,
   `instruction` last and `null` when absent. On Sugi's side the discipline
   stays: check the facts before acting, do only routine actions this schema
   bounds, and take anything new or consequential to Gérico first. This
   changes what the schema allows: before 14:01 no field carried an
   instruction.
3. **Install method, measured on eury.**

| seat | where it reads skills | what was done | proof |
|---|---|---|---|
| Claude, every account seat | `~/.claude/skills/` | link `~/.claude/skills/sugi-notify` → the repo's `skills/sugi-notify` | listed in this session after the link |
| A4 Nyro | same | nothing more: `nyro.md` has no `tools:` list, so it has every tool | same |
| A1 JamAI, A2 Salix, A3 Aureon, A5 Synth | same, but only through the `Skill` tool | `, Skill` added to the `tools:` line of `~/.claude/agents/{jamai,salix,aureon,synth}.md`, backups `*.md.bak-sugi-261129`, the rest of each file unchanged | probe: a tools-limited agent saw the skill only with `Skill`. The `skills:` frontmatter field had no effect. The real `synth` then answered YES |
| Codex threads (asco) | `~/.codex/skills/` (`$CODEX_HOME/skills`) | link `~/.codex/skills/sugi-notify` → the repo's `skills/sugi-notify` | app-server `skills/list`: `sugi-notify`, scope `user`, enabled |

   Links, not copies, so every push of the repo reaches every seat. Seats
   already running read skills when they start, so they see it after a
   restart. Adding `Skill` gives those four agents every skill in
   `~/.claude/skills`, not only this one. Their own tools still limit what
   they can do: A3 Aureon has no `Bash`, so it can learn the skill but not
   send, and the skill tells it to write the command for a seat with a shell.

**Built and pushed:** `0995e9d` (skill, `--instruction`, tests, README),
`7f6216b` (`TESTED.md`). Scan before the push: the only names left are the
README credits to William. Real send at 14:06:48, `[notify] done —
assembly-teams 0995e9d`, Message-ID
`<179597920889.1697027.17736818123212354125@eury>`, `smtpstatus=250`. Its
instruction asks Sugi to confirm receipt to Gérico, quoting the subject and
the `at` field (`2026-11-29T14:06:48-05:00`): that confirmation is the proof
from Sugi's side.

**Seen while testing:** every headless `claude -p` on this account prints
"this sign-in ends between 2026-12-03 and 2026-12-06". Every asgo seat runs on
this sign-in, so it needs `claude auth login` before then.

## 7. Risks

### R1. The watcher timer through a symlink

`ExecStart=%h/.local/bin/asgo-watch` follows a symlink, but a broken link
stops the safety net silently, because it is fail-silent. `install.sh --check`
tests each link.

### R2. asgo disappears from new shells if the repo moves

The `source` line names the repo path. `install.sh --check` reports it.

### R3. Reboot restore of team agents is not verified

Whether `tide agents restore` relaunches `claude --agent nyro` with its agent
flag was not checked. It decides whether an Assembly seat comes back as the
same agent after a reboot. S4's test session can check it.

### R4. A public repo would expose Sugi's mail address and host paths

`asgo-notify` holds `gmusicassembly@muse.ai`. See D2.

### R5. The pin lags behind William's fixes

A pinned asgo gets mct's fixes only at the next S8. A fix asgo needs urgently
still goes through one test session, which takes minutes.

### R6. Codex changes its release by itself

The installer switches `current` without a test (F9). The pin cannot stop
that. `asgo-watch` runs `asco-launch --list-threads` every minute, so a break
shows in `asgo-notify.log` as missing Codex rows, and `install.sh --check`
names the release against `TESTED.md`.

### R7. Two mct versions on one host

Jerry's `mct A1` (global) and `asgo` (pinned) can differ. `install.sh --check`
and the `asgo` help print the pinned version, so a difference is visible.

## 8. Decisions for Gérico

### D1. Repo name: decided

**Decided by Gérico on 2026-11-29 at 13:27:** the repo is
`Gerico1007/assembly-teams`, checked out at `~/salix/repos/assembly-teams`.

It holds both launchers, as Gérico asked to confirm:

- `shell/asgo.sh`: `asgo()` (Claude seats) and `asco()` (Codex threads).
- `bin/`: `asco-launch`, `asgo-notify`, `asgo-watch`, plus `asgo-teams` and `asgo-mct`.
- `teams/teams.json`: the single team table both launchers and the watcher read.

The reason recorded with the recommendation: the repo is the Assembly layer
beside mct, the name matches the page path and `~/.config/assembly`, and it
does not read as an mct wrapper or fork.

Not yet done: the repo is not created, nothing is pushed, no code has moved.

### D2. Visibility: decided

**Decided by Gérico on 2026-11-29 at 13:35:** public, on one condition met
before any push.

1. Sugi's mail address and the host details leave the code for a local config
   file that is never committed. The repo commits only `config.example` with
   placeholders. The live `asgo-notify` reads the real config, and that is
   tested.
2. Every file going into the repo, and the commit metadata, is scanned for
   personal information (email addresses, `/home/` paths, real names,
   jgwill and muse.ai addresses, tokens). The push happens only on a clean
   scan. Anything that cannot be scrubbed stops the push and is reported.
3. The README credits the collaboration with William and links mct
   (`@miadi/chronicle-tui`, github.com/jgwill/Miadi, `packages/chronicle-tui`):
   ASGO builds beside mct and is not a fork.

The same message was the go-ahead to create the repo, run S1 with the
config-based files, verify, and push on a clean scan.

What Nyro recommended before the decision: private. There is no forked code to share, the repo is small and holds Sugi's
address and host paths (R4). Upstream proposals go out as self-contained
issues (S9), so they need no public code. If William should read the repo,
adding him as a collaborator is reversible. Going public needs the address
moved to a config file first.

## 9. Four-perspective check

- ♠️ Nyro: the plan removes the five copies of the team table before adding any function, and makes mct's version a recorded fact, so each later step edits one place and runs on known ground.
- 🌿 Aureon: Jerry keeps typing the same `asgo A1 …` and `asco A1 …`. New functions arrive as options, the help stays in French, and an upgrade never surprises a seat he opens.
- 🎸 JamAI: A1 gains `--model` and the session id first, which lets an atelier seat be found again after a long take.
- 🧵 Synth: every step has a dry-run, diff or test, S4 has a written rollback, S8 gates every upgrade. Mail and registry stay fail-silent.

## 10. 2026-11-29, 14:15: the package goes to collaborators

- Gérico asked for a Deep Diver that explains the repo, a collaborator added, and an email to Sugi with the package's information for Iggy and Cosmos.
- No collaborator was added: the repo is public, so anyone can clone or fork it. Gérico's own words: "if it's public, cancel that".
- The Deep Diver's source is the handoff `docs/handoffs/261129-assembly-teams-state.md` in the repo (`e880a50`): what exists by commit, what runs from the repo, what still runs from the host, the known limits, the rest of the plan, the Deep Diver path and three open inquiries.
- Email to Sugi at 14:15:51, `[notify] done — assembly-teams e880a50`, Message-ID `<179597975161.1747130.4114842392415574894@eury>`, `smtpstatus=250`. Five links (repo, README, handoff, skill, TESTED) and the instruction to pass them on to Iggy and Cosmos.
- Deep Diver blocked at its runtime floor: `/usr/bin/deepdiver chrome status` answers exit 1, "No Chrome answers on http://127.0.0.1:9222. A GNOME keyring prompt is open on the desktop (gcr-prompter, pid 1527897) … only a person can unlock it". `deepdiver` on `PATH` is an obsolete pipx 0.1.0 without `chrome`. The APT one is `/usr/bin/deepdiver`.

## 11. 2026-11-29, 14:49 to 15:00: Deep Diver handed to Sugi, S2, S3 and S5 done

- **Deep Diver.** Gérico: "cancel the deep diver, or maybe send by email the task to Sugi". The keyring window this seat had reopened was closed (its client stopped, the prompt `dismissed`, the keyring still locked as before). The task went to Sugi at 14:49:09, `[notify] done — assembly-teams e880a50`, Message-ID `<179598174939.1917054.3017649297028976700@eury>`, `smtpstatus=250`, with the four sources as raw GitHub URLs (readable without login) and an instruction: notebook, the three open inquiries, an infographic of the two layers, an explainer video for a collaborator, an interactive report, links to Gérico, Iggy and Cosmos.
- **S2, one team table** (`ea099a4`). `teams/teams.json` has each team's `agent`. `bin/asgo-teams` is its only reader (`ids`, `choices`, `agent`, `home`, `help`, `render`). `asgo`, `asco` and `asgo-watch` read it, and no team is written anywhere else in the repo. Checked side by side with `2faa551`, stand-ins for mct, `asco-launch` and `asgo-notify`: the five `mct new` command lines, the `asco` call and the error messages are identical. The help differs only in the line breaks of the A3 text.
- **S3, the team words** (`ea099a4`). `teams/README.md`, one `## <id> · <nom>` section per team with its `Desired outcome` line, in French. Linked live at `~/.config/assembly/README.md`: `mct list` now shows a summary for each team, `mct A3` prints its section.
- **S5, no bell on `--dry-run`** (`ea099a4`). Reproduced on `2faa551` (the session `s-dry` was registered), absent now.
- **Tests:** `tests/test_teams.sh` 9 checks, `tests/test_asgo.sh` 15, `tests/test_sugi_notify.sh` 15, all pass, none starts a session or sends mail.
- **Handoff updated** (`7aaaf5a`) so Sugi's notebook reads the state after S2, S3, S5.
- **Live on the host, unchanged:** `~/.bashrc` (`asgo`, `asco` still the old copies, with the `--dry-run` bell), `~/.local/bin/asgo-watch` and `asco-launch` (host copies), `~/.config/assembly/teams.json` (still says "Jerry", folders absolute). All of this is S4, which waits for Gérico.
- **Next without S4:** S6 items 1 to 5 in the repo (help names `--prompt-file`, `--model`, `--env`; session id chosen before the start; `--code`; `--shell`; help ends with `mct list`), and the shared config reader for `asgo-notify` and `sugi-notify`.

## 12. 2026-11-29, 21:20: `sugi-notify` renamed `email-notify`

- Gérico: "the sugi-notify could be change for email-notify? dont you thing sugi is the name of my agent". Sugi is the agent that receives, and the config chooses the receiver, so the tool is named for what it does.
- Repo (`9966564`): `bin/email-notify`, `skills/email-notify/SKILL.md`, `tests/test_email_notify.sh`, README, handoff, `config.example`. Payload, subject and config unchanged. TESTED.md keeps the old name in the entries written before, as it was then. 39 test checks pass. Scan clean.
- On eury: `~/.local/bin/email-notify`, `~/.claude/skills/email-notify`, `~/.codex/skills/email-notify` link to the repo. Codex `skills/list` shows `email-notify` and no `sugi-notify`. `~/.miadi/` files renamed `email-notify.jsonl`, `email-notify.log`.
- Why an alias stays on eury, outside the repo: three A1 sends (`A1-test-hotel-261127` at 14:12, `A1-studio-capture-261129` at 15:00 and 18:07) show seats already using the old name, and a running seat keeps the skill list it started with. `~/.local/bin/sugi-notify` now links to `email-notify`. Remove it once those seats have restarted.
- Sugi told at 21:23:05 with `email-notify` itself (`250`): the rename, and the skill's new link for the Deep Diver (the old one answers 404).

## 13. 2026-11-29, 21:30 to 21:50: the team agents join the repo, and Codex gets the same persona

- Gérico: "ok so the ~/.claude/agents/* are part of the repo", after the question of a Codex agent.
- `agents/{jamai,salix,aureon,nyro,synth}.md` (`f141c70`) are templates of the live files. Personal values became placeholders filled from `~/.config/assembly/config` by `bin/asgo-agents`: `{{LEAD}}` (11), `{{OWNER}}` (1), `{{LEAD_ID}}` (2 voice ids), `{{HOME}}` (1), `{{STUDIO_ROOT}}` (3), `{{EMOTION_RENDER_TOKEN}}` (1). The `aureon.md` header held a live bearer token for the emotion-render server: it is in the config only, and the scan now looks for `Bearer` and `er_` tokens. `asgo-agents check`: the five render back to `~/.claude/agents/` byte for byte. The `.bak` files stay out.
- Codex: `asco` gives the thread the team agent's persona (`asgo-agents body`, header left out) as `developerInstructions`, and the table's `"codex": {"sandbox": …}` as its sandbox (A3: `read-only`). `asco-launch` gained `--instructions-file`, `--sandbox`, `--dry-run`. The repo's `asco` calls the repo's `asco-launch`. Real thread `A3X-persona-test-2611292142` (`01a22a55-0bca-78d0-a3f6-bdaab7fa1fc9`): its record holds the Aureon persona and `read-only`, and it answered "Je suis 🌿 Aureon…".
- Tests: 54 checks in four files, none starts a session or sends mail.
- Live, unchanged: `~/.claude/agents/*.md` (identical to the render), `~/.bashrc`'s `asco` (no persona yet), `~/.local/bin/asco-launch` (host copy). The S4 switch writes the rendered agents and points `asco` at the repo. After S4, an agent is edited in `agents/`, and `asgo-agents check` shows any edit made to a rendered copy instead.

## 14. 2026-11-29, 22:00: `agents/` is the one place an agent is written

- Gérico: people put Markdown agent files in the `agents/` folder; Claude loads the agent file, Codex receives it as an argument, "so we don't have to put many agent everywhere".
- Codex already worked that way (§13). For Claude, `--agents` takes a file only with `--print`; an interactive seat would need the agent as JSON on its command line, which puts the persona and the A3 token in the process list and in the binding line. So the file stays in `~/.claude/agents/`, written by `asgo` at each launch from `agents/` (`asgo-agents install`), never kept by hand. A copy edited by hand since the last install stops the launch (exit 3) and is kept.
- `75de0e1`. Tests: 64 checks in four files, in a throwaway home. On eury, installing the five changed no live file (same sha256) and recorded the baseline in `~/.local/state/assembly-teams/agents/`.

## 15. 2026-11-29, 22:10: `asdraft` and `asxdraft` (M9), the session id at launch (M8)

- Gérico named them: first "asgodraft or ascodraft", then "asdraft and asxdraft" (the X marks Codex, as in `A1X-` thread titles).
- `asdraft [-d]`: tmux session `asdraft-<minute>`, `asgo A` typed with `-<minute>` after the cursor, not sent, `MIADI_DRAFT_SESSION_ID` set in the session. `asxdraft [-d]`: `asxdraft-<minute>`, `asco A…`, no Claude id. Same shape as William's `mctdraft`. The typed prefix is what the table's ids have in common.
- M8: every `asgo` launch chooses the Claude session id (the draft's, else a new one; an id already used is replaced), mct passes it as `--session-id`, `asgo-notify --claude-session-id` writes `claude_session_id` in the registry.
- `ee819af`. Tests: 73 checks in four files. Real run on eury: `asdraft-2611292211` and `asxdraft-2611292211`, lines typed, cursor after `A` (column 28), `tide drafts list` shows both parked. Both sessions are left for Gérico to see.
- Before S4 the shell inside a draft session loads `~/.bashrc`, so Enter there runs the old `asgo`/`asco`. mct still reads the draft's session id from that session, so the seat starts with it. Only the registry field waits for S4.
- Found on the way: Gérico's parked draft `mctgo-2611291226` (`mctgo T8-draft-jerry-asgodraft-2611291226 " asgo`) would fail on Enter: no space between team and name, and T8 is William's team.
- 22:20: `asdraft A1` / `asxdraft A1` take the team (Gérico: "asdraft need the argument A* ??"). `asdraft A1` types `asgo A1 A1-`, matching how the A-sessions are named; `asxdraft A1` types `asco A1 `. Pushed after a clean scan.
- 22:30: Gérico: "close all draft". Closed the seven draft sessions (`asdraft-2611292211`, `-2611292218`, `-2611292221`, `asdraft-A1-2611292220`, `asxdraft-2611292211`, `asxdraft-A5-2611292223`, `mctgo-2611291226`), their last lines kept here before closing: `asgo A-…` ×3, `asgo A1 A1--2611292220`, `asco A-2611292211`, an empty prompt after the thread `A5X-A5-onthua-2611292223`, `mctgo T8-draft-jerry-asgodraft-2611291226 " asgo`. tide marked each `abandoned` (its pane closed); it refuses to withdraw them as "not open", so no restore types them back.
- 22:30: `asco` opens a tmux session like `asgo` (Gérico: "how made a tmux session with same name same as asgo"): `mct new <team> <title> --launch "codex resume <thread>" --no-name -d [-a]`. Real test `A5X-tmux-test-2611292230`: on A5, `codex` connected to the shared daemon socket, so the same thread as the ChatGPT app. Codex waits on its "Hooks need review, 12 hooks" question, relayed to Gérico, not answered.
- 22:40: Gérico "Ok go" on the naming: `asgo` puts `<team>-` in front of a name that lacks it (kept when present), `asco` titles carry `<team>X-` once, `asdraft A1` types `asgo A1 `. Real dry run through mct: both forms plan `A1-studio`, no bell.
