import { Link } from 'react-router-dom'
import { CalendarDays, TriangleAlert, Trophy } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { EmptyState, LineChart, PageHeader, StatPill } from '../components/ui'
import {
  activeInj, attStats, buildAttMap, cap, fd, general, mean, num,
  playerMatch, result, sortedPlayers, today, fx,
} from '../lib/calculos'
import { MESES } from '../constantes'

export default function Dashboard() {
  const { datos, club, equipo, demo, base } = useApp()
  if (!datos) return <EmptyState title="Sin equipo" text="Elegí un club y un equipo para empezar." />

  const players = sortedPlayers(datos.jugadores)
  if (!players.length) {
    return (
      <>
        <PageHeader title={club?.nombre || 'Inicio'} subtitle={equipo ? `${equipo.nombre} · ${equipo.temporada}` : ''} />
        <EmptyState
          title="Primero cargá el plantel"
          text="Las asistencias, evaluaciones y partidos se completan sobre la lista de jugadores. Podés cargar tu plantel real o probar la app con datos ficticios."
        >
          <Link to={`${base}/general`} className="btn btn-primary">Ir a datos generales</Link>
          {!demo && <Link to={`${base}/jugadores`} className="btn">Agregar jugador</Link>}
        </EmptyState>
      </>
    )
  }

  const now = today()
  const ym = now.slice(0, 7)
  const att = buildAttMap(datos.asistencias)
  const per = players.map((p) => ({ p, s: attStats(att, p.id, ym) }))
  const days = per[0]?.s.days || 0
  const total = days ? (per.reduce((a, x) => a + x.s.A, 0) / (players.length * days)) * 100 : NaN
  const injuries = activeInj(datos.lesiones)
  const matches = datos.partidos.filter((m) => result(m)).sort((a, b) => (a.fecha || '' < (b.fecha || '') ? 1 : -1))
  const record = { G: 0, E: 0, P: 0, gf: 0, gc: 0 }
  matches.forEach((m) => {
    const r = result(m)
    if (r) record[r]++
    record.gf += num(m.golesFavor) || 0
    record.gc += num(m.golesContra) || 0
  })
  const diff = record.gf - record.gc

  const months = [...new Set(Object.keys(att).filter((d) => Object.keys(att[d]).length).map((d) => d.slice(0, 7)))].sort().slice(-6)
  const monthlyPoints = months
    .map((k) => {
      const stats = players.map((p) => attStats(att, p.id, k))
      const dd = stats[0]?.days || 0
      return { x: k, y: dd ? (stats.reduce((a, x) => a + x.A, 0) / (players.length * dd)) * 100 : NaN }
    })
    .filter((p) => Number.isFinite(p.y))

  const alerts: { tone: string; title: string; text: string }[] = []
  injuries.forEach((i) => {
    const p = players.find((x) => x.id === i.idJugador)
    alerts.push({ tone: 'bad', title: 'Lesionado', text: `${p?.nombre || '—'} · ${i.lesion || 'sin detalle'}${i.zona ? ` (${i.zona})` : ''}` })
  })
  if (days >= 3) {
    per.filter((x) => x.s.pct < 70).sort((a, b) => a.s.pct - b.s.pct).slice(0, 5).forEach((x) => {
      alerts.push({ tone: 'warn', title: 'Asistencia baja', text: `${x.p.nombre} · ${fx(x.s.pct, 0)}% este mes` })
    })
  }
  const t0 = new Date()
  t0.setHours(0, 0, 0, 0)
  players.forEach((p) => {
    if (!p.nacimiento) return
    const [y, m, d] = p.nacimiento.slice(0, 10).split('-').map(Number)
    let b = new Date(t0.getFullYear(), m - 1, d)
    if (b < t0) b = new Date(t0.getFullYear() + 1, m - 1, d)
    const df = Math.round((b.getTime() - t0.getTime()) / 86400000)
    if (df <= 14) alerts.push({ tone: 'info', title: 'Cumpleaños', text: `${p.nombre} cumple ${b.getFullYear() - y} ${df === 0 ? 'hoy' : df === 1 ? 'mañana' : `en ${df} días`}` })
  })

  const top = players.map((p) => ({ l: p.nombre, v: general(p) })).filter((x) => Number.isFinite(x.v)).sort((a, b) => b.v - a.v).slice(0, 6)
  const scorers = players.map((p) => ({ l: p.nombre, v: playerMatch(datos.partidos, p.id).g })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 6)
  const capAvg = (['tc', 'fi', 'ta'] as const).map((k, i) => ({
    l: ['Capacidad técnica', 'Capacidad física', 'Capacidad táctica'][i],
    v: mean(players.map((p) => cap(p, k))),
  })).filter((x) => Number.isFinite(x.v))
  const zones: Record<string, number> = {}
  datos.lesiones.forEach((i) => { if (i.zona) zones[i.zona] = (zones[i.zona] || 0) + 1 })
  const zoneRows = Object.entries(zones).map(([l, v]) => ({ l, v })).sort((a, b) => b.v - a.v).slice(0, 6)
  const attendanceRows = per.filter((x) => Number.isFinite(x.s.pct)).sort((a, b) => b.s.pct - a.s.pct).map((x) => ({ l: x.p.nombre, v: x.s.pct }))
  const sessions = [...datos.sesiones].sort((a, b) => (a.fecha || '' < (b.fecha || '') ? 1 : -1)).slice(0, 3)

  const bar = (rows: { l: string; v: number }[], max: number, fmt = (n: number) => fx(n, 1), suffix = '') => (
    <div>
      {rows.length === 0 ? <p className="muted text-sm">Sin datos.</p> : rows.map((r) => (
        <div className="bar-row" key={r.l}>
          <span title={r.l}>{r.l}</span>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(0, Math.min(100, (r.v / max) * 100))}%` }} /></div>
          <b>{fmt(r.v)}{suffix}</b>
        </div>
      ))}
    </div>
  )

  return (
    <>
      <PageHeader
        title={`${club?.nombre || 'Inicio'}${equipo ? ` · ${equipo.nombre}` : ''}`}
        subtitle={`${MESES[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}${equipo?.entrenador ? ` · DT ${equipo.entrenador}` : ''}`}
        action={<Link to={`${base}/general`} className="btn btn-sm">Datos del equipo</Link>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-5">
        <div className="kpi kpi-accent">
          <span className="tag">Asistencia del mes</span>
          <b>{Number.isFinite(total) ? `${fx(total, 0)}%` : '–'}</b>
          <small>{days} día{days === 1 ? '' : 's'} con lista</small>
        </div>
        <div className="kpi"><span className="tag">Plantel</span><b>{players.length}</b><small>jugadores</small></div>
        <div className="kpi"><span className="tag">Lesionados hoy</span><b>{injuries.length}</b><small>{injuries.slice(0, 2).map((i) => players.find((p) => p.id === i.idJugador)?.nombre).filter(Boolean).join(', ') || 'ninguno'}</small></div>
        <div className="kpi"><span className="tag">Partidos</span><b>{matches.length}</b><small>{record.G} G · {record.E} E · {record.P} P</small></div>
        <div className="kpi"><span className="tag">Goles</span><b>{record.gf}<span className="text-[0.55em] opacity-70"> : {record.gc}</span></b><small>diferencia {diff > 0 ? '+' : ''}{diff}</small></div>
      </div>

      <div className="dashboard-grid">
        <div className="panel span-7">
          <h3>Asistencia mensual</h3>
          <LineChart points={monthlyPoints} fixed={[0, 100]} xLabel={(k) => MESES[Number(k.slice(5, 7)) - 1].slice(0, 3)} />
        </div>

        <div className="panel span-5">
          <h3>Últimos partidos</h3>
          {matches.length ? (
            <>
              <div className="mb-2 flex gap-1.5">
                {matches.slice(0, 5).reverse().map((m) => (
                  <span key={m.id} className={`result-badge result-${result(m)}`} title={m.rival || ''}>{result(m)}</span>
                ))}
              </div>
              {matches.slice(0, 5).map((m) => (
                <div key={m.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b py-1.5 text-sm" style={{ borderColor: 'var(--line)' }}>
                  <span className={`result-badge result-${result(m)}`}>{result(m)}</span>
                  <span className="truncate">vs {m.rival || 'Rival'} <span className="muted text-xs">{fd(m.fecha)}</span></span>
                  <b>{m.golesFavor} - {m.golesContra}</b>
                </div>
              ))}
            </>
          ) : <p className="muted text-sm">Cargá un partido para ver la forma del equipo.</p>}
        </div>

        <div className="panel span-4">
          <h3>Alertas</h3>
          {alerts.length ? alerts.slice(0, 8).map((a, i) => (
            <div key={i} className="flex items-start gap-2 border-b py-2 text-sm" style={{ borderColor: 'var(--line)' }}>
              <StatPill value={a.title} tone={a.tone} />
              <span>{a.text}</span>
            </div>
          )) : <p className="muted text-sm">Sin alertas. Todo en orden.</p>}
        </div>

        <div className="panel span-4"><h3>Mejores promedios</h3>{bar(top, 10)}</div>
        <div className="panel span-4"><h3>Goleadores</h3>{bar(scorers, Math.max(1, ...scorers.map((s) => s.v)), (n) => fx(n, 0))}</div>
        <div className="panel span-6"><h3>Asistencia del mes por jugador</h3><div className="max-h-[380px] overflow-auto pr-1.5">{bar(attendanceRows, 100, (n) => fx(n, 0), '%')}</div></div>
        <div className="panel span-6">
          <h3>Promedio del plantel</h3>{bar(capAvg, 10)}
          <h3 className="mt-5">Lesiones por zona</h3>{bar(zoneRows, Math.max(1, ...zoneRows.map((z) => z.v)), (n) => fx(n, 0))}
        </div>
      </div>

      <div className="panel mt-4">
        <h3>Últimas sesiones</h3>
        {sessions.length ? sessions.map((s) => (
          <div key={s.id} className="flex items-center justify-between gap-3 border-b py-2 last:border-0" style={{ borderColor: 'var(--line)' }}>
            <span className="min-w-0 text-sm">
              <b>{fd(s.fecha)}</b> · Sesión {s.numero || '–'} <span className="muted truncate">{(s.tareas || []).map((t) => t.tipo).filter(Boolean).join(' · ')}</span>
            </span>
            <Link to={`${base}/sesiones/${s.id}`} className="btn btn-sm">Abrir</Link>
          </div>
        )) : (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <CalendarDays size={17} className="muted" />
            <span className="muted">Todavía no hay sesiones cargadas.</span>
            {!demo && <Link to={`${base}/sesiones`} className="btn btn-sm">Crear sesión</Link>}
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-3">
        <Link to={`${base}/partidos`} className="panel flex items-center gap-3 text-sm hover:opacity-90"><Trophy size={18} style={{ color: 'var(--accent)' }} /> Partidos y estadísticas</Link>
        <Link to={`${base}/evaluaciones`} className="panel flex items-center gap-3 text-sm hover:opacity-90"><TriangleAlert size={18} style={{ color: 'var(--accent)' }} /> Evaluaciones físicas</Link>
        <Link to={`${base}/asistencias`} className="panel flex items-center gap-3 text-sm hover:opacity-90"><CalendarDays size={18} style={{ color: 'var(--accent)' }} /> Planilla de asistencias</Link>
      </div>
    </>
  )
}
