import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth'
import { auth } from '../lib/firebase'
import api from '../lib/api'
import { AuthContext } from './auth-context'
import type { AuthUser } from '../types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const fetchProfile = useCallback(async (): Promise<void> => {
    try {
      const { data } = await api.get<AuthUser>('/auth/me')
      setUser(data)
      localStorage.setItem('gestion-permisos', JSON.stringify(data.permisos || []))
    } catch (err) {
      console.warn('No se pudo obtener el perfil', err)
      setUser(null)
    }
  }, [])

  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setLoading(true)
      setFirebaseUser(fbUser)
      if (fbUser) await fetchProfile()
      else {
        setUser(null)
        localStorage.removeItem('gestion-permisos')
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [fetchProfile])

  const logout = useCallback(async () => {
    if (auth) await signOut(auth)
    setUser(null)
    setFirebaseUser(null)
    localStorage.removeItem('gestion-club-id')
    localStorage.removeItem('gestion-equipo-id')
    navigate('/login')
  }, [navigate])

  const value = useMemo(
    () => ({
      user,
      firebaseUser,
      loading,
      permisos: user?.permisos || [],
      logout,
      refreshProfile: fetchProfile,
    }),
    [user, firebaseUser, loading, fetchProfile, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
