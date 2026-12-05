import { useState } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { Bars, PageHeader } from '../components/ui'
import { api } from '../lib/api'
import { activeInj, fd, injuryDays, sortedPlayers, today, fx } from '../lib/calculos'
import { Permissions, TIPOS, ZONAS } from '../constantes'
import type { Lesion } from '../types'

export default function Lesiones() {
  const { datos, demo, can, refreshDatos } = useApp()
  const { notify } = useToast()
  const [filter, setFilter] = useState<'todas' | 'activas'>('todas')
  const [creating, setCreating] = useState(false)

  if (!datos) return null
  const players = sortedPlayers(datos.jugadores)
  const writable = can(Permissions.ESCRIBIR_LESION) && !demo
  const rows = datos.lesiones
    .filter((i) => filter === 'todas' || (!i.hasta || i.hasta >= today()))
    .slice()
    .sort((a, b) => (a.desde || '' < (b.desde || '') ? 1 : -1))
  const active = activeInj(datos.lesiones)
  const totalDays = datos.lesiones.reduce((s, i) => s + injuryDays(i), 0)

  const counts = (key: 'zona' | 'tipo') => {
    const map: Record<string, number> = {}
    datos.lesiones.forEach((i) => { if (i[key]) map[i[key] as string] = (map[i[key] as string] || 0) + 1 })
    return Object.entries(map).map(([l, v]) => ({ l, v })).sort((a, b) => b.v - a.v).slice(0, 6)
  }

  const crear = async () => {
    if (!datos.equipo || !players[0]) return
    setCreating(true)
    try {
      await api.post(`/equipos/${datos.equipo.id}/lesiones`, {
        jugadorId: players[0].id,
        lesion: '',
        desde: today(),
        hasta: '',
        tipo: '',
        zona: '',
        causa: '',
        medico: '',
        tratamiento: '',
      })
      refreshDatos()
      notify('Lesión registrada')
    } catch {
      notify('No se pudo registrar la lesión')
    } finally {
      setCreating(false)
    }
  }

  const patch = async (id: number, body: Partial<Lesion>) => {
    try {
      await api.patch(`/lesiones/${id}`, body)
      refreshDatos()
    } catch {
      notify('No se pudo guardar')
    }
  }

  const remove = async (id: number) => {
    if (!window.confirm('¿Eliminar esta lesión?')) return
    await api.delete(`/lesiones/${id}`)
    refreshDatos()
  }

  const exportCsv = () => {
    const csv = [
      ['Jugador', 'Lesión', 'Desde', 'Hasta', 'Tipo', 'Zona', 'Causa', 'Médico', 'Tratamiento'],
      ...datos.lesiones.map((i) => [players.find((p) => p.id === i.idJugador)?.nombre || '', i.lesion || '', i.desde || '', i.hasta || '', i.tipo || '', i.zona || '', i.causa || '', i.medico || '', i.tratamiento || '']),
    ].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'lesiones.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader title="Lesiones" subtitle="Registro, seguimiento y días de baja del plantel." />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="tabs mb-0">
          <button type="button" className={`tab ${filter === 'todas' ? 'active' : ''}`} onClick={() => setFilter('todas')}>Todas</button>
          <button type="button" className={`tab ${filter === 'activas' ? 'active' : ''}`} onClick={() => setFilter('activas')}>Activas</button>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-sm" onClick={exportCsv}><Download size={14} /> Exportar</button>
          {writable && <button type="button" className="btn btn-primary" onClick={() => void crear()} disabled={creating}><Plus size={15} /> Registrar lesión</button>}
        </div>
      </div>

      {!players.length ? <div className="panel empty-state"><h3>Primero cargá el plantel</h3><p className="muted">Las lesiones se registran sobre los jugadores del equipo.</p></div> : (
        <div className="panel">
          <div className="table-wrap">
            <table className="table table-wide" style={{ minWidth: 900 }}>
              <thead><tr><th>Jugador</th><th>Lesión o enfermedad</th><th>Desde</th><th>Hasta</th><th>Tipo</th><th>Zona</th><th>Causa</th><th>Médico</th><th>Tratamiento</th><th></th></tr></thead>
              <tbody>
                {rows.length ? rows.map((i) => (
                  <tr key={i.id}>
                    <td data-label="Jugador">
                      <select className="select" disabled={!writable} value={i.idJugador} onChange={(e) => void patch(i.id, { idJugador: Number(e.target.value) })}>
                        {players.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                      </select>
                    </td>
                    <td data-label="Lesión"><input className="input" disabled={!writable} defaultValue={i.lesion || ''} onBlur={(e) => void patch(i.id, { lesion: e.target.value })} /></td>
                    <td data-label="Desde"><input className="input" type="date" disabled={!writable} defaultValue={i.desde || ''} onBlur={(e) => void patch(i.id, { desde: e.target.value || null })} /></td>
                    <td data-label="Hasta"><input className="input" type="date" disabled={!writable} defaultValue={i.hasta || ''} onBlur={(e) => void patch(i.id, { hasta: e.target.value || null })} /></td>
                    <td data-label="Tipo">
                      <select className="select" disabled={!writable} value={i.tipo || ''} onChange={(e) => void patch(i.id, { tipo: e.target.value })}>
                        <option value="">—</option>
                        {TIPOS.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </td>
                    <td data-label="Zona">
                      <select className="select" disabled={!writable} value={i.zona || ''} onChange={(e) => void patch(i.id, { zona: e.target.value })}>
                        <option value="">—</option>
                        {ZONAS.map((z) => <option key={z}>{z}</option>)}
                      </select>
                    </td>
                    <td data-label="Causa"><input className="input" disabled={!writable} defaultValue={i.causa || ''} onBlur={(e) => void patch(i.id, { causa: e.target.value })} /></td>
                    <td data-label="Médico"><input className="input" disabled={!writable} defaultValue={i.medico || ''} onBlur={(e) => void patch(i.id, { medico: e.target.value })} /></td>
                    <td data-label="Tratamiento"><input className="input" disabled={!writable} defaultValue={i.tratamiento || ''} onBlur={(e) => void patch(i.id, { tratamiento: e.target.value })} /></td>
                    <td data-label="" className="no-label">{writable && <button type="button" className="btn btn-sm btn-danger" onClick={() => void remove(i.id)}><Trash2 size={14} /></button>}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={10} className="muted py-4 text-center">Todavía no hay lesiones registradas.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {rows.length > 0 && <p className="muted mt-2 text-xs">Registros mostrados: {rows.length} · {filter === 'activas' ? 'sólo activas' : 'todas'}.</p>}
        </div>
      )}

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <div className="panel">
          <h3>Resumen</h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="kpi"><span className="tag">Activas</span><b>{active.length}</b></div>
            <div className="kpi"><span className="tag">Días de baja</span><b>{totalDays}</b></div>
          </div>
        </div>
        <div className="panel"><h3>Por zona</h3><Bars rows={counts('zona')} fmt={(n) => fx(n, 0)} empty="Sin datos." /></div>
        <div className="panel"><h3>Por tipo</h3><Bars rows={counts('tipo')} fmt={(n) => fx(n, 0)} empty="Sin datos." /></div>
      </div>
      {active.length > 0 && (
        <div className="panel mt-3">
          <h3>Lesiones activas</h3>
          {active.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-2 border-b py-2 text-sm last:border-0" style={{ borderColor: 'var(--line)' }}>
              <span><b>{players.find((p) => p.id === i.idJugador)?.nombre || '—'}</b> · {i.lesion || 'Sin detalle'} {i.zona ? `(${i.zona})` : ''}</span>
              <span className="muted text-xs">{fd(i.desde)} · {injuryDays(i)} días</span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
