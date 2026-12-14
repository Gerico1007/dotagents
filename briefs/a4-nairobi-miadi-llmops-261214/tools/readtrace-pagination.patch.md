# Proposed fix: `LangfuseWriter.readTrace` reads every page (F9)

Target: `packages/tracing-langfuse/src/writer.ts` in jgwill/Miadi (`@miadi/tracing-langfuse` 0.4.0
→ 0.4.1). Tests: `readtrace-pagination.test.mjs` beside this note, 4/4 on 2026-12-14 against the
built 0.4.0 (T1 shows the defect, T2 to T4 accept the reader below). Not applied anywhere.

Replace the first read of `readTrace` with a call to a private helper, and keep the rest (scores,
mapping) as it is:

```ts
  /** Every row of the trace, every page, one per observation id, its latest write kept. */
  private async readObservationRows(domain: TracingDomain, traceId: string): Promise<Rec[] | null> {
    const query = `traceId=${encodeURIComponent(traceId)}&limit=100&fields=core,basic,trace_context,metadata`
    const byId = new Map<string, Rec>()
    let cursor: string | undefined
    let page = 0
    do {
      page += 1
      const read = await this.call(domain, `/api/public/v2/observations?${query}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`)
      if (read.status === 404 && page === 1) return null
      if (read.status >= 400) throw new LangfuseWriteError(read.status, `reading trace ${traceId}: page ${page} answered ${read.status}, the read is incomplete`)
      const data = rec(read.body).data
      for (const o of Array.isArray(data) ? data.map(rec) : []) {
        if (o.traceId !== traceId) continue
        const kept = byId.get(String(o.id))
        // The latest write wins: by updatedAt when the provider gives it, else the later row.
        if (!kept || !kept.updatedAt || !o.updatedAt || String(o.updatedAt) >= String(kept.updatedAt)) byId.set(String(o.id), o)
      }
      const next = rec(rec(read.body).meta).cursor
      cursor = typeof next === "string" && next ? next : undefined
      if (page > 1000) throw new LangfuseWriteError(508, `reading trace ${traceId}: more than 1000 pages, the read is incomplete`)
    } while (cursor)
    return [...byId.values()]
  }
```

In `readTrace`:

```ts
    const rows = await this.readObservationRows(domain, traceId)
    if (!rows || rows.length === 0) return null
    const observations = rows
```

The scores call keeps its own `traceId=…&limit=100` query, so it needs its own name for it once
`query` moves into the helper.

Open point for the factory: whether v2 rows carry `updatedAt` under some `fields` group. If they
do not, "the later row" is the rule, and T3 shows that it depends on the provider's listing order.
