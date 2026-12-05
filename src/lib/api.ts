import axios, { AxiosError } from 'axios'
import { auth } from './firebase'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3016/api'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

const getAuthToken = (): Promise<string | null> =>
  new Promise((resolve) => {
    if (!auth) {
      resolve(null)
      return
    }
    if (auth.currentUser) {
      resolve(auth.currentUser.getIdToken())
      return
    }
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe()
      resolve(user ? user.getIdToken() : null)
    })
  })

api.interceptors.request.use(async (config) => {
  try {
    const token = await getAuthToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    const clubId = localStorage.getItem('gestion-club-id')
    if (clubId) config.headers['x-club-id'] = clubId
  } catch (err) {
    console.warn('No se pudo obtener el token de Firebase', err)
  }
  return config
})

api.interceptors.response.use(
  (r) => r,
  (error: AxiosError) => Promise.reject(error),
)

export const fetcher = (url: string) => api.get(url).then((r) => r.data)

export const esErrorDeAcceso = (e: unknown): boolean => {
  const status = (e as AxiosError)?.response?.status
  return status === 401 || status === 403 || status === 404
}

export default api
