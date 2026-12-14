// F9, offline: a trace whose rows run past one page of 100 (Langfuse lists one row per write).
// No key, no network: the provider is a fake fetch that pages with `meta.cursor` like v2 does.
//
//   node --test readtrace-pagination.test.mjs
//
// T1 shows the defect of @miadi/tracing-langfuse 0.4.0 (`readTrace` reads one page).
// T2 to T4 are the acceptance checks for the fix proposed in `readtrace-pagination.patch.md`:
// every page read, one observation per id kept by its latest write, and an interrupted read
// reported as incomplete instead of returned as a partial success.

import test from "node:test"
import assert from "node:assert/strict"
import { LangfuseWriter, LangfuseWriteError } from "/usr/local/src/mightyeagle/packages/tracing-langfuse/dist/writer.js"

const TRACE = "0123456789abcdef0123456789abcdef"
const env = { CEREMONY_LANGFUSE_PUBLIC_KEY: "public-test", CEREMONY_LANGFUSE_SECRET_KEY: "secret-test", CEREMONY_LANGFUSE_BASE_URL: "https://langfuse.invalid" }

// 60 children written twice and a root written twice: 122 rows, newest start first, so the root
// is on the last page. For odd children the newer write is listed first, so list order is not
// write order.
function rows() {
  const out = []
  for (let i = 59; i >= 0; i--) {
    const writes = [1, 2].map((w) => ({ id: `obs${i}`, traceId: TRACE, name: `obs ${i} write ${w}`, type: "SPAN", parentObservationId: "root",
      startTime: new Date(Date.UTC(2026, 11, 14, 17, 0, i + 1)).toISOString(), updatedAt: new Date(Date.UTC(2026, 11, 14, 18, w)).toISOString() }))
    out.push(...(i % 2 ? writes.reverse() : writes))
  }
  for (const w of [1, 2]) out.push({ id: "root", traceId: TRACE, name: `root write ${w}`, type: "AGENT", parentObservationId: null,
    startTime: "2026-12-14T17:00:00.000Z", updatedAt: new Date(Date.UTC(2026, 11, 14, 18, w)).toISOString() })
  return out
}

function fakeFetch({ failOnPage } = {}) {
  const all = rows()
  const pages = []
  const fetch = async (url) => {
    const u = new URL(url)
    if (u.pathname.endsWith("/v2/observations")) {
      const limit = Number(u.searchParams.get("limit") ?? 50)
      const start = Number(u.searchParams.get("cursor") ?? 0)
      pages.push(start / limit)
      if (failOnPage === start / limit) return new Response("upstream unavailable", { status: 503 })
      const next = start + limit < all.length ? String(start + limit) : undefined
      return Response.json({ data: all.slice(start, start + limit), meta: next ? { cursor: next } : {} })
    }
    if (u.pathname.endsWith("/scores")) return Response.json({ data: [] })
    return new Response("{}", { status: 404 })
  }
  return { fetch, pages }
}

// The proposed reader, as a subclass so the test runs against the built package unchanged.
// Its body is the TypeScript of readtrace-pagination.patch.md.
class PagedReader extends LangfuseWriter {
  async readObservationRows(domain, traceId) {
    const query = `traceId=${encodeURIComponent(traceId)}&limit=100&fields=core,basic,trace_context,metadata`
    const byId = new Map()
    let cursor
    let page = 0
    do {
      page += 1
      const read = await this.call(domain, `/api/public/v2/observations?${query}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`)
      if (read.status === 404 && page === 1) return null
      if (read.status >= 400) throw new LangfuseWriteError(read.status, `reading trace ${traceId}: page ${page} answered ${read.status}, the read is incomplete`)
      for (const o of Array.isArray(read.body?.data) ? read.body.data : []) {
        if (o.traceId !== traceId) continue
        const kept = byId.get(String(o.id))
        // The latest write wins: by updatedAt when the provider gives it, else the later row.
        if (!kept || !kept.updatedAt || !o.updatedAt || o.updatedAt >= kept.updatedAt) byId.set(String(o.id), o)
      }
      cursor = typeof read.body?.meta?.cursor === "string" && read.body.meta.cursor ? read.body.meta.cursor : undefined
      if (page > 1000) throw new LangfuseWriteError(508, `reading trace ${traceId}: more than 1000 pages, the read is incomplete`)
    } while (cursor)
    return [...byId.values()]
  }
}

test("T1 defect: readTrace 0.4.0 reads one page and loses the root", async () => {
  const { fetch, pages } = fakeFetch()
  const read = await new LangfuseWriter({ env, fetch }).readTrace("ceremony", TRACE)
  assert.deepEqual(pages, [0])
  assert.equal(read.observations.some((o) => o.id === "root"), false)
  assert.ok(read.observations.length < 61, `returned ${read.observations.length} of 61`)
})

test("T2 every page is read and the root is found", async () => {
  const { fetch, pages } = fakeFetch()
  const obs = await new PagedReader({ env, fetch }).readObservationRows("ceremony", TRACE)
  assert.deepEqual(pages, [0, 1])
  assert.equal(obs.length, 61)
  assert.equal(obs.find((o) => o.id === "root")?.parentObservationId, null)
})

test("T3 one observation per id, kept by its latest write whatever the list order", async () => {
  const { fetch } = fakeFetch()
  const obs = await new PagedReader({ env, fetch }).readObservationRows("ceremony", TRACE)
  assert.equal(new Set(obs.map((o) => o.id)).size, obs.length)
  assert.ok(obs.every((o) => o.name.endsWith("write 2")), obs.filter((o) => !o.name.endsWith("write 2")).map((o) => o.name).join(", "))
})

test("T4 an interrupted page is an error that says incomplete, not a partial success", async () => {
  const { fetch } = fakeFetch({ failOnPage: 1 })
  await assert.rejects(new PagedReader({ env, fetch }).readObservationRows("ceremony", TRACE), (e) => e instanceof LangfuseWriteError && /incomplete/.test(e.message))
})
