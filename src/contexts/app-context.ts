import { createContext, useContext } from 'react'
import type { Club, DatosEquipo, Equipo, ClubPalette } from '../types'

export interface AppContextType {
  club: Club | null
  clubes: Club[]
  equipo: Equipo | null
  equipos: Equipo[]
  datos: DatosEquipo | null
  loading: boolean
  error: unknown
  demo: boolean
  readOnly: boolean
  base: string
  palette: ClubPalette
  can: (permission: string) => boolean
  setClubId: (id: number) => void
  setEquipoId: (id: number) => void
  refreshDatos: () => void
  refreshEquipos: () => void
  updatePalette: (palette: ClubPalette) => Promise<void>
  updateClub: (patch: Partial<Club>) => Promise<void>
  createEquipo: (body: { nombre: string; temporada?: string; entrenador?: string; preparadorFisico?: string; cancha?: string }) => Promise<Equipo>
}

export const AppContext = createContext<AppContextType | undefined>(undefined)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider')
  return ctx
}
