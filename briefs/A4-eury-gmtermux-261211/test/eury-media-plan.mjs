#!/usr/bin/env node
// Prototype for phase 4: what the R2 choice would send, computed with r2-media's
// own `plan` (keys and links from the file's sha256, no network call).
//
//   node eury-media-plan.mjs <studio-root> [--json]
//
// Needs r2-media resolvable (npm install r2-media@0.1.0 beside it) and its
// config (~/.config/r2-media/r2.env or ~/.config/gbravo/r2.env); only the
// public URL is used, no credential is read for a plan.

import fs from "node:fs"
import path from "node:path"
import { createMediaStore, loadConfig } from "r2-media"

const root = process.argv[2]
const asJson = process.argv.includes("--json")
if (!root) {
  console.error("usage: eury-media-plan.mjs <studio-root> [--json]")
  process.exit(2)
}

const { config } = loadConfig({ requireCredentials: false })
const store = createMediaStore({ config })

const AUDIO = new Set([".m4a", ".mp3", ".wav", ".ogg", ".webm", ".aac", ".flac", ".opus"])
const VIDEO = new Set([".mp4", ".mov", ".mkv"])
const IMAGE = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"])
const kindOf = (name) => {
  const ext = path.extname(name).toLowerCase()
  return AUDIO.has(ext) ? "voice" : VIDEO.has(ext) ? "video" : IMAGE.has(ext) ? "image" : null
}

const rows = []
for (const shelf of fs.readdirSync(root, { withFileTypes: true })) {
  if (!shelf.isDirectory() || shelf.name.startsWith(".")) continue
  const shelfDir = path.join(root, shelf.name)
  for (const comp of fs.readdirSync(shelfDir, { withFileTypes: true })) {
    const dir = path.join(shelfDir, comp.name)
    if (!comp.isDirectory() || !fs.existsSync(path.join(dir, "composition.json"))) continue
    for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
      const kind = file.isFile() ? kindOf(file.name) : null
      if (!kind) continue
      const p = await store.plan(path.join(dir, file.name), { namespace: `eury/${shelf.name}/${comp.name}` })
      rows.push({ shelf: shelf.name, composition: comp.name, file: file.name, kind, size: p.size, key: p.key, url: p.url })
    }
  }
}

const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`
const byKind = {}
for (const r of rows) {
  byKind[r.kind] ??= { files: 0, bytes: 0 }
  byKind[r.kind].files += 1
  byKind[r.kind].bytes += r.size
}
if (asJson) {
  console.log(JSON.stringify({ root, files: rows.length, byKind, rows }, null, 1))
} else {
  for (const [kind, t] of Object.entries(byKind)) console.log(`${kind.padEnd(6)} ${String(t.files).padStart(4)} files  ${mb(t.bytes)}`)
  console.log(`total  ${String(rows.length).padStart(4)} files  ${mb(rows.reduce((a, r) => a + r.size, 0))}`)
  if (rows[0]) console.log(`example: ${rows[0].url}`)
}
