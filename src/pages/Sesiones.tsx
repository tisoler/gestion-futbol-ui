import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { EmptyState, Field, PageHeader } from '../components/ui'
import { AttendanceLegend, AttendanceList } from '../components/AttendanceList'
import { api } from '../lib/api'
import { buildAttMap, fd, sortedPlayers, today, type AttMap } from '../lib/calculos'
import { compressImage } from '../lib/image'
import { Permissions } from '../constantes'
import type { Sesion, TareaSesion } from '../types'

export function SesionesList() {
  const { datos, demo, can, refreshDatos, base } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  if (!datos) return null
  const writable = can(Permissions.ESCRIBIR_SESION) && !demo
  const list = [...datos.sesiones].sort((a, b) => ((a.fecha || '') < (b.fecha || '') ? 1 : -1))

  const crear = async () => {
    if (!datos.equipo) return
    setCreating(true)
    try {
      const { data } = await api.post<Sesion>(`/equipos/${datos.equipo.id}/sesiones`, {
        temporada: datos.equipo.temporada,
        fecha: today(),
        tareas: [],
      })
      notify('Sesión creada')
      refreshDatos()
      navigate(`${base}/sesiones/${data.id}`)
    } catch {
      notify('No se pudo crear la sesión')
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <PageHeader title="Sesión de entrenamiento" />
      <div className="mb-3">
        {writable && <button type="button" className="btn btn-primary" onClick={() => void crear()} disabled={creating}><Plus size={15} /> Nueva sesión</button>}
      </div>
      {list.length ? (
        <div className="space-y-2.5">
          {list.map((s) => (
            <div key={s.id} className="panel flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <b className="text-base">{fd(s.fecha) || 'Sin fecha'}</b> · Sesión {s.numero || '–'}{' '}
                <span className="muted text-xs">· Meso {s.meso || '–'} · Micro {s.micro || '–'}</span>
                <div className="muted text-xs">{((s.tareas || []).map((t) => t.tipo).filter(Boolean).join(' · ')) || 'Sin tareas'}</div>
              </div>
              <Link to={`${base}/sesiones/${s.id}`} className="btn btn-sm">Abrir</Link>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Todavía no hay sesiones" text="Cargá la planificación de cada entrenamiento con sus tareas, normas y asistencia.">
          {writable && <button type="button" className="btn btn-primary" onClick={() => void crear()}>Nueva sesión</button>}
        </EmptyState>
      )}
    </>
  )
}

export function SesionDetalle() {
  const { id } = useParams()
  const sid = Number(id)
  const { datos, demo, can, refreshDatos, base } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [att, setAtt] = useState<AttMap>({})

  useEffect(() => {
    if (datos) setAtt(buildAttMap(datos.asistencias))
  }, [datos?.equipo?.id, sid]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!datos) return null
  const session = datos.sesiones.find((s) => s.id === sid)
  if (!session) return <PageHeader title="Sesión no encontrada" action={<Link to={`${base}/sesiones`} className="btn">Volver</Link>} />
  const writable = can(Permissions.ESCRIBIR_SESION) && !demo
  const players = sortedPlayers(datos.jugadores)
  const dateKey = (session.fecha || '').slice(0, 10)
  const absences = players.filter((p) => ['I', 'J', 'L'].includes(att[dateKey]?.[p.id] || ''))

  const save = async (patch: Partial<Sesion>) => {
    setSaving(true)
    try {
      await api.patch(`/sesiones/${session.id}`, patch)
      refreshDatos()
    } catch {
      notify('No se pudo guardar la sesión')
    } finally {
      setSaving(false)
    }
  }

  const saveTasks = async (tareas: TareaSesion[]) => save({ tareas })
  const setTask = (index: number, key: keyof TareaSesion, value: string) => {
    const next = session.tareas.map((t, i) => (i === index ? { ...t, [key]: value } : t))
    void saveTasks(next)
  }
  const addTask = () => void saveTasks([...(session.tareas || []), { tipo: '', contenidos: '', tarea: '', normas: '', incidir: '', variantes: '' }])
  const delTask = (index: number) => void saveTasks(session.tareas.filter((_, i) => i !== index))
  const setTaskFoto = (index: number, foto: string) => {
    void saveTasks(session.tareas.map((t, i) => (i === index ? { ...t, foto } : t)))
  }

  const setAttendance = async (jugadorId: number, estado: string) => {
    if (!datos.equipo || !dateKey) return
    // Optimista: el cuadradito cambia antes de esperar la API.
    setAtt((prev) => ({ ...prev, [dateKey]: { ...(prev[dateKey] || {}), [jugadorId]: estado } }))
    try {
      await api.put(`/equipos/${datos.equipo.id}/asistencias`, { fecha: dateKey, jugadorId, estado })
    } catch {
      notify('No se pudo guardar la asistencia')
      setAtt(buildAttMap(datos.asistencias))
      refreshDatos()
    }
  }

  const setManyAttendance = async (estado: string) => {
    if (!datos.equipo || !dateKey || !writable) return
    setAtt((prev) => ({ ...prev, [dateKey]: Object.fromEntries(players.map((p) => [p.id, estado])) }))
    try {
      await api.put(`/equipos/${datos.equipo.id}/asistencias`, {
        fecha: dateKey,
        registros: players.map((p) => ({ jugadorId: p.id, estado })),
      })
    } catch {
      notify('No se pudo guardar la asistencia')
      setAtt(buildAttMap(datos.asistencias))
      refreshDatos()
    }
  }

  const remove = async () => {
    if (!window.confirm('¿Eliminar esta sesión?')) return
    await api.delete(`/sesiones/${session.id}`)
    navigate(`${base}/sesiones`)
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Link to={`${base}/sesiones`} className="btn btn-sm"><ArrowLeft size={15} /> Sesiones</Link>
        <div className="flex gap-2">
          <span className="btn btn-sm pointer-events-none">{saving ? 'Guardando...' : 'Guardado automático'}</span>
          {writable && <button type="button" className="btn btn-sm btn-danger" onClick={() => void remove()}><Trash2 size={14} /> Eliminar</button>}
        </div>
      </div>
      <PageHeader title={`Sesión ${session.numero || ''} · ${fd(session.fecha)}`} />

      <div className="panel">
        <h3>Encabezado</h3>
        <div className="section-grid grid-3">
          <div>
            <Field label="Temporada"><input className="input" disabled={!writable} defaultValue={session.temporada || ''} onBlur={(e) => void save({ temporada: e.target.value })} /></Field>
            <Field label="Mesociclo"><input className="input" disabled={!writable} defaultValue={session.meso || ''} onBlur={(e) => void save({ meso: e.target.value })} /></Field>
          </div>
          <div>
            <Field label="Microciclo"><input className="input" disabled={!writable} defaultValue={session.micro || ''} onBlur={(e) => void save({ micro: e.target.value })} /></Field>
            <Field label="Sesión"><input className="input" disabled={!writable} defaultValue={session.numero || ''} onBlur={(e) => void save({ numero: e.target.value })} /></Field>
          </div>
          <div>
            <Field label="Fecha"><input className="input" type="date" disabled={!writable} defaultValue={session.fecha || ''} onBlur={(e) => void save({ fecha: e.target.value || null })} /></Field>
            <Field label="Entrenador"><input className="input" disabled={!writable} defaultValue={session.entrenador || ''} onBlur={(e) => void save({ entrenador: e.target.value })} /></Field>
          </div>
        </div>
      </div>

      <div className="panel mt-3">
        <h3>La sesión</h3>
        <div className="section-grid grid-3">
          {(session.tareas || []).map((t, i) => (
            <div key={i} className="rounded-xl border p-3" style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--surface-fg) 4%, transparent)' }}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h4>Tarea {i + 1}</h4>
                {writable && <button type="button" className="btn btn-sm btn-danger" onClick={() => delTask(i)} aria-label={`Quitar tarea ${i + 1}`}><Trash2 size={13} /></button>}
              </div>
              <Field label="Tipo" className="field-wide">
                <input className="input" list="task-types" disabled={!writable} defaultValue={t.tipo || ''} onBlur={(e) => setTask(i, 'tipo', e.target.value)} />
              </Field>
              <Field label="Contenidos" className="field-wide"><input className="input" disabled={!writable} defaultValue={t.contenidos || ''} onBlur={(e) => setTask(i, 'contenidos', e.target.value)} /></Field>
              <Field label="Tarea" className="field-wide"><input className="input" disabled={!writable} defaultValue={t.tarea || ''} onBlur={(e) => setTask(i, 'tarea', e.target.value)} /></Field>
              <div className="mb-2">
                {t.foto && <a href={t.foto} target="_blank" rel="noopener" className="mb-1 block"><img src={t.foto} alt={`Foto de la tarea ${i + 1}`} className="max-h-40 w-full rounded-lg object-contain" style={{ background: '#000' }} /></a>}
                {writable && (
                  <div className="flex flex-wrap gap-2">
                    <label className="btn btn-sm">
                      <Plus size={13} /> {t.foto ? 'Cambiar foto' : 'Subir foto'}
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          setTaskFoto(i, await compressImage(file, 1000))
                        }}
                      />
                    </label>
                    {t.foto && <button type="button" className="btn btn-sm" onClick={() => setTaskFoto(i, '')}>Quitar</button>}
                  </div>
                )}
              </div>
              <Field label="Normas" className="field-wide"><textarea className="textarea" rows={2} disabled={!writable} defaultValue={t.normas || ''} onBlur={(e) => setTask(i, 'normas', e.target.value)} /></Field>
              <Field label="Incidir en" className="field-wide"><textarea className="textarea" rows={2} disabled={!writable} defaultValue={t.incidir || ''} onBlur={(e) => setTask(i, 'incidir', e.target.value)} /></Field>
              <Field label="Variantes" className="field-wide"><textarea className="textarea" rows={2} disabled={!writable} defaultValue={t.variantes || ''} onBlur={(e) => setTask(i, 'variantes', e.target.value)} /></Field>
            </div>
          ))}
        </div>
        <datalist id="task-types">
          {['Calentamiento', 'Rueda de pases', 'Definición', 'Fútbol modificado', 'Variante', 'Posesión', 'Táctica', 'Físico', 'Pelota parada', 'Vuelta a la calma'].map((t) => <option key={t} value={t} />)}
        </datalist>
        {writable && <button type="button" className="btn btn-primary mt-3" onClick={addTask}><Plus size={15} /> Agregar tarea</button>}
      </div>

      <div className="panel mt-3">
        <h3>Jugadores · {fd(session.fecha)}</h3>
        {!dateKey ? <p className="muted text-sm">Cargá una fecha para pasar lista.</p> : (
          <>
            <AttendanceLegend />
            <div className="mt-3">
              <AttendanceList
                players={players}
                att={att}
                date={dateKey}
                writable={writable}
                lesions={datos.lesiones}
                onSet={(pid, code) => void setAttendance(pid, (att[dateKey]?.[pid] || '') === code ? '' : code)}
                onAll={() => void setManyAttendance('A')}
                onClear={() => void setManyAttendance('')}
              />
            </div>
          </>
        )}

        <h3 className="mt-4">Ausencias y observaciones</h3>
        {absences.length > 0 && (
          <p className="mb-2 flex flex-wrap gap-1.5">
            {absences.map((p) => {
              const code = att[dateKey]?.[p.id]
              return <span key={p.id} className={`chip ${code === 'L' ? 'chip-info' : code === 'J' ? 'chip-warn' : 'chip-bad'}`}>{p.nombre}</span>
            })}
          </p>
        )}
        <Field label="Motivos" className="field-wide"><input className="input" disabled={!writable} defaultValue={session.ausencias || ''} onBlur={(e) => void save({ ausencias: e.target.value })} /></Field>
        <Field label="Observaciones" className="field-wide"><textarea className="textarea" rows={3} disabled={!writable} defaultValue={session.observaciones || ''} onBlur={(e) => void save({ observaciones: e.target.value })} /></Field>
      </div>
    </>
  )
}
