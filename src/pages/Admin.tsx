import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { KeyRound, Save, ShieldCheck, UserCog } from 'lucide-react'
import { useApp } from '../contexts/app-context'
import { useAuth } from '../contexts/auth-context'
import { useToast } from '../components/Toast'
import { PageHeader } from '../components/ui'
import { api, fetcher } from '../lib/api'
import { PERMISSION_CATALOG, Permissions, ROLE_LABELS } from '../constantes'

interface UsuarioAdmin {
  uid: string
  nombre: string
  email: string | null
  roles: string[]
  idClubes: number[]
  esSuperadmin: boolean
  celular: string | null
}

export function Usuarios() {
  const { user } = useAuth()
  const { notify } = useToast()
  const { data, mutate, isLoading } = useSWR<UsuarioAdmin[]>('/usuarios', fetcher)
  const [drafts, setDrafts] = useState<Record<string, { rol: string; clubes: string }>>({})

  useEffect(() => {
    if (!data) return
    setDrafts(Object.fromEntries(data.map((u) => [u.uid, { rol: u.roles[0] || '', clubes: u.idClubes.join(', ') }])))
  }, [data])

  if (!user?.esSuperadmin) {
    return <PageHeader title="Sin permiso" subtitle="Solo el superadmin puede gestionar usuarios y roles." />
  }

  const save = async (uid: string) => {
    const d = drafts[uid]
    if (!d) return
    try {
      await api.patch(`/usuarios/${uid}`, {
        roles: d.rol ? [d.rol] : [],
        idClubes: d.clubes.split(',').map((x) => Number(x.trim())).filter((n) => Number.isFinite(n) && n > 0),
      })
      notify('Usuario actualizado')
      await mutate()
    } catch {
      notify('No se pudo actualizar el usuario')
    }
  }

  return (
    <>
      <PageHeader title="Usuarios y roles" subtitle="La identidad vive en Firestore. Asigná rol y clubes; los permisos se resuelven desde el rol." />
      <div className="panel">
        <div className="mb-3 flex items-center gap-2 text-sm" style={{ color: 'var(--surface-muted)' }}>
          <UserCog size={17} /> Los usuarios sin rol entran en modo demo de solo lectura.
        </div>
        {isLoading ? <p className="muted text-sm">Cargando usuarios...</p> : (
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 760 }}>
              <thead><tr><th>Usuario</th><th>Email</th><th>Rol</th><th>Clubes (IDs)</th><th></th></tr></thead>
              <tbody>
                {(data || []).map((u) => (
                  <tr key={u.uid}>
                    <td data-label="Usuario" className="font-semibold">{u.nombre}{u.esSuperadmin && <span className="chip chip-accent ml-2">superadmin</span>}</td>
                    <td data-label="Email" className="text-xs">{u.email || '—'}</td>
                    <td data-label="Rol">
                      <select className="select" value={drafts[u.uid]?.rol || ''} onChange={(e) => setDrafts({ ...drafts, [u.uid]: { ...(drafts[u.uid] || { clubes: '' }), rol: e.target.value } })}>
                        <option value="">Sin rol (demo)</option>
                        {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td data-label="Clubes">
                      <input className="input" placeholder="1, 2, 3" value={drafts[u.uid]?.clubes || ''} onChange={(e) => setDrafts({ ...drafts, [u.uid]: { ...(drafts[u.uid] || { rol: '' }), clubes: e.target.value } })} />
                    </td>
                    <td data-label="" className="no-label"><button type="button" className="btn btn-sm btn-primary" onClick={() => void save(u.uid)}><Save size={14} /> Guardar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted mt-2 text-xs">Los IDs de club se ven en la URL o en la tarjeta del club. Para el superadmin no hace falta asignar clubes: ve todos.</p>
      </div>
    </>
  )
}

const MATRIX: Record<string, [boolean, boolean, boolean, boolean]> = {
  'lectura:club': [true, true, true, true],
  'escritura:club': [true, true, false, false],
  'lectura:equipo': [true, true, true, true],
  'escritura:equipo': [true, true, true, false],
  'lectura:jugador': [true, true, true, true],
  'escritura:jugador': [true, true, true, false],
  'lectura:asistencia': [true, true, true, true],
  'escritura:asistencia': [true, true, true, false],
  'lectura:lesion': [true, true, true, true],
  'escritura:lesion': [true, true, true, false],
  'lectura:evaluacion': [true, true, true, true],
  'escritura:evaluacion': [true, true, true, false],
  'lectura:sesion': [true, true, true, true],
  'escritura:sesion': [true, true, true, false],
  'lectura:partido': [true, true, true, true],
  'escritura:partido': [true, true, true, false],
  'lectura:paleta': [true, true, true, true],
  'escritura:paleta': [true, true, false, false],
  'lectura:usuario': [true, false, false, false],
  'escritura:usuario': [true, false, false, false],
}

export function Permisos() {
  const { can } = useApp()
  const { user } = useAuth()
  if (!user?.esSuperadmin && !can(Permissions.LEER_CLUB)) {
    return <PageHeader title="Sin permiso" subtitle="No tenés acceso al catálogo de permisos." />
  }

  return (
    <>
      <PageHeader title="Permisos" subtitle="Catálogo para asignar en Firestore. El superadmin tiene todos y ve todos los clubes." />
      <div className="panel">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="chip chip-accent"><ShieldCheck size={13} /> Superadmin: acceso total</span>
          <span className="chip"><KeyRound size={13} /> 20 permisos</span>
        </div>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 720 }}>
            <thead><tr><th>Permiso</th><th>Grupo</th><th>Superadmin</th><th>Admin</th><th>DT</th><th>Ayudante</th></tr></thead>
            <tbody>
              {PERMISSION_CATALOG.map((p) => {
                const m = MATRIX[p.nombre] || [true, false, false, false]
                return (
                  <tr key={p.nombre}>
                    <td data-label="Permiso" className="font-mono text-xs">{p.nombre}<div className="muted font-sans text-[11px]">{p.descripcion}</div></td>
                    <td data-label="Grupo">{p.grupo}</td>
                    {m.map((ok, i) => <td key={i} data-label={['Superadmin', 'Admin', 'DT', 'Ayudante'][i]}>{ok ? <span className="chip chip-ok">Sí</span> : <span className="muted text-xs">—</span>}</td>)}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel mt-3">
        <h3>Cómo asignar en Firestore</h3>
        <pre className="overflow-auto rounded-lg p-3 text-xs" style={{ background: 'var(--panel-2)', border: '1px solid var(--line)' }}>{`// usuarios/{uid}
{
  nombre: "Juan Pérez",
  email: "juan@club.com",
  roles: ["dt"],        // superadmin | admin | dt | ayudante
  idClubes: [1]         // clubes asignados (el superadmin ve todos)
}

// roles/{rol}
{
  nombre: "dt",
  permisos: ["lectura:equipo", "escritura:equipo", "lectura:jugador", ...]
}

// permisos/{permiso}
{ nombre: "lectura:equipo", descripcion: "Ver equipos" }`}</pre>
        <p className="muted mt-2 text-xs">Después de cambiar roles o permisos, llamá a <code>POST /api/auth/cache/invalidate</code> o esperá el TTL del cache (4 hs).</p>
      </div>
    </>
  )
}
