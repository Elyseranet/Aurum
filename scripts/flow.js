#!/usr/bin/env node
/**
 * Aurum — Git Flow helper
 *
 * Usage:
 *   node scripts/flow.js feature <name>    → create feature/<name> from develop
 *   node scripts/flow.js finish            → finish current feature/hotfix branch
 *   node scripts/flow.js release           → create release/<version> from develop
 *   node scripts/flow.js release:finish    → merge release to main+develop, tag
 *   node scripts/flow.js hotfix <name>     → create hotfix/<name> from main
 */

const { execSync } = require('child_process')
const fs = require('fs')

function run(cmd, opts = {}) {
  console.log(`\x1b[90m> ${cmd}\x1b[0m`)
  return execSync(cmd, { stdio: 'inherit', ...opts })
}

function runSilent(cmd) {
  return execSync(cmd).toString().trim()
}

function getCurrentBranch() {
  return runSilent('git rev-parse --abbrev-ref HEAD')
}

function getRootVersion() {
  return JSON.parse(fs.readFileSync('package.json', 'utf-8')).version
}

const [,, command, name] = process.argv

switch (command) {

  // ── feature:start ──────────────────────────────────────────────────────────
  case 'feature': {
    if (!name) { console.error('❌  Usage: flow.js feature <name>'); process.exit(1) }
    run('git checkout develop')
    run('git pull --rebase origin develop || true')
    run(`git checkout -b feature/${name}`)
    console.log(`\n✅  Feature branch ready: feature/${name}`)
    console.log(`    → Develop, commit your changes, then: npm run flow:finish`)
    break
  }

  // ── finish (feature or hotfix) ─────────────────────────────────────────────
  case 'finish': {
    const branch = getCurrentBranch()
    const isFeature = branch.startsWith('feature/')
    const isHotfix  = branch.startsWith('hotfix/')

    if (!isFeature && !isHotfix) {
      console.error(`❌  Not on a feature or hotfix branch (current: ${branch})`)
      process.exit(1)
    }

    // 1. Bump version
    run('node scripts/version.js')

    // 2. Commit version bump
    run('git add -A')
    run(`git commit -m "chore: bump version to ${getRootVersion()}"`)

    // 3. Merge back
    const target = isHotfix ? 'main' : 'develop'
    run(`git checkout ${target}`)
    run(`git merge --no-ff ${branch} -m "merge: ${branch} → ${target}"`)

    // 4. If hotfix: also merge to develop
    if (isHotfix) {
      run(`git checkout develop`)
      run(`git merge --no-ff main -m "merge: back-merge hotfix ${branch} to develop"`)
    }

    // 5. Delete branch
    run(`git branch -d ${branch}`)
    console.log(`\n✅  ${branch} merged into ${target} — version ${getRootVersion()}`)
    break
  }

  // ── release:start ──────────────────────────────────────────────────────────
  case 'release': {
    const version = getRootVersion()
    run('git checkout develop')
    run(`git checkout -b release/${version}`)
    console.log(`\n✅  Release branch ready: release/${version}`)
    console.log(`    → Do final checks, then: npm run flow:release:finish`)
    break
  }

  // ── release:finish ─────────────────────────────────────────────────────────
  case 'release:finish': {
    const branch = getCurrentBranch()
    if (!branch.startsWith('release/')) {
      console.error(`❌  Not on a release branch (current: ${branch})`)
      process.exit(1)
    }
    const version = branch.replace('release/', '')

    // Merge to main
    run('git checkout main')
    run(`git merge --no-ff ${branch} -m "release: v${version}"`)
    run(`git tag -a v${version} -m "Release v${version}"`)

    // Back-merge to develop
    run('git checkout develop')
    run(`git merge --no-ff ${branch} -m "merge: back-merge release v${version} to develop"`)

    run(`git branch -d ${branch}`)
    console.log(`\n✅  Released v${version} — tagged on main, merged back to develop`)
    break
  }

  // ── hotfix:start ───────────────────────────────────────────────────────────
  case 'hotfix': {
    if (!name) { console.error('❌  Usage: flow.js hotfix <name>'); process.exit(1) }
    run('git checkout main')
    run(`git checkout -b hotfix/${name}`)
    console.log(`\n✅  Hotfix branch ready: hotfix/${name}`)
    console.log(`    → Fix the issue, then: npm run flow:finish`)
    break
  }

  default:
    console.error(`❌  Unknown command: ${command}`)
    console.error('    Available: feature | finish | release | release:finish | hotfix')
    process.exit(1)
}
