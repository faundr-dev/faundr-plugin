// As regras de segredos rodam no hook de cada ferramenta. Modificador dentro da regex ((?s:…), (?i:…)) só existe
// do Node 23 em diante: no Node 20 a 22 o hook quebrava com SyntaxError a cada chamada (3.240 vezes no 0.155.0).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SECRET_RULES } from '../dist/secret-rules.mjs'

const MODIFIER = /\(\?-?[a-z]+[:)]/

test('regras de segredo: nenhuma usa modificador dentro da regex', () => {
  const sources = SECRET_RULES.flatMap((r) => [r.regex, r.path?.source, ...(r.stop ?? []).map((s) => s.source)]).filter(Boolean)
  assert.deepEqual(sources.filter((s) => MODIFIER.test(s)), [])
})

test('regras de segredo: a do Kubernetes ainda acha o segredo em várias linhas', () => {
  const rule = SECRET_RULES.find((r) => r.id === 'kubernetes-secret-yaml')
  const yaml = 'apiVersion: v1\nkind: Secret\nmetadata:\n  name: db\ndata:\n  password: c3VwZXJzZWNyZXRwYXNzd29yZA==\n'
  assert.match(yaml, new RegExp(rule.regex, rule.flags))
})
