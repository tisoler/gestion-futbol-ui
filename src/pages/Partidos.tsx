import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Download, Plus, Trash2, Youtube } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { EmptyState, Field, PageHeader } from '../components/ui'
import { api } from '../lib/api'
import { fd, num, result, sortedPlayers, today } from '../lib/calculos'
import { FORMS, Permissions } from '../constantes'
import type { Partido, PartidoEstadistica } from '../types'

export function PartidosList() {
  const { datos, demo, can, refreshDatos, base } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  if (!datos) return null
  const writable = can(Permissions.ESCRIBIR_PARTIDO) && !demo
  const list = [...datos.partidos].sort((a, b) => ((a.fecha || '') < (b.fecha || '') ? 1 : -1))
  const record = { G: 0, E: 0, P: 0, gf: 0, gc: 0 }
  list.forEach((m) => {
    const r = result(m)
    if (r) record[r]++
    record.gf += num(m.golesFavor) || 0
    record.gc += num(m.golesContra) || 0
  })

  const crear = async () => {
    if (!datos.equipo) return
    setCreating(true)
    try {
      const { data } = await api.post<Partido>(`/equipos/${datos.equipo.id}/partidos`, {
        fecha: today(),
        rival: 'Nuevo rival',
        condicion: 'Local',
        competencia: 'Liga',
        golesFavor: 0,
        golesContra: 0,
        estadisticas: [],
        links: [],
      })
      notify('Partido creado')
      refreshDatos()
      navigate(`${base}/partidos/${data.id}`)
    } catch {
      notify('No se pudo crear el partido')
    } finally {
      setCreating(false)
    }
  }

  const exportCsv = () => {
    const csv = [
      ['Fecha', 'Rival', 'Condición', 'Competencia', 'GF', 'GC', 'Resultado'],
      ...list.map((m) => [m.fecha || '', m.rival || '', m.condicion || '', m.competencia || '', m.golesFavor ?? '', m.golesContra ?? '', result(m)]),
    ].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'partidos.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader title="Partidos" subtitle="Resultados, alineación, links de video y estadísticas por jugador." />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip chip-ok">G {record.G}</span>
          <span className="chip chip-warn">E {record.E}</span>
          <span className="chip chip-bad">P {record.P}</span>
          <span className="muted text-xs">Goles {record.gf} a favor · {record.gc} en contra</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-sm" onClick={exportCsv}><Download size={14} /> Exportar</button>
          {writable && <button type="button" className="btn btn-primary" onClick={() => void crear()} disabled={creating}><Plus size={15} /> Nuevo partido</button>}
        </div>
      </div>
      {list.length ? (
        <div className="space-y-2.5">
          {list.map((m) => {
            const r = result(m)
            return (
              <div key={m.id} className="panel flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <b className="text-base">{fd(m.fecha) || 'Sin fecha'} · vs {m.rival || 'Rival'}</b>{' '}
                  {r && <span className={`result-badge result-${r}`}>{r}</span>}{' '}
                  {(m.links || []).some((l) => l?.url) && <span className="chip">Link</span>}
                  <div className="muted text-xs">{m.condicion || ''}{m.competencia ? ` · ${m.competencia}` : ''} · {m.golesFavor} - {m.golesContra}</div>
                </div>
                <Link to={`${base}/partidos/${m.id}`} className="btn btn-sm">Abrir</Link>
              </div>
            )
          })}
        </div>
      ) : (
        <EmptyState title="Todavía no hay partidos" text="Registrá rival, resultado y las estadísticas de cada jugador: minutos, goles, asistencias y tarjetas.">
          {writable && <button type="button" className="btn btn-primary" onClick={() => void crear()}>Nuevo partido</button>}
        </EmptyState>
      )}
    </>
  )
}

interface StatRow {
  jugadorId: number
  titular: boolean
  minutos: number
  goles: number
  asistencias: number
  amarillas: number
  rojas: number
}

export function PartidoDetalle() {
  const { id } = useParams()
  const mid = Number(id)
  const { datos, demo, can, refreshDatos, base } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [stats, setStats] = useState<StatRow[]>([])

  const partido = datos?.partidos.find((m) => m.id === mid)
  const players = useMemo(() => sortedPlayers(datos?.jugadores || []), [datos])
  const [formacion, setFormacion] = useState(partido?.formacion || '4-4-2')
  const [slots, setSlots] = useState<Record<string, number | null>>(partido?.alineacion || {})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!partido) return
    setFormacion(partido.formacion || '4-4-2')
    setSlots(partido.alineacion || {})
    setStats(
      players.map((p) => {
        const s = partido.estadisticas?.find((e) => e.idJugador === p.id)
        return {
          jugadorId: p.id,
          titular: s?.titular || false,
          minutos: s?.minutos || 0,
          goles: s?.goles || 0,
          asistencias: s?.asistencias || 0,
          amarillas: s?.amarillas || 0,
          rojas: s?.rojas || 0,
        }
      }),
    )
  }, [partido?.id, partido?.estadisticas, players.length]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!datos || !partido) return <PageHeader title="Partido no encontrado" action={<Link to={`${base}/partidos`} className="btn">Volver</Link>} />
  const writable = can(Permissions.ESCRIBIR_PARTIDO) && !demo
  const formationSlots = FORMS[formacion] || FORMS['4-4-2']

  const save = async (patch: Partial<Partido>) => {
    setSaving(true)
    try {
      await api.patch(`/partidos/${partido.id}`, patch)
      refreshDatos()
    } catch {
      notify('No se pudo guardar el partido')
    } finally {
      setSaving(false)
    }
  }

  const saveStats = async (next: StatRow[]) => {
    setStats(next)
    await save({ estadisticas: next as unknown as PartidoEstadistica[] })
  }

  const setStat = (jugadorId: number, key: keyof StatRow, value: number | boolean) => {
    setStats((prev) => prev.map((s) => (s.jugadorId === jugadorId ? { ...s, [key]: value } : s)))
  }

  const saveLineup = async (nextSlots = slots, nextForm = formacion) => {
    setSlots(nextSlots)
    setFormacion(nextForm)
    await save({ formacion: nextForm, alineacion: nextSlots })
  }

  const marcarTitulares = async () => {
    const ids = new Set(Object.values(slots).filter((v): v is number => typeof v === 'number'))
    const next = stats.map((s) => ({ ...s, titular: ids.has(s.jugadorId) }))
    await saveStats(next)
    notify('Titulares marcados en la planilla')
  }

  const addLink = () => {
    const links = [...(partido.links || []), { titulo: 'Video', url: '' }]
    void save({ links })
  }
  const setLink = (i: number, key: 'titulo' | 'url', value: string) => {
    const links = (partido.links || []).map((l, x) => (x === i ? { ...l, [key]: value } : l))
    setStats((s) => s)
    void save({ links })
  }
  const delLink = (i: number) => void save({ links: (partido.links || []).filter((_, x) => x !== i) })

  const goles = stats.reduce((s, r) => s + r.goles, 0)
  const totalMin = stats.reduce((s, r) => s + r.minutos, 0)

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Link to={`${base}/partidos`} className="btn btn-sm"><ArrowLeft size={15} /> Partidos</Link>
        <div className="flex gap-2">
          <span className="btn btn-sm pointer-events-none">{saving ? 'Guardando...' : 'Guardado automático'}</span>
          {writable && (
            <button type="button" className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('¿Eliminar este partido?')) { await api.delete(`/partidos/${partido.id}`); navigate(`${base}/partidos`) } }}>
              <Trash2 size={14} /> Eliminar
            </button>
          )}
        </div>
      </div>
      <PageHeader title={`vs ${partido.rival || 'Rival'}`} subtitle={`${fd(partido.fecha)} · ${partido.condicion || ''} ${partido.competencia ? `· ${partido.competencia}` : ''}`} />

      <div className="panel">
        <h3>Datos del partido</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <Field label="Fecha"><input className="input" type="date" disabled={!writable} defaultValue={partido.fecha || ''} onBlur={(e) => void save({ fecha: e.target.value || null })} /></Field>
            <Field label="Rival"><input className="input" disabled={!writable} defaultValue={partido.rival || ''} onBlur={(e) => void save({ rival: e.target.value })} /></Field>
          </div>
          <div>
            <Field label="Condición">
              <select className="select" disabled={!writable} defaultValue={partido.condicion || ''} onChange={(e) => void save({ condicion: e.target.value })}>
                <option value="">—</option><option>Local</option><option>Visitante</option><option>Neutral</option>
              </select>
            </Field>
            <Field label="Competencia"><input className="input" disabled={!writable} defaultValue={partido.competencia || ''} onBlur={(e) => void save({ competencia: e.target.value })} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Goles a favor"><input className="input" type="number" min={0} disabled={!writable} defaultValue={partido.golesFavor ?? ''} onBlur={(e) => void save({ golesFavor: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
            <Field label="Goles en contra"><input className="input" type="number" min={0} disabled={!writable} defaultValue={partido.golesContra ?? ''} onBlur={(e) => void save({ golesContra: e.target.value === '' ? null : Number(e.target.value) })} /></Field>
          </div>
        </div>
        <Field label="Observaciones" className="field-wide"><textarea className="textarea" rows={3} disabled={!writable} defaultValue={partido.observaciones || ''} onBlur={(e) => void save({ observaciones: e.target.value })} /></Field>
      </div>

      <div className="panel mt-3">
        <h3>Links del partido</h3>
        {(partido.links || []).map((l, i) => (
          <div key={i} className="mb-2 grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto_auto]">
            <input className="input" placeholder="Título (ej. Partido completo)" disabled={!writable} defaultValue={l.titulo} onBlur={(e) => setLink(i, 'titulo', e.target.value)} />
            <input className="input" placeholder="https://youtube.com/..." disabled={!writable} defaultValue={l.url} onBlur={(e) => setLink(i, 'url', e.target.value)} />
            {/^https?:\/\//i.test(l.url) ? <a className="btn btn-sm" href={l.url} target="_blank" rel="noopener"><Youtube size={15} /> Abrir</a> : <span />}
            {writable && <button type="button" className="btn btn-sm btn-danger" onClick={() => delLink(i)}><Trash2 size={14} /></button>}
          </div>
        ))}
        {!(partido.links || []).length && <p className="muted text-sm">Todavía no cargaste links. Pegá enlaces de YouTube.</p>}
        {writable && <button type="button" className="btn btn-sm mt-2" onClick={addLink}><Plus size={14} /> Agregar link</button>}
      </div>

      <div className="panel mt-3">
        <h3>Alineación inicial</h3>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <Field label="Formación">
              <select className="select" disabled={!writable} value={formacion} onChange={(e) => void saveLineup(slots, e.target.value)}>
                {Object.keys(FORMS).map((f) => <option key={f}>{f}</option>)}
              </select>
            </Field>
            {formationSlots.map((label, i) => {
              const value = slots[String(i)] || ''
              const repeated = Object.values(slots).filter((v) => v && v === value).length > 1
              return (
                <Field key={i} label={`${label}${repeated ? ' · repetido' : ''}`}>
                  <select className="select" disabled={!writable} value={value} onChange={(e) => void saveLineup({ ...slots, [String(i)]: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">—</option>
                    {players.map((p) => <option key={p.id} value={p.id}>{p.numero ? `${p.numero}. ` : ''}{p.nombre}</option>)}
                  </select>
                </Field>
              )
            })}
            {writable && <button type="button" className="btn btn-sm mt-2" onClick={() => void marcarTitulares()}>Marcar como titulares en la planilla</button>}
          </div>
          <div className="rounded-xl border p-2" style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--surface-fg) 5%, transparent)' }}>
            <svg viewBox="0 0 120 100" className="h-auto w-full">
              <rect x="2" y="2" width="116" height="96" rx="2" fill="none" stroke="var(--surface-muted)" strokeWidth="0.6" />
              <line x1="60" y1="2" x2="60" y2="98" stroke="var(--surface-muted)" strokeWidth="0.5" />
              <circle cx="60" cy="50" r="11" fill="none" stroke="var(--surface-muted)" strokeWidth="0.5" />
              <rect x="2" y="28" width="16" height="44" fill="none" stroke="var(--surface-muted)" strokeWidth="0.5" />
              <rect x="102" y="28" width="16" height="44" fill="none" stroke="var(--surface-muted)" strokeWidth="0.5" />
              {formationSlots.map((label, i) => {
                const col = i % 4
                const row = Math.floor(i / 4)
                const x = 18 + col * 28
                const y = 86 - row * 24
                const p = players.find((pl) => pl.id === slots[String(i)])
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={5.2} fill="var(--accent)" stroke="#000" strokeWidth="0.7" />
                    <text x={x} y={y + 2} textAnchor="middle" fontSize="4.2" fontWeight="700" fill="var(--accent-fg)">{p?.numero || i + 1}</text>
                    <text x={x} y={y - 7} textAnchor="middle" fontSize="3.5" fill="var(--surface-fg)">{p ? p.nombre.split(' ')[0] : label}</text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>
      </div>

      <div className="panel mt-3">
        <h3>Estadísticas por jugador</h3>
        <p className="muted mb-2 text-xs">Goles cargados a jugadores: {goles} · Minutos totales: {totalMin}</p>
        <div className="table-wrap">
          <table className="table table-wide" style={{ minWidth: 760 }}>
            <thead><tr><th>Jugador</th><th>Puesto</th><th>Titular</th><th>Min</th><th>Goles</th><th>Asist.</th><th>Amarilla</th><th>Roja</th></tr></thead>
            <tbody>
              {players.map((p) => {
                const s = stats.find((r) => r.jugadorId === p.id)
                if (!s) return null
                const inp = (key: keyof StatRow, max?: number) => (
                  <input
                    className="input"
                    type="number"
                    min={0}
                    max={max}
                    disabled={!writable}
                    value={s[key] as number}
                    onChange={(e) => setStat(p.id, key, Number(e.target.value))}
                    onBlur={() => void saveStats(stats)}
                    style={{ minWidth: 60 }}
                  />
                )
                return (
                  <tr key={p.id}>
                    <td data-label="Jugador" className="whitespace-nowrap font-semibold">{p.nombre}</td>
                    <td data-label="Puesto">{p.posicion || '—'}</td>
                    <td data-label="Titular"><input type="checkbox" disabled={!writable} checked={s.titular} onChange={(e) => { setStat(p.id, 'titular', e.target.checked); void saveStats(stats.map((r) => r.jugadorId === p.id ? { ...r, titular: e.target.checked } : r)) }} style={{ width: 20, height: 20, accentColor: 'var(--accent)' }} /></td>
                    <td data-label="Min">{inp('minutos', 130)}</td>
                    <td data-label="Goles">{inp('goles')}</td>
                    <td data-label="Asist.">{inp('asistencias')}</td>
                    <td data-label="Amarilla">{inp('amarillas', 2)}</td>
                    <td data-label="Roja">{inp('rojas', 1)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {writable && <p className="muted mt-2 text-xs">Los cambios se guardan al salir del campo.</p>}
      </div>
    </>
  )
}
