#!/usr/bin/env node
// Route-by-route test of the eury episode room (jgwill/eury apps/episodes),
// against a test Chronicle root (copies of episodes 250, 252, 253, 256).
// The wheel and Miadi are set unreachable on the server, so nothing leaves the host.
//
//   ROOM=http://127.0.0.1:3341 TOKEN=… node episodes-routes.mjs

const BASE = (process.env.ROOM ?? "http://127.0.0.1:3341").replace(/\/$/, "")
const TOKEN = process.env.TOKEN ?? ""
const EP = process.env.EPISODE ?? "250"
if (process.env.INSECURE === "1") process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"

const results = []
async function call(label, method, path, { json, token = true, expect } = {}) {
  const init = { method, headers: token ? { authorization: `Bearer ${TOKEN}` } : {} }
  if (json !== undefined) {
    init.body = JSON.stringify(json)
    init.headers["content-type"] = "application/json"
  }
  const started = Date.now()
  let status = 0
  let data = null
  let note = ""
  try {
    const res = await fetch(BASE + path, init)
    status = res.status
    const type = res.headers.get("content-type") ?? ""
    if (type.includes("json")) data = await res.json()
    else note = `${type.split(";")[0]} ${(await res.arrayBuffer()).byteLength} B`
  } catch (error) {
    note = String(error.cause?.code ?? error.message)
  }
  const ok = Array.isArray(expect) ? expect.includes(status) : status === expect
  const row = { label, method, path, status, ok, ms: Date.now() - started }
  if (!ok || note) row.note = note || JSON.stringify(data)?.slice(0, 220)
  results.push(row)
  console.log(JSON.stringify(row))
  return data
}

await call("shelf page", "GET", "/", { token: false, expect: 200 })
await call("episode page", "GET", `/episodes/${EP}`, { token: false, expect: 200 })
await call("new-episode page", "GET", "/episodes/new", { token: false, expect: 200 })
await call("access without token", "GET", "/api/access", { token: false, expect: 200 })
const access = await call("access with token", "GET", "/api/access", { expect: 200 })
if (!access?.write) results.at(-1).ok = false
const files = await call("episode files", "GET", `/api/episodes/${EP}/files`, { expect: 200 })
const first = (files?.files ?? files?.entries ?? []).map((f) => f.path ?? f.name ?? f).find((p) => typeof p === "string" && /\.(md|ya?ml|json)$/.test(p))
if (first) await call("one episode file", "GET", `/api/episodes/${EP}/files/${first.split("/").map(encodeURIComponent).join("/")}`, { expect: 200 })
await call("drawings marks (no drawing in this episode)", "GET", `/api/episodes/${EP}/drawings/marks?file=diagrams/none.smdf.json`, { expect: [404] })
await call("ceremonies list", "GET", `/api/episodes/${EP}/ceremonies`, { expect: [200, 404] })

// The gate
await call("answer without token", "POST", `/api/episodes/${EP}/attention/x`, { token: false, json: { answer: "no" }, expect: 401 })
await call("mint without token", "POST", "/api/episodes/new", { token: false, json: { title: "refused", goal: "refused", references: [] }, expect: 401 })

// Writes on the test root
await call("answer empty", "POST", `/api/episodes/${EP}/attention/none`, { json: { answer: "" }, expect: [404, 422] })
await call("open a ceremony without a person token", "POST", `/api/episodes/${EP}/ceremonies`, {
  json: { circle_id: "circle:test", type: "talking", direction: "east", intention: "test" },
  expect: [503, 400],
})
await call("mint (dry run)", "POST", "/api/episodes/new", {
  json: { title: "eury test on Larix", goal: "Test the mint door on a phone", references: ["miadi-chronicle://250"], number: 991, dryRun: true },
  expect: 200,
})
await call("mark a drawing", "POST", `/api/episodes/${EP}/drawings/marks`, { json: {}, expect: [400, 404, 422] })
await call("companion proxy refuses an unlisted path", "GET", "/api/companion/api/health", { expect: 404 })
await call("companion proxy (no companion on this host)", "GET", "/api/companion/health", { expect: [502, 503, 504] })
await call("tide companion", "POST", "/api/tide/companion", { json: {}, expect: [400, 500, 503] })

const failed = results.filter((r) => !r.ok)
console.log(JSON.stringify({ summary: `${results.length - failed.length}/${results.length} as expected`, base: BASE, failed: failed.map((r) => `${r.method} ${r.path} ${r.status}`) }))
