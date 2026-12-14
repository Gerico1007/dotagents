# Proposed fix: `LangfuseWriter.readTrace` reads every page (F9)

Target: `packages/tracing-langfuse/src/writer.ts` in jgwill/Miadi (`@miadi/tracing-langfuse` 0.4.0
→ 0.5.0, since `TraceReadBack` gains a field). Revised after Salix 590's review 02.

Tests: `readtrace-pagination.test.mjs` beside this note. **6/6 on 2026-12-14.** T1 runs the
installed 0.4.0 and shows the defect. T2 to T6 run the public `readTrace` of a candidate: the
built package copied to a temporary folder, with the JavaScript equivalent of the change below.
The fixture returns `updatedAt` only when `fields` includes `time`. Not applied anywhere.

## The change

1. `TraceReadBack` gains `ambiguousObservationIds?: string[]`: ids that have several rows the
   reader cannot order.
2. `readTrace`'s first read becomes a loop over `meta.cursor` that asks for `fields=…,time` and
   keeps one row per id:

```ts
    const query = `traceId=${encodeURIComponent(traceId)}&limit=100`
    const byId = new Map<string, Rec>()
    const ambiguous = new Set<string>()
    let cursor: string | undefined
    let page = 0
    do {
      page += 1
      const read = await this.call(domain, `/api/public/v2/observations?${query}&fields=core,basic,time,trace_context,metadata${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`)
      if (read.status === 404 && page === 1) return null
      if (read.status >= 400) throw new LangfuseWriteError(read.status, `reading trace ${traceId}: page ${page} answered ${read.status}, the read is incomplete`)
      const data = rec(read.body).data
      for (const o of Array.isArray(data) ? data.map(rec) : []) {
        if (o.traceId !== traceId) continue
        const id = String(o.id)
        const kept = byId.get(id)
        if (!kept) { byId.set(id, o); continue }
        // Langfuse lists one row per write until it merges them. The later updatedAt wins.
        // Without two distinct timestamps the latest write is not known: say so, do not guess.
        const a = typeof kept.updatedAt === "string" ? kept.updatedAt : ""
        const b = typeof o.updatedAt === "string" ? o.updatedAt : ""
        if (a && b && a !== b) { if (b > a) byId.set(id, o) }
        else if (JSON.stringify(kept) !== JSON.stringify(o)) ambiguous.add(id)
      }
      const next = rec(rec(read.body).meta).cursor
      cursor = typeof next === "string" && next ? next : undefined
      if (page > 1000) throw new LangfuseWriteError(508, `reading trace ${traceId}: more than 1000 pages, the read is incomplete`)
    } while (cursor)
    const observations = [...byId.values()]
```

3. The returned object adds `...(ambiguous.size ? { ambiguousObservationIds: [...ambiguous].sort() } : {})`.

The scores read keeps its own `limit=100` query unchanged.

## What was checked on the live project, read only

`GET /api/public/v2/observations?…&fields=core,time` returns `updatedAt`. `fields=core` does
not. The trace `efbcebf9…`, sent twice, listed 178 rows for 95 ids at 17:18 UTC and 95 rows at
18:13 UTC: Langfuse merged the duplicate rows within the hour. So two things follow. Duplicates can
be seen right after a write and an hour later be gone. Paging matters for every trace of more than
100 observations, duplicates or not.
