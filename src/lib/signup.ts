import api from './api'
import type { AxiosError } from 'axios'

/** Crea el documento `usuarios/{uid}` en Firestore si todavía no existe. */
export async function asegurarUsuario(celular?: string): Promise<void> {
  const intentos = 3
  const payload = celular ? { celular } : {}
  for (let i = 1; i <= intentos; i++) {
    try {
      await api.post('/auth/bootstrap', payload)
      return
    } catch (err) {
      const status = (err as AxiosError)?.response?.status
      const transitorio = status === undefined || status === 401 || status === 429 || status >= 500
      if (transitorio && i < intentos) {
        await new Promise((r) => setTimeout(r, 500 * i))
        continue
      }
      console.warn('[signup] No se pudo crear el documento del usuario:', err)
      return
    }
  }
}
