import { Link } from 'react-router-dom'
import {
  Activity, ArrowRight, BarChart3, CheckCircle2, ClipboardList,
  HeartPulse, Instagram, Palette, ShieldCheck, Sparkles, Trophy, Users, Youtube,
} from 'lucide-react'
import { AppLogo, AppMark, SOCIAL } from '../components/Brand'

const FEATURES = [
  { icon: Users, title: 'Plantel y fichas', text: 'Datos personales, foto, posiciones, capacidades, perfil y videos de cada jugador.' },
  { icon: CheckCircle2, title: 'Asistencias', text: 'Pasar lista por día o completar la planilla mensual con A, J, I y L.' },
  { icon: Activity, title: 'Evaluaciones físicas', text: '11 tests con cálculos automáticos, evolución individual y comparación del plantel.' },
  { icon: HeartPulse, title: 'Lesiones', text: 'Seguimiento de lesiones, zonas, tipos, días de baja y alertas de disponibilidad.' },
  { icon: ClipboardList, title: 'Sesiones', text: 'Planificación de entrenamientos con tareas, normas, variantes y asistencia.' },
  { icon: Trophy, title: 'Partidos', text: 'Resultados, estadísticas por jugador, alineación y links de video de YouTube.' },
  { icon: BarChart3, title: 'Tablero', text: 'Asistencia, goleadores, promedios, lesiones por zona y alertas en una vista.' },
]

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-header">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2.5">
            <AppLogo variant="dark" size={56} large />
          </Link>
          <nav className="ml-auto hidden items-center gap-5 text-sm text-white/80 lg:flex">
            <a href="#modulos" className="hover:text-white">Módulos</a>
            <a href="#capturas" className="hover:text-white">Capturas</a>
            <a href="#paleta" className="hover:text-white">Paleta</a>
            <a href="#roles" className="hover:text-white">Roles</a>
            <span className="h-4 w-px bg-white/20" aria-hidden />
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white" aria-label="Instagram de Videoanálisis Fútbol"><Instagram size={17} /></a>
            <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-white" aria-label="YouTube de Videoanálisis Fútbol"><Youtube size={18} /></a>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-4">
            <Link to="/login" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 sm:block">Iniciar sesión</Link>
            <Link to="/registro" className="rounded-lg bg-white px-3 py-2 text-sm font-bold text-[#0f5132] hover:bg-white/90">Crear cuenta</Link>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          <div>
            <div className="flex items-center gap-4 sm:gap-5">
              <AppMark size={124} />
              <div className="min-w-0">
                <p className="font-display text-2xl font-bold uppercase leading-none tracking-[0.06em] sm:text-3xl" style={{ fontFamily: 'var(--font-display)' }}>
                  Videoanálisis
                </p>
                <p className="mt-0.5 font-display text-3xl font-bold uppercase leading-none tracking-[0.06em] sm:text-4xl" style={{ fontFamily: 'var(--font-display)', color: '#7ed321' }}>
                  Fútbol
                </p>
                <p className="mt-1.5 text-[8px] uppercase tracking-[0.24em] text-white/55 sm:text-[9px]">
                  Análisis de rendimiento
                </p>
              </div>
            </div>
            <h1 className="landing-title mt-7">
              Todo tu club<br /><span style={{ color: '#7be0a6' }}>en un solo lugar</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/70 md:text-lg">
              Armado de plantel con datos de todos los jugadores, planillas de asistencias, sesiones de entrenamientos y partidos.
              Evaluaciones físicas y datos de los lesionados.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link to="/registro" className="btn btn-primary min-h-12 px-5">Crear mi club <ArrowRight size={17} /></Link>
              <Link to="/demo" className="btn min-h-12 px-5" style={{ borderColor: 'rgba(255,255,255,.25)', background: 'rgba(255,255,255,.06)', color: '#fff' }}>
                <Sparkles size={17} /> Ver demo con datos ficticios
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/55">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#7be0a6]" /> Sin usuario o rol asignado podés ver demo de sólo lectura</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#7be0a6]" /> Múltiples roles: admin, DT y ayudante</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-[#7be0a6]" /> Tu información en base de datos accesible desde donde estés</span>
            </div>
          </div>

          <div className="relative">
            <div className="landing-screenshot">
              <div className="flex h-9 items-center gap-1.5 border-b border-white/10 bg-[#171b18] px-3">
                <span className="size-2.5 rounded-full bg-[#e3232b]" />
                <span className="size-2.5 rounded-full bg-[#f2b632]" />
                <span className="size-2.5 rounded-full bg-[#3ecf7e]" />
                <span className="ml-3 text-[10px] text-white/40">videoanalisisfutbol.com.ar/app</span>
              </div>
              <img src="/screens/inicio.png" alt="Captura del tablero de Videoanálisis Fútbol" className="block max-h-[560px] w-full object-cover object-top" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} />
            </div>
            <div className="mt-12 md:mt-20 flex justify-center">
              <div className="flex items-center gap-3 rounded-lg px-5 py-4 shadow-xl" style={{ background: '#1b7f4b' }}>
                <ShieldCheck size={30} className="text-white/90" />
                <div>
                  <b className="block font-display text-lg font-bold uppercase leading-none tracking-wide">Gestión Deportiva</b>
                  <span className="mt-1 block text-[10px] uppercase tracking-[0.2em] text-white/75">Para clubes de fútbol</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-t-2xl border-x border-t border-white/10 bg-white/10 px-0 md:grid-cols-4">
          {[['9', 'módulos deportivos'], ['11', 'tests físicos'], ['4', 'roles y permisos'], ['100%', 'multi-club']].map(([v, l]) => (
            <div key={l} className="bg-[#0e1210] px-4 py-5 text-center">
              <b className="font-display text-3xl text-white md:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>{v}</b>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-white/45">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="modulos" className="mx-auto max-w-6xl px-4 py-16">
        <p className="landing-kicker">Funcionalidades</p>
        <h2 className="mt-2 max-w-2xl font-display text-3xl font-bold uppercase leading-none tracking-wide md:text-5xl" style={{ fontFamily: 'var(--font-display)' }}>
          Gestioná todas las categorías de tu club
        </h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="landing-card p-4">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#1b7f4b]/20 text-[#7be0a6]"><f.icon size={18} /></span>
              <h3 className="mt-3 font-display text-lg font-semibold uppercase tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>{f.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-white/55">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="capturas" className="border-y border-white/10 bg-[#0e1210]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="landing-kicker">Capturas</p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-wide md:text-5xl" style={{ fontFamily: 'var(--font-display)' }}>Así se ve la app</h2>
            </div>
            <Link to="/demo" className="btn btn-sm" style={{ borderColor: 'rgba(255,255,255,.2)', background: 'rgba(255,255,255,.06)', color: '#fff' }}>Explorar demo <ArrowRight size={14} /></Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              { src: '/screens/jugadores.png', title: 'Plantel y fichas', text: 'Promedios, disponibilidad, posiciones y videos.' },
              { src: '/screens/asistencia.png', title: 'Asistencias', text: 'Pasar lista y planilla mensual exportable.' },
              { src: '/screens/partidos.png', title: 'Partidos', text: 'Alineación, estadísticas y links de YouTube.' },
              { src: '/screens/evaluaciones.png', title: 'Evaluaciones', text: 'Tests físicos con cálculos y evolución.' },
            ].map((s) => (
              <figure key={s.src} className="landing-card overflow-hidden">
                <div className="flex h-8 items-center gap-1.5 border-b border-white/10 bg-[#171b18] px-3">
                  <span className="size-2 rounded-full bg-white/20" /><span className="size-2 rounded-full bg-white/20" /><span className="size-2 rounded-full bg-white/20" />
                </div>
                <div className="bg-[#0b0b0b]">
                  <img src={s.src} alt={s.title} className="block aspect-[16/10] w-full object-cover object-top" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} />
                </div>
                <figcaption className="p-4">
                  <b className="font-display text-lg uppercase tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>{s.title}</b>
                  <p className="mt-0.5 text-xs text-white/50">{s.text}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="roles" className="border-y border-white/10 bg-[#0e1210]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="landing-kicker">Roles y permisos</p>
          <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-wide md:text-5xl" style={{ fontFamily: 'var(--font-display)' }}>Cada uno ve lo que le corresponde</h2>
          <p className="mt-5 max-w-xl text-base text-white/70 md:text-lg">
            Tu equipo de trabajo accede a los datos compartidos del club, los cambios se reflejan en tiempo real para todos los integrantes.
          </p>
          <div className="mt-8 grid gap-3 md:grid-cols-4">
            {[
              { name: 'Admin', text: 'Acceso total a su club. Puede crear clubes.', icon: Users },
              { name: 'DT', text: 'Lectura y escritura de equipos y datos deportivos. No crea clubes.', icon: ClipboardList },
              { name: 'Ayudante', text: 'Permisos de lectura en todos los módulos.', icon: Activity },
            ].map((r) => (
              <div key={r.name} className={`landing-card p-4`}>
                <r.icon size={20} className="text-[#7be0a6]" />
                <h3 className="mt-3 font-display text-xl uppercase tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>{r.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-white/55">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="landing-cta p-7 md:p-12">
          <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className="landing-kicker">Empezá hoy</p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase leading-none tracking-wide md:text-5xl" style={{ fontFamily: 'var(--font-display)' }}>
                Llevá tu club<br />a otro nivel
              </h2>
              <p className="mt-3 max-w-xl text-sm text-white/65">
                Creá tu cuenta, sumá tu club y empezá a cargar el plantel. Si todavía no tenés rol asignado, explorá la demo en modo lectura.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Link to="/registro" className="btn btn-primary min-h-12 px-6">Crear cuenta</Link>
              <Link to="/login" className="btn min-h-12 px-6" style={{ borderColor: 'rgba(255,255,255,.25)', background: 'rgba(255,255,255,.06)', color: '#fff' }}>Iniciar sesión</Link>
              <Link to="/demo" className="btn min-h-12 px-6" style={{ borderColor: 'rgba(255,255,255,.25)', background: 'transparent', color: '#fff' }}>Ver demo</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#0b0b0b]">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <AppLogo variant="dark" size={64} large />
              <p className="mt-3 max-w-md text-xs text-white/45">
                Gestión deportiva, videoanálisis y análisis de rendimiento para clubes de fútbol.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white">
                <Instagram size={16} /> @videoanalisis_futbol.ar
              </a>
              <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white">
                <Youtube size={17} /> /@videoanalisisfutbol10
              </a>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-white/35">
            <span>© 2026 Videoanálisis Fútbol</span>
            <span className="flex items-center text-[12px] text-white/35">
              <span className="inline-block size-2 rounded-full mr-2" style={{ background: 'var(--brand-green-bright)' }} />
              Desarrollo x &nbsp;<a href="https://github.com/tisoler" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-green-bright)' }}>Tisoler</a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
