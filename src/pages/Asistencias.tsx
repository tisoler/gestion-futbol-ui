import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { Bars, PageHeader } from '../components/ui'
import { api } from '../lib/api'
import {
  addDays, attStats, buildAttMap, fd, fx, p2, sortedPlayers, today,
} from '../lib/calculos'
import { CODES, MESES, Permissions } from '../constantes'

const ORDER = ['', 'A', 'J', 'I', 'L']

export default function Asistencias() {
  const { datos, demo, can, refreshDatos } = useApp()
  const { notify } = useToast()
  const [mode, setMode] = useState<'lista' | 'mes'>('lista')
  const [day, setDay] = useState(today())
  const [month, setMonth] = useState(today().slice(0, 7))
  const [att, setAtt] = useState<Record<string, Record<number, string>>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (datos) setAtt(buildAttMap(datos.asistencias))
  }, [datos])

  const daysInMonth = useMemo(() => {
    const [y, m] = month.split('-').map(Number)
    const n = new Date(y, m, 0).getDate()
    return Array.from({ length: n }, (_, i) => `${month}-${p2(i + 1)}`)
  }, [month])

  if (!datos) return null
  const players = sortedPlayers(datos.jugadores)
  const writable = can(Permissions.ESCRIBIR_ASISTENCIA) && !demo
  const stateOf = (fecha: string, pid: number) => att[fecha]?.[pid] || ''

  const save = async (fecha: string, jugadorId: number, estado: string) => {
    if (!datos.equipo) return
    setAtt((prev) => ({ ...prev, [fecha]: { ...(prev[fecha] || {}), [jugadorId]: estado } }))
    setSaving(true)
    try {
      await api.put(`/equipos/${datos.equipo.id}/asistencias`, { fecha, jugadorId, estado })
      refreshDatos()
    } catch {
      notify('No se pudo guardar la asistencia')
      refreshDatos()
    } finally {
      setSaving(false)
    }
  }

  const toggle = (fecha: string, pid: number, code: string) => {
    if (!writable) return
    const current = stateOf(fecha, pid)
    void save(fecha, pid, current === code ? '' : code)
  }

  const cycle = (fecha: string, pid: number) => {
    if (!writable) return
    const current = stateOf(fecha, pid)
    const next = ORDER[(ORDER.indexOf(current || '') + 1) % ORDER.length]
    void save(fecha, pid, next)
  }

  const monthlyRows = players.map((p) => ({ p, s: attStats(att, p.id, month) }))
  const activeDays = daysInMonth.filter((d) => att[d] && Object.keys(att[d]).length).length

  const moveMonth = (n: number) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(y, m - 1 + n, 1)
    setMonth(`${d.getFullYear()}-${p2(d.getMonth() + 1)}`)
  }

  const exportCsv = () => {
    const rows = [
      ['Jugador', ...daysInMonth, 'A', 'J', 'I', 'L', '%'],
      ...monthlyRows.map(({ p, s }) => [
        p.nombre,
        ...daysInMonth.map((d) => stateOf(d, p.id)),
        s.A, s.J, s.I, s.L, Number.isFinite(s.pct) ? `${fx(s.pct, 0)}%` : '',
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `asistencias-${month}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const weekday = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(y, m - 1, d).getDay()
  }

  return (
    <>
      <PageHeader title="Asistencias" subtitle="Pasar lista por día o completar la planilla mensual." />
      <div className="tabs">
        <button type="button" className={`tab ${mode === 'lista' ? 'active' : ''}`} onClick={() => setMode('lista')}>Pasar lista</button>
        <button type="button" className={`tab ${mode === 'mes' ? 'active' : ''}`} onClick={() => setMode('mes')}>Planilla</button>
      </div>

      {!players.length ? <div className="panel empty-state"><h3>Primero cargá el plantel</h3><p className="muted">Sin jugadores no hay lista para pasar.</p></div> : mode === 'lista' ? (
        <div className="panel">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-sm" onClick={() => setDay((d) => addDays(d, -1))} aria-label="Día anterior"><ChevronLeft size={15} /></button>
            <input className="input max-w-[190px]" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
            <button type="button" className="btn btn-sm" onClick={() => setDay((d) => addDays(d, 1))} aria-label="Día siguiente"><ChevronRight size={15} /></button>
            <button type="button" className="btn btn-sm" onClick={() => setDay(today())}>Hoy</button>
            <span className="muted text-xs">{saving ? 'Guardando...' : fd(day)}</span>
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {Object.entries(CODES).map(([k, v]) => <span key={k} className="chip" style={{ background: 'var(--surface-fg)', color: 'var(--surface)' }}>{k} ({v})</span>)}
          </div>
          <div>
            {players.map((p) => {
              const current = stateOf(day, p.id)
              return (
                <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b py-1.5" style={{ borderColor: 'var(--line)' }}>
                  <span className="truncate text-sm">{p.numero ? `${p.numero}. ` : ''}{p.nombre || 'Sin nombre'}</span>
                  <div className="flex gap-1.5">
                    {Object.keys(CODES).map((code) => (
                      <button
                        key={code}
                        type="button"
                        className={`attendance-pill ${code} ${current === code ? 'on' : ''}`}
                        disabled={!writable}
                        onClick={() => toggle(day, p.id, code)}
                        aria-label={`${CODES[code]} para ${p.nombre}`}
                        title={CODES[code]}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="panel">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button type="button" className="btn btn-sm" onClick={() => moveMonth(-1)} aria-label="Mes anterior"><ChevronLeft size={15} /></button>
                <b className="min-w-[150px] text-center text-base">{MESES[Number(month.slice(5, 7)) - 1]} {month.slice(0, 4)}</b>
                <button type="button" className="btn btn-sm" onClick={() => moveMonth(1)} aria-label="Mes siguiente"><ChevronRight size={15} /></button>
              </div>
              <div className="flex items-center gap-2">
                <span className="muted text-xs">{activeDays} días con lista</span>
                <button type="button" className="btn btn-sm" onClick={exportCsv}><Download size={14} /> Exportar</button>
              </div>
            </div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {Object.entries(CODES).map(([k, v]) => <span key={k} className="chip">{k} ({v})</span>)}
            </div>
            <p className="muted mb-2 text-xs">Tocá una celda para rotar: vacío → A → J → I → L. En modo lectura podés consultar la planilla.</p>
            <div className="table-wrap">
              <table className="table table-wide" style={{ minWidth: 980 }}>
                <thead>
                  <tr>
                    <th style={{ minWidth: 150 }}>Nombre y apellido</th>
                    {daysInMonth.map((d) => {
                      const w = weekday(d)
                      return <th key={d} className={(w === 0 || w === 6) ? 'opacity-60' : ''} style={{ minWidth: 27, textAlign: 'center', padding: '3px 0' }}>{Number(d.slice(-2))}<small className="block text-[9px] font-normal opacity-70">{['D', 'L', 'M', 'M', 'J', 'V', 'S'][w]}</small></th>
                    })}
                    <th>A</th><th>J</th><th>I</th><th>L</th><th>%</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyRows.map(({ p, s }) => (
                    <tr key={p.id}>
                      <td data-label="Jugador" className="whitespace-nowrap text-xs font-medium" style={{ position: 'sticky', left: 0, background: 'var(--panel)', zIndex: 1 }}>{p.nombre || 'Sin nombre'}</td>
                      {daysInMonth.map((d) => {
                        const code = stateOf(d, p.id)
                        const bg = code === 'A' ? '#3ecf7e' : code === 'J' ? '#f2b632' : code === 'I' ? 'var(--accent)' : code === 'L' ? '#58a8ea' : 'transparent'
                        const fg = code === 'A' ? '#06150c' : code === 'J' ? '#201500' : code === 'I' ? 'var(--accent-fg)' : code === 'L' ? '#04121f' : 'var(--surface-muted)'
                        return (
                          <td key={d} data-label={`Día ${Number(d.slice(-2))}`} style={{ textAlign: 'center', padding: 0 }}>
                            <button
                              type="button"
                              onClick={() => cycle(d, p.id)}
                              disabled={!writable}
                              style={{ display: 'block', width: '100%', minHeight: 28, background: bg, color: fg, fontWeight: 700, fontSize: 11, border: 0, borderRadius: 3 }}
                              aria-label={`${p.nombre} ${d}`}
                            >
                              {code}
                            </button>
                          </td>
                        )
                      })}
                      <td className="num text-center">{s.A}</td>
                      <td className="num text-center">{s.J}</td>
                      <td className="num text-center">{s.I}</td>
                      <td className="num text-center">{s.L}</td>
                      <td className="num text-center font-bold">{Number.isFinite(s.pct) ? `${fx(s.pct, 0)}%` : '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="panel mt-3">
            <h3>Porcentaje de asistencia ({activeDays} días con lista)</h3>
            <Bars rows={monthlyRows.filter((x) => Number.isFinite(x.s.pct)).sort((a, b) => b.s.pct - a.s.pct).map((x) => ({ l: x.p.nombre, v: x.s.pct }))} max={100} fmt={(n) => fx(n, 0)} suffix="%" />
          </div>
        </>
      )}
    </>
  )
}
