import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth'
import { ArrowLeft, CheckCircle2, Instagram, KeyRound, Loader2, Lock, LogIn, Mail, UserPlus, Youtube } from 'lucide-react'
import { auth, firebaseConfigured, googleProvider } from '../lib/firebase'
import { asegurarUsuario } from '../lib/signup'
import { AppLogo, AppMark, SOCIAL } from '../components/Brand'

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const [isRegister, setIsRegister] = useState(mode === 'register')
  const [isForgot, setIsForgot] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [needsVerification, setNeedsVerification] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const navigate = useNavigate()

  const RESEND_COOLDOWN_SECONDS = 60

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setInterval(() => {
      setCooldown((current) => Math.max(0, current - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  const authErrorCode = (err: unknown): string =>
    (err as { code?: string })?.code || ''

  const mensajeReenvio = (code: string): string => {
    switch (code) {
      case 'auth/too-many-requests':
        return 'Firebase limitó los envíos por ahora. Esperá unos minutos y volvé a intentar.'
      case 'auth/network-request-failed':
        return 'No hay conexión con Firebase. Revisá tu internet e intentá de nuevo.'
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'No pudimos reenviar el correo: la contraseña no es correcta. Ingresala de nuevo.'
      case 'auth/user-disabled':
        return 'Esta cuenta está deshabilitada. Contactá a un administrador.'
      case 'auth/operation-not-allowed':
        return 'El envío de correos de verificación no está habilitado en Firebase.'
      default:
        return `No pudimos reenviar el correo${code ? ` (${code})` : ''}. Intentá de nuevo más tarde.`
    }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!auth) { setError('Faltan las claves de Firebase para recuperar la contraseña.'); return }
    setLoading(true)
    try {
      await sendPasswordResetEmail(auth, email)
      setSuccess('Te enviamos un correo para restablecer la contraseña.')
      setIsForgot(false)
    } catch {
      setError('No pudimos enviar el correo. Revisá el email ingresado.')
    } finally { setLoading(false) }
  }

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!auth) { setError('Faltan las claves de Firebase. Completá el .env para habilitar el login.'); return }
    if (isRegister && password !== confirm) { setError('Las contraseñas no coinciden.'); return }
    setLoading(true)
    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth, email, password)

        // El envío del mail se maneja aparte: si falla, la cuenta ya existe
        // y no queremos mostrar "no se pudo crear la cuenta".
        let mailEnviado = false
        let mailError = ''
        try {
          await sendEmailVerification(cred.user)
          mailEnviado = true
        } catch (mailErr) {
          mailError = (mailErr as { code?: string }).code || 'desconocido'
          console.error('[auth] No se pudo enviar el mail de verificación:', mailErr)
        }

        await asegurarUsuario()
        setSuccess(
          mailEnviado
            ? '¡Cuenta creada! Te enviamos un correo para verificar tu email. Un admin te asignará rol y club.'
            : `¡Cuenta creada! Pero no pudimos enviar el correo de verificación (${mailError}). Probá reenviarlo desde el login.`,
        )
        await signOut(auth)
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password)
        if (!cred.user.emailVerified) {
          setNeedsVerification(true)
          setError('Tu cuenta todavía no está verificada. Revisá tu correo.')
          await signOut(auth)
          return
        }
        navigate('/app')
      }
    } catch (err) {
      const code = (err as { code?: string }).code
      if (isRegister) {
        setError(code === 'auth/email-already-in-use' ? 'El email ya está en uso.' : code === 'auth/weak-password' ? 'La contraseña es demasiado débil (mínimo 6 caracteres).' : 'No se pudo crear la cuenta.')
      } else {
        setError(code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found' ? 'Email o contraseña incorrectos.' : 'No se pudo iniciar sesión.')
      }
    } finally { setLoading(false) }
  }

  const reenviarVerificacion = async () => {
    if (!auth || loading || cooldown > 0) return
    setError(''); setSuccess(''); setLoading(true)
    try {
      // El login rechaza cuentas no verificadas y las desloguea, así que
      // para reenviar necesitamos autenticarlas de nuevo con la contraseña.
      const cred = await signInWithEmailAndPassword(auth, email, password)
      await sendEmailVerification(cred.user)
      await signOut(auth)
      setNeedsVerification(true)
      setSuccess('Te reenviamos el correo de verificación. Revisá también la carpeta de spam.')
      setCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (err) {
      const code = authErrorCode(err)
      console.error('[auth] Error al reenviar verificación:', code || 'sin código', err)
      setError(mensajeReenvio(code))
      if (code === 'auth/too-many-requests') setCooldown(RESEND_COOLDOWN_SECONDS)
    } finally { setLoading(false) }
  }

  const google = async () => {
    setError(''); setLoading(true)
    if (!auth) { setError('Faltan las claves de Firebase. Completá el .env para habilitar el login.'); setLoading(false); return }
    try {
      await signInWithPopup(auth, googleProvider)
      await asegurarUsuario()
      navigate('/app')
    } catch {
      setError('No se pudo iniciar sesión con Google.')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page flex min-h-dvh flex-col">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-white/85 hover:text-white"><ArrowLeft size={16} /> Volver al inicio</Link>
          <Link to="/" className="ml-auto flex items-center gap-2">
            <AppLogo variant="dark" size={44} withTagline={false} />
          </Link>
        </div>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-[430px]">
          <div className="auth-card overflow-hidden">
            <div className="px-7 pb-3 pt-7 text-center">
              <span className="mx-auto flex size-24 items-center justify-center"><AppMark size={124} /></span>
              <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>
                {isForgot ? 'Recuperar acceso' : isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
              </h1>
              <p className="mt-1 text-xs text-white/50">
                {isRegister ? 'Después un admin te asigna rol y club.' : 'Gestioná tu club desde cualquier dispositivo.'}
              </p>
            </div>
            <div className="px-7 pb-7">
              {!firebaseConfigured && (
                <div className="mb-3 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-100">
                  Faltan las claves de Firebase en el `.env`. Completalas para habilitar el login real. La demo pública funciona sin login.
                </div>
              )}
              <form onSubmit={isForgot ? handleForgot : handle} className="space-y-3">
                {error && <div role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 p-2.5 text-center text-xs text-red-200">{error}</div>}
                {needsVerification && !isRegister && !isForgot && (
                  <button
                    type="button"
                    onClick={() => void reenviarVerificacion()}
                    disabled={loading || cooldown > 0}
                    className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#7be0a6]/30 bg-[#1b7f4b]/15 text-xs font-semibold text-[#c8f7dc] hover:bg-[#1b7f4b]/25 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <><Loader2 size={14} className="animate-spin" /> Reenviando...</>
                    ) : cooldown > 0 ? (
                      <>Reenviar en {cooldown}s</>
                    ) : (
                      <><Mail size={14} /> Reenviar mail de verificación</>
                    )}
                  </button>
                )}
                {success && <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-100"><CheckCircle2 size={15} /> {success}</div>}

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-white/75">Email</span>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                    <input type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setNeedsVerification(false); setCooldown(0) }} placeholder="tu@email.com" className="w-full rounded-lg border border-white/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#7be0a6]" />
                  </div>
                </label>

                {!isForgot && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-white/75">Contraseña</span>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                      <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-lg border border-white/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#7be0a6]" />
                    </div>
                  </label>
                )}

                {isRegister && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-white/75">Confirmar contraseña</span>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                      <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" className="w-full rounded-lg border border-white/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#7be0a6]" />
                    </div>
                  </label>
                )}

                <button type="submit" disabled={loading} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1b7f4b] px-4 text-sm font-bold text-white shadow-lg hover:bg-[#14653d] disabled:opacity-60">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : isForgot ? <Mail size={16} /> : isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
                  {isForgot ? 'Enviar correo' : isRegister ? 'Crear cuenta' : 'Ingresar'}
                </button>
              </form>

              {!isRegister && !isForgot && (
                <>
                  <div className="my-4 text-center text-[10px] uppercase tracking-widest text-white/30">o continuar con</div>
                  <button type="button" onClick={() => void google()} disabled={loading} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 text-sm font-semibold text-white hover:bg-white/10">
                    <svg className="size-4" viewBox="0 0 24 24" aria-hidden>
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Google
                  </button>
                </>
              )}

              <div className="mt-4 space-y-2 text-center text-xs text-white/55">
                {!isRegister && !isForgot && <button type="button" onClick={() => { setIsForgot(true); setError(''); setSuccess('') }} className="inline-flex items-center gap-1 text-[#7be0a6] hover:underline"><KeyRound size={12} /> ¿Olvidaste tu contraseña?</button>}
                {isForgot && <button type="button" onClick={() => { setIsForgot(false); setError(''); setSuccess('') }} className="text-[#7be0a6] hover:underline">Volver a iniciar sesión</button>}
                {!isForgot && (
                  <div>
                    {isRegister ? '¿Ya tenés cuenta?' : '¿No tenés cuenta?'}{' '}
                    <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); setSuccess('') }} className="font-semibold text-[#7be0a6] hover:underline">
                      {isRegister ? 'Iniciá sesión' : 'Registrate'}
                    </button>
                  </div>
                )}
                <div><Link to="/demo" className="font-semibold text-white/80 hover:underline">Ver demo sin cuenta</Link></div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-white/35">© 2026 Videoanálisis Fútbol · Análisis de rendimiento</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-white/35 hover:bg-white/10 hover:text-white" aria-label="Instagram"><Instagram size={15} /></a>
            <a href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" className="rounded-md p-1.5 text-white/35 hover:bg-white/10 hover:text-white" aria-label="YouTube"><Youtube size={16} /></a>
          </div>
        </div>
      </div>
    </div>
  )
}
