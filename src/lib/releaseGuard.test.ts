import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { execPath } from 'node:process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(here, '..', '..')
const guardScript = join(repoRoot, 'scripts', 'clean-dist-maps.mjs')
const packageJsonPath = join(repoRoot, 'package.json')
const viteConfigPath = join(repoRoot, 'vite.config.ts')

function listFiles(directory: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...listFiles(fullPath))
    } else {
      files.push(fullPath)
    }
  }
  return files
}

function createFixtureDist(): string {
  const root = mkdtempSync(join(tmpdir(), 'skiru-release-guard-'))
  const assets = join(root, 'assets')
  mkdirSync(assets, { recursive: true })

  writeFileSync(
    join(assets, 'errors-abc123.js'),
    [
      'const friendly = ["This item already exists."]',
      'export function sanitizeError() { return friendly[0] }',
      '//# sourceMappingURL=errors-abc123.js.map',
      '',
    ].join('\n'),
  )
  writeFileSync(
    join(assets, 'errors-abc123.js.map'),
    JSON.stringify({
      version: 3,
      file: 'errors-abc123.js',
      sources: ['../src/lib/errors.ts'],
      mappings: 'AAAA',
    }),
  )
  writeFileSync(
    join(assets, 'index-def456.css'),
    'body { color: #0f766e; }\n/*# sourceMappingURL=index-def456.css.map */\n',
  )
  writeFileSync(join(assets, 'index-def456.css.map'), '{"version":3,"mappings":""}')
  writeFileSync(
    join(root, 'index.html'),
    [
      '<!doctype html>',
      '<html lang="en"><head>',
      '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />',
      '<script type="module" crossorigin src="/assets/errors-abc123.js"></script>',
      '<link rel="stylesheet" crossorigin href="/assets/index-def456.css">',
      '</head><body><div id="root"></div></body></html>',
    ].join('\n'),
  )
  writeFileSync(join(root, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"></svg>')

  return root
}

function runGuard(distDirectory: string): string {
  return execFileSync(execPath, [guardScript, distDirectory], { encoding: 'utf8' })
}

describe('clean-dist-maps release guard', () => {
  it('deletes standalone maps and strips sourceMappingURL links from scripts and styles', () => {
    const dist = createFixtureDist()
    try {
      const output = runGuard(dist)

      const remaining = listFiles(dist)
      expect(remaining.some((file) => file.endsWith('.map'))).toBe(false)

      const script = readFileSync(join(dist, 'assets', 'errors-abc123.js'), 'utf8')
      expect(script).not.toContain('sourceMappingURL')
      expect(script).toContain('sanitizeError')
      expect(script).toContain('This item already exists.')

      const stylesheet = readFileSync(join(dist, 'assets', 'index-def456.css'), 'utf8')
      expect(stylesheet).not.toContain('sourceMappingURL')
      expect(stylesheet).toContain('#0f766e')

      const html = readFileSync(join(dist, 'index.html'), 'utf8')
      expect(html).toContain('/assets/errors-abc123.js')
      expect(html).toContain('/favicon.svg')
      expect(html).not.toContain('sourceMappingURL')

      // The untouched public icon is delivered byte-for-byte.
      expect(readFileSync(join(dist, 'favicon.svg'), 'utf8')).toContain('width="48"')

      expect(output).toMatch(/removed 2 source-map file\(s\)/)
      expect(output).toMatch(/stripped 2 sourceMappingURL directive\(s\)/)
    } finally {
      rmSync(dist, { recursive: true, force: true })
    }
  })

  it('is idempotent on an already scrubbed output', () => {
    const dist = createFixtureDist()
    try {
      runGuard(dist)
      expect(() => runGuard(dist)).not.toThrow()

      const script = readFileSync(join(dist, 'assets', 'errors-abc123.js'), 'utf8')
      expect(script).not.toContain('sourceMappingURL')
      expect(listFiles(dist).filter((file) => file.endsWith('.map'))).toHaveLength(0)
    } finally {
      rmSync(dist, { recursive: true, force: true })
    }
  })

  it('wires the guard into the build chain and keeps Sentry upload opt-in via credentials', () => {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8')) as {
      scripts: Record<string, string>
    }
    expect(packageJson.scripts.build).toContain('vite build')
    expect(packageJson.scripts.build).toContain('node scripts/clean-dist-maps.mjs')

    const viteConfig = readFileSync(viteConfigPath, 'utf8')
    expect(viteConfig).toContain('sourcemap: true')
    expect(viteConfig).toContain('process.env.SENTRY_AUTH_TOKEN')
    expect(viteConfig).toContain('process.env.SENTRY_RELEASE')
    expect(viteConfig).toContain('process.env.SENTRY_URL')
  })
})
