import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { dirname, extname, join, normalize, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const sourceRoot = join(repositoryRoot, "apps/web/src")
const entryPoint = join(sourceRoot, "main.tsx")
const maximumRuntimeLines = 500
const failures = []

const removedPaths = [
  ".buildloop/requirement-traceability.json",
  "apps/web/src/App.tsx",
  "apps/web/src/App.test.tsx",
  "apps/web/src/data",
  "apps/web/src/events",
  "apps/web/src/integrations",
  "apps/web/src/legacy",
  "apps/web/tests/e2e.spec.ts",
  "packages/schemas/openapi/night-owl-api.yaml",
  "services/api/api/observability.py",
  "services/api/api/openapi.py"
]

for (const path of removedPaths) {
  if (existsSync(join(repositoryRoot, path))) failures.push(`removed path exists: ${path}`)
}

const trackedOutputPattern =
  /(^|\/)(dist|build|coverage|playwright-report|test-results|output|__pycache__)(\/|$)|\.py[co]$/
const trackedFiles = execFileSync("git", ["ls-files"], {
  cwd: repositoryRoot,
  encoding: "utf8"
})
  .split("\n")
  .filter(Boolean)

for (const path of trackedFiles.filter((path) => trackedOutputPattern.test(path))) {
  failures.push(`generated output is tracked: ${path}`)
}

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? walk(path) : [path]
  })
}

const runtimeFiles = walk(sourceRoot).filter((path) => {
  const sourcePath = relative(sourceRoot, path).split(sep).join("/")
  return (
    [".ts", ".tsx"].includes(extname(path)) &&
    !sourcePath.endsWith(".d.ts") &&
    !sourcePath.includes(".test.") &&
    !sourcePath.startsWith("test/") &&
    sourcePath !== "design-system/tokens.ts"
  )
})
const runtimeSet = new Set(runtimeFiles.map(normalize))

function importsFor(source) {
  const imports = new Set()
  const patterns = [
    /\bfrom\s+["']([^"']+)["']/g,
    /\bimport\s*["']([^"']+)["']/g,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g
  ]
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) imports.add(match[1])
  }
  return [...imports]
}

function resolveSourceImport(importer, specifier) {
  if (!specifier.startsWith("@/") && !specifier.startsWith(".")) return null
  const base = specifier.startsWith("@/")
    ? join(sourceRoot, specifier.slice(2))
    : resolve(dirname(importer), specifier)
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx")
  ]) {
    if (runtimeSet.has(normalize(candidate))) return normalize(candidate)
  }
  return null
}

const graph = new Map()
const productionImports = new Set()
for (const file of runtimeFiles) {
  const source = readFileSync(file, "utf8")
  const sourcePath = relative(sourceRoot, file).split(sep).join("/")
  const lineCount = source.split(/\r?\n/).length
  if (lineCount > maximumRuntimeLines) {
    failures.push(`${sourcePath} has ${lineCount} lines (limit ${maximumRuntimeLines})`)
  }

  const specifiers = importsFor(source)
  const resolvedImports = specifiers.map((specifier) => ({
    specifier,
    target: resolveSourceImport(file, specifier)
  }))
  graph.set(normalize(file), resolvedImports.map(({ target }) => target).filter(Boolean))

  for (const specifier of specifiers) {
    if (!specifier.startsWith("@/") && !specifier.startsWith(".")) {
      productionImports.add(
        specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : specifier.split("/")[0]
      )
    }
    if (/^@\/(legacy|data|events|integrations)(\/|$)/.test(specifier)) {
      failures.push(`${sourcePath} imports removed boundary ${specifier}`)
    }
    if (
      (specifier.startsWith("@/") || specifier.startsWith(".")) &&
      !resolveSourceImport(file, specifier) &&
      ![".css", ".png", ".svg"].includes(extname(specifier))
    ) {
      failures.push(`${sourcePath} has an unresolved source import: ${specifier}`)
    }
  }

  const layer = sourcePath.split("/")[0]
  for (const { specifier, target } of resolvedImports.filter(({ target }) => target)) {
    const targetPath = relative(sourceRoot, target).split(sep).join("/")
    const targetLayer = targetPath.split("/")[0]
    if (layer === "auth" && ["api", "app", "features", "components"].includes(targetLayer)) {
      failures.push(`${sourcePath} reverses the auth boundary through ${specifier}`)
    }
    if (
      layer === "api" &&
      sourcePath !== "api/ApiProvider.tsx" &&
      ["app", "auth", "features", "components"].includes(targetLayer)
    ) {
      failures.push(`${sourcePath} reverses the API boundary through ${specifier}`)
    }
    if (["lib", "components"].includes(layer) && ["api", "app", "auth", "features"].includes(targetLayer)) {
      failures.push(`${sourcePath} makes a shared module depend on ${specifier}`)
    }
    if (layer === "features" && targetLayer === "features") {
      const owner = sourcePath.split("/")[1]
      const targetOwner = targetPath.split("/")[1]
      if (targetOwner !== owner && targetOwner !== "student-shared") {
        failures.push(`${sourcePath} crosses from feature ${owner} into ${targetOwner}`)
      }
    }
  }
}

const reachable = new Set()
const pending = [normalize(entryPoint)]
while (pending.length) {
  const file = pending.pop()
  if (!file || reachable.has(file)) continue
  reachable.add(file)
  pending.push(...(graph.get(file) ?? []))
}

for (const file of runtimeFiles) {
  if (!reachable.has(normalize(file))) {
    failures.push(`runtime module is unreachable from main.tsx: ${relative(sourceRoot, file)}`)
  }
}

const packageJson = JSON.parse(readFileSync(join(repositoryRoot, "apps/web/package.json"), "utf8"))
for (const dependency of Object.keys(packageJson.dependencies ?? {})) {
  if (!productionImports.has(dependency)) failures.push(`unused frontend production dependency: ${dependency}`)
}

if (failures.length) {
  console.error(`Frontend architecture check failed (${failures.length}):`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(
  `Frontend architecture check passed: ${runtimeFiles.length} reachable modules, ` +
    `${productionImports.size} production packages, ${maximumRuntimeLines}-line limit, no tracked output.`
)
