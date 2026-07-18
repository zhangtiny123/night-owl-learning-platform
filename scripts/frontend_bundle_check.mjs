import { existsSync, readdirSync, statSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const assetsDirectory = join(repositoryRoot, "apps/web/dist/assets")
const maximumChunkBytes = 225 * 1024
const maximumTotalBytes = 650 * 1024
if (!existsSync(assetsDirectory)) {
  console.error("Frontend bundle check failed: run the production build first.")
  process.exit(1)
}
const javascriptAssets = readdirSync(assetsDirectory)
  .filter((file) => file.endsWith(".js"))
  .map((file) => ({ file, bytes: statSync(join(assetsDirectory, file)).size }))
  .sort((left, right) => right.bytes - left.bytes)

if (!javascriptAssets.length) {
  console.error("Frontend bundle check failed: no production JavaScript assets were found.")
  process.exit(1)
}

const failures = javascriptAssets
  .filter(({ bytes }) => bytes > maximumChunkBytes)
  .map(({ file, bytes }) => `${file} is ${bytes} bytes (chunk limit ${maximumChunkBytes})`)
const totalBytes = javascriptAssets.reduce((total, asset) => total + asset.bytes, 0)
if (totalBytes > maximumTotalBytes) {
  failures.push(`total JavaScript is ${totalBytes} bytes (limit ${maximumTotalBytes})`)
}
if (javascriptAssets.some(({ file }) => /legacy/i.test(file))) {
  failures.push("a production JavaScript asset still has a legacy chunk name")
}

if (failures.length) {
  console.error(`Frontend bundle check failed (${failures.length}):`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(
  `Frontend bundle check passed: ${javascriptAssets.length} chunks, ${totalBytes} bytes total, ` +
    `largest ${javascriptAssets[0].file} at ${javascriptAssets[0].bytes} bytes.`
)
