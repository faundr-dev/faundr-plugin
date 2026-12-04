// Onde o hook gasta o tempo: cada parte marca quanto levou desde a anterior. Quando o hook passa do tempo, o registro
// de lentidão (failures.mjs) leva o evento e essas partes, e "Checagens que quebram" mostra a mediana de cada uma.
// Só nomes fixos e milissegundos: nada do projeto.
import { performance } from 'node:perf_hooks'

const phases = {}
let last = 0
let event = null

/** Marca a parte que acabou agora. A primeira marca conta desde o começo do processo (carregar o Node e o plugin). */
export function phase(name) {
  const now = performance.now()
  phases[name] = Math.round((phases[name] ?? 0) + now - last)
  last = now
}

/** O evento do hook (SessionStart, PostToolUse…), quando há um. */
export function setTimingEvent(name) {
  if (typeof name === 'string' && /^[A-Za-z]{1,40}$/.test(name)) event = name
}

// Etapas que a rota do hook devolve no Server-Timing (src/server/server-timing.ts); outras (da Cloudflare) ficam de fora.
const SERVER_PARTS = new Set(['read', 'auth', 'session', 'state', 'event', 'answer', 'total'])

/** Lê o Server-Timing da resposta do painel e guarda as etapas como server.<nome>. */
export function serverPhases(res) {
  const header = res?.headers?.get?.('server-timing')
  if (!header) return
  for (const part of header.split(',')) {
    const m = part.trim().match(/^([a-z]+);dur=(\d+(?:\.\d+)?)$/)
    if (m && SERVER_PARTS.has(m[1])) phases[`server.${m[1]}`] = Math.round(Number(m[2]))
  }
}

/** O que vai junto do registro de lentidão: { event, phases }. */
export const timingInfo = () => ({ event, phases: { ...phases } })
