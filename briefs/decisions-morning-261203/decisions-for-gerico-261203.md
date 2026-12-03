# The decisions waiting for Gérico on the morning of 2026-12-03

Written by ♠️ Nyro (A4) at 00:35 EST on 2026-12-03, on Gérico's request: « for all the decisions
that need myself tomorrow morning … I want to understand the story ».

## The ask

Gérico wants to understand the story of what happened on the night of 2026-12-02 to 12-03, and
then make the decisions that only he can make. Each decision below says what it is, the choices,
the recommended answer, and what it unblocks.

## The story in short

There are two projects, and they are connected.

1. **The JamAI door (JamAI remote MCP).** JamAI is the Assembly's music toolbox: it renders ABC
   melodies to sound, hears chords in a recording, separates a song into instruments, publishes a
   melody so people can listen. Today those tools live on Eury, a Linux computer in Gérico's home,
   and only programs running on Eury can use them. The plan is to open one guarded door so that
   ChatGPT, through a JamAI app, can use these tools from anywhere: Gérico asks ChatGPT for a melody,
   and ChatGPT asks JamAI on Eury to play it. The plan is written (PLAN.md). Nothing is built yet,
   on purpose: Gérico said "Do not start building" until he decides D1 and D2.
2. **G.Music Accounts (the keys of the house).** G.Music wants its own sign-in, the way people sign
   in with Google, but owned by G.Music, at `accounts.gmusicassembly.com`. The software is called
   Authentik. Tonight its Phase 1 was carried out: it runs on Eury, reachable only from Eury itself,
   with an encrypted copy saved every night in a Backblaze B2 storage account outside the house.
   At 00:21 Gérico created its first administrator, on Eury's own screen. At 00:24 the agent lane
   registered its first application, Miadi.

**How they connect.** The JamAI door has to know who is knocking. Decision D1 asks how: with a
JamAI key that only Gérico holds, starting now, or by signing in with G.Music Accounts once it is
open to the internet, or the key first and the Accounts sign-in later.

## Aspects: who is in the story

- **Gérico**: the leader. He decides, and only he creates passwords and accounts.
- **♠️ Nyro**: wrote the JamAI plan and supervises the Accounts work overnight.
- **The Salix lane** (session `accounts-phase1-261202`): the agent carrying out Accounts Phase 1,
  step by step, writing each step's proof in its STATUS.md.
- **Sugi**: receives the agents' emails, checks the facts, and relays to Gérico. Sugi validated the
  JamAI plan ("PASS WITH NOTES") and checked the gateway.
- **Hermes**: wrote the G.Music Accounts repository on 2026-11-28.
- **Mia and William's team**: own Miadi. Connecting Miadi to G.Music Accounts is their work.

## Results: what exists now, and what is only planned

| what | state at 00:35 |
|---|---|
| G.Music Accounts on Eury | running, reachable only from Eury, steps 1 to 9 of 12 done with proof |
| Encrypted backup in B2 | 2 copies made and checked. The nightly one runs at 03:34 |
| First administrator | created by Gérico at 00:21 |
| Miadi application in Accounts | registered at 00:24, waiting for Mia and William's side |
| Restore test (step 10) | running overnight: restore a copy into a separate test and check it |
| Pull request (step 12) | opened overnight by the lane. Agents never merge it |
| JamAI door | plan written and validated. Nothing built |
| JamAI token lifetimes (D8) | decided by Gérico on 2026-12-02: same as Chimera |

## The decisions

Codes: D1 to D8 are the JamAI plan's own decisions (PLAN.md §9). AC1 to AC3 are the G.Music
Accounts choices.

### For the JamAI door

- **D1 Who may knock, and how (identity).** Choices: (a) a JamAI key now, which Gérico types once
  when he connects the app; (b) sign in with G.Music Accounts, which needs Accounts to be on the
  internet first and JamAI approved as its second application; (c) the key now and Accounts later.
  Already ruled out on 2026-11-28 by Gérico: using Miadi's accounts, because Miadi belongs to
  someone else. With (c), moving to Accounts later changes only the sign-in page; tokens stay as
  they are. **Unblocks building (P1).**
- **D2 The door's address.** Recommended `jamai-mcp.gmusicassembly.com`, or another name under
  gmusicassembly.com. (`jamai.gmusicassembly.com` is already the documentation site.) **Unblocks
  building (P1).**
- **D3 The app's name in ChatGPT.** « JamAI », and which developer name ChatGPT shows: gmusic, as
  for Chimera, or gmusic1007.
- **D4 Which tools in version 1.** Recommended: families T1 to T6 (melodies, rendering, listening,
  chords, separation, publishing), with T7 (MuseScore, which needs a screen) left out. Or a smaller
  first version.
- **D5 Where the code lives.** Recommended: a new repository `jamai-connector` under gmusic1007. Also:
  whether William's team is asked before their sign-in code (from the Miadi connector, Chimera) is
  copied into it.
- **D6 How ChatGPT gets a rendered sound.** Recommended: a private link nobody can guess, which
  stops working after 7 days or when the file is deleted. Or only through MCP resources, which
  ChatGPT may not be able to play.
- **D7 Who may sign in to version 1.** Recommended: Gérico alone. Or named others.
- **D8 (decided).** An access token lasts 8 hours, each refresh token works once, and a sign-in ends
  90 days after the person signed in.

Publishing a melody stays an action ChatGPT must ask Gérico to confirm, every time.

### For G.Music Accounts

- **AC1 Merge the Phase 1 pull request.** The lane opens it overnight with every step's proof. Gérico
  reads the summary and merges it when he agrees. Agents never merge it.
- **AC2 Open Accounts to the internet (the public route).** Today Accounts answers only on Eury.
  Opening `accounts.gmusicassembly.com` is Gérico's word alone. On that day, Authentik's address
  setting (its "Base URL", left at the Eury-only address during setup on purpose) changes to the
  public address. This is also the first condition for D1's choice (b).
- **AC3 Two-factor on the Backblaze B2 account.** Confirm that the B2 account that holds the
  encrypted copies has two-factor sign-in turned on. It was not confirmed during the night.

## A good order for the morning

1. Listen to the story.
2. D1 and D2: they are the only two that hold back the building of the JamAI door.
3. D3 to D7: each has a recommended answer that can be taken as is.
4. AC1: read the pull request and merge it.
5. AC2 and AC3: when he is ready. AC2 can wait as long as he wants.

## Open inquiries for the community

- In plain words, what was built tonight, what is only planned, and how do the JamAI door and G.Music Accounts connect?
- For D1, what does each choice (a JamAI key now, the G.Music Accounts sign-in later, or the key first and Accounts later) change for Gérico and for the work, and what does each one need first?
- Which decisions must Gérico make first tomorrow morning, which can take the recommended answer, and what does each one unblock?
- What does opening accounts.gmusicassembly.com to the internet (AC2) change, and what must happen before JamAI can sign people in with G.Music Accounts?

## Intended Use & Continuation

**The Deep Diver path.** A notebook from this document, the JamAI plan (PLAN.md), the Accounts lane's
brief and the Accounts architecture, asked the four inquiries above. Media for Gérico to hear and see
before he decides, kid-friendly and musical: two Audio Overviews telling the story and walking each
decision with its recommended answer, one in French and one in English; one infographic in each
language picturing the two projects, how they connect, and the decisions in order; then an
Interactive report that names them. Sugi places the media in a new space with these decisions, and
Gérico steers from there.

## Sources

- `../jamai-remote-mcp-261201/PLAN.md` (the JamAI plan, §9 holds D1 to D8)
- `../gmusic-accounts-phase1-261202/BRIEF.md` (the 12 steps of Accounts Phase 1)
- `gmusic1007/gmusic-accounts` `docs/architecture.md` and `docs/decisions/0001-phase-1-oidc-boundary.md`
