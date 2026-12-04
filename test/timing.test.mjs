// Hook lento: o registro leva o evento e quanto levou cada parte, inclusive as etapas do painel (Server-Timing).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { phase, serverPhases, setTimingEvent, timingInfo } from '../bin/timing.mjs'

test('timing: partes em ordem, etapas do painel e evento só com nome válido', async () => {
  phase('boot')
  await new Promise((r) => setTimeout(r, 30))
  phase('wait')
  serverPhases({ headers: new Headers({ 'server-timing': 'read;dur=2, auth;dur=180.6, cfL4;desc="x", total;dur=950' }) })
  setTimingEvent('Post Tool Use')
  setTimingEvent('PostToolUse')
  const { event, phases } = timingInfo()
  assert.equal(event, 'PostToolUse')
  assert.ok(phases.boot >= 0)
  assert.ok(phases.wait >= 25, `wait ${phases.wait}`)
  assert.equal(phases['server.auth'], 181)
  assert.equal(phases['server.total'], 950)
  assert.equal(phases['server.cfL4'], undefined)
  // Resposta sem o cabeçalho (painel antigo) não quebra nada.
  serverPhases({ headers: new Headers() })
  serverPhases(null)
})
