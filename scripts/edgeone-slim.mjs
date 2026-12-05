#!/usr/bin/env node
/**
 * Idempotent post-merge slimming script for Tencent EdgeOne Makers cloud build.
 * Preserves all upstream runtime features & new themes while keeping build disk < 900 MB.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()

// 1. Remove non-blog bloat directories & yarn.lock
const removeTargets = ['docs', '.vitepress', '__tests__', 'functions', 'yarn.lock']
for (const rel of removeTargets) {
  const full = path.join(root, rel)
  if (fs.existsSync(full)) {
    fs.rmSync(full, { recursive: true, force: true })
    console.log(`[edgeone-slim] Removed ${rel}`)
  }
}

// 2. Slim package.json while keeping all upstream runtime dependencies
const pkgPath = path.join(root, 'package.json')
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))

delete pkg.packageManager
pkg.engines = { node: '>=20' }

pkg.dependencies = pkg.dependencies || {}
if (!pkg.dependencies.lodash) {
  pkg.dependencies.lodash = '^4.17.21'
}

const keepDevDeps = [
  '@types/node',
  '@types/react',
  '@waline/client',
  'autoprefixer',
  'cross-env',
  'next-sitemap',
  'postcss',
  'sharp',
  'tailwindcss',
  'typescript'
]
const defaults = {
  '@types/node': '22.20.5',
  '@types/react': '18.3.10',
  '@waline/client': '^3.16.1',
  autoprefixer: '^10.6.1',
  'cross-env': '^7.0.3',
  'next-sitemap': '^1.9.12',
  postcss: '^8.5.29',
  sharp: '^0.35.5',
  tailwindcss: '^3.4.19',
  typescript: '5.9.3'
}

const oldDev = pkg.devDependencies || {}
const oldDeps = pkg.dependencies || {}
const nextDev = {}
for (const name of keepDevDeps) {
  if (!oldDeps[name]) {
    nextDev[name] = oldDev[name] || defaults[name]
  }
}
pkg.devDependencies = nextDev

fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8')
console.log('[edgeone-slim] Slimmed package.json')

// 3. Ensure production webpack filesystem cache is disabled in next.config.js (saves ~724 MB)
const nextConfigPath = path.join(root, 'next.config.js')
if (fs.existsSync(nextConfigPath)) {
  let content = fs.readFileSync(nextConfigPath, 'utf8')
  if (!content.includes('config.cache = false')) {
    const replaced = content.replace(
      /(webpack\s*:\s*\(\s*config\s*,\s*\{[^}]*\}\s*\)\s*=>\s*\{)/,
      `$1\n    if (!dev) {\n      config.cache = false\n    }`
    )
    if (replaced !== content) {
      fs.writeFileSync(nextConfigPath, replaced, 'utf8')
      console.log('[edgeone-slim] Injected config.cache = false into next.config.js')
    } else {
      console.warn('[edgeone-slim] Warning: Could not match webpack signature in next.config.js')
    }
  }
}

// 4. Ensure .npmrc allows flexible Node versions & peer deps
fs.writeFileSync(
  path.join(root, '.npmrc'),
  'engine-strict=false\nlegacy-peer-deps=true\n',
  'utf8'
)

// 5. Ensure .gitignore tracks package-lock.json and ignores .edgeone/
const gitignorePath = path.join(root, '.gitignore')
if (fs.existsSync(gitignorePath)) {
  let gi = fs.readFileSync(gitignorePath, 'utf8')
  gi = gi
    .split(/\r?\n/)
    .filter(line => line.trim() !== 'package-lock.json')
    .join('\n')
  if (!gi.includes('.edgeone/')) {
    gi = gi.trimEnd() + '\n\n# edgeone\n.edgeone/\n'
  }
  fs.writeFileSync(gitignorePath, gi, 'utf8')
}

console.log('[edgeone-slim] Done.')
