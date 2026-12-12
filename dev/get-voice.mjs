// Puts Wick's lifelike voice into the project so the site can serve it itself.
//   npm run voice:get
// - downloads the Kokoro-82M model (open source, Apache-2.0) once from Hugging Face
// - copies the chosen voices and the speech engine's runtime from node_modules
// Everything lands in public/, which is copied into dist/ by `npm run build`.
// These files are large, so they are kept out of git (.gitignore).
import { mkdir, copyFile, stat, writeFile } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pub = join(root, 'public')
const modelDir = join(pub, 'models', 'kokoro')
const HF = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/'
const FILES = ['config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/model_quantized.onnx']
export const VOICES = ['af_heart', 'af_bella', 'af_nicole', 'am_michael', 'am_fenrir', 'bf_emma', 'bm_george']

const exists = async (p) => {
  try {
    return (await stat(p)).size > 0
  } catch {
    return false
  }
}

async function download(file) {
  const out = join(modelDir, file)
  if (await exists(out)) {
    console.log(`  ✓ ${file} (already here)`)
    return
  }
  await mkdir(dirname(out), { recursive: true })
  const res = await fetch(HF + file)
  if (!res.ok) throw new Error(`${file}: ${res.status} ${res.statusText}`)
  const total = Number(res.headers.get('content-length') || 0)
  let got = 0
  let lastPct = -1
  const body = Readable.fromWeb(res.body)
  body.on('data', (chunk) => {
    got += chunk.length
    const pct = total ? Math.floor((got / total) * 100) : 0
    if (total > 5e6 && pct !== lastPct && pct % 10 === 0) {
      lastPct = pct
      console.log(`    ${file}: ${pct}% of ${(total / 1e6).toFixed(0)} MB`)
    }
  })
  await pipeline(body, createWriteStream(out + '.part'))
  const { rename } = await import('node:fs/promises')
  await rename(out + '.part', out)
  console.log(`  ✓ ${file}`)
}

// Connections to the model host can drop; try a few times before giving up.
async function withRetries(file) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await download(file)
    } catch (e) {
      if (attempt >= 6) throw e
      console.log(`    ${file}: connection dropped, retrying (${attempt})…`)
      await new Promise((r) => setTimeout(r, 1500 * attempt))
    }
  }
}

console.log('Wick’s lifelike voice')
console.log('• Model files')
for (const f of FILES) await withRetries(f)

console.log('• Voices')
await mkdir(join(modelDir, 'voices'), { recursive: true })
for (const v of VOICES) {
  await copyFile(join(root, 'node_modules', 'kokoro-js', 'voices', `${v}.bin`), join(modelDir, 'voices', `${v}.bin`))
  console.log(`  ✓ ${v}`)
}

console.log('• Speech engine runtime')
const ortDir = join(pub, 'ort')
await mkdir(ortDir, { recursive: true })
for (const f of ['ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm']) {
  await copyFile(join(root, 'node_modules', '@huggingface', 'transformers', 'dist', f), join(ortDir, f))
  console.log(`  ✓ ${f}`)
}

// A marker the app checks to know the voice is installed.
await writeFile(join(modelDir, 'installed.json'), JSON.stringify({ model: 'Kokoro-82M-v1.0 q8', voices: VOICES }, null, 2))
console.log('Done. Wick can now speak with a lifelike voice.')
