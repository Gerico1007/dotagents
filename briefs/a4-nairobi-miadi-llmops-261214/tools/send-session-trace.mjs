#!/usr/bin/env node
// A Claude Code session, sent to Langfuse as one trace over OTLP (ingestion v4).
//
//   node send-session-trace.mjs <transcript.jsonl> <statements.json> [--dry-run]
//
// statements.json names the trace, its phases (reviewed input and output for each)
// and its scores. The transcript gives the rest: one `generation` per model call,
// with its model, its token usage and its real timing, and one `tool` per tool call,
// named by the call's description. Each generation and tool hangs under the phase
// whose time window holds it. Ids are derived from the trace id, so sending again
// writes the same ids: Langfuse lists one row per write, a reader keeps the last row of each id.
//
// Keys come from the environment: LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY and
// LANGFUSE_BASE_URL, or the llmops names CEREMONY_LANGFUSE_*. They are never printed.
// Text that holds a host path or a key prefix is refused before anything is sent.
// Pattern: Salix's send-ceremony-spans.mjs (Episode 590), extended with generations and tools.

import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"

const [transcriptFile, statementsFile, ...flags] = process.argv.slice(2)
if (!transcriptFile || !statementsFile) throw Error("usage: send-session-trace.mjs <transcript.jsonl> <statements.json> [--dry-run]")
const dryRun = flags.includes("--dry-run")
const st = JSON.parse(readFileSync(statementsFile, "utf8"))
const entries = readFileSync(transcriptFile, "utf8").split("\n").filter(Boolean)
  .map((l) => { try { return JSON.parse(l) } catch { return null } }).filter(Boolean)

const FORBIDDEN = /(\/home\/|\/srv\/|\/tmp\/|\/etc\/|sk-lf-|pk-lf-)/i
const reviewed = (s, where) => {
  if (typeof s !== "string" || !s.length || s.length > 1500 || FORBIDDEN.test(s)) throw Error(`Refused text in ${where}: only reviewed summaries, no host path or key`)
  return s
}
if (!/^[0-9a-f]{32}$/.test(st.traceId)) throw Error("traceId must be 32 hex characters")
const id16 = (key) => createHash("sha256").update(`${st.traceId}:${key}`).digest("hex").slice(0, 16)
const nano = (iso) => String(BigInt(Date.parse(iso)) * 1000000n)
const s = (key, v) => ({ key, value: { stringValue: String(v) } })
const n = (key, v) => ({ key, value: { intValue: String(v) } })
const arr = (key, vs) => ({ key, value: { arrayValue: { values: vs.map((v) => ({ stringValue: v })) } } })

const ROOT = id16("root")
const shared = [
  s("session.id", st.sessionId),
  s("langfuse.trace.name", reviewed(st.name, "name")),
  arr("langfuse.trace.tags", st.tags ?? []),
  ...Object.entries(st.metadata ?? {}).map(([k, v]) => s(`langfuse.trace.metadata.${k}`, reviewed(String(v), `metadata.${k}`))),
  ...(st.userId ? [s("user.id", st.userId)] : []),
]

const phases = st.phases.map((p) => ({ ...p, spanId: id16(`phase:${p.key}`), t0: Date.parse(p.start), t1: Date.parse(p.end) }))
const parentAt = (iso) => {
  const t = Date.parse(iso)
  const holding = phases.filter((p) => p.t0 <= t && t <= p.t1).sort((a, b) => b.t0 - a.t0)
  return holding[0]?.spanId ?? ROOT
}

const spans = []
const span = ({ spanId, parentSpanId, name, start, end, attributes }) =>
  spans.push({ traceId: st.traceId, spanId, ...(parentSpanId ? { parentSpanId } : {}), name, kind: 1,
    startTimeUnixNano: nano(start), endTimeUnixNano: nano(end), attributes: [...shared, ...attributes] })

span({ spanId: ROOT, name: st.name, start: st.start, end: st.end, attributes: [
  s("langfuse.observation.type", "agent"),
  s("langfuse.observation.input", reviewed(st.input, "root input")),
  s("langfuse.observation.output", reviewed(st.output, "root output")),
] })
for (const p of phases) span({ spanId: p.spanId, parentSpanId: ROOT, name: reviewed(p.name, p.key), start: p.start, end: p.end, attributes: [
  s("langfuse.observation.type", "span"),
  s("langfuse.observation.input", reviewed(p.input, `${p.key} input`)),
  s("langfuse.observation.output", reviewed(p.output, `${p.key} output`)),
] })

// Model calls: one generation per message id, from the entry that asked to the last block of the answer.
const calls = new Map()
let lastAsk = null
const toolStarts = new Map()
for (const e of entries) {
  if (!e.timestamp) continue
  if (e.type === "assistant" && e.message?.id) {
    const c = calls.get(e.message.id) ?? { start: lastAsk ?? e.timestamp, model: e.message.model, n: calls.size + 1 }
    c.end = e.timestamp; c.usage = e.message.usage
    calls.set(e.message.id, c)
    for (const b of e.message.content ?? []) if (b.type === "tool_use") toolStarts.set(b.id, { start: e.timestamp, tool: b.name, label: b.input?.description ?? b.input?.skill ?? b.name })
  } else if (e.type === "user") {
    lastAsk = e.timestamp
    const content = Array.isArray(e.message?.content) ? e.message.content : []
    for (const b of content) if (b.type === "tool_result" && toolStarts.has(b.tool_use_id)) toolStarts.get(b.tool_use_id).end = e.timestamp
  }
}
for (const [mid, c] of calls) {
  const u = c.usage ?? {}
  const usage = { input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cache_read_input_tokens: u.cache_read_input_tokens ?? 0, cache_creation_input_tokens: u.cache_creation_input_tokens ?? 0 }
  span({ spanId: id16(`gen:${mid}`), parentSpanId: parentAt(c.end), name: `${c.model} call ${String(c.n).padStart(2, "0")}`, start: c.start, end: c.end, attributes: [
    s("langfuse.observation.type", "generation"),
    s("langfuse.observation.model.name", c.model),
    s("gen_ai.request.model", c.model),
    s("langfuse.observation.usage_details", JSON.stringify(usage)),
    n("gen_ai.usage.input_tokens", usage.input), n("gen_ai.usage.output_tokens", usage.output),
  ] })
}
for (const [tid, t] of toolStarts) {
  if (!t.end || FORBIDDEN.test(t.label)) continue
  span({ spanId: id16(`tool:${tid}`), parentSpanId: parentAt(t.start), name: t.label, start: t.start, end: t.end, attributes: [
    s("langfuse.observation.type", "tool"),
    s("langfuse.observation.input", t.tool),
    s("langfuse.observation.metadata.tool", t.tool),
  ] })
}

const summary = { traceId: st.traceId, sessionId: st.sessionId, spans: spans.length, phases: phases.length, generations: calls.size,
  tools: spans.filter((x) => x.attributes.some((a) => a.key === "langfuse.observation.type" && a.value.stringValue === "tool")).length }
if (dryRun) { console.log(JSON.stringify({ dryRun: true, ...summary })); process.exit(0) }

const env = process.env
const pk = env.LANGFUSE_PUBLIC_KEY || env.CEREMONY_LANGFUSE_PUBLIC_KEY
const sk = env.LANGFUSE_SECRET_KEY || env.CEREMONY_LANGFUSE_SECRET_KEY
const host = new URL(env.LANGFUSE_BASE_URL || env.CEREMONY_LANGFUSE_BASE_URL || "")
const auth = "Basic " + Buffer.from(`${pk}:${sk}`).toString("base64")
const call = (path, init = {}) => fetch(new URL(path, host), { ...init, headers: { Authorization: auth, "Content-Type": "application/json", ...(init.headers ?? {}) } })

const projects = await (await call("/api/public/projects")).json()
const project = projects.data?.[0]
if (!project || project.name !== st.expectProject) throw Error(`Keys reach ${project?.name ?? "nothing"}, expected ${st.expectProject}`)

const sent = await call("/api/public/otel/v1/traces", { method: "POST", headers: { "x-langfuse-ingestion-version": "4" },
  body: JSON.stringify({ resourceSpans: [{ resource: { attributes: [s("service.name", st.service ?? "miadi-session-trace")] }, scopeSpans: [{ scope: { name: "miadi.session.trace" }, spans }] }] }) })
const result = await sent.json().catch(() => ({}))
if (!sent.ok || Number(result.partialSuccess?.rejectedSpans ?? 0) > 0) throw Error(`OTLP rejected (${sent.status}) ${JSON.stringify(result).slice(0, 300)}`)

const scores = []
for (const sc of st.scores ?? []) {
  const body = { id: createHash("sha256").update(`${st.traceId}:score:${sc.name}`).digest("hex").slice(0, 32), traceId: st.traceId,
    name: sc.name, value: sc.value, dataType: sc.dataType ?? "NUMERIC", comment: reviewed(sc.comment, `score ${sc.name}`) }
  const r = await call("/api/public/scores", { method: "POST", body: JSON.stringify(body) })
  if (!r.ok) throw Error(`score ${sc.name} refused (${r.status})`)
  scores.push(sc.name)
}
console.log(JSON.stringify({ http: sent.status, ...summary, scores, project: project.name,
  address: `miadi-tracing:ceremony/trace/${st.traceId}`, url: `${host.origin}/project/${project.id}/traces/${st.traceId}` }))
