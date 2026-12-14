// Read a trace back through the factory reader (@miadi/tracing-langfuse LangfuseWriter.readTrace), metadata only.
// usage: set -a; . ~/.env.sugi; set +a; node readback.mjs <trace id>
import { LangfuseWriter } from "/usr/local/src/mightyeagle/packages/tracing-langfuse/dist/writer.js"
const e = process.env
const env = { CEREMONY_LANGFUSE_PUBLIC_KEY: e.LANGFUSE_PUBLIC_KEY, CEREMONY_LANGFUSE_SECRET_KEY: e.LANGFUSE_SECRET_KEY, CEREMONY_LANGFUSE_BASE_URL: e.LANGFUSE_BASE_URL }
const w = new LangfuseWriter({ env, timeoutMs: 30000 })
const r = await w.readTrace("ceremony", process.argv[2])
const byType = {}; for (const o of r?.observations ?? []) byType[o.type ?? "?"] = (byType[o.type ?? "?"] ?? 0) + 1
console.log(JSON.stringify({ readBy: "@miadi/tracing-langfuse LangfuseWriter.readTrace", traceId: r?.traceId, observations: r?.observations?.length, byType,
  root: r?.observations?.find((o) => !o.parentObservationId)?.name, sessionId: r?.observations?.[0]?.sessionId, scores: r?.scores?.map(({ name, value }) => ({ name, value })) }))
