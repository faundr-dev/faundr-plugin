// As regras de design liam arquivos fora do app (backup fora do git, mockup em docs/design, saída gerada, página da
// imagem de compartilhamento): metade dos alarmes falsos de design arquivados em 2026-11.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { loadProject } from '../bin/design-project.mjs'

const UI = /\.(tsx|jsx|vue|svelte|astro|html?)$/

function project(git) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'faundr-outside-'))
  const files = {
    'src/App.tsx': 'export const App = () => <div />',
    'backup_pre_fix/App.tsx': 'export const Old = () => <div />',
    'docs/design/mock.html': '<div></div>',
    'graphify-out/graph.html': '<div></div>',
    'mockups/home.html': '<div></div>',
    'public/og-image.html': '<div></div>',
    'private-data/report.html': '<div></div>',
    '.gitignore': 'private-data/\n',
  }
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true })
    fs.writeFileSync(path.join(root, rel), text)
  }
  if (git) spawnSync('git', ['init', '-q'], { cwd: root })
  return root
}

test('design: só as telas do app entram nas regras (com git, o .gitignore vale)', () => {
  const root = project(true)
  assert.deepEqual(loadProject(root, UI).ui.map((f) => f.rel), ['src/App.tsx'])
})

test('design: sem git, mockups, backups e saída gerada também ficam de fora', () => {
  const root = project(false)
  assert.deepEqual(loadProject(root, UI).ui.map((f) => f.rel).sort(), ['private-data/report.html', 'src/App.tsx'])
})
