import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Upload, Youtube } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { Field, PageHeader, Pitch, RadarChart, Ring } from '../components/ui'
import { api } from '../lib/api'
import {
  activeInj, age, attStats, buildAttMap, cap, fd, fx, f1, gavg, general,
  injuryDays, num, parseRec, playerMatch,
} from '../lib/calculos'
import { GR, POS, TESTS, type GrupoCapacidad, Permissions } from '../constantes'
import { compressImage } from '../lib/image'
import type { Jugador } from '../types'

const TABS = [
  ['datos', 'Datos'],
  ['caract', 'Características'],
  ['aspectos', 'Aspectos'],
  ['resumen', 'Resumen'],
  ['videos', 'Videos'],
] as const

type Tab = (typeof TABS)[number][0]


export default function JugadorDetalle() {
  const { id } = useParams()
  const pid = Number(id)
  const { datos, demo, can, refreshDatos, base } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('datos')
  const [form, setForm] = useState<Jugador | null>(null)
  const [saving, setSaving] = useState(false)

  const player = useMemo(() => datos?.jugadores.find((p) => p.id === pid) || null, [datos, pid])
  const writable = can(Permissions.ESCRIBIR_JUGADOR) && !demo

  useEffect(() => {
    if (player) setForm(structuredClone(player))
  }, [player?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!datos || !player || !form) {
    return <PageHeader title="Jugador no encontrado" action={<Link to={`${base}/jugadores`} className="btn">Volver</Link>} />
  }

  const save = async (patch: Partial<Jugador>) => {
    setSaving(true)
    try {
      await api.patch(`/jugadores/${player.id}`, patch)
      refreshDatos()
      notify('Guardado')
    } catch {
      notify('No se pudo guardar')
    } finally {
      setSaving(false)
    }
  }

  const set = <K extends keyof Jugador>(key: K, value: Jugador[K]) => setForm((f) => (f ? { ...f, [key]: value } : f))
  const setVal = (key: string, value: string) =>
    setForm((f) => (f ? { ...f, vals: { ...f.vals, [key]: value } } : f))

  const att = buildAttMap(datos.asistencias)
  const stats = attStats(att, player.id)
  const match = playerMatch(datos.partidos, player.id)
  const injured = activeInj(datos.lesiones).find((i) => i.idJugador === player.id)
  const playerInjuries = datos.lesiones.filter((i) => i.idJugador === player.id)
  const evals = TESTS.map((t) => {
    const r = datos.evaluaciones.filter((e) => e.idJugador === player.id && e.test === t.id).sort((a, b) => (a.fecha < b.fecha ? 1 : -1))[0]
    if (!r) return null
    return { test: t, fecha: r.fecha, rec: parseRec(t, r.valores) }
  }).filter(Boolean)

  const descargar = () => {
    const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${datos.club.slug}-${datos.equipo.nombre}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Link to={`${base}/jugadores`} className="btn btn-sm"><ArrowLeft size={15} /> Jugadores</Link>
        {writable && (
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={async () => {
              if (!window.confirm(`¿Eliminar a ${player.nombre}?`)) return
              await api.delete(`/jugadores/${player.id}`)
              navigate(`${base}/jugadores`)
            }}
          >
            <Trash2 size={15} /> Eliminar jugador
          </button>
        )}
      </div>

      <div className="panel hero mb-3 grid gap-4 md:grid-cols-[auto_minmax(0,1fr)_auto]">
        <span className="pointer-events-none absolute -top-4 right-4 font-display text-[7rem] font-bold leading-none opacity-10" style={{ fontFamily: 'var(--font-display)' }}>{player.numero || ''}</span>
        <div className="hero-photo">
          {player.foto ? <img src={player.foto} alt={player.nombre} /> : (player.nombre || '?').charAt(0)}
        </div>
        <div className="relative min-w-0">
          <span className="tag">{player.posicion || 'Sin posición'}</span>
          <h2 className="page-title mt-1">{player.nombre || 'Jugador nuevo'}</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {player.nacimiento && <span className="chip">{age(player.nacimiento)} años</span>}
            {player.altura && <span className="chip">{player.altura} cm</span>}
            {player.pierna && <span className="chip">Pierna {player.pierna.toLowerCase()}</span>}
            {injured ? <span className="chip chip-bad">Lesionado</span> : <span className="chip chip-ok">Disponible</span>}
          </div>
        </div>
        <div className="relative flex justify-around gap-3 md:justify-end">
          <Ring value={general(player)} max={10} label="Promedio" text={f1(general(player))} />
          <Ring value={stats.pct} max={100} label="Asistencia" text={Number.isFinite(stats.pct) ? `${fx(stats.pct, 0)}%` : '–'} />
        </div>
      </div>

      <div className="tabs">
        {TABS.map(([key, label]) => (
          <button key={key} type="button" className={`tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {tab === 'datos' && (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="panel">
            <h3>Datos personales</h3>
            {[
              ['Nombre y apellido', 'nombre', 'text'],
              ['Número', 'numero', 'number'],
              ['Fecha de nacimiento', 'nacimiento', 'date'],
              ['Lugar de nacimiento', 'lugar', 'text'],
              ['DNI', 'dni', 'text'],
              ['Domicilio', 'domicilio', 'text'],
              ['Teléfono', 'telefono', 'tel'],
              ['Peso (kg)', 'peso', 'number'],
              ['Altura (cm)', 'altura', 'number'],
            ].map(([label, key, type]) => (
              <Field key={key} label={label}>
                <input
                  className="input"
                  type={type}
                  disabled={!writable || saving}
                  value={(form[key as keyof Jugador] as string | number | null) ?? ''}
                  onChange={(e) => set(key as keyof Jugador, (type === 'number' ? e.target.value : e.target.value) as never)}
                  onBlur={() => void save({ [key]: form[key as keyof Jugador] } as Partial<Jugador>)}
                />
              </Field>
            ))}
            <Field label="Pierna hábil">
              <select className="select" disabled={!writable} value={form.pierna || ''} onChange={(e) => { set('pierna', e.target.value); void save({ pierna: e.target.value }) }}>
                <option value="">—</option>
                <option>Derecha</option>
                <option>Izquierda</option>
                <option>Ambas</option>
              </select>
            </Field>
          </div>

          <div className="panel">
            <h3>Foto</h3>
            <div className="photo mx-auto flex aspect-[3/4] w-full max-w-[260px] items-center justify-center overflow-hidden rounded-xl border" style={{ borderColor: 'var(--line)', background: 'linear-gradient(160deg,#2a1d1e,#150d0e)', color: 'var(--surface-muted)', fontFamily: 'var(--font-display)' }}>
              {form.foto ? <img src={form.foto} alt={form.nombre} className="h-full w-full object-cover" /> : 'FOTO'}
            </div>
            {writable && (
              <div className="mt-3 flex flex-wrap gap-2">
                <label className="btn btn-sm">
                  <Upload size={15} /> Subir foto
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const foto = await compressImage(file)
                      set('foto', foto)
                      await save({ foto })
                    }}
                  />
                </label>
                {form.foto && <button type="button" className="btn btn-sm" onClick={async () => { set('foto', null); await save({ foto: null }) }}>Quitar</button>}
              </div>
            )}
            <div className="mt-4 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
              <h3>Temporada</h3>
              <p className="muted text-sm">Los datos del equipo se editan en <Link to={`${base}/general`} className="underline">Datos generales</Link>.</p>
              <button type="button" className="btn btn-sm mt-2" onClick={descargar}>Descargar copia JSON</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'caract' && (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            {([
              ['Posición habitual', 'posicion'],
              ['Otra posición 1', 'posicion2'],
              ['Otra posición 2', 'posicion3'],
            ] as const).map(([label, key]) => (
              <div className="panel" key={key}>
                <h3>{label}</h3>
                <select className="select" disabled={!writable} value={form[key] || ''} onChange={(e) => { set(key, e.target.value); void save({ [key]: e.target.value }) }}>
                  <option value="">—</option>
                  {POS.map(([p]) => <option key={p} value={p}>{p}</option>)}
                </select>
                <div className="mt-3 flex justify-center"><Pitch position={form[key]} /></div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="panel">
              <h3>Capacidades (0 a 10)</h3>
              {([
                ['Técnica', 'capTc'], ['Física', 'capFi'], ['Táctica', 'capTa'],
                ['Psíquica', 'psiquica'], ['Personalidad', 'personalidad'],
              ] as const).map(([label, key]) => (
                <Field key={key} label={label}>
                  <input
                    className="input"
                    type="number"
                    min={0}
                    max={10}
                    step={0.5}
                    disabled={!writable}
                    value={form[key] ?? ''}
                    placeholder={`Auto: ${f1(key === 'capTc' ? cap(player, 'tc') : key === 'capFi' ? cap(player, 'fi') : key === 'capTa' ? cap(player, 'ta') : gavg(player, 'tc'))}`}
                    onChange={(e) => set(key, (e.target.value === '' ? null : Number(e.target.value)) as never)}
                    onBlur={() => void save({ [key]: form[key] } as Partial<Jugador>)}
                  />
                </Field>
              ))}
            </div>
            <div className="panel">
              <h3>Perfil</h3>
              <div className="flex justify-center">
                <RadarChart axes={['Técnica', 'Física', 'Táctica', 'Psíquica', 'Personalidad']} series={[{ vals: [cap(form, 'tc'), cap(form, 'fi'), cap(form, 'ta'), num(form.psiquica), num(form.personalidad)], color: 'var(--accent)' }]} />
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'aspectos' && (
        <div className="grid gap-3 md:grid-cols-2">
          {(Object.keys(GR) as GrupoCapacidad[]).map((g) => (
            <div className="panel" key={g}>
              <h3>{GR[g].label}</h3>
              {GR[g].items.map((label, i) => (
                <Field key={i} label={label} className="field-inline">
                  <input
                    className="input"
                    type="number"
                    min={0}
                    max={10}
                    step={0.5}
                    disabled={!writable}
                    value={(form.vals?.[`${g}_${i}`] as string | number) ?? ''}
                    onChange={(e) => setVal(`${g}_${i}`, e.target.value)}
                    onBlur={() => void save({ vals: form.vals })}
                  />
                  <div className="flex min-h-10 items-center justify-center rounded-md text-sm font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                    {f1(num(form.vals?.[`${g}_${i}`]))}
                  </div>
                </Field>
              ))}
              <div className="mt-2 flex items-center justify-between border-t pt-2" style={{ borderColor: 'var(--line)' }}>
                <span className="tag">Promedio</span>
                <b>{f1(gavg(form, g))}</b>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'resumen' && (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="panel">
            <h3>Resumen del jugador</h3>
            <textarea
              className="textarea"
              rows={9}
              disabled={!writable}
              value={form.resumen || ''}
              onChange={(e) => set('resumen', e.target.value)}
              onBlur={() => void save({ resumen: form.resumen })}
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="kpi"><span className="tag">Partidos jugados</span><b>{match.pj}</b></div>
              <div className="kpi"><span className="tag">Minutos</span><b>{match.min}</b></div>
              <div className="kpi"><span className="tag">Goles</span><b>{match.g}</b></div>
              <div className="kpi"><span className="tag">Asistencias</span><b>{match.a}</b></div>
              <div className="kpi"><span className="tag">Amarillas</span><b>{match.am}</b></div>
              <div className="kpi"><span className="tag">Rojas</span><b>{match.ro}</b></div>
            </div>
            <p className="muted mt-2 text-xs">Asistencia histórica: {Number.isFinite(stats.pct) ? `${fx(stats.pct, 0)}%` : '–'} · {stats.days} días con lista.</p>
          </div>
          <div className="panel">
            <h3>Última evaluación física</h3>
            {evals.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Test</th><th>Fecha</th><th>Resultado</th></tr></thead>
                  <tbody>
                    {evals.map((e) => e && (
                      <tr key={e.test.id}>
                        <td data-label="Test">{e.test.nombre}</td>
                        <td data-label="Fecha" className="num">{fd(e.fecha)}</td>
                        <td data-label="Resultado" className="num">{fx(e.rec[e.test.main], (e.test.calculados.find((c) => c.k === e.test.main) as { d?: number })?.d ?? 1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="muted text-sm">Sin evaluaciones cargadas.</p>}
            <h3 className="mt-4">Lesiones</h3>
            {playerInjuries.length ? playerInjuries.map((i) => (
              <div key={i.id} className="border-b py-2 text-sm last:border-0" style={{ borderColor: 'var(--line)' }}>
                <b>{i.lesion || 'Lesión'}</b> · {i.zona || '—'} · {injuryDays(i)} días
                <div className="muted text-xs">{fd(i.desde)} → {i.hasta ? fd(i.hasta) : 'en curso'} · {i.tipo || ''}</div>
              </div>
            )) : <p className="muted text-sm">Sin lesiones registradas.</p>}
          </div>
        </div>
      )}

      {tab === 'videos' && (
        <div className="panel">
          <h3>Videos del jugador</h3>
          <p className="muted mb-3 text-xs">Por ahora se guardan enlaces; los videos de YouTube se pueden abrir directamente.</p>
          {form.videos?.length ? form.videos.map((v, i) => (
            <div key={i} className="mb-2 grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto_auto]">
              <input className="input" placeholder="Título" disabled={!writable} value={v.titulo} onChange={(e) => { const next = [...form.videos]; next[i] = { ...next[i], titulo: e.target.value }; set('videos', next) }} />
              <input className="input" placeholder="https://youtube.com/..." disabled={!writable} value={v.url} onChange={(e) => { const next = [...form.videos]; next[i] = { ...next[i], url: e.target.value }; set('videos', next) }} />
              {/^https?:\/\//i.test(v.url) ? <a className="btn btn-sm" href={v.url} target="_blank" rel="noopener"><Youtube size={15} /> Abrir</a> : <span />}
              {writable && (
                <button type="button" className="btn btn-sm btn-danger" onClick={() => { const next = form.videos.filter((_, x) => x !== i); set('videos', next); void save({ videos: next }) }}><Trash2 size={14} /></button>
              )}
            </div>
          )) : <p className="muted text-sm">Todavía no cargaste videos. Pegá enlaces de YouTube.</p>}
          {writable && (
            <button type="button" className="btn btn-primary mt-2" onClick={() => { const next = [...(form.videos || []), { titulo: 'Video', url: '' }]; set('videos', next); void save({ videos: next }) }}>
              <Plus size={15} /> Agregar video
            </button>
          )}
        </div>
      )}
    </>
  )
}
