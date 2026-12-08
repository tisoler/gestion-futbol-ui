import { useMemo, useState } from 'react'
import { useApp } from '../contexts/app-context'
import { PageHeader, RadarChart } from '../components/ui'
import {
  activeInj, age, attStats, buildAttMap, cap, fx, f1, general, num,
  playerMatch, sortedPlayers,
} from '../lib/calculos'

export default function Comparar() {
  const { datos } = useApp()
  const players = useMemo(() => sortedPlayers(datos?.jugadores || []), [datos])
  const [aId, setAId] = useState<number | null>(null)
  const [bId, setBId] = useState<number | null>(null)

  if (!datos) return null
  const A = players.find((p) => p.id === aId) || players[0]
  const B = players.find((p) => p.id === bId && p.id !== A?.id) || players.find((p) => p.id !== A?.id) || players[0]
  if (!A || !B) return <PageHeader title="Comparar jugadores" subtitle="Cargá al menos dos jugadores." />

  const att = buildAttMap(datos.asistencias)
  const sa = attStats(att, A.id)
  const sb = attStats(att, B.id)
  const ma = playerMatch(datos.partidos, A.id)
  const mb = playerMatch(datos.partidos, B.id)
  const injA = datos.lesiones.filter((i) => i.idJugador === A.id).length
  const injB = datos.lesiones.filter((i) => i.idJugador === B.id).length
  const activeA = activeInj(datos.lesiones).some((i) => i.idJugador === A.id)
  const activeB = activeInj(datos.lesiones).some((i) => i.idJugador === B.id)

  const rows: {
    label: string
    a: number
    b: number
    fmt: (n: number) => string
    lower?: boolean
    neutral?: boolean
  }[] = [
    { label: 'Promedio general', a: general(A), b: general(B), fmt: f1 },
    { label: 'Capacidad técnica', a: cap(A, 'tc'), b: cap(B, 'tc'), fmt: f1 },
    { label: 'Capacidad física', a: cap(A, 'fi'), b: cap(B, 'fi'), fmt: f1 },
    { label: 'Capacidad táctica', a: cap(A, 'ta'), b: cap(B, 'ta'), fmt: f1 },
    { label: 'Aptitud psíquica', a: num(A.psiquica), b: num(B.psiquica), fmt: f1 },
    { label: 'Personalidad', a: num(A.personalidad), b: num(B.personalidad), fmt: f1 },
    { label: 'Asistencia', a: sa.pct, b: sb.pct, fmt: (n) => `${fx(n, 0)}%` },
    { label: 'Partidos jugados', a: ma.pj, b: mb.pj, fmt: (n) => fx(n, 0) },
    { label: 'Minutos', a: ma.min, b: mb.min, fmt: (n) => fx(n, 0) },
    { label: 'Goles', a: ma.g, b: mb.g, fmt: (n) => fx(n, 0) },
    { label: 'Asistencias (gol)', a: ma.a, b: mb.a, fmt: (n) => fx(n, 0) },
    { label: 'Amarillas', a: ma.am, b: mb.am, fmt: (n) => fx(n, 0), lower: true },
    { label: 'Rojas', a: ma.ro, b: mb.ro, fmt: (n) => fx(n, 0), lower: true },
    { label: 'Lesiones', a: injA, b: injB, fmt: (n) => fx(n, 0), lower: true },
    { label: 'Edad', a: age(A.nacimiento), b: age(B.nacimiento), fmt: (n) => fx(n, 0), neutral: true },
    { label: 'Peso (kg)', a: num(A.peso), b: num(B.peso), fmt: (n) => fx(n, 0), neutral: true },
    { label: 'Altura (cm)', a: num(A.altura), b: num(B.altura), fmt: (n) => fx(n, 0), neutral: true },
  ]

  const sel = (value: number, onChange: (id: number) => void) => (
    <select className="select" value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {players.map((p) => <option key={p.id} value={p.id}>{p.numero ? `${p.numero}. ` : ''}{p.nombre}</option>)}
    </select>
  )

  return (
    <>
      <PageHeader title="Comparar jugadores" />
      <div className="grid gap-3 md:grid-cols-2">
        <div className="panel">
          <h3>Perfil</h3>
          <div className="section-grid grid-2 mb-2" style={{ gap: '10px' }}>
            <label className="block min-w-0">
              <span className="tag mb-1" style={{ color: 'var(--accent)' }}>Jugador A</span>
              {sel(A.id, setAId)}
            </label>
            <label className="block min-w-0">
              <span className="tag mb-1">Jugador B</span>
              {sel(B.id, setBId)}
            </label>
          </div>
          <div className="flex justify-center">
            <RadarChart
              axes={['Técnica', 'Física', 'Táctica', 'Psíquica', 'Personalidad']}
              series={[
                { vals: [cap(A, 'tc'), cap(A, 'fi'), cap(A, 'ta'), num(A.psiquica), num(A.personalidad)], color: 'var(--accent)' },
                { vals: [cap(B, 'tc'), cap(B, 'fi'), cap(B, 'ta'), num(B.psiquica), num(B.personalidad)], color: 'var(--surface-fg)' },
              ]}
            />
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <span className="chip chip-accent">{A.nombre}</span>
            <span className="chip" style={{ background: 'var(--surface-fg)', color: 'var(--surface)' }}>{B.nombre}</span>
            {activeA && <span className="chip chip-bad">A lesionado</span>}
            {activeB && <span className="chip chip-bad">B lesionado</span>}
          </div>
        </div>
        <div className="panel">
          <h3>Cara a cara</h3>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th></th><th>{A.nombre}</th><th>{B.nombre}</th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const comparable = !r.neutral && Number.isFinite(r.a) && Number.isFinite(r.b) && r.a !== r.b
                  const betterA = comparable && (r.lower ? r.a < r.b : r.a > r.b)
                  const betterB = comparable && (r.lower ? r.b < r.a : r.b > r.a)
                  return (
                    <tr key={r.label}>
                      <td data-label="" className="muted">{r.label}</td>
                      <td data-label={A.nombre} className={`num ${betterA ? 'font-bold' : ''}`}>{r.fmt(r.a)}{betterA ? ' ▲' : ''}</td>
                      <td data-label={B.nombre} className={`num ${betterB ? 'font-bold' : ''}`}>{r.fmt(r.b)}{betterB ? ' ▲' : ''}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="muted mt-2 text-xs">▲ marca el mejor valor en cada fila (menos es mejor en tarjetas y lesiones).</p>
        </div>
      </div>
    </>
  )
}
