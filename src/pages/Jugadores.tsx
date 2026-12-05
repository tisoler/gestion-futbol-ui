import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, UserPlus } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { EmptyState, PageHeader } from '../components/ui'
import { api } from '../lib/api'
import { activeInj, age, general, sortedPlayers, f1 } from '../lib/calculos'
import { LINES, Permissions, posShort } from '../constantes'

export default function Jugadores() {
  const { datos, demo, can, refreshDatos, base } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [line, setLine] = useState('')
  const [creating, setCreating] = useState(false)

  if (!datos) return null
  const players = sortedPlayers(datos.jugadores).filter((p) =>
    (!line || posShort(p.posicion) === line) &&
    (!q || (p.nombre || '').toLowerCase().includes(q.toLowerCase())),
  )
  const injured = new Set(activeInj(datos.lesiones).map((i) => i.idJugador))
  const writable = can(Permissions.ESCRIBIR_JUGADOR) && !demo

  const nuevo = async () => {
    if (!datos.equipo) return
    setCreating(true)
    try {
      const { data } = await api.post(`/equipos/${datos.equipo.id}/jugadores`, { nombre: 'Jugador nuevo' })
      notify('Jugador creado')
      refreshDatos()
      navigate(`${base}/jugadores/${data.id}`)
    } catch {
      notify('No se pudo crear el jugador')
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <PageHeader title="Jugadores" subtitle={`${datos.jugadores.length} jugadores en ${datos.equipo.nombre}`} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--surface-muted)' }} />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar jugador" type="search" />
        </div>
        <select className="select max-w-[150px]" value={line} onChange={(e) => setLine(e.target.value)}>
          <option value="">Todas las líneas</option>
          {LINES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <span className="muted text-sm">{players.length} de {datos.jugadores.length}</span>
        {writable && (
          <button type="button" className="btn btn-primary ml-auto" onClick={() => void nuevo()} disabled={creating}>
            <UserPlus size={16} /> {creating ? 'Creando...' : 'Nuevo jugador'}
          </button>
        )}
      </div>

      {!datos.jugadores.length ? (
        <EmptyState title="Primero cargá el plantel" text="Cargá jugadores para empezar a usar asistencias, evaluaciones y partidos.">
          {writable && <button type="button" className="btn btn-primary" onClick={() => void nuevo()}>Agregar jugador</button>}
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {players.map((p) => {
            const g = general(p)
            return (
              <Link key={p.id} to={`${base}/jugadores/${p.id}`} className="player-card">
                <div className="avatar">
                  {p.foto ? <img src={p.foto} alt="" /> : (p.nombre || '?').charAt(0)}
                </div>
                <div className="min-w-0">
                  <b className="block overflow-anywhere text-sm font-semibold leading-tight">{p.numero ? `${p.numero}. ` : ''}{p.nombre || 'Sin nombre'}</b>
                  <small className="block text-xs" style={{ color: 'var(--surface-muted)' }}>
                    {p.posicion || 'Sin posición'}{p.nacimiento ? ` · ${age(p.nacimiento)} años` : ''}
                  </small>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className={`chip ${Number.isFinite(g) ? 'chip-accent' : ''}`} title="Promedio">{f1(g)}</span>
                    {injured.has(p.id) && <span className="chip chip-bad">Lesionado</span>}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
