import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  ArrowLeftRight,
  Building2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  HeartPulse,
  Home,
  Info,
  Instagram,
  KeyRound,
  LogOut,
  Menu,
  Palette,
  RefreshCw,
  ShieldCheck,
  Trophy,
  UserCog,
  Users,
  X,
  Youtube,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../contexts/auth-context'
import { useApp } from '../contexts/app-context'
import { isDark, paletteCss } from '../lib/theme'
import { ROLE_LABELS } from '../constantes'
import { Spinner } from './ui'
import { AppMark, SOCIAL } from './Brand'
import { useToast } from './Toast'
import api from '../lib/api'


interface NavDef {
  key: string
  to: string
  label: string
  icon: LucideIcon
  permission?: string | null
  adminOnly?: boolean
}

const NAV_GROUPS: NavDef[][] = [
  [{ key: 'inicio', to: '', label: 'Inicio', icon: Home }],
  [
    { key: 'jugadores', to: 'jugadores', label: 'Jugadores', icon: Users, permission: 'lectura:jugador' },
    { key: 'comparar', to: 'comparar', label: 'Comparar', icon: ArrowLeftRight, permission: 'lectura:jugador' },
    { key: 'asistencias', to: 'asistencias', label: 'Asistencias', icon: CheckSquare, permission: 'lectura:asistencia' },
    { key: 'evaluaciones', to: 'evaluaciones', label: 'Evaluaciones físicas', icon: Activity, permission: 'lectura:evaluacion' },
    { key: 'lesiones', to: 'lesiones', label: 'Lesiones', icon: HeartPulse, permission: 'lectura:lesion' },
    { key: 'sesiones', to: 'sesiones', label: 'Sesiones', icon: ClipboardList, permission: 'lectura:sesion' },
    { key: 'partidos', to: 'partidos', label: 'Partidos', icon: Trophy, permission: 'lectura:partido' },
    { key: 'general', to: 'general', label: 'Datos generales', icon: Info, permission: 'lectura:equipo' },
  ],
]

const ADMIN_NAV: NavDef[] = [
  { key: 'clubes', to: 'clubes', label: 'Clubes', icon: Building2, permission: 'lectura:club', adminOnly: true },
  { key: 'usuarios', to: 'usuarios', label: 'Usuarios y roles', icon: UserCog, permission: 'lectura:usuario', adminOnly: true },
  { key: 'permisos', to: 'permisos', label: 'Permisos', icon: KeyRound, adminOnly: true },
]

function SidebarContent({
  collapsed,
  onToggle,
  onNavigate,
  mobile = false,
}: {
  collapsed: boolean
  onToggle: () => void
  onNavigate?: () => void
  mobile?: boolean
}) {
  const { user, logout } = useAuth()
  const { club, demo, can, palette, base, clubes, equipos, equipo, setClubId, setEquipoId } = useApp()
  const location = useLocation()
  const role = user?.roles?.map((r) => ROLE_LABELS[r] || r).join(' · ') || 'Sin rol · Demo'

  const isActive = (to: string) => {
    const full = to ? `${base}/${to}` : base
    return to ? location.pathname.startsWith(full) : location.pathname === base || location.pathname === `${base}/`
  }

  const groups = NAV_GROUPS.map((g) =>
    g.filter((item) => !item.permission || can(item.permission)),
  ).filter((g) => g.length > 0)

  return (
    <div className="flex h-full flex-col bg-transparent" style={{ color: 'var(--sidebar-fg)' }}>
      <div className="flex h-16 items-center justify-between border-b px-4" style={{ borderColor: 'var(--sidebar-border)' }}>
        {!collapsed ? (
          <Link to={base} className="flex min-w-0 items-center gap-3" onClick={onNavigate}>
            <BrandMark club={club} size={48} />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">{club?.nombre || 'Videoanálisis Fútbol'}</span>
              <span className="block truncate text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--sidebar-muted)' }}>
                {demo ? 'Modo demo' : 'Análisis de rendimiento'}
              </span>
            </span>
          </Link>
        ) : (
          <Link to={base} className="mx-auto" onClick={onNavigate}>
            <BrandMark club={club} size={44} />
          </Link>
        )}
        <button
          type="button"
          onClick={onToggle}
          className="hidden rounded-md p-1.5 md:flex"
          style={{ color: 'var(--sidebar-muted)' }}
          aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {mobile && !demo && (clubes.length > 1 || equipos.length > 0) && (
        <div className="space-y-2 border-b p-3" style={{ borderColor: 'var(--sidebar-border)' }}>
          {clubes.length > 1 && (
            <label className="block">
              <span className="tag mb-1" style={{ color: 'var(--sidebar-muted)' }}>Club</span>
              <select
                className="w-full rounded-md border px-2.5 py-2 text-sm font-medium outline-none"
                style={{ background: 'var(--sidebar-hover)', borderColor: 'var(--sidebar-border)', color: 'var(--sidebar-fg)' }}
                value={club?.id || ''}
                onChange={(e) => setClubId(Number(e.target.value))}
                aria-label="Elegir club"
              >
                {clubes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </label>
          )}
          {equipos.length > 0 && (
            <label className="block">
              <span className="tag mb-1" style={{ color: 'var(--sidebar-muted)' }}>Equipo / categoría</span>
              <select
                className="w-full rounded-md border px-2.5 py-2 text-sm font-medium outline-none"
                style={{ background: 'var(--sidebar-hover)', borderColor: 'var(--sidebar-border)', color: 'var(--sidebar-fg)' }}
                value={equipo?.id || ''}
                onChange={(e) => setEquipoId(Number(e.target.value))}
                aria-label="Elegir equipo"
              >
                {equipos.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {e.temporada}</option>)}
              </select>
            </label>
          )}
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto p-2.5">
        {groups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-2 border-t pt-2.5' : ''} style={{ borderColor: 'var(--sidebar-border)' }}>
            {group.map((item) => (
              <Link
                key={item.key}
                to={item.to ? `${base}/${item.to}` : base}
                onClick={onNavigate}
                className={`sidebar-link ${isActive(item.to) ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon size={18} strokeWidth={1.8} className="shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            ))}
          </div>
        ))}

        {!demo && ADMIN_NAV.some((item) => (item.key === 'permisos' ? user?.esSuperadmin : can(item.permission || ''))) && (
          <div className="mt-2 border-t pt-2.5" style={{ borderColor: 'var(--sidebar-border)' }}>
            {ADMIN_NAV.filter((item) => (item.key === 'permisos' ? user?.esSuperadmin : can(item.permission || ''))).map((item) => (
              <Link
                key={item.key}
                to={`${base}/${item.to}`}
                onClick={onNavigate}
                className={`sidebar-link ${isActive(item.to) ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon size={18} strokeWidth={1.8} className="shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            ))}
          </div>
        )}
      </nav>

      <div className="space-y-1.5 border-t p-2.5" style={{ borderColor: 'var(--sidebar-border)' }}>
        {can('escritura:paleta') && (
          <Link to={`${base}/general#apariencia`} onClick={onNavigate} className="sidebar-link" title={collapsed ? 'Paleta del club' : undefined}>
            <Palette size={18} strokeWidth={1.8} className="shrink-0" />
            {!collapsed && <span className="truncate">Apariencia del club</span>}
          </Link>
        )}
        <div
          className={`flex items-center gap-3 rounded-md border p-2 ${collapsed ? 'justify-center' : ''}`}
          style={{ borderColor: 'var(--sidebar-border)', background: 'rgba(0,0,0,.18)' }}
        >
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-semibold"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {user?.nombreUsuario?.charAt(0)?.toUpperCase() || 'D'}
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-medium">{user?.nombreUsuario || 'Invitado'}</span>
              <span className="mt-1 inline-flex max-w-full truncate rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                {role}
              </span>
            </div>
          )}
        </div>
        {user ? (
          <button type="button" onClick={logout} className="sidebar-link" title={collapsed ? 'Cerrar sesión' : undefined}>
            <LogOut size={18} strokeWidth={1.8} className="shrink-0" />
            {!collapsed && <span>Cerrar sesión</span>}
          </button>
        ) : (
          <Link to="/registro" className="sidebar-link" onClick={onNavigate}>
            <KeyRound size={18} strokeWidth={1.8} className="shrink-0" />
            {!collapsed && <span>Crear cuenta</span>}
          </Link>
        )}
      </div>
      <div className="px-3 pb-2 text-center">
        <span className="text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--sidebar-muted)' }}>
          {club?.paleta?.primary || palette.primary}
        </span>
      </div>
    </div>
  )
}

function BrandMark({ club, size = 36 }: { club: { nombre: string; escudo: string | null } | null; size?: number }) {
  if (club?.escudo) {
    return <img src={club.escudo} alt={`Escudo ${club.nombre}`} width={size} height={size} className="shrink-0 rounded-md object-contain" style={{ maxHeight: size }} />
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-md"
      style={{ width: size, height: size, background: 'var(--accent)', color: 'var(--accent-fg)' }}
    >
      <ShieldCheck size={Math.round(size * 0.6)} />
    </span>
  )
}

function Header({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { user, logout, refreshProfile } = useAuth()
  const { club, clubes, equipo, equipos, demo, setClubId, setEquipoId, palette, base } = useApp()
  const { notify } = useToast()
  const [menu, setMenu] = useState(false)

  return (
    <header className="app-header print-hide sticky top-0 z-40">
      <div className="flex h-16 items-center gap-3 px-3 md:h-14 md:px-5">
        <button type="button" onClick={onOpenMobile} className="rounded-md p-2 text-white/90 hover:bg-white/10 lg:hidden" aria-label="Abrir menú">
          <Menu size={19} />
        </button>
        <Link to={base} className="flex min-w-0 items-center gap-2.5">
          <AppMark size={50} />
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-[12px] font-bold uppercase tracking-[0.05em] sm:text-[14px]">Videoanálisis Fútbol</span>
            <span className="flex min-w-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-white/70">
              <BrandMark club={club} size={14} />
              <span className="truncate">{club?.nombre || 'Sin club'}{equipo ? ` · ${equipo.nombre} · ${equipo.temporada}` : ''}</span>
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          {demo && (
            <span className="hidden rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider sm:inline">
              Demo de solo lectura
            </span>
          )}

          {!demo && clubes.length > 1 && (
            <select
              className="hidden max-w-[190px] rounded-md border border-white/25 bg-white/10 px-2 py-1.5 text-xs font-semibold text-white outline-none md:block"
              value={club?.id || ''}
              onChange={(e) => setClubId(Number(e.target.value))}
              aria-label="Elegir club"
            >
              {clubes.map((c) => <option key={c.id} value={c.id} className="text-black">{c.nombre}</option>)}
            </select>
          )}

          {!demo && equipos.length > 0 && (
            <select
              className="max-w-[160px] rounded-md border border-white/25 bg-white/10 px-2 py-1.5 text-xs font-semibold text-white outline-none"
              value={equipo?.id || ''}
              onChange={(e) => setEquipoId(Number(e.target.value))}
              aria-label="Elegir equipo"
            >
              {equipos.map((e) => <option key={e.id} value={e.id} className="text-black">{e.nombre} · {e.temporada}</option>)}
            </select>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-sm font-bold text-white"
              aria-label="Menú de usuario"
            >
              {user?.nombreUsuario?.charAt(0)?.toUpperCase() || 'D'}
            </button>
            {menu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} aria-hidden />
                <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-white/15 bg-[#111614] p-2 shadow-2xl">
                  <div className="border-b border-white/10 px-2 pb-2">
                    <p className="truncate text-sm font-semibold">{user?.nombreUsuario || 'Invitado'}</p>
                    <p className="truncate text-xs text-white/60">{user?.email || (demo ? 'Datos de demostración' : 'Sin sesión')}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wider text-[#7be0a6]">
                      {user?.roles?.length ? user.roles.join(' · ') : 'Sin rol asignado'}
                    </p>
                  </div>
                  <Link to={demo ? '/demo/general' : '/app/general'} onClick={() => setMenu(false)} className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-white/85 hover:bg-white/10">
                    <Palette size={15} /> Apariencia del club
                  </Link>
                  <div className="mt-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm text-white/85">
                    <span className="inline-block size-3 rounded-full" style={{ background: palette.primary }} />
                    <span className="inline-block size-3 rounded-full" style={{ background: palette.secondary }} />
                    <span className="inline-block size-3 rounded-full border border-white/30" style={{ background: palette.surface }} />
                    <span className="text-xs text-white/55">Paleta activa</span>
                  </div>
                  {user && (
                    <button
                      type="button"
                      onClick={async () => {
                        setMenu(false)
                        try {
                          await api.post('/auth/cache/invalidate')
                          await refreshProfile()
                          notify('Permisos recargados')
                          window.location.reload()
                        } catch {
                          notify('No se pudieron recargar los permisos')
                        }
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-white/85 hover:bg-white/10"
                    >
                      <RefreshCw size={15} /> Recargar permisos
                    </button>
                  )}
                  {user && (
                    <button
                      type="button"
                      onClick={() => { setMenu(false); void logout() }}
                      className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-[#ff9a9e] hover:bg-[#e3232b]/20"
                    >
                      <LogOut size={15} /> Cerrar sesión
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {club && (
        <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, var(--brand-green), var(--brand-white) 50%, var(--brand-black))' }} />
      )}
    </header>
  )
}

function MobileNav() {
  const { can, base } = useApp()
  const location = useLocation()
  const [more, setMore] = useState(false)
  const items = [
    { to: '', label: 'Inicio', icon: Home },
    { to: 'jugadores', label: 'Jugadores', icon: Users, permission: 'lectura:jugador' },
    { to: 'asistencias', label: 'Asistencia', icon: CheckSquare, permission: 'lectura:asistencia' },
    { to: 'evaluaciones', label: 'Evaluar', icon: Activity, permission: 'lectura:evaluacion' },
  ].filter((i) => !i.permission || can(i.permission))
  const active = (to: string) => (to ? location.pathname.startsWith(`${base}/${to}`) : location.pathname === base)

  const all = NAV_GROUPS.flat().filter((i) => !i.permission || can(i.permission))

  return (
    <>
      {more && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setMore(false)} aria-hidden />
          <div className="fixed inset-x-0 bottom-[72px] z-50 rounded-t-2xl border-t p-3 lg:hidden" style={{ background: 'var(--panel)', borderColor: 'var(--line)' }}>
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="tag">Más secciones</span>
              <button type="button" onClick={() => setMore(false)} aria-label="Cerrar"><X size={17} /></button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {all.map((item) => (
                <Link key={item.key} to={item.to ? `${base}/${item.to}` : base} onClick={() => setMore(false)} className="sidebar-link">
                  <item.icon size={17} /> <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
      <nav className="print-hide fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t px-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 lg:hidden" style={{ background: 'var(--sidebar)', borderColor: 'var(--sidebar-border)', color: 'var(--sidebar-fg)' }}>
        {items.map((item) => (
          <Link key={item.to} to={item.to ? `${base}/${item.to}` : base} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[10px] font-semibold" style={{ color: active(item.to) ? 'var(--sidebar-fg)' : 'var(--sidebar-muted)', background: active(item.to) ? 'rgba(255,255,255,.1)' : 'transparent' }}>
            <item.icon size={20} strokeWidth={1.8} />
            {item.label}
          </Link>
        ))}
        <button type="button" onClick={() => setMore((v) => !v)} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[10px] font-semibold" style={{ color: 'var(--sidebar-muted)' }}>
          <Menu size={20} strokeWidth={1.8} />
          Más
        </button>
      </nav>
    </>
  )
}

function DemoBanner() {
  const { demo } = useApp()
  const { user } = useAuth()
  if (!demo) return null
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: 'var(--accent)', background: 'var(--accent-soft)', color: 'var(--surface-fg)' }}>
      <span className="flex items-center gap-2">
        <ShieldCheck size={18} style={{ color: 'var(--accent)' }} />
        {user?.roles?.length === 0
          ? 'Tu usuario todavía no tiene un rol asignado. Estás viendo el club Demo Fútbol Club en modo solo lectura.'
          : 'Estás viendo datos de demostración con jugadores ficticios. Todo es solo lectura.'}
      </span>
      <Link to="/registro" className="btn btn-sm btn-primary">Crear cuenta</Link>
      {user && <span className="text-xs opacity-70">Tu cuenta está creada; pedile a un admin que te asigne rol y club.</span>}
    </div>
  )
}

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { palette, loading } = useApp()

  return (
    <div className={`app-shell ${isDark(palette.surface) ? 'dark-surface' : 'theme-light'}`} style={paletteCss(palette)}>
      <Header onOpenMobile={() => setMobileOpen(true)} />
      <div className="flex">
        <aside className={`sidebar print-hide sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 transition-[width] duration-200 md:top-14 md:h-[calc(100dvh-3.5rem)] lg:block ${collapsed ? 'w-20' : 'w-[260px]'}`}>
          <SidebarContent collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
        </aside>

        {mobileOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden />
            <aside className="sidebar fixed inset-y-0 left-0 z-50 w-[280px] lg:hidden">
              <SidebarContent collapsed={false} onToggle={() => { }} onNavigate={() => setMobileOpen(false)} mobile />
            </aside>
          </>
        )}

        <main className="min-w-0 flex-1 px-3 pb-24 pt-4 md:px-5 lg:pb-10">
          <div className="w-full">
            <DemoBanner />
            {loading ? <Spinner label="Cargando club..." /> : <Outlet />}
          </div>
        </main>
      </div>
      <footer className="app-footer print-hide">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-1 text-xs">
          <div className="flex items-center gap-2.5">
            <AppMark size={48} />
            <span>
              <b className="block text-[11px] uppercase tracking-[0.12em] text-white/85">Videoanálisis Fútbol</b>
              <span className="block text-[10px] text-white/40">Análisis de rendimiento</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-white/55">
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1.5 hover:bg-white/10 hover:text-white">
              <Instagram size={14} /> Instagram
            </a>
            <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1.5 hover:bg-white/10 hover:text-white">
              <Youtube size={15} /> YouTube
            </a>
          </div>
          <span className="flex items-center text-[12px] text-white/35">
            <span className="inline-block size-2 rounded-full mr-2" style={{ background: 'var(--brand-green-bright)' }} />
            Desarrollo x &nbsp;<a href="https://github.com/tisoler" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-green-bright)' }}>Tisoler</a>
          </span>
        </div>
      </footer>
      <MobileNav />
    </div>
  )
}
