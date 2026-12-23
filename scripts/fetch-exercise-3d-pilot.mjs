#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await readFile(join(root, 'scripts/exercise-3d-pilot-manifest.json'), 'utf8'))
const output = join(root, 'frontend/public/exercise-3d', manifest.commit.slice(0, 8))
const rawBase = `https://raw.githubusercontent.com/${manifest.repository}/${manifest.commit}`

const digest = bytes => createHash('sha256').update(bytes).digest('hex')

async function valid(path, file) {
  try {
    const bytes = await readFile(path)
    return bytes.length === file.bytes && digest(bytes) === file.sha256
  } catch {
    return false
  }
}

let downloaded = 0
let cached = 0
for (const file of manifest.files) {
  const destination = join(output, file.path)
  if (await valid(destination, file)) {
    cached += 1
    continue
  }
  const response = await fetch(`${rawBase}/${file.source}`)
  if (!response.ok) throw new Error(`${response.status} ao baixar ${file.source}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (bytes.length !== file.bytes || digest(bytes) !== file.sha256) {
    throw new Error(`Hash/tamanho divergente em ${file.source}`)
  }
  await mkdir(dirname(destination), { recursive: true })
  await writeFile(destination, bytes)
  downloaded += 1
}

const total = manifest.files.reduce((sum, file) => sum + file.bytes, 0)
console.log(`Exercise 3D pilot assets ready: ${manifest.files.length} files, ${total} bytes (${downloaded} downloaded, ${cached} cached).`)
