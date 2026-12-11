#!/usr/bin/env node
// Route-by-route test of the eury studio (jgwill/eury apps/studio).
// Every write lands in a composition this script creates and then deletes.
//
//   STUDIO=http://127.0.0.1:3344 TOKEN=… SAMPLE=/path/take.m4a node studio-routes.mjs
//
// READ_SHELF / READ_SLUG name an existing composition for the read checks.
// Output: one JSON line per route, then a summary line.

import fs from "node:fs"

const BASE = (process.env.STUDIO ?? "http://127.0.0.1:3344").replace(/\/$/, "")
const TOKEN = process.env.TOKEN ?? ""
const SHELF = process.env.WRITE_SHELF ?? "synth"
const READ_SHELF = process.env.READ_SHELF ?? "jamai"
const READ_SLUG = process.env.READ_SLUG ?? "id-0011"
const SAMPLE = process.env.SAMPLE ?? ""
if (process.env.INSECURE === "1") process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"

const results = []
const auth = { authorization: `Bearer ${TOKEN}` }

async function call(label, method, path, { body, json, headers = {}, token = true, expect } = {}) {
  const init = { method, headers: { ...(token ? auth : {}), ...headers } }
  if (json !== undefined) {
    init.body = JSON.stringify(json)
    init.headers["content-type"] = "application/json"
  } else if (body !== undefined) {
    init.body = body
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
    else {
      const buf = Buffer.from(await res.arrayBuffer())
      note = `${type.split(";")[0]} ${buf.length} B`
    }
  } catch (error) {
    note = String(error.cause?.code ?? error.message)
  }
  const ok = Array.isArray(expect) ? expect.includes(status) : status === expect
  const row = { label, method, path: path.replace(TOKEN, "…"), status, ok, ms: Date.now() - started }
  if (!ok || note) row.note = note || JSON.stringify(data)?.slice(0, 200)
  results.push(row)
  console.log(JSON.stringify(row))
  return data
}

// Reads
await call("list page", "GET", "/", { token: false, expect: 200 })
await call("list filtered by shelf", "GET", `/?shelf=${READ_SHELF}`, { token: false, expect: 200 })
await call("composition page", "GET", `/compositions/${READ_SHELF}/${READ_SLUG}`, { token: false, expect: 200 })
await call("access without token", "GET", "/api/access", { token: false, expect: 200 })
const access = await call("access with token", "GET", "/api/access", { expect: 200 })
if (!access?.write) results.at(-1).ok = false
await call("manifest", "GET", `/api/compositions/${READ_SHELF}/${READ_SLUG}`, { token: false, expect: 200 })
const read = await call("manifest (token)", "GET", `/api/compositions/${READ_SHELF}/${READ_SLUG}`, { expect: 200 })
const present = (read?.composition?.clips ?? read?.clips ?? []).map((c) => c.filename)[0]
if (present) {
  await call("media without token", "GET", `/api/compositions/${READ_SHELF}/${READ_SLUG}/files/${present}`, { token: false, headers: { range: "bytes=0-1023" }, expect: [206, 200, 404] })
  await call("media by range (token)", "GET", `/api/compositions/${READ_SHELF}/${READ_SLUG}/files/${present}`, { headers: { range: "bytes=0-1023" }, expect: [206, 404] })
}
await call("recordings picker", "GET", `/api/shelves/${SHELF}/recordings`, { expect: 200 })
await call("episodes of a composition", "GET", `/api/compositions/${READ_SHELF}/${READ_SLUG}/episodes`, { expect: 200 })

// The gate
await call("create without token", "POST", `/api/shelves/${SHELF}/compositions`, { token: false, json: { title: "refused" }, expect: 401 })

// Writes, on a composition made for the test
const stamp = new Date().toISOString().replace(/\D/g, "").slice(2, 12)
const made = await call("create composition", "POST", `/api/shelves/${SHELF}/compositions`, { json: { title: `eury test ${stamp}` }, expect: 201 })
const slug = made?.composition?.slug
if (!slug) {
  console.log(JSON.stringify({ summary: "stopped: no composition created", results: results.length }))
  process.exit(1)
}
const C = `/api/compositions/${SHELF}/${slug}`
await call("edit songwriting", "PATCH", C, { json: { key: "A minor", bpm: 92 }, expect: 200 })

let take = null
if (SAMPLE) {
  const ext = SAMPLE.slice(SAMPLE.lastIndexOf("."))
  const up = await call("import a take (stream)", "POST", `/api/shelves/${SHELF}/recordings?name=eury-test${ext}`, { body: fs.readFileSync(SAMPLE), headers: { "content-type": "application/octet-stream" }, expect: 201 })
  take = up?.filename
}
if (take) {
  await call("attach clip", "POST", `${C}/clips`, { json: { filename: take, label: "eury test" }, expect: 201 })
  await call("clip media by range", "GET", `${C}/files/${take}`, { headers: { range: "bytes=0-1023" }, expect: 206 })
  await call("clip tempo", "POST", `${C}/clips/${take}/bpm`, { expect: 200 })
  await call("analyze voice", "POST", `/api/shelves/${SHELF}/analyze`, { json: { source: take }, expect: 200 })
  const tr = await call("transcribe clip", "POST", `${C}/clips/${take}/transcribe`, { json: { languages: ["fr"] }, expect: 200 })
  const texts = tr?.composition?.texts ?? []
  if (texts.length) await call("remove text", "DELETE", `${C}/texts/0`, { json: { filename: texts[0].filename }, expect: 200 })
  const cropped = await call("crop clip", "POST", `${C}/clips/${take}/crop`, { json: { start: 0, end: 1.5 }, expect: [200, 201] })
  const croppedName = cropped?.filename ?? cropped?.clip?.filename
  await call("remove clip", "DELETE", `${C}/clips/${take}`, { expect: 200 })
  if (croppedName && croppedName !== take) await call("remove cropped clip", "DELETE", `${C}/clips/${croppedName}`, { expect: [200, 404] })
}

// A one-pixel PNG
const png = Buffer.from("89504e470d0a1a0a0000000d4948445200000001000000010806000000" + "1f15c4890000000d4944415478da6364f8cf00000301010018dd8db00000000049454e44ae426082", "hex")
const img = await call("add image", "POST", `${C}/images?name=eury-test.png&label=test`, { body: png, headers: { "content-type": "image/png" }, expect: 201 })
const imgName = (img?.composition?.images ?? []).map((i) => i.filename).at(-1)
if (imgName) await call("remove image", "DELETE", `${C}/images/${imgName}`, { expect: 200 })

// A minimal MIDI file: one note
const mid = Buffer.from("4d546864000000060000000101e04d54726b0000000d00903c40836000803c4000ff2f00", "hex")
const upMid = await call("import a MIDI take", "POST", `/api/shelves/${SHELF}/recordings?name=eury-test.mid`, { body: mid, headers: { "content-type": "application/octet-stream" }, expect: 201 })
if (upMid?.filename) await call("attach MIDI take", "POST", `${C}/midi`, { json: { filename: upMid.filename, label: "test" }, expect: [200, 201] })
await call("remove songbird take (none)", "DELETE", `${C}/songbird-take`, { json: { mid: "none.mid" }, expect: [400, 404, 409] })

const episodes = await call("episodes choices", "GET", `${C}/episodes`, { expect: 200 })
const folder = (episodes?.choices ?? episodes?.episodes ?? []).map((e) => e.folder ?? e).find((f) => typeof f === "string")
if (folder) await call("relate to an episode (dry run)", "POST", `${C}/episodes`, { json: { episode: folder, dryRun: true }, expect: 200 })

await call("delete without confirm", "DELETE", C, { json: {}, expect: 400 })
await call("delete composition", "DELETE", C, { json: { confirm: slug }, expect: 200 })

const failed = results.filter((r) => !r.ok)
console.log(JSON.stringify({ summary: `${results.length - failed.length}/${results.length} as expected`, base: BASE, failed: failed.map((r) => `${r.method} ${r.path} ${r.status}`) }))
