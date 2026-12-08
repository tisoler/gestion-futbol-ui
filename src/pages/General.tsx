import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Palette, Plus, Save, Users } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { Field, PageHeader } from '../components/ui'
import { api } from '../lib/api'
import { activeInj, attStats, buildAttMap, fx, result, sortedPlayers, today } from '../lib/calculos'
import { LINES, PERMISSION_CATALOG, Permissions, posShort } from '../constantes'
import { contrastLabel, isDark, paletteCss, PRESET_PALETTES } from '../lib/theme'
import type { ClubPalette, DatosEquipo } from '../types'

const CAT_SUG = ['Primera', 'Reserva', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima']

interface TeamStats {
  n: number
  pct: number
  inj: number
  M: { G: number; E: number; P: number }
}

export default function General() {
  const { datos, club, equipo, equipos, demo, can, palette, updatePalette, updateClub, createEquipo, refreshDatos, refreshEquipos, setEquipoId, base } = useApp()
  const { notify } = useToast()
  const [nextPalette, setNextPalette] = useState<ClubPalette>(palette)
  const [savingPalette, setSavingPalette] = useState(false)
  const [clubForm, setClubForm] = useState({ nombre: club?.nombre || '', escudo: club?.escudo || '' })
  const [newTeam, setNewTeam] = useState({ nombre: '', temporada: equipo?.temporada || String(new Date().getFullYear()), entrenador: '', preparadorFisico: '', cancha: '' })
  const [creatingTeam, setCreatingTeam] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importText, setImportText] = useState('')
  const [teamStats, setTeamStats] = useState<Record<number, TeamStats>>({})

  useEffect(() => {
    setNextPalette(palette)
  }, [palette.primary, palette.secondary, palette.surface]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!datos || !equipo) return
    let cancelled = false
    const compute = (data: DatosEquipo): TeamStats => {
      const players = sortedPlayers(data.jugadores)
      const att = buildAttMap(data.asistencias)
      const ym = today().slice(0, 7)
      let A = 0
      let days = 0
      players.forEach((p) => {
        const st = attStats(att, p.id, ym)
        A += st.A
        days = st.days
      })
      const M = { G: 0, E: 0, P: 0 }
      data.partidos.forEach((m) => {
        const r = result(m)
        if (r) M[r]++
      })
      return {
        n: players.length,
        pct: days && players.length ? (A / (players.length * days)) * 100 : NaN,
        inj: activeInj(data.lesiones).length,
        M,
      }
    }
    const run = async () => {
      const entries = await Promise.all(equipos.map(async (e) => {
        if (e.id === equipo.id) return [e.id, compute(datos)] as const
        try {
          const { data } = await api.get<DatosEquipo>(`/equipos/${e.id}/datos`)
          return [e.id, compute(data)] as const
        } catch {
          return [e.id, null] as const
        }
      }))
      if (!cancelled) {
        setTeamStats(Object.fromEntries(entries.filter((entry): entry is readonly [number, TeamStats] => entry[1] !== null)))
      }
    }
    void run()
    return () => { cancelled = true }
  }, [equipos, equipo, datos])

  if (!datos || !club || !equipo) return null
  const players = sortedPlayers(datos.jugadores)
  const canPalette = can(Permissions.ESCRIBIR_PALETA) && !demo
  const canTeam = can(Permissions.ESCRIBIR_EQUIPO) && !demo
  const canClub = can(Permissions.ESCRIBIR_CLUB) && !demo

  const saveTeam = async (patch: Record<string, unknown>) => {
    try {
      await api.patch(`/equipos/${equipo.id}`, patch)
      refreshDatos()
      notify('Equipo actualizado')
    } catch {
      notify('No se pudo guardar')
    }
  }

  const savePalette = async () => {
    setSavingPalette(true)
    try {
      await updatePalette(nextPalette)
      notify('Paleta actualizada')
    } catch {
      notify('No se pudo actualizar la paleta')
    } finally {
      setSavingPalette(false)
    }
  }

  const saveClub = async () => {
    try {
      await updateClub({ nombre: clubForm.nombre, escudo: clubForm.escudo || null })
      notify('Club actualizado')
    } catch {
      notify('No se pudo actualizar el club')
    }
  }

  const addTeam = async (nombre = newTeam.nombre) => {
    if (!nombre.trim()) return
    setCreatingTeam(true)
    try {
      await createEquipo({ ...newTeam, nombre })
      setNewTeam({ nombre: '', temporada: newTeam.temporada, entrenador: '', preparadorFisico: '', cancha: '' })
      notify('Equipo creado')
    } catch {
      notify('No se pudo crear el equipo')
    } finally {
      setCreatingTeam(false)
    }
  }

  const download = () => {
    const blob = new Blob([JSON.stringify({ version: 1, exportado: new Date().toISOString(), ...datos }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `copia-${club.slug}-${equipo.nombre}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const renameTeam = async (id: number, nombre: string) => {
    if (!canTeam || !nombre.trim()) return
    try {
      await api.patch(`/equipos/${id}`, { nombre })
      refreshEquipos()
      if (id === equipo.id) refreshDatos()
      notify('Categoría actualizada')
    } catch {
      notify('No se pudo actualizar la categoría')
    }
  }

  const importarData = async (data: unknown) => {
    setImporting(true)
    try {
      await api.post(`/equipos/${equipo.id}/importar`, data)
      refreshDatos()
      refreshEquipos()
      notify('Copia importada')
      setImportText('')
    } catch {
      notify('No se pudo importar la copia')
    } finally {
      setImporting(false)
    }
  }

  const importar = async (file: File) => {
    if (!window.confirm('La copia reemplaza TODO el contenido deportivo de este equipo. ¿Continuar?')) return
    try {
      const text = await file.text()
      await importarData(JSON.parse(text))
    } catch {
      notify('El archivo no tiene un JSON válido')
    }
  }

  const importarTexto = async () => {
    if (!importText.trim()) return
    try {
      await importarData(JSON.parse(importText))
    } catch {
      notify('El texto pegado no tiene un JSON válido')
    }
  }

  const counts: Record<string, number> = {}
  players.forEach((p) => { const line = posShort(p.posicion); if (line) counts[line] = (counts[line] || 0) + 1 })
  const avgAge = players.length ? players.reduce((s, p) => s + (p.nacimiento ? new Date().getFullYear() - new Date(p.nacimiento).getFullYear() : 0), 0) / players.length : NaN
  const avgHeight = players.length ? players.reduce((s, p) => s + (Number(p.altura) || 0), 0) / players.length : NaN
  const byPos = LINES.map((l) => ({ l, v: counts[l] || 0 })).filter((x) => x.v > 0)
  const have = equipos.map((e) => e.nombre.toLowerCase())
  const sug = CAT_SUG.filter((n) => !have.includes(n.toLowerCase()))

  return (
    <>
      <PageHeader title="Datos generales" />

      <div className="panel">
        <h3>Categorías</h3>
        <p className="muted mb-3 text-sm">Cada categoría tiene su propio plantel, asistencias, lesiones, evaluaciones, sesiones y partidos. El DT puede crear equipos; sólo el admin puede crear clubes.</p>
        {equipos.map((e) => {
          const active = e.id === equipo.id
          const st = teamStats[e.id]
          return (
            <div key={e.id} className={`crow${active ? ' on' : ''}`}>
              <input
                className="input"
                defaultValue={e.nombre}
                disabled={!canTeam}
                onBlur={(ev) => void renameTeam(e.id, ev.target.value)}
                aria-label="Nombre de la categoría"
              />
              <div className="cst">
                <span><b>{st?.n ?? '—'}</b> jugadores</span>
                <span><b>{st ? `${st.M.G}-${st.M.E}-${st.M.P}` : '—'}</b> G-E-P</span>
                <span><b>{st?.inj ?? '—'}</b> lesionados</span>
                <span><b>{st && Number.isFinite(st.pct) ? `${fx(st.pct, 0)}%` : '—'}</b> asistencia del mes</span>
              </div>
              <div className="flex items-center gap-2">
                {active ? <span className="chip chip-accent">Activa</span> : <button type="button" className="btn btn-sm" onClick={() => setEquipoId(e.id)}>Abrir</button>}
                {canTeam && equipos.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={async () => {
                      if (!window.confirm(`¿Eliminar ${e.nombre}?`)) return
                      await api.delete(`/equipos/${e.id}`)
                      refreshEquipos()
                      notify('Categoría eliminada')
                    }}
                    aria-label={`Eliminar ${e.nombre}`}
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
          )
        })}
        {canTeam && (
          <div className="mt-3 flex flex-wrap gap-2">
            <input className="input max-w-[340px]" placeholder="Nueva categoría (Primera, Reserva, Cuarta…)" value={newTeam.nombre} onChange={(e) => setNewTeam({ ...newTeam, nombre: e.target.value })} />
            <button type="button" className="btn btn-primary" onClick={() => void addTeam()} disabled={creatingTeam || !newTeam.nombre.trim()}>+ Agregar categoría</button>
          </div>
        )}
        {sug.length > 0 && canTeam && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="muted text-[0.85rem]">Agregar rápido:</span>
            {sug.map((n) => (
              <button key={n} type="button" className="btn btn-sm" onClick={() => void addTeam(n)}>{n}</button>
            ))}
          </div>
        )}
      </div>

      <div className="section-grid grid-2 mt-3.5">
        <div className="panel">
          <h3>Equipo · {equipo.nombre}</h3>
          <Field label="Club"><input className="input" value={club.nombre} disabled={!canClub} onChange={(e) => { setClubForm({ ...clubForm, nombre: e.target.value }); void updateClub({ nombre: e.target.value }) }} /></Field>
          <Field label="Temporada"><input className="input" defaultValue={equipo.temporada} disabled={!canTeam} onBlur={(e) => void saveTeam({ temporada: e.target.value })} /></Field>
          <Field label="Entrenador"><input className="input" defaultValue={equipo.entrenador || ''} disabled={!canTeam} onBlur={(e) => void saveTeam({ entrenador: e.target.value })} /></Field>
          <Field label="Preparador físico"><input className="input" defaultValue={equipo.preparadorFisico || ''} disabled={!canTeam} onBlur={(e) => void saveTeam({ preparadorFisico: e.target.value })} /></Field>
          <Field label="Cancha"><input className="input" defaultValue={equipo.cancha || ''} disabled={!canTeam} onBlur={(e) => void saveTeam({ cancha: e.target.value })} /></Field>
          {canClub && (
            <div className="mt-3 flex items-end gap-2">
              <div className="flex-1"><Field label="Escudo (URL)"><input className="input" value={clubForm.escudo} onChange={(e) => setClubForm({ ...clubForm, escudo: e.target.value })} placeholder="/escudos/mi-club.svg" /></Field></div>
              <button type="button" className="btn btn-sm" onClick={() => void saveClub()}><Save size={14} /> Guardar club</button>
            </div>
          )}
        </div>

        <div className="panel">
          <h3>Plantel</h3>
          <div className="mb-3 grid grid-cols-3 gap-2">
            <div className="kpi"><span className="tag">Jugadores</span><b>{players.length}</b></div>
            <div className="kpi"><span className="tag">Edad prom.</span><b>{fx(avgAge, 1)}</b></div>
            <div className="kpi"><span className="tag">Altura prom.</span><b>{fx(avgHeight, 0)}<small> cm</small></b></div>
          </div>
          {byPos.length ? byPos.map((r) => (
            <div className="bar-row" key={r.l}><span>{r.l}</span><div className="bar-track"><div className="bar-fill" style={{ width: `${(r.v / Math.max(...byPos.map((x) => x.v))) * 100}%` }} /></div><b>{r.v}</b></div>
          )) : <p className="muted text-sm">Sin jugadores.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to={`${base}/jugadores`} className="btn btn-sm"><Users size={14} /> Ver plantel</Link>
          </div>
        </div>
      </div>

      <div className="panel mt-3">
        <h3>Copia de seguridad · equipo actual</h3>
        <p className="muted mb-3 text-sm">Los datos viven en PostgreSQL. Descargá una copia JSON para guardarla o importala en otro equipo. La importación reemplaza el contenido deportivo del equipo actual.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={download}><Download size={14} /> Descargar copia</button>
          {canTeam && (
            <label className="btn">
              <Plus size={14} /> {importing ? 'Importando...' : 'Importar archivo'}
              <input
                type="file"
                accept=".json,application/json"
                hidden
                disabled={importing}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void importar(file)
                  e.target.value = ''
                }}
              />
            </label>
          )}
        </div>
        <div className="mt-3">
          <label className="muted text-sm" htmlFor="import-text">Pegar una copia para importar</label>
          <textarea
            id="import-text"
            className="textarea mt-1.5"
            rows={3}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='{"version":1,"jugadores":[…] }'
            disabled={!canTeam}
          />
          {canTeam && (
            <button type="button" className="btn mt-2" onClick={() => void importarTexto()} disabled={importing || !importText.trim()}>
              Importar texto
            </button>
          )}
        </div>
      </div>

      <div className="panel mt-3" id="apariencia">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="mb-1">Apariencia del club</h3>
            <p className="muted text-sm">Header y footer usan los colores de marca (verde, negro y blanco). El resto se adapta a la paleta del club. El sistema calcula automáticamente si el texto debe ser oscuro o claro.</p>
          </div>
          <span className="chip"><Palette size={13} /> 3 colores</span>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            {([
              ['Color de acento', 'primary', 'Botones, tablas, gráficos y estados activos'],
              ['Color del sidebar', 'secondary', 'Fondo del menú lateral y barra móvil'],
              ['Color del contenido', 'surface', 'Fondo general de las vistas y paneles'],
            ] as const).map(([label, key, help]) => {
              const info = contrastLabel(nextPalette[key])
              return (
                <div key={key} className="mb-3 rounded-lg border p-3" style={{ borderColor: 'var(--line)' }}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="tag">{label}</span>
                      <span className="muted ml-2 font-mono text-xs">{nextPalette[key]}</span>
                    </div>
                    <input type="color" aria-label={label} disabled={!canPalette} value={nextPalette[key]} onChange={(e) => setNextPalette({ ...nextPalette, [key]: e.target.value })} className="h-9 w-12 cursor-pointer rounded border-0 bg-transparent" />
                  </div>
                  <p className="muted mt-1 text-xs">{help}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="chip" style={{ background: nextPalette[key], color: info.text === 'Texto oscuro' ? '#0b0b0b' : '#fff' }}>
                      {info.text}
                    </span>
                    <span className="muted">Contraste {info.ratio.toFixed(2)}:1 · {info.level}{info.level === 'AA' || info.level === 'AAA' ? ' ✓' : ''}</span>
                  </div>
                </div>
              )
            })}

            <div className="flex flex-wrap items-center gap-2">
              {PRESET_PALETTES.map((p) => (
                <button key={p.nombre} type="button" className="btn btn-sm" disabled={!canPalette} onClick={() => setNextPalette(p.paleta)}>
                  <span className="inline-flex overflow-hidden rounded-full border border-white/20">
                    <span className="size-3" style={{ background: p.paleta.primary }} />
                    <span className="size-3" style={{ background: p.paleta.secondary }} />
                    <span className="size-3" style={{ background: p.paleta.surface }} />
                  </span>
                  {p.nombre.split(' (')[0]}
                </button>
              ))}
            </div>
            {canPalette && (
              <button type="button" className="btn btn-primary mt-3" onClick={() => void savePalette()} disabled={savingPalette}>
                <Save size={15} /> {savingPalette ? 'Guardando...' : 'Guardar paleta'}
              </button>
            )}
          </div>

          <div className={`overflow-hidden rounded-xl border ${isDark(nextPalette.surface) ? 'dark-surface' : ''}`} style={{ ...paletteCss(nextPalette), borderColor: 'var(--line)', background: 'var(--surface)', color: 'var(--surface-fg)' }}>
            <div className="flex h-10 items-center gap-2 px-3" style={{ background: 'var(--brand-green)', color: 'white' }}>
              <span className="flex size-6 items-center justify-center rounded" style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}><Palette size={13} /></span>
              <b className="text-xs">Vista previa</b>
              <span className="ml-auto text-[10px] uppercase tracking-widest text-white/70">Header</span>
            </div>
            <div className="grid grid-cols-[100px_minmax(0,1fr)]">
              <div className="min-h-[190px] p-2" style={{ background: 'var(--sidebar)', color: 'var(--sidebar-fg)' }}>
                <p className="mb-2 px-1 text-[9px] uppercase tracking-widest" style={{ color: 'var(--sidebar-muted)' }}>Sidebar</p>
                <span className="mb-1 block rounded px-2 py-1 text-[10px] font-semibold" style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}>Inicio</span>
                {['Jugadores', 'Asistencias', 'Partidos'].map((x) => <span key={x} className="mb-1 block rounded px-2 py-1 text-[10px]" style={{ color: 'var(--sidebar-muted)' }}>{x}</span>)}
              </div>
              <div className="p-2" style={{ background: 'var(--surface)', color: 'var(--surface-fg)' }}>
                <p className="mb-2 text-[10px] uppercase tracking-widest" style={{ color: 'var(--surface-muted)' }}>Contenido</p>
                <div className="mb-2 rounded p-2" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
                  <b className="text-xs">Asistencia del mes</b>
                  <p className="text-lg font-bold" style={{ color: 'var(--accent)' }}>87%</p>
                  <div className="h-1.5 overflow-hidden rounded" style={{ background: 'var(--line)' }}><div className="h-full w-4/5" style={{ background: 'var(--accent)' }} /></div>
                </div>
                <button type="button" className="rounded px-2 py-1 text-[10px] font-bold" style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}>Botón</button>
              </div>
            </div>
            <div className="px-3 py-1.5 text-[9px] uppercase tracking-widest" style={{ background: 'var(--brand-black)', color: 'rgba(255,255,255,.7)' }}>Footer · negro de marca</div>
          </div>
        </div>
      </div>

      <div className="panel mt-3">
        <h3>Permisos del sistema</h3>
        <p className="muted text-sm">Los permisos se asignan a los roles en Firestore. El superadmin tiene todos y acceso a todos los clubes. El admin administra su club y puede crear clubes. El DT lee y escribe equipos y datos deportivos, sin crear clubes. El ayudante sólo lee.</p>
        <div className="table-wrap mt-2">
          <table className="table">
            <thead><tr><th>Permiso</th><th>Grupo</th><th>Descripción</th><th>Roles sugeridos</th></tr></thead>
            <tbody>
              {PERMISSION_CATALOG.map((p) => (
                <tr key={p.nombre}>
                  <td data-label="Permiso" className="font-mono text-xs">{p.nombre}</td>
                  <td data-label="Grupo">{p.grupo}</td>
                  <td data-label="Descripción">{p.descripcion}</td>
                  <td data-label="Roles"><span className="chip">{p.roles}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
