import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Plus, ShieldCheck } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useToast } from '../components/Toast'
import { PageHeader } from '../components/ui'
import { api } from '../lib/api'
import { Permissions } from '../constantes'
import { DEFAULT_PALETTE, PRESET_PALETTES } from '../lib/theme'
import type { ClubPalette } from '../types'

export function Clubes() {
  const { clubes, can, setClubId, demo, base } = useApp()
  const canCreate = can(Permissions.ESCRIBIR_CLUB) && !demo

  return (
    <>
      <PageHeader
        title="Clubes"
        subtitle="Cada club tiene su propia paleta, equipos, plantel y datos deportivos."
        action={canCreate ? <Link to={`${base}/clubes/nuevo`} className="btn btn-primary"><Plus size={15} /> Nuevo club</Link> : undefined}
      />
      {clubes.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {clubes.map((c) => (
            <div key={c.id} className="panel">
              <div className="flex items-center gap-3">
                {c.escudo ? <img src={c.escudo} alt={c.nombre} className="size-14 rounded-lg object-contain" /> : <span className="flex size-14 items-center justify-center rounded-lg" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}><ShieldCheck size={28} /></span>}
                <div className="min-w-0">
                  <b className="block truncate">{c.nombre}</b>
                  <span className="muted block text-xs">{c.slug}</span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                <span className="text-xs" style={{ color: 'var(--surface-muted)' }}>Paleta</span>
                {[c.paleta?.primary, c.paleta?.secondary, c.paleta?.surface].filter(Boolean).map((color, i) => (
                  <span key={i} className="size-5 rounded-full border" style={{ background: color, borderColor: 'var(--line)' }} title={color} />
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button type="button" className="btn btn-sm btn-primary" onClick={() => { setClubId(c.id); window.location.href = base }}>Abrir club</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel empty-state"><h3>No tenés clubes asignados</h3><p className="muted">Un admin puede crear un club y quedar asociado automáticamente.</p></div>
      )}
    </>
  )
}

export function ClubNuevo() {
  const { can } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [nombre, setNombre] = useState('')
  const [slug, setSlug] = useState('')
  const [escudo, setEscudo] = useState('')
  const [paleta, setPaleta] = useState<ClubPalette>(DEFAULT_PALETTE)
  const [saving, setSaving] = useState(false)

  if (!can(Permissions.ESCRIBIR_CLUB)) {
    return <PageHeader title="Sin permiso" subtitle="Solo admin o superadmin pueden crear clubes." action={<Link to="/app/clubes" className="btn">Volver</Link>} />
  }

  const create = async () => {
    if (!nombre.trim()) { notify('Ingresá el nombre del club'); return }
    setSaving(true)
    try {
      const { data } = await api.post('/clubes', { nombre, slug: slug || undefined, escudo: escudo || null, paleta })
      notify('Club creado')
      navigate(`/app/clubes?nuevo=${data.id}`)
      window.location.reload()
    } catch {
      notify('No se pudo crear el club')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Nuevo club" subtitle="El club queda asociado a tu usuario para que puedas administrarlo." />
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="panel">
          <h3>Datos del club</h3>
          <label className="block"><span className="tag mb-1">Nombre del club</span><input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Club Atlético..." /></label>
          <label className="mt-3 block"><span className="tag mb-1">Slug (opcional)</span><input className="input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="club-atletico" /></label>
          <label className="mt-3 block"><span className="tag mb-1">Escudo (URL o ruta)</span><input className="input" value={escudo} onChange={(e) => setEscudo(e.target.value)} placeholder="/escudos/club.svg" /></label>
          <p className="muted mt-2 text-xs">La identidad de marca (header verde y footer negro) es global. La paleta elegida se aplica al sidebar y al contenido.</p>
        </div>
        <div className="panel">
          <h3>Paleta inicial</h3>
          {(['primary', 'secondary', 'surface'] as const).map((key) => (
            <div key={key} className="mb-3 flex items-center justify-between gap-2">
              <div>
                <span className="tag">{key === 'primary' ? 'Acento' : key === 'secondary' ? 'Sidebar' : 'Contenido'}</span>
                <span className="muted ml-2 font-mono text-xs">{paleta[key]}</span>
              </div>
              <input type="color" value={paleta[key]} onChange={(e) => setPaleta({ ...paleta, [key]: e.target.value })} className="h-9 w-12 cursor-pointer rounded border-0 bg-transparent" />
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            {PRESET_PALETTES.map((p) => (
              <button key={p.nombre} type="button" className="btn btn-sm" onClick={() => setPaleta(p.paleta)}>{p.nombre.split(' (')[0]}</button>
            ))}
          </div>
          <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => void create()} disabled={saving}>
            <Building2 size={16} /> {saving ? 'Creando...' : 'Crear club'}
          </button>
        </div>
      </div>
    </>
  )
}
