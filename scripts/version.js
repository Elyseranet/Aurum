#!/usr/bin/env node
/**
 * Aurum — Version bump script
 *
 * Usage:
 *   node scripts/version.js              → auto-detect from branch name
 *   node scripts/version.js minor        → force minor bump
 *   node scripts/version.js patch        → force patch bump
 *   node scripts/version.js major        → force major bump
 *
 * Branch rules:
 *   feature/* → minor (+0.1.0)
 *   hotfix/*  → patch (+0.0.1)
 *   release/* → major (+1.0.0)
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const PACKAGES = [
  'package.json',
  'packages/backend/package.json',
  'packages/frontend/package.json',
  'packages/desktop/package.json',
  'packages/shared/package.json',
]

function getCurrentBranch() {
  return execSync('git rev-parse --abbrev-ref HEAD').toString().trim()
}

function detectBumpType(branch) {
  if (branch.startsWith('feature/')) return 'minor'
  if (branch.startsWith('hotfix/'))  return 'patch'
  if (branch.startsWith('release/')) return 'major'
  return null
}

function bumpVersion(version, type) {
  const [major, minor, patch] = version.split('.').map(Number)
  switch (type) {
    case 'major': return `${major + 1}.0.0`
    case 'minor': return `${major}.${minor + 1}.0`
    case 'patch': return `${major}.${minor}.${patch + 1}`
    default: throw new Error(`Unknown bump type: ${type}`)
  }
}

function updatePackageJson(filePath, newVersion) {
  const pkg = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  const prev = pkg.version
  pkg.version = newVersion
  fs.writeFileSync(filePath, JSON.stringify(pkg, null, 2) + '\n')
  return prev
}

// ── Main ──────────────────────────────────────────────────────────────────────

const explicitType = process.argv[2]
const branch = getCurrentBranch()
const bumpType = explicitType || detectBumpType(branch)

if (!bumpType) {
  console.error(`❌  Cannot determine bump type from branch "${branch}".`)
  console.error('    Expected: feature/*, hotfix/*, release/*, or explicit arg (major|minor|patch)')
  process.exit(1)
}

const rootPkg = JSON.parse(fs.readFileSync('package.json', 'utf-8'))
const currentVersion = rootPkg.version
const newVersion = bumpVersion(currentVersion, bumpType)

for (const file of PACKAGES) {
  if (fs.existsSync(file)) {
    updatePackageJson(file, newVersion)
  }
}

console.log(`✅  Version bumped: ${currentVersion} → ${newVersion}  (${bumpType}, branch: ${branch})`)
