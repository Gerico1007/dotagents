// F9, offline: a trace whose rows run past one page of 100, with duplicate rows of one id.
// No key, no network: the provider is a fake fetch that pages with `meta.cursor` and returns only
// the field groups requested (`updatedAt` only with `fields=time`, as the v2 docs say).
//
//   node --test readtrace-pagination.test.mjs
//
// T1 runs the installed @miadi/tracing-langfuse 0.4.0. T2 to T6 run the PUBLIC `readTrace` of a
// candidate: the built package copied to a temporary folder, with `readTrace`'s first read
// replaced by the code in readtrace-pagination.patch.md. The installed package is not touched.
// Revised after Salix 590's review 02 (2026-12-14): request `time`, fields-aware fixture,
// ambiguous duplicates reported instead of resolved by list order.

import test from "node:test"
import assert from "node:assert/strict"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { LangfuseWriter } from "/usr/local/src/mightyeagle/packages/tracing-langfuse/dist/writer.js"

const PKG = "/usr/local/src/mightyeagle/packages/tracing-langfuse"
const TRACE = "0123456789abcdef0123456789abcdef"
const env = { CEREMONY_LANGFUSE_PUBLIC_KEY: "public-test", CEREMONY_LANGFUSE_SECRET_KEY: "secret-test", CEREMONY_LANGFUSE_BASE_URL: "https://langfuse.invalid" }

// ---- the candidate, built in isolation -------------------------------------------------------
const OLD_READ = /        const query = `traceId=\$\{encodeURIComponent\(traceId\)\}&limit=100`;\n        const read = await this\.call[\s\S]*?                byId\.set\(String\(o\.id\), o\);\n/
const NEW_READ = `        const query = \`traceId=\${encodeURIComponent(traceId)}&limit=100\`;
        const byId = new Map();
        const ambiguous = new Set();
        let cursor;
        let page = 0;
        do {
            page += 1;
            const read = await this.call(domain, \`/api/public/v2/observations?\${query}&fields=core,basic,time,trace_context,metadata\${cursor ? \`&cursor=\${encodeURIComponent(cursor)}\` : ""}\`);
            if (read.status === 404 && page === 1)
                return null;
            if (read.status >= 400)
                throw new LangfuseWriteError(read.status, \`reading trace \${traceId}: page \${page} answered \${read.status}, the read is incomplete\`);
            const data = rec(read.body).data;
            for (const o of Array.isArray(data) ? data.map(rec) : []) {
                if (o.traceId !== traceId)
                    continue;
                const id = String(o.id);
                const kept = byId.get(id);
                if (!kept) { byId.set(id, o); continue; }
                const a = typeof kept.updatedAt === "string" ? kept.updatedAt : "";
                const b = typeof o.updatedAt === "string" ? o.updatedAt : "";
                if (a && b && a !== b) { if (b > a) byId.set(id, o); }
                else if (JSON.stringify(kept) !== JSON.stringify(o)) ambiguous.add(id);
            }
            const next = rec(rec(read.body).meta).cursor;
            cursor = typeof next === "string" && next ? next : undefined;
            if (page > 1000)
                throw new LangfuseWriteError(508, \`reading trace \${traceId}: more than 1000 pages, the read is incomplete\`);
        } while (cursor);
`
const OLD_RETURN = "        return {\n            traceId,\n            observations: observations.map("
const NEW_RETURN = "        return {\n            traceId,\n            ...(ambiguous.size ? { ambiguousObservationIds: [...ambiguous].sort() } : {}),\n            observations: observations.map("

function buildCandidate() {
  const dir = mkdtempSync(join(tmpdir(), "readtrace-candidate-"))
  cpSync(join(PKG, "dist"), join(dir, "dist"), { recursive: true })
  mkdirSync(join(dir, "node_modules"))
  symlinkSync(join(PKG, "node_modules/@langfuse"), join(dir, "node_modules/@langfuse"))
  symlinkSync("/usr/local/src/mightyeagle/node_modules/@miadi", join(dir, "node_modules/@miadi"))
  writeFileSync(join(dir, "package.json"), JSON.stringify({ type: "module" }))
  const file = join(dir, "dist/writer.js")
  const src = readFileSync(file, "utf8")
  assert.match(src, OLD_READ, "the built readTrace no longer matches the anchor of the patch")
  assert.equal(src.split(OLD_RETURN).length, 2, "the return anchor must occur once")
  writeFileSync(file, src.replace(OLD_READ, NEW_READ).replace(OLD_RETURN, NEW_RETURN))
  return import(join(dir, "dist/writer.js"))
}
const candidate = await buildCandidate()

// ---- the fake provider ----------------------------------------------------------------------
const at = (m, s = 0) => new Date(Date.UTC(2026, 11, 14, 18, m, s)).toISOString()
// 60 children written twice (newer write listed first for odd ones), a root written twice on the
// last page, and two ids whose duplicates cannot be ordered: one without updatedAt on either row,
// one with the same updatedAt on both rows but different names.
function rows() {
  const out = []
  for (let i = 59; i >= 0; i--) {
    const writes = [1, 2].map((w) => ({ id: `obs${i}`, traceId: TRACE, name: `obs ${i} write ${w}`, type: "SPAN", parentObservationId: "root",
      startTime: new Date(Date.UTC(2026, 11, 14, 17, 0, i + 1)).toISOString(), updatedAt: at(w) }))
    out.push(...(i % 2 ? writes.reverse() : writes))
  }
  out.push({ id: "untimed", traceId: TRACE, name: "untimed write A", type: "EVENT", parentObservationId: "root", startTime: at(0, 30) },
           { id: "untimed", traceId: TRACE, name: "untimed write B", type: "EVENT", parentObservationId: "root", startTime: at(0, 30) },
           { id: "tied", traceId: TRACE, name: "tied write A", type: "EVENT", parentObservationId: "root", startTime: at(0, 31), updatedAt: at(5) },
           { id: "tied", traceId: TRACE, name: "tied write B", type: "EVENT", parentObservationId: "root", startTime: at(0, 31), updatedAt: at(5) })
  for (const w of [1, 2]) out.push({ id: "root", traceId: TRACE, name: `root write ${w}`, type: "AGENT", parentObservationId: null, startTime: "2026-12-14T17:00:00.000Z", updatedAt: at(w) })
  return out
}
const TIME_FIELDS = ["updatedAt", "createdAt", "completionStartTime"]

function fakeFetch({ failOnPage } = {}) {
  const all = rows()
  const pages = []
  const fields = []
  const fetch = async (url) => {
    const u = new URL(url)
    if (u.pathname.endsWith("/v2/observations")) {
      const limit = Number(u.searchParams.get("limit") ?? 50)
      const start = Number(u.searchParams.get("cursor") ?? 0)
      const groups = (u.searchParams.get("fields") ?? "core").split(",")
      pages.push(start / limit); fields.push(groups.join(","))
      if (failOnPage === start / limit) return new Response("upstream unavailable", { status: 503 })
      const data = all.slice(start, start + limit).map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => groups.includes("time") || !TIME_FIELDS.includes(k))))
      const next = start + limit < all.length ? String(start + limit) : undefined
      return Response.json({ data, meta: next ? { cursor: next } : {} })
    }
    if (u.pathname.endsWith("/scores")) return Response.json({ data: [] })
    return new Response("{}", { status: 404 })
  }
  return { fetch, pages, fields }
}
const read = (Writer, opts) => new Writer({ env, ...opts }).readTrace("ceremony", TRACE)

// ---- the checks -------------------------------------------------------------------------------
test("T1 defect: installed readTrace 0.4.0 reads one page, without `time`, and loses the root", async () => {
  const f = fakeFetch()
  const r = await read(LangfuseWriter, f)
  assert.deepEqual(f.pages, [0])
  assert.ok(!f.fields[0].split(",").includes("time"))
  assert.equal(r.observations.some((o) => o.id === "root"), false)
})

test("T2 candidate reads every page, asks for `time`, and finds the root", async () => {
  const f = fakeFetch()
  const r = await read(candidate.LangfuseWriter, f)
  assert.deepEqual(f.pages, [0, 1])
  assert.ok(f.fields.every((x) => x.split(",").includes("time")))
  assert.equal(r.observations.length, 63)
  assert.equal(r.observations.find((o) => o.id === "root")?.parentObservationId, null)
})

test("T3 candidate keeps the latest write by updatedAt, whatever the list order", async () => {
  const r = await read(candidate.LangfuseWriter, fakeFetch())
  const timed = r.observations.filter((o) => o.id.startsWith("obs") || o.id === "root")
  assert.equal(new Set(r.observations.map((o) => o.id)).size, r.observations.length)
  assert.ok(timed.every((o) => o.name.endsWith("write 2")), timed.filter((o) => !o.name.endsWith("write 2")).map((o) => o.name).join(", "))
})

test("T4 candidate reports duplicates it cannot order instead of choosing one by list order", async () => {
  const r = await read(candidate.LangfuseWriter, fakeFetch())
  assert.deepEqual(r.ambiguousObservationIds, ["tied", "untimed"])
})

test("T5 candidate reports an interrupted page as incomplete, never a partial result", async () => {
  await assert.rejects(read(candidate.LangfuseWriter, fakeFetch({ failOnPage: 1 })), /page 2 answered 503, the read is incomplete/)
})

test("T6 a trace that fits one page gives the same ids through 0.4.0 and the candidate", async () => {
  const small = () => { const f = fakeFetch(); const fetch = async (url) => { const u = new URL(url); if (u.pathname.endsWith("/v2/observations")) u.searchParams.set("limit", "1000"); return f.fetch(u.toString()) }; return { fetch } }
  const a = await read(LangfuseWriter, small())
  const b = await read(candidate.LangfuseWriter, small())
  assert.deepEqual(a.observations.map((o) => o.id).sort(), b.observations.map((o) => o.id).sort())
})
