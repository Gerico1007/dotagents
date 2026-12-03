# Gérico's answers, 2026-12-03, 12:39 to 12:58 EST

Given one at a time, in French, in session `A4-jamai-remote-mcp-261201`. Recorded in
`../jamai-remote-mcp-261201/PLAN.md` §9 (D1 to D7) and here (AC1 to AC3).

| code | answer |
|---|---|
| D1 | A JamAI key now, sign-in through G.Music Accounts later |
| D2 | `jamai-mcp.gmusicassembly.com` |
| D3 | « JamAI », developer name gmusic, as for Chimera |
| D4 | T1 to T6 in v1, T7 (MuseScore) out |
| D5 | New repository `gmusic1007/jamai-connector`. The OAuth mechanism is copied from `@miadi/connector` (`jgwill/Miadi`, MIT) with its notice, and William's team is told |
| D6 | Unguessable private links that expire after 7 days |
| D7 | Gérico and named others, each with a key of their own. Names given later, before the door opens to them. A guest publishes to a space of their own, never to Gérico's page. No tool to browse a guest's workspace in v1 |
| D8 | (decided 2026-12-02) Chimera's lifetimes: 8 h access, single-use refresh, 90 days |
| AC1 | Merge PR #2: done by Nyro at 12:54, merge commit `eb5e650` in `gmusic1007/gmusic-accounts` `main` |
| AC2 | Not yet. Accounts stays on loopback until Miadi's side or JamAI needs it |
| AC3 | Later. Two-factor on the B2 account stays unconfirmed |

Gérico's question during D5: « La serrure de Chimera vient d'où, miadi.gmusicassembly.com ? » Answer
given: `@miadi/connector` from `jgwill/Miadi`, running on Eury at `mcp.gmusicassembly.com`, which
asks Miadi (Eury, `gmusicassembly.com/miadi/`) to recognize a person.

Gérico's question during D7: « Je peux tu savoir ce qu'ils font comme musique sans qu'ils publient
sur le site ? » Answer given: yes, the two are separate. That led to the per-guest space above.
