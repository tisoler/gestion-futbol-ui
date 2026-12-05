import { GR, type TestDef } from '../constantes'
import type {
  Asistencia,
  Evaluacion,
  Jugador,
  Lesion,
  Partido,
} from '../types'

export const p2 = (n: number) => String(n).padStart(2, '0')

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
}

export const fd = (iso?: string | null): string => {
  if (!iso) return ''
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

export const addDays = (iso: string, n: number): string => {
  const [y, m, d] = iso.split('-').map(Number)
  const t = new Date(y, m - 1, d + n)
  return `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`
}

export const num = (x: unknown): number => {
  if (x === '' || x === null || x === undefined) return NaN
  const n = parseFloat(String(x).replace(',', '.'))
  return Number.isNaN(n) ? NaN : n
}

export const tm = (x: unknown): number => {
  if (x === null || x === undefined || x === '') return NaN
  const s = String(x)
  if (s.includes(':')) {
    const [m, sec] = s.split(':')
    return num(m) * 60 + num(sec)
  }
  return num(s)
}

export const mean = (arr: number[]): number => {
  const valid = arr.filter(Number.isFinite)
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : NaN
}

export const fx = (n: number, d = 1): string =>
  Number.isFinite(n)
    ? n.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d })
    : '–'

export const f1 = (n: number) => fx(n, 1)

export const age = (iso?: string | null): number => {
  if (!iso) return NaN
  const b = new Date(iso)
  const t = new Date()
  let a = t.getFullYear() - b.getFullYear()
  const m = t.getMonth() - b.getMonth()
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) a--
  return a
}

export const gavg = (p: Jugador, g: keyof typeof GR): number => {
  const items = GR[g].items
  return mean(items.map((_, i) => num(p.vals?.[`${g}_${i}`])))
}

export const autoCap = (p: Jugador, k: 'tc' | 'fi' | 'ta'): number => {
  if (k === 'tc') return gavg(p, 'tc')
  if (k === 'fi') return gavg(p, 'fi')
  return mean([gavg(p, 'of'), gavg(p, 'df')])
}

export const cap = (p: Jugador, k: 'tc' | 'fi' | 'ta'): number => {
  const v = k === 'tc' ? p.capTc : k === 'fi' ? p.capFi : p.capTa
  const n = num(v)
  return Number.isFinite(n) ? n : autoCap(p, k)
}

export const general = (p: Jugador): number =>
  mean([cap(p, 'tc'), cap(p, 'fi'), cap(p, 'ta'), num(p.psiquica), num(p.personalidad)])

export const sortedPlayers = (players: Jugador[]): Jugador[] =>
  [...players].sort(
    (a, b) => (Number(a.numero) || 999) - (Number(b.numero) || 999) || (a.nombre || '').localeCompare(b.nombre || ''),
  )

export type AttMap = Record<string, Record<number, string>>

export const buildAttMap = (asistencias: Asistencia[]): AttMap => {
  const map: AttMap = {}
  for (const a of asistencias) {
    const fecha = a.fecha.slice(0, 10)
    if (!map[fecha]) map[fecha] = {}
    map[fecha][a.idJugador] = a.estado
  }
  return map
}

export interface AttStats {
  A: number
  J: number
  I: number
  L: number
  days: number
  pct: number
}

export const attStats = (att: AttMap, pid: number, prefix?: string): AttStats => {
  let A = 0, J = 0, I = 0, L = 0, days = 0
  for (const d in att) {
    if (prefix && !d.startsWith(prefix)) continue
    const m = att[d]
    if (!Object.keys(m).length) continue
    days++
    const c = m[pid]
    if (c === 'A') A++
    else if (c === 'J') J++
    else if (c === 'I') I++
    else if (c === 'L') L++
  }
  const total = A + J + I + L
  return { A, J, I, L, days, pct: total ? (A / total) * 100 : NaN }
}

export const activeInj = (lesiones: Lesion[], date = today()): Lesion[] =>
  lesiones.filter((i) => i.desde && i.desde <= date && (!i.hasta || i.hasta >= date))

export const result = (m: Partido): 'G' | 'E' | 'P' | '' => {
  const a = num(m.golesFavor)
  const b = num(m.golesContra)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return ''
  return a > b ? 'G' : a < b ? 'P' : 'E'
}

export const playerMatch = (matches: Partido[], pid: number) => {
  let pj = 0, min = 0, g = 0, a = 0, am = 0, ro = 0
  for (const m of matches) {
    const s = m.estadisticas?.find((x) => x.idJugador === pid)
    if (!s) continue
    const played = s.titular || Number(s.minutos) > 0
    if (played) pj++
    min += Number(s.minutos) || 0
    g += Number(s.goles) || 0
    a += Number(s.asistencias) || 0
    am += Number(s.amarillas) || 0
    ro += Number(s.rojas) || 0
  }
  return { pj, min, g, a, am, ro }
}

export const parseRec = (
  test: TestDef,
  valores: Record<string, string | number> | undefined,
): Record<string, number> => {
  const x: Record<string, number> = {}
  for (const f of test.campos) {
    const raw = valores?.[f.k]
    x[f.k] = (f as { t?: string }).t === 'time' ? tm(raw) : (f as { t?: string }).t === 'text' ? NaN : num(raw)
  }
  for (const c of test.calculados) {
    const r = c.fn(x)
    x[c.k] = Number.isFinite(r) ? r : NaN
  }
  return x
}

export const getEval = (
  evaluaciones: Evaluacion[],
  pid: number,
  fecha: string,
  test: string,
) => evaluaciones.find((e) => e.idJugador === pid && e.fecha.slice(0, 10) === fecha && e.test === test)

export const latestMain = (evaluaciones: Evaluacion[], test: TestDef) => {
  const out: Record<number, { v: number; fecha: string }> = {}
  evaluaciones
    .filter((e) => e.test === test.id)
    .sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
    .forEach((e) => {
      const x = parseRec(test, e.valores)[test.main]
      if (Number.isFinite(x)) out[e.idJugador] = { v: x, fecha: e.fecha }
    })
  return out
}

export const injuryDays = (i: Lesion): number => {
  if (!i.desde) return 0
  const end = i.hasta ? new Date(i.hasta) : new Date()
  return Math.max(0, Math.round((end.getTime() - new Date(i.desde).getTime()) / 86400000) + 1)
}

export const monthKey = (iso: string) => iso.slice(0, 7)
