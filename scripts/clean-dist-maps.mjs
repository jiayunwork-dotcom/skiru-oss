#!/usr/bin/env node
/**
 * Release map guard for Skiru.
 *
 * `npm run build` generates source maps (`build.sourcemap: true`) so the Sentry
 * Vite plugin can upload them for release symbolication. Those maps must never
 * be handed to visitors: the published artifact is `dist/` and it must contain
 * no standalone `*.map` files and no `sourceMappingURL` links or map data in
 * pages, scripts or styles.
 *
 * This script is the last step of the `build` chain. It:
 *   1. deletes every `*.map` file under the output directory;
 *   2. removes `//#` / `//@` line directives and `/*#` / `/*@` block directives
 *      from JS/MJS/CJS/CSS/HTML text assets;
 *   3. fails non-zero if any text asset still mentions `sourceMappingURL`,
 *      so a future bundler output shape cannot silently leak map references.
 *
 * It is intentionally dependency-free and is exercised by
 * `src/lib/releaseGuard.test.ts`.
 */
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const MAP_FILE_EXTENSION = '.map'
export const TEXT_ASSET_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.html',
  '.htm',
])

/**
 * Remove source-map directive comments from bundle text.
 * Returns the cleaned text and the number of directives removed.
 *
 * Handles both the JS line form (`//# sourceMappingURL=...`, including the
 * legacy `//@` spelling) and the CSS/block form (`/*# sourceMappingURL=... *\/`).
 */
export function stripSourceMapDirectives(source) {
  let removed = 0

  let code = source.replace(
    /^[ \t]*\/\/[#@][ \t]*sourceMappingURL\b[^\r\n]*\r?\n?/gm,
    () => {
      removed += 1
      return ''
    },
  )

  code = code.replace(/\/\*[#@][ \t]*sourceMappingURL\b[\s\S]*?\*\//g, () => {
    removed += 1
    return ''
  })

  return { code, removed }
}

/**
 * Scrub a built output directory in place.
 *
 * @param {string} distDir absolute or cwd-relative path to the build output
 * @returns {{ root: string, mapsDeleted: number, directivesStripped: number,
 *   textAssetsScanned: number, residualReferences: string[] }}
 */
export function cleanDistMaps(distDir) {
  const root = resolve(distDir)
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    throw new Error(`[clean-dist-maps] build output directory not found: ${root}`)
  }

  const result = {
    root,
    mapsDeleted: 0,
    directivesStripped: 0,
    textAssetsScanned: 0,
    residualReferences: [],
  }

  const walk = (directory) => {
    for (const entry of readdirSync(directory)) {
      const fullPath = join(directory, entry)
      const stats = statSync(fullPath)

      if (stats.isDirectory()) {
        walk(fullPath)
        continue
      }

      if (entry.toLowerCase().endsWith(MAP_FILE_EXTENSION)) {
        rmSync(fullPath, { force: true })
        result.mapsDeleted += 1
        continue
      }

      if (!TEXT_ASSET_EXTENSIONS.has(extname(entry).toLowerCase())) continue

      result.textAssetsScanned += 1
      const original = readFileSync(fullPath, 'utf8')
      const { code, removed } = stripSourceMapDirectives(original)

      if (removed > 0) {
        writeFileSync(fullPath, code)
        result.directivesStripped += removed
      }

      if (code.includes('sourceMappingURL')) {
        result.residualReferences.push(relative(root, fullPath))
      }
    }
  }

  walk(root)
  return result
}

function runCli() {
  const distDir = process.argv[2] ?? join(process.cwd(), 'dist')
  const result = cleanDistMaps(distDir)
  const displayRoot = relative(process.cwd(), result.root) || result.root

  console.log(
    `[clean-dist-maps] ${displayRoot}: removed ${result.mapsDeleted} source-map file(s), ` +
      `stripped ${result.directivesStripped} sourceMappingURL directive(s) ` +
      `across ${result.textAssetsScanned} text asset(s)`,
  )

  if (result.residualReferences.length > 0) {
    console.error(
      `[clean-dist-maps] ERROR: sourceMappingURL references remain in: ` +
        result.residualReferences.join(', '),
    )
    process.exitCode = 1
  }
}

// Only run the CLI when invoked directly (`node scripts/clean-dist-maps.mjs`),
// not when the module is imported by tooling or tests.
const invokedEntry = process.argv[1] ? resolve(process.argv[1]) : ''
const currentModule = fileURLToPath(import.meta.url)
if (invokedEntry === currentModule) {
  runCli()
}
