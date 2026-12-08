import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import useSWR from 'swr'
import { api, fetcher } from '../lib/api'
import { DEFAULT_PALETTE } from '../lib/theme'
import { useAuth } from './auth-context'
import { AppContext } from './app-context'
import type { Club, ClubPalette, DatosEquipo, Equipo } from '../types'

const CLUB_KEY = 'gestion-club-id'
const EQUIPO_KEY = 'gestion-equipo-id'

const readNumber = (key: string): number | null => {
  const raw = localStorage.getItem(key)
  const n = raw ? Number(raw) : NaN
  return Number.isFinite(n) && n > 0 ? n : null
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  const demo = location.pathname.startsWith('/demo') || Boolean(user?.esDemo)
  const [clubIdState, setClubIdState] = useState<number | null>(() => readNumber(CLUB_KEY))
  const [equipoIdState, setEquipoIdState] = useState<number | null>(() => readNumber(EQUIPO_KEY))

  const {
    data: clubesData,
    isLoading: loadingClubes,
    mutate: mutateClubes,
  } = useSWR<Club[]>(!demo && user ? '/clubes' : null, fetcher)

  const clubes = clubesData || []
  const clubId = useMemo(() => {
    if (demo) return null
    if (clubIdState && clubes.some((c) => c.id === clubIdState)) return clubIdState
    if (user?.currentClubId && clubes.some((c) => c.id === user.currentClubId)) return user.currentClubId
    return clubes[0]?.id ?? null
  }, [demo, clubIdState, clubes, user?.currentClubId])

  const club = useMemo(
    () => (demo ? null : clubes.find((c) => c.id === clubId) || null),
    [demo, clubes, clubId],
  )

  const {
    data: equiposData,
    isLoading: loadingEquipos,
    mutate: mutateEquipos,
  } = useSWR<Equipo[]>(!demo && user && clubId ? `/clubes/${clubId}/equipos` : null, fetcher)

  const equipos = equiposData || []
  const equipoId = useMemo(() => {
    if (demo) return null
    if (equipoIdState && equipos.some((e) => e.id === equipoIdState)) return equipoIdState
    return equipos[0]?.id ?? null
  }, [demo, equipoIdState, equipos])

  const {
    data: datosAutenticado,
    isLoading: loadingDatosAuth,
    error: errorAuth,
    mutate: mutateDatosAuth,
  } = useSWR<DatosEquipo>(
    !demo && user && equipoId ? `/equipos/${equipoId}/datos` : null,
    fetcher,
    { revalidateOnFocus: false },
  )

  const {
    data: datosDemo,
    isLoading: loadingDatosDemo,
    error: errorDemo,
    mutate: mutateDatosDemo,
  } = useSWR<DatosEquipo>(demo ? '/demo' : null, fetcher, { revalidateOnFocus: false })

  // Persistencia de selecciones
  useEffect(() => {
    if (clubId && !demo) localStorage.setItem(CLUB_KEY, String(clubId))
  }, [clubId, demo])

  useEffect(() => {
    if (equipoId && !demo) localStorage.setItem(EQUIPO_KEY, String(equipoId))
  }, [equipoId, demo])

  // Sincroniza cuando el usuario cambia de club
  useEffect(() => {
    if (clubId && clubId !== clubIdState && !demo) setClubIdState(clubId)
  }, [clubId, clubIdState, demo])

  const datos = demo ? datosDemo || null : datosAutenticado || null
  const clubFinal = demo ? datosDemo?.club || null : club
  const equipoFinal = demo ? datosDemo?.equipo || null : equipos.find((e) => e.id === equipoId) || null
  const equiposFinal = demo ? (datosDemo ? [datosDemo.equipo] : []) : equipos
  const clubesFinal = demo ? (datosDemo ? [datosDemo.club] : []) : clubes

  const palette = clubFinal?.paleta || DEFAULT_PALETTE
  const readOnly = demo
  const base = location.pathname.startsWith('/demo') ? '/demo' : '/app'

  const can = useCallback(
    (permission: string): boolean => {
      if (demo) return permission.startsWith('lectura:')
      if (!user) return false
      if (user.esSuperadmin) return true
      return user.permisos?.includes(permission) || false
    },
    [demo, user],
  )

  const setClubId = (id: number) => {
    setClubIdState(id)
    setEquipoIdState(null)
    localStorage.setItem(CLUB_KEY, String(id))
    localStorage.removeItem(EQUIPO_KEY)
  }

  const setEquipoId = (id: number) => {
    setEquipoIdState(id)
    localStorage.setItem(EQUIPO_KEY, String(id))
  }

  const refreshDatos = () => {
    if (demo) void mutateDatosDemo()
    else void mutateDatosAuth()
  }

  const refreshEquipos = () => {
    void mutateEquipos()
  }

  const updatePalette = async (next: ClubPalette) => {
    if (!clubFinal || demo) return
    await api.patch(`/clubes/${clubFinal.id}`, { paleta: next })
    await mutateClubes()
    if (demo) await mutateDatosDemo()
    else await mutateDatosAuth()
  }

  const updateClub = async (patch: Partial<Club>) => {
    if (!clubFinal || demo) return
    await api.patch(`/clubes/${clubFinal.id}`, patch)
    await mutateClubes()
    await mutateDatosAuth()
  }

  const createEquipo = async (body: {
    nombre: string
    temporada?: string
    entrenador?: string
    preparadorFisico?: string
    cancha?: string
  }): Promise<Equipo> => {
    const targetClub = clubFinal?.id || clubId
    if (!targetClub) throw new Error('Elegí un club primero')
    const { data } = await api.post<Equipo>('/equipos', { ...body, idClub: targetClub })
    await mutateEquipos()
    setEquipoId(data.id)
    return data
  }

  const loading =
    (demo && loadingDatosDemo) ||
    (!demo && (loadingClubes || (Boolean(clubId) && (loadingEquipos || loadingDatosAuth))))

  const error = demo ? errorDemo : errorAuth

  const value = useMemo(
    () => ({
      club: clubFinal,
      clubes: clubesFinal,
      equipo: equipoFinal,
      equipos: equiposFinal,
      datos,
      loading,
      error,
      demo,
      readOnly,
      base,
      palette,
      can,
      setClubId,
      setEquipoId,
      refreshDatos,
      refreshEquipos,
      updatePalette,
      updateClub,
      createEquipo,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clubFinal, clubesFinal, equipoFinal, equiposFinal, datos, loading, error, demo, readOnly, base, palette, can],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
