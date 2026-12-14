#!/usr/bin/env python3
"""asgo-statements: an assembly.session-trace.v1 record and the seat's work phases, as the
statements send-session-trace.mjs sends. One span per ASGO step (S1 to S11, ASGO-FLOW.md),
the work phases under S7, the relays into the seat as events. A step eury cannot see is still
a span: seen "no", nominal timing, and the layer that holds it named.

  asgo-statements.py <asgo-trace.json> <work-statements.json> <extra.json> > statements.json
"""
import hashlib, json, sys
from datetime import datetime, timezone

asgo, work, extra = (json.load(open(p)) for p in sys.argv[1:4])
now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
name = asgo["session"]
launch = asgo["launch"]["started_at"]
t_launch = datetime.fromisoformat(launch).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
sent = asgo["first_message"]["sent"].split(" ")[0]
first = asgo["transcript"]["first_at"]
h = asgo["handles"]
fm = asgo["first_message"]

def step(key, label, who, where, start, end, inp, out, seen, **md):
    return {"key": key, "name": f"{key} {label}", "start": start, "end": end, "holds": key == "S7",
            "input": inp, "output": out,
            "metadata": {"who": who, "where": where, "seen": seen, **md}}

steps = [
    step("S1", "Ask", extra["S1"]["who"], extra["S1"]["where"], t_launch, t_launch,
         extra["S1"]["input"], extra["S1"]["output"], extra["S1"]["seen"],
         originSha256=fm["sha256"], originSource="primer (no Origin prompt section)", chatId=None, timing="nominal: before the primer"),
    step("S2", "Mission", "asgo on eury, primer author not recorded", "eury", t_launch, t_launch,
         "The mission as the seat received it.",
         f"Primer of {fm['bytes']} bytes, sha256 {fm['sha256'][:12]}. No Origin prompt section in it, so the primer's own bytes are the origin.",
         "yes", primer=f"~/.miadi/primers/{name}-{fm['utc_stamp']}.md", primerSha256=fm["sha256"]),
    step("S3", "Launch", f"{asgo['launch']['source']} → {asgo['tool']}, launched by {asgo['launch']['launched_by']}", asgo["host"], t_launch, sent,
         "Start the seat, paste the primer.",
         f"Registry line {asgo['launch']['registry_line']}, Claude session {h['claude_session_id']}, primer pasted at {sent}.",
         "yes", claudeSessionId=h["claude_session_id"], remoteUrl=h["remote_url"],
         remoteNameAsRegistered=h["remote_name_as_registered"] or "empty: X1 not live", registryLine=asgo["launch"]["registry_line"]),
    step("S4", "Bell", "asgo-notify", "eury → Muse Mail", extra["S4"]["start"], extra["S4"]["end"],
         "Tell Sugi the seat exists.", extra["S4"]["output"], "yes",
         registryLinesForName=asgo["launch"]["registry_lines_for_name"], mail=f"[asgo] {name}", log="~/.miadi/asgo-notify.log"),
    step("S5", "Hear and verify", "Sugi, veille-asgo-asco cron", "Muse, SSH to eury", extra["S4"]["end"], extra["S4"]["end"],
         "Sugi hears the bell and checks the seat.", "Not seen from eury: the watermark lives on Muse.", "no", timing="nominal", heldBy="Muse ~/workspace/asgo-watch/last-bell.txt"),
    step("S6", "Side chat opens", "Sugi", "Muse", extra["S4"]["end"], extra["S4"]["end"],
         "Open the side chat with the origin prompt quoted.", "Not seen from eury: brain.side_chat is null.", "no", timing="nominal", heldBy="Muse ~/workspace/asgo-handles/bindings.json"),
    step("S7", "Work, human in the loop", "Nyro (A4) on the seat; William and Gérico through relays", "eury", first, now,
         "The seat's work and every relay into it.", extra["S7"]["output"], "yes (the seat's half)"),
    step("S8", "Follow-up checks", "Sugi, one-shot cron", "Muse, SSH to eury", now, now,
         "Sugi checks the seat at intervals.", extra["S8"]["output"], "partly", timing="nominal"),
    step("S9", "Report and page", "the seat writes; Sugi publishes", "eury → Muse → R2", extra["S9"]["start"], now,
         "Report and page.", extra["S9"]["output"], "yes (report), page held", brief="briefs/a4-nairobi-miadi-llmops-261214/BRIEF-POUR-SUGI.md", briefSha256=extra["S9"]["briefSha256"]),
    step("S10", "Archive", "Sugi, archive protocol", "Muse → Gerico1007/sugi", now, now,
         "Archive the session.", "Not seen from eury: brain.archive is null.", "no", timing="nominal"),
    step("S11", "Close", "the seat stays until closed with its record", "Muse, eury", now, now,
         "Close or hold the seat.", extra["S11"]["output"], "yes", alive=str(asgo["alive"]).lower()),
]
phases = [dict(p, parent="S7") for p in work["phases"] + extra["phases"]]
out = {
    "traceId": hashlib.sha256(name.encode()).hexdigest()[:32],
    "sessionId": name,
    "name": f"{name} | ASGO flow S1 to S11",
    "expectProject": work["expectProject"], "service": "asgo", "aggregate": "phase",
    "tags": [name, "asgo-flow", "assembly.session-trace.v1", f"team-{asgo['team']}", asgo["agent"], asgo["tool"]],
    "metadata": {"schema": asgo["schema"], "team": asgo["team"], "agent": asgo["agent"], "engine": asgo["tool"], "host": asgo["host"],
                 "tmux": f"miadi-tmux://gmusic@{asgo['host']}:{name}", "claudeSessionId": h["claude_session_id"],
                 "primerSha256": fm["sha256"], "engineTrace": f"miadi-tracing:ceremony/trace/{work['traceId']}"},
    "start": t_launch, "end": now, "input": extra["root"]["input"], "output": extra["root"]["output"],
    "phases": steps + phases, "events": extra["events"], "scores": extra["scores"],
}
json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
