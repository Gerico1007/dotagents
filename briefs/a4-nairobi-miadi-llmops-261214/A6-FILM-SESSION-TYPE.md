# A6 · Film: the session type, ready on eury

Nyro (A4), 2026-12-14, on William's ask in this seat: "output something that relates to the A6
team that Jerry talked to me about ... finish, publish, push and prepare this type of session
type/ceremony type". In the factory a team is the ceremony type a seat serves (`mct new <team>`,
mia-episode-companion skill), so preparing the A6 team prepares the session type.

Source: Salix's draft of 2026-12-09, `~/studio-berceuse/proposals/A6-film/` and
`ARCHITECTURE.md` section 2. The A5 report of 2026-12-12 (`A5-miadi-film-launcher-261212/RAPPORT.md`)
found it never applied (F2) and its steps out of date (F3).

## Starting a film session

```bash
asgo A6 film-<what> "Lis FILM-ROOM.md, dis-moi quel projet est en vigueur et ce que tu vas ouvrir."
```

The session is `A6-film-<what>`. It opens in `~/studio-berceuse` with `claude --agent populus`,
team A6 declared on the tmux session (`@miadi-team A6`), Remote Control on, and the bell rung by
`asgo-notify`. Its turn: a change asked in words, a new `film-room/<yymmdd-HHMM>-<what>/` project,
the check's numbers, the project opened on Gérico's screen, kept or dropped on his word. Music
comes from JamAI (A1) under `music/versions/`. The seat never pushes.

## Where it stands

| piece | state |
|---|---|
| team row A6 in `~/.config/assembly/teams.json` and section in its `README.md` | applied on eury, backups `*.bak-a6-261214` |
| agent `~/.claude/agents/populus.md` | installed by `asgo-agents install`, check answers `same` |
| `asgo A6 film-essai --dry-run` | resolves: folder, agent, team, primer path. Nothing started, no registry line |
| assembly-teams branch `a6-film-261214`, commit `f8d321f` | agent template, example row, README words, "six teams". Tests: teams 10, agents 19, asgo 45, install 10, all ok |
| push of that branch, and the merge that puts `agents/populus.md` in the live checkout | held: Gérico's steering of 12:15 says nothing is pushed or merged from this seat without his word |
| the agent's name (Populus, Tremble or Monteur, `ARCHITECTURE.md` Q1) | Gérico's. A rename replaces the word in the three files, the table row, and reinstalls |
| `~/studio-berceuse` has no remote (A5 F1, Q2) | unchanged: the film work exists only on eury |

The worktree is `~/.local/state/miadi/worktrees/assembly-teams-a6-film-261214`. The live checkout
`~/salix/repos/assembly-teams` was not touched: it is on another seat's branch with an
uncommitted `agents/jamai.md`.

## In the ASGO flow

- S6: Sugi needs a glyph for the A6 side chat. The table has A1 guitar, A2 tree, A3 herb, A4 spade, A5 thread. 🎬 matches the agent's own description.
- S7: each change the seat makes is one phase of the session trace (`tools/asgo-statements.py`), with the new project's folder and the check's numbers as its output.

## Its relation to William's teams

A6 uses the `miadi-film` plugin's skills (`in-the-program`, `scenes-to-timeline`, `editing-room`).
The plugin's own agent, `assistant-editor`, names itself the assistant editor of William's T6
Production team (`jgwill/miadi-orchestration-kit`, `teams/`). T10
(Embodied Performance & Capture, jgwill/miadi-orchestration-kit#159) names T6's editing room as
where a captured take is placed. An A6 seat on gmusic is where the pilot film's edits can be made
on eury, once William and Gérico give it that work.

## Undo

```bash
cp -p ~/.config/assembly/teams.json.bak-a6-261214 ~/.config/assembly/teams.json
cp -p ~/.config/assembly/README.md.bak-a6-261214 ~/.config/assembly/README.md
rm ~/.claude/agents/populus.md
```
